import {
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut as firebaseSignOut,
  type ConfirmationResult,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { mapAuthErrorMessage } from '../lib/firestoreErrors';
import { normalizePhoneNumber, validateOtpCode, validatePhoneNumber } from '../utils/validation';

let recaptchaVerifier: RecaptchaVerifier | null = null;
let confirmationResult: ConfirmationResult | null = null;

function requireAuthInstance() {
  if (!isFirebaseConfigured() || !auth) {
    throw new Error(
      'Firebase Authentication is not configured. Check your environment variables or firebase-applet-config.json.'
    );
  }
  return auth;
}

export function clearRecaptcha(): void {
  if (recaptchaVerifier) {
    try {
      recaptchaVerifier.clear();
    } catch {
      // Ignore cleanup errors when DOM element is already removed
    }
    recaptchaVerifier = null;
  }
}

export function resetPendingConfirmation(): void {
  confirmationResult = null;
}

export function getOrCreateRecaptcha(containerId = 'recaptcha-container'): RecaptchaVerifier {
  const authInst = requireAuthInstance();
  clearRecaptcha();
  recaptchaVerifier = new RecaptchaVerifier(authInst, containerId, {
    size: 'normal',
  });
  return recaptchaVerifier;
}

export async function requestPhoneOtp(
  rawPhone: string,
  countryCode = '+91',
  containerId = 'recaptcha-container'
): Promise<{ phoneNumber: string }> {
  const authInst = requireAuthInstance();
  const normalized = normalizePhoneNumber(rawPhone, countryCode);
  const check = validatePhoneNumber(normalized);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid mobile number.');
  }

  try {
    const verifier = getOrCreateRecaptcha(containerId);
    confirmationResult = await signInWithPhoneNumber(authInst, normalized, verifier);
    return { phoneNumber: normalized };
  } catch (error) {
    clearRecaptcha();
    throw new Error(mapAuthErrorMessage(error));
  }
}

export async function confirmPhoneOtp(otpCode: string): Promise<FirebaseUser> {
  const check = validateOtpCode(otpCode);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid verification code.');
  }
  if (!confirmationResult) {
    throw new Error('Your OTP session has expired or was cleared. Please request a new code.');
  }

  try {
    const credential = await confirmationResult.confirm(otpCode.trim());
    confirmationResult = null;
    clearRecaptcha();
    return credential.user;
  } catch (error) {
    throw new Error(mapAuthErrorMessage(error));
  }
}

export async function signInWithGooglePopup(): Promise<FirebaseUser> {
  const authInst = requireAuthInstance();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    const credential = await signInWithPopup(authInst, provider);
    return credential.user;
  } catch (error) {
    throw new Error(mapAuthErrorMessage(error));
  }
}

export async function signOutUser(): Promise<void> {
  confirmationResult = null;
  clearRecaptcha();
  if (!auth) return;
  await firebaseSignOut(auth);
}
