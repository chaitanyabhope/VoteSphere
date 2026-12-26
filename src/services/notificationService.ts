import {
  collection,
  doc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import type { NotificationDoc } from '../types/firebase';

export async function listMyNotifications(userId: string): Promise<NotificationDoc[]> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as NotificationDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'notifications', auth?.currentUser);
  }
}

export async function markNotificationRead(notificationId: string, read = true): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      read,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`, auth?.currentUser);
  }
}

export async function deleteNotification(notificationId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'notifications', notificationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `notifications/${notificationId}`, auth?.currentUser);
  }
}
