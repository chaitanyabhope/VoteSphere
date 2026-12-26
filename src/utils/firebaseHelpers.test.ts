import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFirestoreErrorInfo,
  mapAuthErrorMessage,
  mapFirestoreErrorMessage,
  mapFunctionsErrorMessage,
  OperationType,
} from '../lib/firestoreErrors';
import { participationDocumentId } from '../types/firebase';
import { normalizePhoneNumber, validateOtpCode, validatePhoneNumber } from './validation';

describe('VoteSphere Firebase helpers', () => {
  it('maps Firebase Auth error codes to clear user-facing messages', () => {
    assert.match(mapAuthErrorMessage({ code: 'auth/invalid-phone-number' }), /valid phone number/i);
    assert.match(mapAuthErrorMessage({ code: 'auth/invalid-verification-code' }), /incorrect/i);
    assert.match(mapAuthErrorMessage({ code: 'auth/code-expired' }), /expired/i);
    assert.match(mapAuthErrorMessage({ code: 'auth/quota-exceeded' }), /quota/i);
    assert.match(mapAuthErrorMessage({ code: 'auth/network-request-failed' }), /network/i);
    assert.match(mapAuthErrorMessage({ code: 'auth/operation-not-allowed' }), /Firebase Console/i);
    assert.match(mapAuthErrorMessage({ code: 'auth/unauthorized-domain' }), /Authorized domains/i);
  });

  it('maps Firestore and Cloud Functions error codes cleanly', () => {
    assert.match(mapFirestoreErrorMessage({ code: 'permission-denied' }), /permission/i);
    assert.match(mapFirestoreErrorMessage({ code: 'failed-precondition' }), /index/i);
    assert.match(
      mapFunctionsErrorMessage({ code: 'functions/not-found' }),
      /not deployed yet/i
    );
    assert.match(
      mapFirestoreErrorMessage(
        new Error('Quota exceeded for Free daily read units'),
        'demo-proj',
        'demo-db'
      ),
      /openUpgradeDialog=true/
    );
  });

  it('builds structured Firestore error payloads with auth context', () => {
    const info = buildFirestoreErrorInfo(
      new Error('Missing or insufficient permissions'),
      OperationType.UPDATE,
      'elections/el-1',
      { uid: 'u-123', email: 'voter@example.com', emailVerified: true }
    );
    assert.equal(info.operationType, OperationType.UPDATE);
    assert.equal(info.path, 'elections/el-1');
    assert.equal(info.authInfo.userId, 'u-123');
    assert.equal(info.authInfo.emailVerified, true);
  });

  it('creates deterministic participation document IDs without ballot choice data', () => {
    assert.equal(participationDocumentId('election-1', 'voter-abc'), 'election-1_voter-abc');
  });

  it('normalizes and validates default +91 mobile numbers and 6-digit OTPs', () => {
    assert.equal(normalizePhoneNumber('98765 43210'), '+919876543210');
    assert.equal(normalizePhoneNumber('+1 415 555 0100'), '+14155550100');
    assert.equal(validatePhoneNumber('+919876543210').valid, true);
    assert.equal(validatePhoneNumber('123').valid, false);
    assert.equal(validateOtpCode('123456').valid, true);
    assert.equal(validateOtpCode('12ab56').valid, false);
  });
});
