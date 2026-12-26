/**
 * VoteSphere Firestore Security Rules Test Suite (Firebase Emulator Suite)
 *
 * Run against local Firestore emulator once @firebase/rules-unit-testing is installed:
 *   firebase emulators:exec --only firestore "npx tsx --test firestore.rules.test.ts"
 */
import { describe, it, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  collection,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

const PROJECT_ID = 'votesphere-rules-test';

let testEnv: RulesTestEnvironment;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  });
});

after(async () => {
  await testEnv?.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users', 'alice'), {
      uid: 'alice',
      fullName: 'Alice Voter',
      email: 'alice@example.com',
      phoneNumber: '+919876543210',
      preferredLanguage: 'en',
      accountStatus: 'active',
      roles: ['voter', 'creator'],
      profileCompleted: true,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    await setDoc(doc(db, 'elections', 'el-1'), {
      id: 'el-1',
      title: 'Campus Council Election',
      description: 'Annual student council ballot.',
      organization: 'VoteSphere University',
      category: 'campus',
      creatorUID: 'alice',
      status: 'active',
      visibility: 'public',
      resultsVisibility: 'after_close',
      selectionMode: 'single',
      maxSelections: 1,
      startAt: '2026-01-01T00:00:00Z',
      endAt: '2026-12-31T23:59:59Z',
      totalVotes: 0,
      candidateCount: 1,
      eligibleCount: 0,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    await setDoc(doc(db, 'elections', 'el-closed'), {
      id: 'el-closed',
      title: 'Completed Election',
      description: 'Already finished election.',
      organization: 'VoteSphere University',
      category: 'campus',
      creatorUID: 'alice',
      status: 'closed',
      visibility: 'public',
      resultsVisibility: 'after_close',
      selectionMode: 'single',
      maxSelections: 1,
      startAt: '2025-01-01T00:00:00Z',
      endAt: '2025-01-02T00:00:00Z',
      totalVotes: 12,
      candidateCount: 2,
      eligibleCount: 20,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
  });
});

describe('Dirty Dozen Firestore Security Tests', () => {
  it('1. rejects self-assigned superAdmin role on profile create', async () => {
    const db = testEnv.authenticatedContext('eve', { email: 'eve@example.com', email_verified: true }).firestore();
    await assertFails(
      setDoc(doc(db, 'users', 'eve'), {
        uid: 'eve',
        fullName: 'Eve Attacker',
        preferredLanguage: 'en',
        accountStatus: 'active',
        roles: ['voter', 'superAdmin'],
        profileCompleted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('2. rejects shadow field injection on profile update', async () => {
    const db = testEnv.authenticatedContext('alice', { email: 'alice@example.com', email_verified: true }).firestore();
    await assertFails(
      updateDoc(doc(db, 'users', 'alice'), {
        fullName: 'Alice Renamed',
        isAdmin: true,
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('3. rejects unverified spoofed admin email claim on auditLogs', async () => {
    const db = testEnv.authenticatedContext('spoof', {
      email: 'chaitanyabhope03@gmail.com',
      email_verified: false,
    }).firestore();
    await assertFails(getDocs(query(collection(db, 'auditLogs'))));
  });

  it('4. blocks direct client read and write to protectedBallots', async () => {
    const db = testEnv.authenticatedContext('alice', { email: 'alice@example.com', email_verified: true }).firestore();
    await assertFails(getDoc(doc(db, 'protectedBallots', 'ballot-1')));
    await assertFails(
      setDoc(doc(db, 'protectedBallots', 'ballot-1'), {
        electionId: 'el-1',
        voterUID: 'alice',
        candidateIds: ['c1'],
        recordedAt: serverTimestamp(),
      })
    );
  });

  it('5. blocks direct client write to electionParticipation', async () => {
    const db = testEnv.authenticatedContext('alice', { email: 'alice@example.com', email_verified: true }).firestore();
    await assertFails(
      setDoc(doc(db, 'electionParticipation', 'el-1_alice'), {
        electionId: 'el-1',
        voterUID: 'alice',
        electionTitle: 'Campus Council Election',
        status: 'submitted',
        receiptRef: 'fake-ref',
        participatedAt: serverTimestamp(),
      })
    );
  });

  it('6. blocks cross-user PII profile read', async () => {
    const db = testEnv.authenticatedContext('bob', { email: 'bob@example.com', email_verified: true }).firestore();
    await assertFails(getDoc(doc(db, 'users', 'alice')));
  });

  it('7. blocks non-admin list query on users collection', async () => {
    const db = testEnv.authenticatedContext('bob', { email: 'bob@example.com', email_verified: true }).firestore();
    await assertFails(getDocs(collection(db, 'users')));
  });

  it('8. blocks creator from forging totalVotes counter', async () => {
    const db = testEnv.authenticatedContext('alice', { email: 'alice@example.com', email_verified: true }).firestore();
    await assertFails(
      updateDoc(doc(db, 'elections', 'el-1'), {
        totalVotes: 99999,
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('9. blocks creator from reopening a closed election', async () => {
    const db = testEnv.authenticatedContext('alice', { email: 'alice@example.com', email_verified: true }).firestore();
    await assertFails(
      updateDoc(doc(db, 'elections', 'el-closed'), {
        status: 'active',
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('10. blocks non-creator from creating a candidate under another user election', async () => {
    const db = testEnv.authenticatedContext('bob', { email: 'bob@example.com', email_verified: true }).firestore();
    await assertFails(
      setDoc(doc(db, 'candidates', 'c-hijack'), {
        id: 'c-hijack',
        electionId: 'el-1',
        name: 'Hijacked Candidate',
        displayOrder: 2,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('11. blocks invitation creation with plaintext non-SHA256 accessCodeHash', async () => {
    const db = testEnv.authenticatedContext('alice', { email: 'alice@example.com', email_verified: true }).firestore();
    await assertFails(
      setDoc(doc(db, 'invitations', 'inv-bad'), {
        id: 'inv-bad',
        electionId: 'el-1',
        creatorUID: 'alice',
        label: 'Plaintext Code',
        accessCodeHash: 'SECRET123',
        maxUses: 10,
        usedCount: 0,
        status: 'active',
        expiresAt: '2026-12-31T23:59:59Z',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('12. blocks invalid doc ID and client-forged createdAt timestamp', async () => {
    const db = testEnv.authenticatedContext('alice', { email: 'alice@example.com', email_verified: true }).firestore();
    await assertFails(
      setDoc(doc(db, 'elections', 'bad!id$with@symbols'), {
        id: 'bad!id$with@symbols',
        title: 'Bad Election',
        description: 'Desc',
        organization: 'Org',
        category: 'campus',
        creatorUID: 'alice',
        status: 'draft',
        visibility: 'public',
        resultsVisibility: 'after_close',
        selectionMode: 'single',
        maxSelections: 1,
        startAt: '2026-01-01T00:00:00Z',
        endAt: '2026-01-02T00:00:00Z',
        totalVotes: 0,
        candidateCount: 0,
        eligibleCount: 0,
        createdAt: Timestamp.fromMillis(1000),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('allows owner to read own profile and allows public read of active public election', async () => {
    const aliceDb = testEnv.authenticatedContext('alice', { email: 'alice@example.com', email_verified: true }).firestore();
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(aliceDb, 'users', 'alice')));
    await assertSucceeds(getDoc(doc(anonDb, 'elections', 'el-1')));
  });
});
