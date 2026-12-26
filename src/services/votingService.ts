import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions } from '../lib/firebase';
import {
  handleFirestoreError,
  mapFunctionsErrorMessage,
  OperationType,
} from '../lib/firestoreErrors';
import {
  participationDocumentId,
  type ElectionParticipationDoc,
  type ElectionResultDoc,
} from '../types/firebase';

export interface SubmitVoteResult {
  electionId: string;
  status: 'submitted';
  receiptRef: string;
}

/**
 * Authoritative ballot submission via Firebase Cloud Function `submitVote`.
 * Ballots are NEVER written directly from the client SDK to Firestore.
 */
export async function submitVote(
  electionId: string,
  candidateIds: string[]
): Promise<SubmitVoteResult> {
  if (!auth?.currentUser) {
    throw new Error('Please sign in before submitting your vote.');
  }
  if (!functions) {
    throw new Error(
      'Firebase Cloud Functions is not configured. Deploy the functions/ package to a billing-enabled (Blaze) Firebase project to enable live voting.'
    );
  }

  try {
    const callable = httpsCallable<
      { electionId: string; candidateIds: string[] },
      { ok: true; data: SubmitVoteResult }
    >(functions, 'submitVote');
    const response = await callable({ electionId, candidateIds });
    return response.data.data;
  } catch (error) {
    throw new Error(mapFunctionsErrorMessage(error));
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
