import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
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
import type {
  AccountStatus,
  AuditLogDoc,
  ElectionDoc,
  ModerationReportDoc,
  PlatformSettingsDoc,
  UserProfileDoc,
} from '../types/firebase';

function requireDb() {
  if (!db) throw new Error('Firestore is not configured.');
  return db;
}

export async function adminListUsers(maxCount = 100): Promise<UserProfileDoc[]> {
  const database = requireDb();
  try {
    const snap = await getDocs(query(collection(database, 'users'), limit(maxCount)));
    return snap.docs.map((d) => d.data() as UserProfileDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users', auth?.currentUser);
  }
}

export async function adminListAllElections(maxCount = 100): Promise<ElectionDoc[]> {
  const database = requireDb();
  try {
    const snap = await getDocs(query(collection(database, 'elections'), limit(maxCount)));
    return snap.docs.map((d) => d.data() as ElectionDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'elections', auth?.currentUser);
  }
}

export async function adminListReports(maxCount = 100): Promise<ModerationReportDoc[]> {
  const database = requireDb();
  try {
    const snap = await getDocs(query(collection(database, 'moderationReports'), limit(maxCount)));
    return snap.docs.map((d) => d.data() as ModerationReportDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'moderationReports', auth?.currentUser);
  }
}

export async function adminListAuditLogs(maxCount = 100): Promise<AuditLogDoc[]> {
  const database = requireDb();
  try {
    const snap = await getDocs(query(collection(database, 'auditLogs'), limit(maxCount)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLogDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs', auth?.currentUser);
  }
}

export async function adminUpdateUserStatus(userId: string, status: AccountStatus): Promise<void> {
  const database = requireDb();
  try {
    await updateDoc(doc(database, 'users', userId), {
      accountStatus: status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`, auth?.currentUser);
  }
}

export async function adminUpdateElectionStatus(
  electionId: string,
  status: ElectionDoc['status']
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

export async function adminGetPlatformSettings(): Promise<PlatformSettingsDoc | null> {
  const database = requireDb();
  try {
    const snap = await getDoc(doc(database, 'platformSettings', 'global'));
    return snap.exists() ? (snap.data() as PlatformSettingsDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'platformSettings/global', auth?.currentUser);
  }
}

export async function adminSavePlatformSettings(
  settings: Omit<PlatformSettingsDoc, 'updatedBy' | 'updatedAt'>
): Promise<void> {
  const database = requireDb();
  const uid = auth?.currentUser?.uid;
  if (!uid) throw new Error('Super Admin authentication required.');
  try {
    await setDoc(doc(database, 'platformSettings', 'global'), {
      maintenanceMode: Boolean(settings.maintenanceMode),
      allowNewElections: Boolean(settings.allowNewElections),
      maxCandidatesPerElection: Math.max(2, Math.min(200, Math.trunc(settings.maxCandidatesPerElection))),
      requireAdminApproval: Boolean(settings.requireAdminApproval),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'platformSettings/global', auth?.currentUser);
  }
}

export async function callPublishElectionResults(electionId: string): Promise<void> {
  if (!functions) throw new Error('Firebase Cloud Functions is not configured.');
  try {
    const fn = httpsCallable<{ electionId: string }, unknown>(functions, 'publishElectionResults');
    await fn({ electionId });
  } catch (error) {
    throw new Error(mapFunctionsErrorMessage(error));
  }
}
