import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  limit,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import {
  extractFirebaseCode,
  handleFirestoreError,
  mapFirestoreErrorMessage,
  OperationType,
} from '../lib/firestoreErrors';
import { getComputedElectionPhase } from '../utils/liveElection';
import {
  participationDocumentId,
  type ElectionDoc,
  type ElectionParticipationDoc,
  type ElectionResultDoc,
} from '../types/firebase';

export interface SubmitVoteResult {
  electionId: string;
  status: 'submitted';
  receiptRef: string;
}

function generateReceiptRef(): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `VS-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

/**
 * Atomic Firestore ballot submission enforced by hardened firestore.rules:
 * - Writes one deterministic receipt to electionParticipation/{electionId}_{uid} (no candidate IDs)
 * - Writes one anonymous ballot to protectedBallots/{autoId} (no voterUID, zero client reads)
 * - Increments elections/{electionId}.totalVotes by exactly +1
 *
 * For high-stakes or statutory elections, migrate vote recording to deployed
 * Firebase Cloud Functions (functions/) on a Blaze-plan project.
 */
export async function submitVote(
  electionId: string,
  candidateIds: string[]
): Promise<SubmitVoteResult> {
  const user = auth?.currentUser;
  if (!user) {
    throw new Error('Please sign in before submitting your vote.');
  }
  if (!db) {
    throw new Error('Firestore is not configured.');
  }

  const trimmedElectionId = electionId.trim();
  if (!trimmedElectionId) {
    throw new Error('Invalid election identifier.');
  }

  const uniqueCandidateIds = Array.from(
    new Set(candidateIds.map((id) => id.trim()).filter(Boolean))
  );
  if (uniqueCandidateIds.length === 0) {
    throw new Error('Select at least one candidate before submitting your ballot.');
  }
  if (uniqueCandidateIds.length > 20) {
    throw new Error('Too many selections submitted.');
  }

  const database = db;
  const electionRef = doc(database, 'elections', trimmedElectionId);
  const participationId = participationDocumentId(trimmedElectionId, user.uid);
  const participationRef = doc(database, 'electionParticipation', participationId);
  const ballotRef = doc(collection(database, 'protectedBallots'));
  const receiptRef = generateReceiptRef();

  try {
    return await runTransaction(database, async (tx) => {
      const [electionSnap, participationSnap] = await Promise.all([
        tx.get(electionRef),
        tx.get(participationRef),
      ]);

      if (!electionSnap.exists()) {
        throw new Error('This election could not be found or is no longer available.');
      }

      if (participationSnap.exists()) {
        throw new Error('You have already voted in this election.');
      }

      const election = electionSnap.data() as ElectionDoc;

      if (election.status !== 'published' && election.status !== 'active') {
        throw new Error('Voting is not currently open for this election.');
      }

      const phase = getComputedElectionPhase(election);
      if (phase === 'Upcoming') {
        throw new Error('Voting for this election has not started yet.');
      }
      if (phase === 'Closed') {
        throw new Error('Voting for this election has already closed.');
      }

      const maxAllowed =
        election.selectionMode === 'single'
          ? 1
          : Math.max(1, Math.min(20, election.maxSelections || 1));

      if (uniqueCandidateIds.length > maxAllowed) {
        throw new Error(`You can select at most ${maxAllowed} option(s) in this election.`);
      }

      tx.set(participationRef, {
        electionId: trimmedElectionId,
        voterUID: user.uid,
        electionTitle: (election.title || 'Election').trim().slice(0, 120),
        status: 'submitted',
        receiptRef,
        participatedAt: serverTimestamp(),
      });

      tx.set(ballotRef, {
        electionId: trimmedElectionId,
        candidateIds: uniqueCandidateIds,
        submittedAt: serverTimestamp(),
      });

      tx.update(electionRef, {
        totalVotes: (election.totalVotes || 0) + 1,
        updatedAt: serverTimestamp(),
      });

      return {
        electionId: trimmedElectionId,
        status: 'submitted' as const,
        receiptRef,
      };
    });
  } catch (error) {
    const code = extractFirebaseCode(error);
    if (code === 'already-exists') {
      throw new Error('You have already voted in this election.');
    }
    if (code) {
      throw new Error(mapFirestoreErrorMessage(error));
    }
    throw error instanceof Error ? error : new Error('Unable to submit your ballot.');
  }
}

/**
 * Fetches only whether the user participated (receipt reference & timestamp).
 * Ballot choices are never stored in or returned from electionParticipation.
 */
export async function getMyParticipationForElection(
  electionId: string,
  voterUID: string
): Promise<ElectionParticipationDoc | null> {
  if (!db) throw new Error('Firestore is not configured.');
  const docId = participationDocumentId(electionId, voterUID);
  try {
    const snap = await getDoc(doc(db, 'electionParticipation', docId));
    return snap.exists() ? (snap.data() as ElectionParticipationDoc) : null;
  } catch (error) {
    const code = extractFirebaseCode(error);
    if (code === 'permission-denied') {
      return null;
    }
    handleFirestoreError(error, OperationType.GET, `electionParticipation/${docId}`, auth?.currentUser);
  }
}

export async function listMyParticipation(voterUID: string): Promise<ElectionParticipationDoc[]> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    const q = query(
      collection(db, 'electionParticipation'),
      where('voterUID', '==', voterUID),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ElectionParticipationDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'electionParticipation', auth?.currentUser);
  }
}

export async function getElectionResults(electionId: string): Promise<ElectionResultDoc | null> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    const snap = await getDoc(doc(db, 'electionResults', electionId));
    return snap.exists() ? (snap.data() as ElectionResultDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `electionResults/${electionId}`, auth?.currentUser);
  }
}
