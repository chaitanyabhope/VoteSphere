import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions } from '../lib/firebase';
import {
  handleFirestoreError,
  mapFunctionsErrorMessage,
  OperationType,
} from '../lib/firestoreErrors';
import type { InvitationDoc } from '../types/firebase';

export async function hashAccessCodeSha256(rawCode: string): Promise<string> {
  const normalized = rawCode.trim().toUpperCase();
  const data = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generatePlainInviteCode(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `VS-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

export async function listInvitationsForElection(
  electionId: string,
  creatorUID: string
): Promise<InvitationDoc[]> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    const q = query(
      collection(db, 'invitations'),
      where('electionId', '==', electionId),
      where('creatorUID', '==', creatorUID),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as InvitationDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'invitations', auth?.currentUser);
  }
}

/**
 * Stores ONLY the SHA-256 hash of the access code in Firestore.
 * Returns the plaintext code once so the organizer can share it immediately.
 */
export async function createInvitationRecord(input: {
  electionId: string;
  label: string;
  maxUses: number;
  expiresAt: string;
}): Promise<{ invitation: InvitationDoc; accessCode: string }> {
  if (!db || !auth?.currentUser) {
    throw new Error('Please sign in to create invitations.');
  }
  const accessCode = generatePlainInviteCode();
  const accessCodeHash = await hashAccessCodeSha256(accessCode);
  const ref = doc(collection(db, 'invitations'));

  const payload = {
    id: ref.id,
    electionId: input.electionId,
    creatorUID: auth.currentUser.uid,
    label: input.label.trim().slice(0, 80),
    accessCodeHash,
    maxUses: Math.max(1, Math.min(100000, Math.trunc(input.maxUses))),
    usedCount: 0,
    status: 'active' as const,
    expiresAt: new Date(input.expiresAt).toISOString(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    const snap = await getDoc(ref);
    return { invitation: snap.data() as InvitationDoc, accessCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `invitations/${ref.id}`, auth?.currentUser);
  }
}

export async function revokeInvitationRecord(invitationId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await updateDoc(doc(db, 'invitations', invitationId), {
      status: 'revoked',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `invitations/${invitationId}`, auth?.currentUser);
  }
}

export async function validateInvitationCode(accessCode: string): Promise<{
  valid: boolean;
  electionId: string;
  electionTitle: string;
  label: string;
}> {
  if (!functions) {
    throw new Error(
      'Invitation validation requires the deployed validateInvitation Cloud Function.'
    );
  }
  try {
    const fn = httpsCallable<
      { accessCode: string },
      { ok: true; data: { valid: boolean; electionId: string; electionTitle: string; label: string } }
    >(functions, 'validateInvitation');
    const res = await fn({ accessCode });
    return res.data.data;
  } catch (error) {
    throw new Error(mapFunctionsErrorMessage(error));
  }
}
