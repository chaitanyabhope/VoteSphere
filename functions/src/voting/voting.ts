import { randomBytes } from 'node:crypto';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { adminDb, serverTimestamp, FieldValue } from '../shared/firebase';
import { FUNCTIONS_REGION, ok, requireAuth, requireNotSuspended, isSuperAdmin } from '../shared/auth';
import { assertValidId } from '../shared/validation';
import { writeAuditLog } from '../shared/audit';

/**
 * Authoritative atomic ballot submission.
 * Separates participation receipt ({electionId}_{voterUID}) from anonymous
 * protectedBallots ({randomId} with NO voterUID).
 */
export const submitVote = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const voterUID = requireAuth(request);
  await requireNotSuspended(voterUID);

  const electionId = assertValidId(request.data?.electionId, 'electionId');
  const rawCandidates = request.data?.candidateIds;
  if (!Array.isArray(rawCandidates) || rawCandidates.length === 0) {
    throw new HttpsError('invalid-argument', 'Select at least one candidate before submitting.');
  }
  const uniqueCandidateIds = Array.from(
    new Set(rawCandidates.map((id) => assertValidId(id, 'candidateId')))
  );

  const electionRef = adminDb.collection('elections').doc(electionId);
  const participationId = `${electionId}_${voterUID}`;
  const participationRef = adminDb.collection('electionParticipation').doc(participationId);
  const ballotRef = adminDb.collection('protectedBallots').doc();
  const receiptRef = `RCPT-${randomBytes(5).toString('hex').toUpperCase()}`;

  await adminDb.runTransaction(async (tx) => {
    const electionSnap = await tx.get(electionRef);
    if (!electionSnap.exists) {
      throw new HttpsError('not-found', 'Election not found.');
    }
    const election = electionSnap.data()!;

    // Validate open window using authoritative server time.
    if (!['published', 'active'].includes(election.status)) {
      throw new HttpsError('failed-precondition', 'This election is not currently accepting votes.');
    }
    const now = Date.now();
    if (now < Date.parse(election.startAt)) {
      throw new HttpsError('failed-precondition', 'Voting for this election has not started yet.');
    }
    if (now > Date.parse(election.endAt)) {
      throw new HttpsError('failed-precondition', 'Voting for this election has already ended.');
    }

    // Validate selection count.
    const maxSelections = Number(election.maxSelections ?? 1);
    if (uniqueCandidateIds.length > maxSelections) {
      throw new HttpsError(
        'invalid-argument',
        `You may select at most ${maxSelections} candidate(s).`
      );
    }

    // Prevent duplicate votes via deterministic participation document ID.
    const existingParticipation = await tx.get(participationRef);
    if (existingParticipation.exists) {
      throw new HttpsError('already-exists', 'Your participation in this election has already been recorded.');
    }

    // For private/invite-only elections, verify roster eligibility.
    if (election.visibility !== 'public') {
      const email = request.auth?.token.email?.toLowerCase();
      const phone = request.auth?.token.phone_number;
      const participantsRef = electionRef.collection('participants');
      let matched = false;
      for (const identifier of [email, phone].filter(Boolean) as string[]) {
        const matchSnap = await tx.get(
          participantsRef.where('identifier', '==', identifier).where('status', '==', 'eligible').limit(1)
        );
        if (!matchSnap.empty) {
          matched = true;
          break;
        }
      }
      if (!matched) {
        throw new HttpsError(
          'permission-denied',
          'You are not listed as an eligible participant for this private election.'
        );
      }
    }

    // Verify all selected candidates belong to this election.
    for (const candidateId of uniqueCandidateIds) {
      const candSnap = await tx.get(adminDb.collection('candidates').doc(candidateId));
      if (!candSnap.exists || candSnap.data()?.electionId !== electionId) {
        throw new HttpsError('invalid-argument', 'One or more selected candidates are invalid for this election.');
      }
    }

    // Store participation receipt WITHOUT candidate choices.
    tx.set(participationRef, {
      electionId,
      voterUID,
      electionTitle: String(election.title).slice(0, 120),
      status: 'submitted',
      receiptRef,
      participatedAt: serverTimestamp(),
    });

    // Store ballot under a random document ID with NO voterUID.
    tx.set(ballotRef, {
      electionId,
      candidateIds: uniqueCandidateIds,
      recordedAt: serverTimestamp(),
    });

    tx.update(electionRef, {
      totalVotes: FieldValue.increment(1),
      updatedAt: serverTimestamp(),
    });
  });

  // Audit log intentionally omits ballot choices and ballot document ID.
  await writeAuditLog({
    action: 'vote.submitted',
    actorUID: voterUID,
    targetType: 'election',
    targetId: electionId,
    summary: 'Participation recorded via separated ballot transaction.',
  });

  return ok({
    electionId,
    status: 'submitted',
    receiptRef,
  });
});

export const getMyParticipation = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const voterUID = requireAuth(request);
  const electionId = request.data?.electionId ? assertValidId(request.data.electionId, 'electionId') : null;

  if (electionId) {
    const snap = await adminDb.collection('electionParticipation').doc(`${electionId}_${voterUID}`).get();
    return ok(snap.exists ? snap.data() : null);
  }

  const listSnap = await adminDb
    .collection('electionParticipation')
    .where('voterUID', '==', voterUID)
    .limit(100)
    .get();

  return ok(listSnap.docs.map((d) => d.data()));
});

export const getElectionResults = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const electionId = assertValidId(request.data?.electionId, 'electionId');
  const electionSnap = await adminDb.collection('elections').doc(electionId).get();
  if (!electionSnap.exists) {
    throw new HttpsError('not-found', 'Election not found.');
  }
  const election = electionSnap.data()!;
  const uid = request.auth?.uid ?? null;
  const admin = uid ? await isSuperAdmin(uid, request) : false;
  const isOwner = uid === election.creatorUID;

  if (election.resultsVisibility === 'admin_only' && !admin && !isOwner) {
    throw new HttpsError('permission-denied', 'Results for this election are restricted to administrators.');
  }
  if (
    election.resultsVisibility === 'after_close' &&
    !['closed', 'archived'].includes(election.status) &&
    !admin &&
    !isOwner
  ) {
    throw new HttpsError('failed-precondition', 'Results will be available after the election closes.');
  }

  const resultSnap = await adminDb.collection('electionResults').doc(electionId).get();
  if (!resultSnap.exists) {
    return ok({
      electionId,
      status: 'preliminary',
      visibility: election.resultsVisibility,
      totalBallots: Number(election.totalVotes ?? 0),
      tallies: [],
    });
  }

  return ok(resultSnap.data());
});
