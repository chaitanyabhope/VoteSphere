import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import type { CandidateDoc } from '../types/firebase';

function requireDb() {
  if (!db) throw new Error('Firestore is not configured.');
  return db;
}

export async function listCandidatesForElection(electionId: string): Promise<CandidateDoc[]> {
  const database = requireDb();
  try {
    const q = query(
      collection(database, 'candidates'),
      where('electionId', '==', electionId),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as CandidateDoc)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'candidates', auth?.currentUser);
  }
}

export async function addCandidate(input: {
  electionId: string;
  name: string;
  role?: string;
  department?: string;
  manifesto?: string;
  photoURL?: string;
  displayOrder: number;
}): Promise<CandidateDoc> {
  const database = requireDb();
  const ref = doc(collection(database, 'candidates'));
  const payload = {
    id: ref.id,
    electionId: input.electionId,
    name: input.name.trim().slice(0, 80),
    role: (input.role ?? '').trim().slice(0, 100),
    department: (input.department ?? '').trim().slice(0, 100),
    manifesto: (input.manifesto ?? '').trim().slice(0, 2000),
    photoURL: (input.photoURL ?? '').trim().slice(0, 500),
    displayOrder: Math.max(0, Math.min(500, Math.trunc(input.displayOrder))),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    const created = await getDoc(ref);
    return created.data() as CandidateDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `candidates/${ref.id}`, auth?.currentUser);
  }
}

export async function updateCandidate(
  candidateId: string,
  updates: Partial<Pick<CandidateDoc, 'name' | 'role' | 'department' | 'manifesto' | 'photoURL' | 'displayOrder'>>
): Promise<void> {
  const database = requireDb();
  const safeUpdates: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.name !== undefined) safeUpdates.name = updates.name.trim().slice(0, 80);
  if (updates.role !== undefined) safeUpdates.role = updates.role.trim().slice(0, 100);
  if (updates.department !== undefined) safeUpdates.department = updates.department.trim().slice(0, 100);
  if (updates.manifesto !== undefined) safeUpdates.manifesto = updates.manifesto.trim().slice(0, 2000);
  if (updates.photoURL !== undefined) safeUpdates.photoURL = updates.photoURL.trim().slice(0, 500);
  if (updates.displayOrder !== undefined) {
    safeUpdates.displayOrder = Math.max(0, Math.min(500, Math.trunc(updates.displayOrder)));
  }

  try {
    await updateDoc(doc(database, 'candidates', candidateId), safeUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `candidates/${candidateId}`, auth?.currentUser);
  }
}

export async function deleteCandidate(candidateId: string): Promise<void> {
  const database = requireDb();
  try {
    await deleteDoc(doc(database, 'candidates', candidateId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `candidates/${candidateId}`, auth?.currentUser);
  }
}
