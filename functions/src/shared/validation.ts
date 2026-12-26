import { createHash, randomBytes } from 'node:crypto';
import { HttpsError } from 'firebase-functions/v2/https';

export const ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function assertValidId(value: unknown, fieldName = 'id'): string {
  if (typeof value !== 'string' || !ID_REGEX.test(value)) {
    throw new HttpsError('invalid-argument', `Invalid ${fieldName}.`);
  }
  return value;
}

export function assertString(
  value: unknown,
  fieldName: string,
  minLen: number,
  maxLen: number
): string {
  if (typeof value !== 'string') {
    throw new HttpsError('invalid-argument', `${fieldName} must be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length < minLen || trimmed.length > maxLen) {
    throw new HttpsError(
      'invalid-argument',
      `${fieldName} must be between ${minLen} and ${maxLen} characters.`
    );
  }
  return trimmed;
}

export function optionalString(
  value: unknown,
  fieldName: string,
  maxLen: number
): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string' || value.trim().length > maxLen) {
    throw new HttpsError(
      'invalid-argument',
      `${fieldName} must be a string of at most ${maxLen} characters.`
    );
  }
  return value.trim();
}

export function assertEnum<T extends string>(
  value: unknown,
  fieldName: string,
  allowed: readonly T[]
): T {
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    throw new HttpsError(
      'invalid-argument',
      `Invalid ${fieldName}. Allowed values: ${allowed.join(', ')}.`
    );
  }
  return value as T;
}

export function assertIntRange(
  value: unknown,
  fieldName: string,
  min: number,
  max: number
): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new HttpsError(
      'invalid-argument',
      `${fieldName} must be an integer between ${min} and ${max}.`
    );
  }
  return value;
}

export function assertIsoDate(value: unknown, fieldName: string): string {
  if (typeof value !== 'string') {
    throw new HttpsError('invalid-argument', `${fieldName} must be an ISO date string.`);
  }
  const ms = Date.parse(value);
  if (Number.isNaN(ms)) {
    throw new HttpsError('invalid-argument', `${fieldName} is not a valid date.`);
  }
  return new Date(ms).toISOString();
}

export function sha256Hex(input: string): string {
  return createHash('sha256').update(input.trim().toUpperCase()).digest('hex');
}

export function generateAccessCode(): string {
  const raw = randomBytes(6).toString('hex').toUpperCase();
  return `VS-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}
