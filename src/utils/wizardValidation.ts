import type { ElectionWizardDraft } from '../types/prompt3';

export type WizardStepErrors = Record<string, string>;

export function validateWizardStep(step: number, draft: ElectionWizardDraft): WizardStepErrors {
  const errors: WizardStepErrors = {};

  if (step === 1) {
    if (!draft.title.trim() || draft.title.trim().length < 5) {
      errors.title = 'Enter an election title of at least 5 characters.';
    }
    if (!draft.organization.trim()) {
      errors.organization = 'Organization or group name is required.';
    }
    if (!draft.description.trim() || draft.description.trim().length < 20) {
      errors.description = 'Provide a clear description (at least 20 characters).';
    }
    if (!draft.purpose.trim()) {
      errors.purpose = 'Briefly describe the purpose of this election.';
    }
  }

  if (step === 2) {
    if (!draft.registrationStart) errors.registrationStart = 'Select a registration start date.';
    if (!draft.registrationEnd) errors.registrationEnd = 'Select a registration end date.';
    if (!draft.votingStart) errors.votingStart = 'Select a voting start date.';
    if (!draft.votingEnd) errors.votingEnd = 'Select a voting end date.';

    if (
      draft.registrationStart &&
      draft.registrationEnd &&
      draft.registrationEnd < draft.registrationStart
    ) {
      errors.registrationEnd = 'Registration end date cannot be before registration start date.';
    }

    if (
      draft.registrationEnd &&
      draft.votingStart &&
      draft.votingStart < draft.registrationEnd
    ) {
      errors.votingStart = 'Voting start date must be on or after registration end date.';
    }

    if (draft.votingStart && draft.votingEnd && draft.votingEnd <= draft.votingStart) {
      errors.votingEnd = 'Voting end date must be after the voting start date.';
    }

    if (draft.resultsOption === 'scheduled-date') {
      if (!draft.resultsPublishDate) {
        errors.resultsPublishDate = 'Select a scheduled results publication date.';
      } else if (draft.votingEnd && draft.resultsPublishDate < draft.votingEnd) {
        errors.resultsPublishDate = 'Results date must be on or after voting ends.';
      }
    }
  }

  if (step === 3) {
    if (
      (draft.accessType === 'Private' || draft.accessType === 'Unlisted') &&
      !draft.generatedDemoCode.trim()
    ) {
      errors.generatedDemoCode = 'Generate or enter a demo invitation code for restricted access.';
    }
  }

  if (step === 4) {
    if (draft.votingMode === 'multiple-choice') {
      if (!Number.isFinite(draft.maxSelections) || draft.maxSelections < 2 || draft.maxSelections > 10) {
        errors.maxSelections = 'Maximum selections must be between 2 and 10.';
      }
    }
  }

  if (step === 5) {
    if (!draft.eligibilityDescription.trim()) {
      errors.eligibilityDescription = 'Specify who is eligible to participate.';
    }
  }

  return errors;
}

export function generateDemoInvitationCode(prefix = 'VS'): string {
  const cleanPrefix =
    prefix
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6) || 'VS';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[(cleanPrefix.length * 7 + i * 11 + Math.floor(Math.random() * chars.length)) % chars.length];
  }
  return `${cleanPrefix}-${suffix}`;
}

export function calculateParticipationRate(participants: number, eligible: number): number {
  if (!Number.isFinite(participants) || !Number.isFinite(eligible) || eligible <= 0) return 0;
  return Math.min(100, Math.round((participants / eligible) * 1000) / 10);
}

export interface CandidateFormInput {
  fullName: string;
  position: string;
  shortBio: string;
  vision: string;
  socialLink?: string;
}

export function validateCandidateForm(input: CandidateFormInput): WizardStepErrors {
  const errors: WizardStepErrors = {};
  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Candidate name is required.';
  }
  if (!input.position.trim()) {
    errors.position = 'Position or role is required.';
  }
  if (!input.shortBio.trim() || input.shortBio.trim().length < 10) {
    errors.shortBio = 'Enter a brief summary (at least 10 characters).';
  }
  if (!input.vision.trim()) {
    errors.vision = 'Add a short vision statement.';
  }
  if (input.socialLink && input.socialLink.trim()) {
    const trimmed = input.socialLink.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      errors.socialLink = 'Optional link must start with https:// or http://';
    }
  }
  return errors;
}

export function buildInviteShareLink(code: string, electionId?: string): string {
  const base =
    typeof window !== 'undefined' && window.location.origin
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://votesphere.demo/';
  const params = new URLSearchParams();
  params.set('code', code);
  if (electionId) params.set('election', electionId);
  return `${base}#/invitation?${params.toString()}`;
}
