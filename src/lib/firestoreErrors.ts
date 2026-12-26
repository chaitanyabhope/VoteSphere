import { FirebaseError } from 'firebase/app';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface AuthUserSnapshot {
  uid?: string | null;
  email?: string | null;
  emailVerified?: boolean | null;
  isAnonymous?: boolean | null;
  tenantId?: string | null;
  providerData?: Array<{ providerId?: string | null; email?: string | null }>;
}

/**
 * Throws a structured JSON error payload for Firestore failures,
 * capturing operation context and current auth identity without leaking secrets.
 */
export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  currentUser?: AuthUserSnapshot | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId ?? null,
          email: provider.email ?? null,
        })) ?? [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  currentUser?: AuthUserSnapshot | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path, currentUser);
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function extractFirebaseCode(error: unknown): string {
  if (error instanceof FirebaseError) {
    return error.code;
  }
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === 'string') return code;
  }
  return '';
}

export function mapAuthErrorMessage(error: unknown): string {
  const code = extractFirebaseCode(error);
  switch (code) {
    case 'auth/invalid-phone-number':
      return 'Please enter a valid phone number in international format (for example, +919876543210).';
    case 'auth/missing-phone-number':
      return 'Please enter your mobile number before requesting a verification code.';
    case 'auth/invalid-verification-code':
      return 'That verification code is incorrect. Please check the 6 digits and try again.';
    case 'auth/code-expired':
    case 'auth/session-expired':
      return 'Your verification code has expired. Please request a new OTP.';
    case 'auth/too-many-requests':
      return 'Too many attempts were made. Please wait a few minutes before trying again.';
    case 'auth/quota-exceeded':
      return 'SMS verification quota has been exceeded for this Firebase project. Try again later or use a configured test number.';
    case 'auth/captcha-check-failed':
      return 'reCAPTCHA verification failed. Please reload the page and complete the check again.';
    case 'auth/network-request-failed':
      return 'Network error while reaching Firebase Authentication. Check your connection and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console. Enable Phone Authentication (or Google Sign-In) under Authentication → Sign-in method.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing authentication.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in provider.';
    case 'auth/user-disabled':
      return 'This account has been suspended. Please contact your platform administrator.';
    case 'auth/invalid-app-credential':
      return 'Firebase app verification failed. Confirm reCAPTCHA and authorized domains in Firebase Console.';
    case 'auth/missing-verification-code':
      return 'Enter the 6-digit verification code sent to your phone.';
    case 'auth/internal-error':
      return 'Firebase Authentication encountered a temporary error. Please try again.';
    default:
      if (error instanceof Error && error.message) {
        return error.message;
      }
      return 'Authentication could not be completed. Please try again.';
  }
}

export function mapFirestoreErrorMessage(
  error: unknown,
  projectId?: string,
  databaseId?: string
): string {
  const code = extractFirebaseCode(error);
  const message = error instanceof Error ? error.message : String(error);

  const lowerMsg = message.toLowerCase();
  if (lowerMsg.includes('free daily') && lowerMsg.includes('quota')) {
    const link =
      projectId && databaseId
        ? ` Check usage at https://console.firebase.google.com/project/${projectId}/firestore/databases/${databaseId}/data?openUpgradeDialog=true`
        : '';
    return `Daily Firestore free-tier quota exceeded. Quotas reset daily at midnight Pacific.${link}`;
  }

  switch (code) {
    case 'permission-denied':
      return 'You do not have permission to perform this action.';
    case 'unavailable':
      return 'Firestore is temporarily unreachable. Check your network and try again.';
    case 'failed-precondition':
      return 'This query requires a Firestore index or precondition that is not deployed yet.';
    case 'not-found':
      return 'The requested record could not be found.';
    case 'already-exists':
      return 'A record with this identifier already exists.';
    case 'resource-exhausted':
      return 'Service quota has been exceeded. Please try again later.';
    case 'unauthenticated':
      return 'Please sign in to continue.';
    default:
      return message || 'A database error occurred. Please try again.';
  }
}

export function mapFunctionsErrorMessage(error: unknown): string {
  const code = extractFirebaseCode(error);
  const message = error instanceof Error ? error.message : String(error);

  if (
    code === 'functions/not-found' ||
    code === 'functions/unavailable' ||
    message.includes('CORS') ||
    message.includes('internal')
  ) {
    if (code === 'functions/not-found') {
      return 'This Cloud Function is not deployed yet. Deploy the functions/ package to a billing-enabled (Blaze) Firebase project to enable server-verified execution.';
    }
  }

  switch (code) {
    case 'functions/unauthenticated':
      return 'Please sign in before performing this action.';
    case 'functions/permission-denied':
      return message || 'You do not have permission to run this action.';
    case 'functions/invalid-argument':
      return message || 'Please check the submitted fields and try again.';
    case 'functions/failed-precondition':
      return message || 'This action cannot be completed in the current state.';
    case 'functions/already-exists':
      return message || 'This action has already been completed.';
    case 'functions/deadline-exceeded':
      return 'The server request timed out. Please try again.';
    case 'functions/resource-exhausted':
      return 'Too many requests. Please wait a moment and try again.';
    default:
      return message || 'The backend function could not be completed.';
  }
}
