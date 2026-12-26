import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

if (getApps().length === 0) {
  initializeApp();
}

const databaseId = process.env.FIRESTORE_DATABASE_ID || '(default)';

export const adminDb =
  databaseId && databaseId !== '(default)'
    ? getFirestore(databaseId)
    : getFirestore();

export const adminAuth = getAuth();
export const serverTimestamp = () => FieldValue.serverTimestamp();
export { FieldValue };
