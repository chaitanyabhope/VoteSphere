import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateParticipationRate,
  generateDemoInvitationCode,
  validateCandidateForm,
  validateWizardStep,
} from './wizardValidation.ts';
import type { ElectionWizardDraft } from '../types/prompt3.ts';

function makeValidDraft(): ElectionWizardDraft {
  return {
    title: 'Annual Council Election 2027',
    category: 'College',
    organization: 'Northbridge Institute',
    description: 'Annual student governance election covering executive offices and welfare roles.',
    purpose: 'Elect transparent representatives for the academic year.',
    coverImageUrl: '',
    coverImageName: '',
    registrationStart: '2027-01-01',
    registrationEnd: '2027-01-10',
    votingStart: '2027-01-12',
    votingEnd: '2027-01-20',
    resultsOption: 'manual-after-close',
    resultsPublishDate: '2027-01-22',
    accessType: 'Public',
    invitationCodePrefix: 'VS',
    generatedDemoCode: 'VS-DEMO27',
    requireCodePerParticipant: false,
    votingMode: 'single-choice',
    maxSelections: 1,
    allowAbstain: true,
    showLiveTurnout: true,
    shuffleCandidates: false,
    requireReviewBeforeSubmit: true,
    eligibilityMode: 'everyone',
    eligibilityDescription: 'All active cohort members.',
    manualParticipants: [],
    csvPreviewName: '',
  };
}

test('validateWizardStep accepts valid step 1 and rejects short title/description', () => {
  const valid = makeValidDraft();
  assert.deepEqual(validateWizardStep(1, valid), {});

  const invalid = { ...valid, title: 'Hi', description: 'Too short', organization: '' };
  const errs = validateWizardStep(1, invalid);
  assert.ok(errs.title);
  assert.ok(errs.description);
  assert.ok(errs.organization);
});

test('validateWizardStep enforces logical schedule date ordering', () => {
  const bad = {
    ...makeValidDraft(),
    registrationStart: '2027-01-15',
    registrationEnd: '2027-01-10',
    votingStart: '2027-01-08',
    votingEnd: '2027-01-08',
  };
  const errs = validateWizardStep(2, bad);
  assert.ok(errs.registrationEnd);
  assert.ok(errs.votingStart);
  assert.ok(errs.votingEnd);
});

test('validateWizardStep requires scheduled results date when selected', () => {
  const bad = {
    ...makeValidDraft(),
    resultsOption: 'scheduled-date' as const,
    resultsPublishDate: '2027-01-15',
  };
  const errs = validateWizardStep(2, bad);
  assert.ok(errs.resultsPublishDate);
});

test('validateWizardStep validates private invitation code and multi-choice max selections', () => {
  const badPrivate = { ...makeValidDraft(), accessType: 'Private' as const, generatedDemoCode: '' };
  assert.ok(validateWizardStep(3, badPrivate).generatedDemoCode);

  const badMulti = { ...makeValidDraft(), votingMode: 'multiple-choice' as const, maxSelections: 1 };
  assert.ok(validateWizardStep(4, badMulti).maxSelections);

  const goodMulti = { ...makeValidDraft(), votingMode: 'multiple-choice' as const, maxSelections: 3 };
  assert.deepEqual(validateWizardStep(4, goodMulti), {});
});

test('generateDemoInvitationCode formats clean uppercase prefix and suffix', () => {
  const code = generateDemoInvitationCode('vs campus!');
  assert.match(code, /^VSCAMP-[A-Z0-9]{6}$/);
});

test('calculateParticipationRate handles zero eligible and caps at 100', () => {
  assert.equal(calculateParticipationRate(10, 0), 0);
  assert.equal(calculateParticipationRate(1420, 1850), 76.8);
  assert.equal(calculateParticipationRate(120, 100), 100);
});

test('validateCandidateForm validates required fields and optional URL', () => {
  assert.deepEqual(
    validateCandidateForm({
      fullName: 'Meera Iyer',
      position: 'President',
      shortBio: 'Campus sustainability advocate.',
      vision: 'Accessible green campus.',
      socialLink: 'https://example.org/meera',
    }),
    {}
  );

  const errs = validateCandidateForm({
    fullName: '',
    position: '',
    shortBio: 'short',
    vision: '',
    socialLink: 'invalid-url',
  });
  assert.ok(errs.fullName);
  assert.ok(errs.position);
  assert.ok(errs.shortBio);
  assert.ok(errs.vision);
  assert.ok(errs.socialLink);
});
