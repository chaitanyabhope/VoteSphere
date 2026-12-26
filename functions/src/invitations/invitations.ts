import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { adminDb, serverTimestamp } from '../shared/firebase';
import { FUNCTIONS_REGION, ok, requireAuth, requireElectionOwnerOrAdmin } from '../shared/auth';
import {
  assertIntRange,
  assertIsoDate,
  assertString,
  assertValidId,
  generateAccessCode,
  sha256Hex,
} from '../shared/validation';
import { writeAuditLog } from '../shared/audit';

export const createInvitation = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const data = (request.data ?? {}) as Record<string, unknown>;
  const electionId = assertValidId(data.electionId, 'electionId');
  await requireElectionOwnerOrAdmin(electionId, uid, request);

  const label = assertString(data.label, 'label', 1, 80);
  const maxUses = assertIntRange(data.maxUses ?? 100, 'maxUses', 1, 100000);
  const expiresAt = assertIsoDate(data.expiresAt, 'expiresAt');
  if (Date.parse(expiresAt) <= Date.now()) {
    throw new HttpsError('invalid-argument', 'Invitation expiration must be in the future.');
  }

  // Generate plaintext code once, return it only to the creator on creation, store ONLY its SHA-256 hash.
  const accessCode = generateAccessCode();
  const accessCodeHash = sha256Hex(accessCode);

  const ref = adminDb.collection('invitations').doc();
  await ref.set({
    id: ref.id,
    electionId,
    creatorUID: uid,
    label,
    accessCodeHash,
    maxUses,
    usedCount: 0,
    status: 'active',
    expiresAt,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await writeAuditLog({
    action: 'invitation.created',
    actorUID: uid,
    targetType: 'invitation',
    targetId: ref.id,
    summary: `Invitation created for election ${electionId}.`,
  });

  return ok({
    id: ref.id,
    electionId,
    label,
    maxUses,
    expiresAt,
    status: 'active',
    // Displayed once to the organizer; never stored in Firestore or audit logs.
    accessCode,
  });
});

export const validateInvitation = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const rawCode = assertString(request.data?.accessCode, 'accessCode', 4, 64);
  const hash = sha256Hex(rawCode);

  const snap = await adminDb
    .collection('invitations')
    .where('accessCodeHash', '==', hash)
    .limit(1)
    .get();

  if (snap.empty) {
    throw new HttpsError('not-found', 'Invitation code is invalid or does not exist.');
  }

  const invDoc = snap.docs[0];
  const inv = invDoc.data();

  if (inv.status !== 'active') {
    throw new HttpsError('failed-precondition', 'This invitation code has been revoked or expired.');
  }
  if (Date.parse(inv.expiresAt) <= Date.now()) {
    await invDoc.ref.update({ status: 'expired', updatedAt: serverTimestamp() });
    throw new HttpsError('failed-precondition', 'This invitation code has expired.');
  }
  if (inv.usedCount >= inv.maxUses) {
    throw new HttpsError('failed-precondition', 'This invitation code has reached its maximum usage limit.');
  }

  const electionSnap = await adminDb.collection('elections').doc(inv.electionId).get();
  if (!electionSnap.exists) {
    throw new HttpsError('not-found', 'The linked election no longer exists.');
  }

  await writeAuditLog({
    action: 'invitation.validated',
    actorUID: uid,
    targetType: 'invitation',
    targetId: invDoc.id,
    summary: 'Invitation code validated.',
  });

  return ok({
    valid: true,
    electionId: inv.electionId,
    electionTitle: electionSnap.data()?.title ?? 'Private Election',
    label: inv.label,
  });
});

export const revokeInvitation = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const invitationId = assertValidId(request.data?.invitationId, 'invitationId');
  const ref = adminDb.collection('invitations').doc(invitationId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Invitation not found.');
  }
  const existing = snap.data()!;
  await requireElectionOwnerOrAdmin(existing.electionId, uid, request);

  await ref.update({ status: 'revoked', updatedAt: serverTimestamp() });
  await writeAuditLog({
    action: 'invitation.revoked',
    actorUID: uid,
    targetType: 'invitation',
    targetId: invitationId,
    summary: 'Invitation revoked.',
  });

  return ok({ id: invitationId, status: 'revoked' });
});
