import type { ServiceResult, User } from '../../types';
import {
  clearRecaptcha,
  confirmPhoneOtp,
  getOrCreateRecaptcha,
  requestPhoneOtp as requestFirebasePhoneOtp,
  resetPendingConfirmation,
  signInWithGooglePopup,
  signOutUser,
} from '../authService';

export {
  clearRecaptcha,
  getOrCreateRecaptcha,
  resetPendingConfirmation,
  signInWithGooglePopup,
  signOutUser,
};

export async function requestPhoneOtp(payload: {
  phoneNumber: string;
  displayName?: string;
  mode: 'login' | 'register';
}): Promise<ServiceResult<{ phoneNumber: string }>> {
  try {
    const res = await requestFirebasePhoneOtp(payload.phoneNumber);
    return { ok: true, data: res };
  } catch (err) {
    return {
      ok: false,
      code: 'UNKNOWN',
      error: err instanceof Error ? err.message : 'Unable to send OTP.',
    };
  }
}

export async function verifyPhoneOtp(payload: {
  phoneNumber: string;
  otpCode?: string;
  code?: string;
}): Promise<ServiceResult<User>> {
  try {
    const fbUser = await confirmPhoneOtp(payload.otpCode ?? payload.code ?? '');
    return {
      ok: true,
      data: {
        uid: fbUser.uid,
        displayName: fbUser.displayName || 'VoteSphere Voter',
        phoneNumber: fbUser.phoneNumber || payload.phoneNumber,
        email: fbUser.email || undefined,
        photoURL: fbUser.photoURL || undefined,
        role: 'voter',
        accountStatus: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    };
  } catch (err) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: err instanceof Error ? err.message : 'OTP verification failed.',
    };
  }
}
