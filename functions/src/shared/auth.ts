import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';
import { adminDb } from './firebase';

export const FUNCTIONS_REGION = process.env.FUNCTIONS_REGION || 'asia-south1';

export interface ApiResponse<T = unknown> {
  ok: true;
  data: T;
}

export function ok<T>(data: T): ApiResponse<T> {
  return { ok: true, data };
}

export function requireAuth(request: CallableRequest): string {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new HttpsError('unauthenticated', 'Authentication is required to perform this action.');
  }
  return uid;
}

export async function isSuperAdmin(uid: string, request?: CallableRequest): Promise<boolean> {
  if (request?.auth?.token?.superAdmin === true) {
    return true;
  }
  const adminSnap = await adminDb.collection('admins').doc(uid).get();
  return adminSnap.exists;
}

export async function requireSuperAdmin(request: CallableRequest): Promise<string> {
  const uid = requireAuth(request);
  const allowed = await isSuperAdmin(uid, request);
  if (!allowed) {
    throw new HttpsError('permission-denied', 'Super Admin privileges are required.');
  }
  return uid;
}

export async function requireNotSuspended(uid: string): Promise<void> {
  const userSnap = await adminDb.collection('users').doc(uid).get();
  if (userSnap.exists && userSnap.data()?.accountStatus === 'suspended') {
    throw new HttpsError('permission-denied', 'This account has been suspended.');
  }
}

export async function requireElectionOwnerOrAdmin(
  electionId: string,
  uid: string,
  request?: CallableRequest
): Promise<FirebaseFirestore.DocumentData> {
  const ref = adminDb.collection('elections').doc(electionId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Election not found.');
  }
  const data = snap.data()!;
  if (data.creatorUID !== uid && !(await isSuperAdmin(uid, request))) {
    throw new HttpsError('permission-denied', 'Only the election creator or a Super Admin can manage this election.');
  }
  return data;
}
