import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizePhoneNumber,
  validateDisplayName,
  validateElectionDraftDates,
  validateEmail,
  validateOtpCode,
  validatePhoneNumber,
} from './validation';

test('validatePhoneNumber checks length and characters', () => {
  assert.equal(validatePhoneNumber('').valid, false);
  assert.equal(validatePhoneNumber('12345').valid, false);
  assert.equal(validatePhoneNumber('98765abcde').valid, false);
  assert.equal(validatePhoneNumber('+91 98765 43210').valid, true);
  assert.equal(validatePhoneNumber('9876543210').valid, true);
});

test('normalizePhoneNumber prepends country code cleanly', () => {
  assert.equal(normalizePhoneNumber('98765 43210', '+91'), '+919876543210');
  assert.equal(normalizePhoneNumber('+1 (555) 010-2030', '+91'), '+15550102030');
});

test('validateOtpCode requires exactly 6 digits', () => {
  assert.equal(validateOtpCode('').valid, false);
  assert.equal(validateOtpCode('12345').valid, false);
  assert.equal(validateOtpCode('12345a').valid, false);
  assert.equal(validateOtpCode('482910').valid, true);
});

test('validateEmail respects required flag', () => {
  assert.equal(validateEmail('', false).valid, true);
  assert.equal(validateEmail('', true).valid, false);
  assert.equal(validateEmail('not-an-email', true).valid, false);
  assert.equal(validateEmail('name@votesphere.example', true).valid, true);
});

test('validateDisplayName and validateElectionDraftDates enforce invariants', () => {
  assert.equal(validateDisplayName('A').valid, false);
  assert.equal(validateDisplayName('Ananya').valid, true);
  assert.equal(validateElectionDraftDates('2026-06-20', '2026-06-10').valid, false);
  assert.equal(validateElectionDraftDates('2026-06-10', '2026-06-20').valid, true);
});
