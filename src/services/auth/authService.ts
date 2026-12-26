import type { ServiceResult, User } from '../../types';
import { isFirebaseConfigured } from '../firebase/config';

/**
 * Auth Service Boundary (Part 1 Preparation)
 *
 * Planned future implementation: Firebase Phone Authentication (Mobile OTP)
 * with server-verified claims for administrative roles.
 *
 * Never simulate successful authentication or store fake session tokens in localStorage.
 */

export interface RequestOtpPayload {
  phoneNumber: string;
  displayName?: string;
  mode: 'login' | 'register';
}

export interface VerifyOtpPayload {
  phoneNumber: string;
  otpCode: string;
}

export async function requestPhoneOtp(_payload: RequestOtpPayload): Promise<ServiceResult<{ sent: boolean }>> {
  if (!isFirebaseConfigured()) {
    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      error:
        'Mobile OTP delivery is not connected yet. Firebase Phone Authentication will be integrated in Part 2.',
    };
  }

  return {
    ok: false,
    code: 'NOT_CONFIGURED',
    error: 'Phone OTP integration handler is reserved for Part 2.',
  };
}

export async function verifyPhoneOtp(_payload: VerifyOtpPayload): Promise<ServiceResult<User>> {
  if (!isFirebaseConfigured()) {
    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      error:
        'OTP verification cannot complete until Firebase Authentication is connected. No session has been created.',
    };
  }

  return {
    ok: false,
    code: 'NOT_CONFIGURED',
    error: 'OTP verification handler is reserved for Part 2.',
  };
}

export async function signOutCurrentUser(): Promise<ServiceResult<void>> {
  return {
    ok: false,
    code: 'UNAUTHENTICATED',
    error: 'No live Firebase session is active in Part 1 preview mode.',
  };
}
