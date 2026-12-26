import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { adminDb, serverTimestamp, FieldValue } from '../shared/firebase';
import { FUNCTIONS_REGION, ok, requireAuth, requireElectionOwnerOrAdmin } from '../shared/auth';
import { assertEnum, assertString, assertValidId, optionalString } from '../shared/validation';
import { writeAuditLog } from '../shared/audit';

const PARTICIPANT_STATUSES = ['invited', 'eligible', 'revoked'] as const;

export const addEligibleParticipant = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const data = (request.data ?? {}) as Record<string, unknown>;
  const electionId = assertValidId(data.electionId, 'electionId');
  await requireElectionOwnerOrAdmin(electionId, uid, request);

  const identifier = assertString(data.identifier, 'identifier', 2, 160).toLowerCase();
  const displayName = optionalString(data.displayName, 'displayName', 80) ?? '';
  const status = assertEnum(data.status ?? 'eligible', 'status', PARTICIPANT_STATUSES);

  const ref = adminDb.collection('elections').doc(electionId).collection('participants').doc();
  await adminDb.runTransaction(async (tx) => {
    tx.set(ref, {
      id: ref.id,
      electionId,
      identifier,
      displayName,
      status,
      addedBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    tx.update(adminDb.collection('elections').doc(electionId), {
      eligibleCount: FieldValue.increment(1),
      updatedAt: serverTimestamp(),
    });
  });

  await writeAuditLog({
    action: 'participant.added',
    actorUID: uid,
    targetType: 'election',
    targetId: electionId,
    summary: 'Eligible participant added.',
  });

  return ok((await ref.get()).data());
});

export const removeEligibleParticipant = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const electionId = assertValidId(request.data?.electionId, 'electionId');
  const participantId = assertValidId(request.data?.participantId, 'participantId');
  await requireElectionOwnerOrAdmin(electionId, uid, request);

  const ref = adminDb.collection('elections').doc(electionId).collection('participants').doc(participantId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Participant entry not found.');
  }

  await adminDb.runTransaction(async (tx) => {
    tx.delete(ref);
    tx.update(adminDb.collection('elections').doc(electionId), {
      eligibleCount: FieldValue.increment(-1),
      updatedAt: serverTimestamp(),
    });
  });

  await writeAuditLog({
    action: 'participant.removed',
    actorUID: uid,
    targetType: 'election',
    targetId: electionId,
    summary: 'Eligible participant removed.',
  });

  return ok({ deleted: true, participantId });
});

export const getElectionParticipants = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const electionId = assertValidId(request.data?.electionId, 'electionId');
  await requireElectionOwnerOrAdmin(electionId, uid, request);

  const snap = await adminDb
    .collection('elections')
    .doc(electionId)
    .collection('participants')
    .limit(500)
    .get();

  return ok(snap.docs.map((d) => d.data()));
});
