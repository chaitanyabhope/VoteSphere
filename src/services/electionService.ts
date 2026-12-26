import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions } from '../lib/firebase';
import {
  handleFirestoreError,
  mapFunctionsErrorMessage,
  OperationType,
} from '../lib/firestoreErrors';
import type {
  ElectionCategory,
  ElectionDoc,
  ElectionImportanceTag,
  ElectionStatus,
  ElectionTier,
  ElectionVisibility,
  EligibleParticipantDoc,
  ResultsVisibility,
  SelectionMode,
} from '../types/firebase';

function requireDb() {
  if (!db) throw new Error('Firestore is not configured.');
  return db;
}

export interface CreateElectionInput {
  title: string;
  shortDescription?: string;
  description: string;
  organization: string;
  category: ElectionCategory;
  electionTier?: ElectionTier;
  isFeatured?: boolean;
  isImportant?: boolean;
  importanceTag?: ElectionImportanceTag;
  visibility: ElectionVisibility;
  resultsVisibility: ResultsVisibility;
  selectionMode: SelectionMode;
  maxSelections: number;
  rules?: string;
  startAt: string;
  endAt: string;
  bannerURL?: string;
  status?: 'draft' | 'published';
}

export async function listPublicElections(maxCount = 50): Promise<ElectionDoc[]> {
  const database = requireDb();
  try {
    const q = query(
      collection(database, 'elections'),
      where('visibility', '==', 'public'),
      where('status', 'in', ['published', 'active', 'paused', 'closed']),
      limit(Math.min(maxCount, 100))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ElectionDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'elections', auth?.currentUser);
  }
}

export async function listAllElectionsForAdmin(maxCount = 100): Promise<ElectionDoc[]> {
  const database = requireDb();
  try {
    const snap = await getDocs(query(collection(database, 'elections'), limit(Math.min(maxCount, 100))));
    return snap.docs.map((d) => d.data() as ElectionDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'elections', auth?.currentUser);
  }
}

export async function listMyCreatedElections(creatorUID: string, maxCount = 50): Promise<ElectionDoc[]> {
  const database = requireDb();
  try {
    const q = query(
      collection(database, 'elections'),
      where('creatorUID', '==', creatorUID),
      limit(Math.min(maxCount, 100))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ElectionDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'elections', auth?.currentUser);
  }
}

export async function getElectionById(electionId: string): Promise<ElectionDoc | null> {
  const database = requireDb();
  try {
    const snap = await getDoc(doc(database, 'elections', electionId));
    return snap.exists() ? (snap.data() as ElectionDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `elections/${electionId}`, auth?.currentUser);
  }
}

export async function createElection(
  input: CreateElectionInput,
  creatorName = 'Organizer'
): Promise<ElectionDoc> {
  const database = requireDb();
  const uid = auth?.currentUser?.uid;
  if (!uid) throw new Error('Please sign in to create an election.');

  const ref = doc(collection(database, 'elections'));
  const payload = {
    id: ref.id,
    title: input.title.trim().slice(0, 120),
    shortDescription: (input.shortDescription ?? '').trim().slice(0, 240),
    description: input.description.trim().slice(0, 2000),
    organization: input.organization.trim().slice(0, 120),
    category: input.category,
    electionTier: input.electionTier ?? 'normal',
    isFeatured: Boolean(input.isFeatured),
    isImportant: Boolean(input.isImportant),
    importanceTag: input.importanceTag ?? (input.electionTier === 'main' ? 'hot' : 'none'),
    creatorUID: uid,
    creatorName: creatorName.trim().slice(0, 80) || 'Organizer',
    status: input.status ?? 'draft',
    visibility: input.visibility,
    resultsVisibility: input.resultsVisibility,
    selectionMode: input.selectionMode,
    maxSelections: input.selectionMode === 'single' ? 1 : Math.max(1, Math.min(20, input.maxSelections)),
    rules: (input.rules ?? '').trim().slice(0, 2000),
    startAt: new Date(input.startAt).toISOString(),
    endAt: new Date(input.endAt).toISOString(),
    bannerURL: (input.bannerURL ?? '').trim().slice(0, 500),
    totalVotes: 0,
    candidateCount: 0,
    eligibleCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    const created = await getDoc(ref);
    return created.data() as ElectionDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `elections/${ref.id}`, auth?.currentUser);
  }
}

export async function updateElectionStatus(
  electionId: string,
  status: Extract<ElectionStatus, 'draft' | 'published' | 'paused' | 'closed' | 'cancelled' | 'archived'>
): Promise<void> {
  const database = requireDb();
  try {
    await updateDoc(doc(database, 'elections', electionId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `elections/${electionId}`, auth?.currentUser);
  }
}

export async function updateElectionHighlight(
  electionId: string,
  patch: {
    electionTier: ElectionTier;
    isFeatured: boolean;
    isImportant: boolean;
    importanceTag: ElectionImportanceTag;
  }
): Promise<void> {
  const database = requireDb();
  try {
    await updateDoc(doc(database, 'elections', electionId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `elections/${electionId}`, auth?.currentUser);
  }
}

export async function deleteDraftElection(electionId: string): Promise<void> {
  const database = requireDb();
  try {
    await deleteDoc(doc(database, 'elections', electionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `elections/${electionId}`, auth?.currentUser);
  }
}

export async function incrementCandidateCount(electionId: string, delta: number): Promise<void> {
  const database = requireDb();
  try {
    await updateDoc(doc(database, 'elections', electionId), {
      candidateCount: increment(delta),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `elections/${electionId}`, auth?.currentUser);
  }
}

export async function listParticipants(electionId: string): Promise<EligibleParticipantDoc[]> {
  const database = requireDb();
  try {
    const snap = await getDocs(
      query(collection(database, 'elections', electionId, 'participants'), limit(200))
    );
    return snap.docs.map((d) => d.data() as EligibleParticipantDoc);
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.LIST,
      `elections/${electionId}/participants`,
      auth?.currentUser
    );
  }
}

export async function addParticipant(
  electionId: string,
  identifier: string,
  displayName = ''
): Promise<EligibleParticipantDoc> {
  const database = requireDb();
  const uid = auth?.currentUser?.uid;
  if (!uid) throw new Error('Please sign in first.');

  const ref = doc(collection(database, 'elections', electionId, 'participants'));
  const payload = {
    id: ref.id,
    electionId,
    identifier: identifier.trim().toLowerCase().slice(0, 160),
    displayName: displayName.trim().slice(0, 80),
    status: 'eligible' as const,
    addedBy: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    const created = await getDoc(ref);
    return created.data() as EligibleParticipantDoc;
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `elections/${electionId}/participants/${ref.id}`,
      auth?.currentUser
    );
  }
}

export async function removeParticipant(electionId: string, participantId: string): Promise<void> {
  const database = requireDb();
  try {
    await deleteDoc(doc(database, 'elections', electionId, 'participants', participantId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `elections/${electionId}/participants/${participantId}`,
      auth?.currentUser
    );
  }
}

/**
 * Optional server-authoritative publish via Cloud Functions when deployed.
 */
export async function callPublishElection(electionId: string): Promise<{ id: string; status: string }> {
  if (!functions) {
    throw new Error('Firebase Cloud Functions is not configured.');
  }
  try {
    const fn = httpsCallable<{ electionId: string }, { ok: true; data: { id: string; status: string } }>(
      functions,
      'publishElection'
    );
    const res = await fn({ electionId });
    return res.data.data;
  } catch (error) {
    throw new Error(mapFunctionsErrorMessage(error));
  }
}
