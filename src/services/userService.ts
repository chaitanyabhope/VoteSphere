import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import type { PreferredLanguage, UserProfileDoc } from '../types/firebase';

export const BOOTSTRAP_ADMIN_EMAIL = 'chaitanyabhope03@gmail.com';

function requireDb() {
  if (!db) {
    throw new Error('Firestore is not configured.');
  }
  return db;
}

export async function getUserProfile(uid: string): Promise<UserProfileDoc | null> {
  const database = requireDb();
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(database, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfileDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path, auth?.currentUser);
  }
}

export async function ensureUserProfile(
  user: FirebaseUser,
  overrides?: { fullName?: string; email?: string; phoneNumber?: string }
): Promise<UserProfileDoc> {
  const existing = await getUserProfile(user.uid);
  if (existing) {
    return existing;
  }

  const database = requireDb();
  const fullName = (
    overrides?.fullName?.trim() ||
    user.displayName?.trim() ||
    (user.phoneNumber ? 'VoteSphere Voter' : 'VoteSphere Member')
  ).slice(0, 80);

  const email = (overrides?.email?.trim() || user.email || '').slice(0, 160);
  const phoneNumber = (overrides?.phoneNumber?.trim() || user.phoneNumber || '').slice(0, 20);
  const photoURL = (user.photoURL || '').slice(0, 500);

  const payload = {
    uid: user.uid,
    fullName,
    ...(phoneNumber ? { phoneNumber } : {}),
    ...(email ? { email } : {}),
    ...(photoURL ? { photoURL } : {}),
    preferredLanguage: 'en' as PreferredLanguage,
    emailNotifications: true,
    accountStatus: 'active' as const,
    roles: ['voter'] as const,
    profileCompleted: fullName.length >= 2 && Boolean(user.displayName || overrides?.fullName),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(database, 'users', user.uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}`, auth?.currentUser);
  }

  return (await getUserProfile(user.uid)) ?? {
    ...payload,
    roles: ['voter'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function updateUserProfile(
  uid: string,
  updates: {
    fullName?: string;
    organization?: string;
    bio?: string;
    email?: string;
    phoneNumber?: string;
    preferredLanguage?: PreferredLanguage;
    emailNotifications?: boolean;
    profileCompleted?: boolean;
  }
): Promise<UserProfileDoc> {
  const database = requireDb();
  const safeUpdates: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.fullName !== undefined) {
    safeUpdates.fullName = updates.fullName.trim().slice(0, 80);
  }
  if (updates.organization !== undefined) {
    safeUpdates.organization = updates.organization.trim().slice(0, 120);
  }
  if (updates.bio !== undefined) {
    safeUpdates.bio = updates.bio.trim().slice(0, 400);
  }
  if (updates.email !== undefined) {
    safeUpdates.email = updates.email.trim().slice(0, 160);
  }
  if (updates.phoneNumber !== undefined) {
    safeUpdates.phoneNumber = updates.phoneNumber.trim().slice(0, 20);
  }
  if (updates.preferredLanguage !== undefined) {
    safeUpdates.preferredLanguage = updates.preferredLanguage;
  }
  if (updates.emailNotifications !== undefined) {
    safeUpdates.emailNotifications = updates.emailNotifications;
  }
  if (updates.profileCompleted !== undefined) {
    safeUpdates.profileCompleted = updates.profileCompleted;
  }

  try {
    await updateDoc(doc(database, 'users', uid), safeUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`, auth?.currentUser);
  }

  const fresh = await getUserProfile(uid);
  if (!fresh) {
    throw new Error('Unable to reload updated profile.');
  }
  return fresh;
}

export async function checkIsSuperAdmin(user: FirebaseUser | null): Promise<boolean> {
  if (!user) return false;
  if (user.emailVerified && user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) {
    return true;
  }
  if (!db) return false;
  try {
    const adminDoc = await getDoc(doc(db, 'admins', user.uid));
    return adminDoc.exists();
  } catch {
    return false;
  }
}
