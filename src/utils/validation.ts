/**
 * Pure validation helpers for forms across VoteSphere.
 * All authentication and contact flows validate strictly before attempting actions.
 * Note: Aadhaar numbers and Aadhaar OTPs are intentionally never accepted or collected.
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function normalizePhoneNumber(raw: string, countryCode = '+91'): string {
  const trimmed = raw.trim().replace(/[\s()-]/g, '');
  if (!trimmed) return '';
  if (trimmed.startsWith('+')) {
    return trimmed;
  }
  const digitsOnly = trimmed.replace(/\D/g, '');
  const prefix = countryCode.startsWith('+') ? countryCode : `+${countryCode}`;
  return `${prefix}${digitsOnly}`;
}

export function validatePhoneNumber(raw: string): ValidationResult {
  const cleaned = raw.trim().replace(/[\s()-]/g, '');
  if (!cleaned) {
    return { valid: false, error: 'Please enter your mobile number.' };
  }
  if (!/^\+?\d+$/.test(cleaned)) {
    return { valid: false, error: 'Mobile number may only contain digits and an optional leading +.' };
  }
  const digits = cleaned.replace(/^\+/, '');
  if (digits.length < 10 || digits.length > 15) {
    return { valid: false, error: 'Enter a valid mobile number between 10 and 15 digits.' };
  }
  return { valid: true };
}

export function validateOtpCode(otp: string): ValidationResult {
  const cleaned = otp.trim();
  if (!cleaned) {
    return { valid: false, error: 'Please enter the 6-digit verification code.' };
  }
  if (!/^\d{6}$/.test(cleaned)) {
    return { valid: false, error: 'Verification code must be exactly 6 numeric digits.' };
  }
  return { valid: true };
}

export function validateDisplayName(name: string): ValidationResult {
  const trimmed = name.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your full name.' };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: 'Name must be at least 2 characters long.' };
  }
  if (trimmed.length > 80) {
    return { valid: false, error: 'Name must be 80 characters or fewer.' };
  }
  return { valid: true };
}

export function validateEmail(email: string, required = false): ValidationResult {
  const trimmed = email.trim();
  if (!trimmed) {
    return required ? { valid: false, error: 'Please enter your email address.' } : { valid: true };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  return { valid: true };
}

export function validateContactMessage(message: string): ValidationResult {
  const trimmed = message.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a message.' };
  }
  if (trimmed.length < 12) {
    return { valid: false, error: 'Message should be at least 12 characters long.' };
  }
  return { valid: true };
}

export function validateElectionDraftDates(startAt: string, endAt: string): ValidationResult {
  if (!startAt || !endAt) {
    return { valid: false, error: 'Both start and end dates are required.' };
  }
  const startMs = Date.parse(startAt);
  const endMs = Date.parse(endAt);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return { valid: false, error: 'Enter valid start and end dates.' };
  }
  if (endMs <= startMs) {
    return { valid: false, error: 'End date must be after the start date.' };
  }
  return { valid: true };
}
