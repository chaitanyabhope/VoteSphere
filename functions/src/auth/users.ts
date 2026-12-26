import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { adminDb, serverTimestamp } from '../shared/firebase';
import { FUNCTIONS_REGION, ok, requireAuth, requireNotSuspended, isSuperAdmin } from '../shared/auth';
import { assertEnum, assertString, optionalString, assertValidId } from '../shared/validation';
import { writeAuditLog } from '../shared/audit';

const LANGUAGES = ['en', 'hi', 'mr', 'ta', 'te'] as const;

export const createUserProfile = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const data = (request.data ?? {}) as Record<string, unknown>;
  const fullName = assertString(data.fullName ?? request.auth?.token.name ?? 'VoteSphere Member', 'fullName', 1, 80);
  const preferredLanguage = data.preferredLanguage
    ? assertEnum(data.preferredLanguage, 'preferredLanguage', LANGUAGES)
    : 'en';
  const organization = optionalString(data.organization, 'organization', 120);
  const bio = optionalString(data.bio, 'bio', 400);
  const phoneNumber = optionalString(data.phoneNumber ?? request.auth?.token.phone_number, 'phoneNumber', 20);
  const email = optionalString(data.email ?? request.auth?.token.email, 'email', 160);
  const photoURL = optionalString(data.photoURL ?? request.auth?.token.picture, 'photoURL', 500);

  const userRef = adminDb.collection('users').doc(uid);
  const existing = await userRef.get();
  if (existing.exists) {
    return ok(existing.data());
  }

  const profile = {
    uid,
    fullName,
    ...(phoneNumber ? { phoneNumber } : {}),
    ...(email ? { email } : {}),
    ...(photoURL ? { photoURL } : {}),
    ...(organization ? { organization } : {}),
    ...(bio ? { bio } : {}),
    preferredLanguage,
    emailNotifications: true,
    accountStatus: 'active',
    roles: ['voter'],
    profileCompleted: Boolean(fullName && fullName.length >= 2),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await userRef.set(profile);
  await writeAuditLog({
    action: 'user.profile_created',
    actorUID: uid,
    targetType: 'user',
    targetId: uid,
    summary: 'Initial user profile created.',
  });

  const created = await userRef.get();
  return ok(created.data());
});

export const updateUserProfile = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  await requireNotSuspended(uid);
  const data = (request.data ?? {}) as Record<string, unknown>;

  const updates: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (data.fullName !== undefined) {
    updates.fullName = assertString(data.fullName, 'fullName', 2, 80);
  }
  if (data.organization !== undefined) {
    updates.organization = optionalString(data.organization, 'organization', 120) ?? '';
  }
  if (data.bio !== undefined) {
    updates.bio = optionalString(data.bio, 'bio', 400) ?? '';
  }
  if (data.preferredLanguage !== undefined) {
    updates.preferredLanguage = assertEnum(data.preferredLanguage, 'preferredLanguage', LANGUAGES);
  }
  if (data.emailNotifications !== undefined) {
    if (typeof data.emailNotifications !== 'boolean') {
      throw new HttpsError('invalid-argument', 'emailNotifications must be a boolean.');
    }
    updates.emailNotifications = data.emailNotifications;
  }
  if (data.profileCompleted !== undefined) {
    if (typeof data.profileCompleted !== 'boolean') {
      throw new HttpsError('invalid-argument', 'profileCompleted must be a boolean.');
    }
    updates.profileCompleted = data.profileCompleted;
  }

  const userRef = adminDb.collection('users').doc(uid);
  await userRef.update(updates);
  const snap = await userRef.get();
  return ok(snap.data());
});

export const getUserProfile = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const requestedUid = request.data?.uid ? assertValidId(request.data.uid, 'uid') : uid;

  if (requestedUid !== uid && !(await isSuperAdmin(uid, request))) {
    throw new HttpsError('permission-denied', 'You can only read your own profile.');
  }

  const snap = await adminDb.collection('users').doc(requestedUid).get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'User profile not found.');
  }
  return ok(snap.data());
});
