import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { adminDb, serverTimestamp } from '../shared/firebase';
import { FUNCTIONS_REGION, ok, requireSuperAdmin } from '../shared/auth';
import { assertEnum, assertValidId } from '../shared/validation';
import { writeAuditLog } from '../shared/audit';

const ACCOUNT_STATUSES = ['active', 'suspended', 'pending'] as const;

export const approveElection = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const adminUID = await requireSuperAdmin(request);
  const electionId = assertValidId(request.data?.electionId, 'electionId');
  const ref = adminDb.collection('elections').doc(electionId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Election not found.');
  }

  await ref.update({ status: 'published', updatedAt: serverTimestamp() });
  await writeAuditLog({
    action: 'admin.election_approved',
    actorUID: adminUID,
    targetType: 'election',
    targetId: electionId,
    summary: 'Election approved and published by Super Admin.',
  });
  return ok({ electionId, status: 'published' });
});

export const suspendElection = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const adminUID = await requireSuperAdmin(request);
  const electionId = assertValidId(request.data?.electionId, 'electionId');
  const ref = adminDb.collection('elections').doc(electionId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Election not found.');
  }

  await ref.update({ status: 'suspended', updatedAt: serverTimestamp() });
  await writeAuditLog({
    action: 'admin.election_suspended',
    actorUID: adminUID,
    targetType: 'election',
    targetId: electionId,
    summary: 'Election suspended by Super Admin.',
  });
  return ok({ electionId, status: 'suspended' });
});

export const updateUserStatus = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const adminUID = await requireSuperAdmin(request);
  const userId = assertValidId(request.data?.userId, 'userId');
  const status = assertEnum(request.data?.status, 'status', ACCOUNT_STATUSES);

  const ref = adminDb.collection('users').doc(userId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'User profile not found.');
  }

  await ref.update({ accountStatus: status, updatedAt: serverTimestamp() });
  await writeAuditLog({
    action: 'admin.user_status_updated',
    actorUID: adminUID,
    targetType: 'user',
    targetId: userId,
    summary: `Account status changed to ${status}.`,
  });
  return ok({ userId, accountStatus: status });
});

export const publishElectionResults = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const adminUID = await requireSuperAdmin(request);
  const electionId = assertValidId(request.data?.electionId, 'electionId');

  const electionRef = adminDb.collection('elections').doc(electionId);
  const electionSnap = await electionRef.get();
  if (!electionSnap.exists) {
    throw new HttpsError('not-found', 'Election not found.');
  }
  const election = electionSnap.data()!;

  const candidatesSnap = await adminDb.collection('candidates').where('electionId', '==', electionId).get();
  const ballotsSnap = await adminDb.collection('protectedBallots').where('electionId', '==', electionId).get();

  const tallyMap = new Map<string, number>();
  for (const docSnap of candidatesSnap.docs) {
    tallyMap.set(docSnap.id, 0);
  }
  for (const ballotDoc of ballotsSnap.docs) {
    const ids = ballotDoc.data().candidateIds;
    if (Array.isArray(ids)) {
      for (const id of ids) {
        if (typeof id === 'string' && tallyMap.has(id)) {
          tallyMap.set(id, (tallyMap.get(id) ?? 0) + 1);
        }
      }
    }
  }

  const totalBallots = ballotsSnap.size;
  const tallies = candidatesSnap.docs
    .map((docSnap) => {
      const votes = tallyMap.get(docSnap.id) ?? 0;
      return {
        candidateId: docSnap.id,
        name: String(docSnap.data().name ?? 'Candidate'),
        votes,
        percentage: totalBallots > 0 ? Math.round((votes / totalBallots) * 1000) / 10 : 0,
      };
    })
    .sort((a, b) => b.votes - a.votes);

  const resultDoc = {
    electionId,
    status: 'published',
    visibility: election.resultsVisibility ?? 'after_close',
    totalBallots,
    tallies,
    publishedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await adminDb.collection('electionResults').doc(electionId).set(resultDoc);
  await writeAuditLog({
    action: 'admin.results_published',
    actorUID: adminUID,
    targetType: 'election',
    targetId: electionId,
    summary: `Published aggregate results across ${totalBallots} ballot(s).`,
  });

  return ok({ electionId, totalBallots, tallies });
});
