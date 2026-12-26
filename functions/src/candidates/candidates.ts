import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { adminDb, serverTimestamp, FieldValue } from '../shared/firebase';
import { FUNCTIONS_REGION, ok, requireAuth, requireElectionOwnerOrAdmin } from '../shared/auth';
import { assertIntRange, assertString, assertValidId, optionalString } from '../shared/validation';
import { writeAuditLog } from '../shared/audit';

export const addCandidate = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const data = (request.data ?? {}) as Record<string, unknown>;
  const electionId = assertValidId(data.electionId, 'electionId');
  const election = await requireElectionOwnerOrAdmin(electionId, uid, request);

  if (['closed', 'cancelled', 'archived'].includes(election.status)) {
    throw new HttpsError('failed-precondition', 'Cannot add candidates to a closed or archived election.');
  }

  const candidateRef = adminDb.collection('candidates').doc();
  const payload = {
    id: candidateRef.id,
    electionId,
    name: assertString(data.name, 'name', 2, 80),
    role: optionalString(data.role, 'role', 100) ?? '',
    department: optionalString(data.department, 'department', 100) ?? '',
    manifesto: optionalString(data.manifesto, 'manifesto', 2000) ?? '',
    photoURL: optionalString(data.photoURL, 'photoURL', 500) ?? '',
    displayOrder: assertIntRange(data.displayOrder ?? 0, 'displayOrder', 0, 500),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await adminDb.runTransaction(async (tx) => {
    tx.set(candidateRef, payload);
    tx.update(adminDb.collection('elections').doc(electionId), {
      candidateCount: FieldValue.increment(1),
      updatedAt: serverTimestamp(),
    });
  });

  await writeAuditLog({
    action: 'candidate.added',
    actorUID: uid,
    targetType: 'candidate',
    targetId: candidateRef.id,
    summary: `Candidate added to election ${electionId}.`,
  });

  return ok((await candidateRef.get()).data());
});

export const updateCandidate = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const data = (request.data ?? {}) as Record<string, unknown>;
  const candidateId = assertValidId(data.candidateId, 'candidateId');
  const ref = adminDb.collection('candidates').doc(candidateId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Candidate not found.');
  }
  const existing = snap.data()!;
  await requireElectionOwnerOrAdmin(existing.electionId, uid, request);

  const updates: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (data.name !== undefined) updates.name = assertString(data.name, 'name', 2, 80);
  if (data.role !== undefined) updates.role = optionalString(data.role, 'role', 100) ?? '';
  if (data.department !== undefined) updates.department = optionalString(data.department, 'department', 100) ?? '';
  if (data.manifesto !== undefined) updates.manifesto = optionalString(data.manifesto, 'manifesto', 2000) ?? '';
  if (data.photoURL !== undefined) updates.photoURL = optionalString(data.photoURL, 'photoURL', 500) ?? '';
  if (data.displayOrder !== undefined) {
    updates.displayOrder = assertIntRange(data.displayOrder, 'displayOrder', 0, 500);
  }

  await ref.update(updates);
  return ok((await ref.get()).data());
});

export const deleteCandidate = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const candidateId = assertValidId(request.data?.candidateId, 'candidateId');
  const ref = adminDb.collection('candidates').doc(candidateId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Candidate not found.');
  }
  const existing = snap.data()!;
  const election = await requireElectionOwnerOrAdmin(existing.electionId, uid, request);
  if (election.totalVotes > 0) {
    throw new HttpsError('failed-precondition', 'Cannot delete a candidate after ballots have been cast.');
  }

  await adminDb.runTransaction(async (tx) => {
    tx.delete(ref);
    tx.update(adminDb.collection('elections').doc(existing.electionId), {
      candidateCount: FieldValue.increment(-1),
      updatedAt: serverTimestamp(),
    });
  });

  await writeAuditLog({
    action: 'candidate.deleted',
    actorUID: uid,
    targetType: 'candidate',
    targetId: candidateId,
    summary: `Candidate removed from election ${existing.electionId}.`,
  });

  return ok({ deleted: true, candidateId });
});
