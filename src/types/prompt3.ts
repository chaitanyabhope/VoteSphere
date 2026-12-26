import type { PlatformCategory } from './platform';

export type ElectionLifecycleFull =
  | 'Draft'
  | 'Scheduled'
  | 'Registration Open'
  | 'Voting Open'
  | 'Voting Closed'
  | 'Results Published'
  | 'Archived'
  | 'Suspended';

export type ElectionAccessType = 'Public' | 'Private' | 'Unlisted';

export type VotingMode =
  | 'single-choice'
  | 'multiple-choice'
  | 'candidate-based'
  | 'yes-no';

export type ResultsPublicationOption =
  | 'manual-after-close'
  | 'auto-after-close'
  | 'scheduled-date';

export type EligibilityMode = 'everyone' | 'invite-only' | 'manual';

export interface ElectionWizardDraft {
  // Step 1: Basic Information
  title: string;
  category: PlatformCategory;
  organization: string;
  description: string;
  purpose: string;
  coverImageUrl: string;
  coverImageName: string;
  // Step 2: Schedule
  registrationStart: string;
  registrationEnd: string;
  votingStart: string;
  votingEnd: string;
  resultsOption: ResultsPublicationOption;
  resultsPublishDate: string;
  // Step 3: Type & Access
  accessType: ElectionAccessType;
  invitationCodePrefix: string;
  generatedDemoCode: string;
  requireCodePerParticipant: boolean;
  // Step 4: Voting Configuration
  votingMode: VotingMode;
  maxSelections: number;
  allowAbstain: boolean;
  showLiveTurnout: boolean;
  shuffleCandidates: boolean;
  requireReviewBeforeSubmit: boolean;
  // Step 5: Eligibility
  eligibilityMode: EligibilityMode;
  eligibilityDescription: string;
  manualParticipants: Array<{ id: string; fullName: string; contact: string }>;
  csvPreviewName: string;
}

export interface CreatorElectionRecord {
  id: string;
  title: string;
  organization: string;
  category: PlatformCategory;
  description: string;
  purpose: string;
  coverImageUrl?: string;
  status: ElectionLifecycleFull;
  accessType: ElectionAccessType;
  votingMode: VotingMode;
  maxSelections: number;
  registrationStart: string;
  registrationEnd: string;
  votingStart: string;
  votingEnd: string;
  resultsOption: ResultsPublicationOption;
  eligibilityMode: EligibilityMode;
  eligibilitySummary: string;
  eligibleCount: number;
  participantCount: number;
  candidateCount: number;
  demoInvitationCode?: string;
  createdAt: string;
  updatedAt: string;
  ownerName: string;
  approvedByAdmin: boolean;
  isDemoCreated?: boolean;
  allowAbstain: boolean;
  showLiveTurnout: boolean;
  shuffleCandidates: boolean;
}

export interface ManagedCandidate {
  id: string;
  electionId: string;
  fullName: string;
  position: string;
  organization: string;
  avatarColor: string;
  photoPreviewUrl?: string;
  shortBio: string;
  biography: string;
  vision: string;
  mission: string;
  manifesto: string;
  socialLink?: string;
  orderIndex: number;
}

export type ParticipantStatus = 'Invited' | 'Registered' | 'Participated' | 'Pending';

export interface ParticipantRecord {
  id: string;
  electionId: string;
  fullName: string;
  contact: string;
  contactType: 'email' | 'mobile';
  groupLabel: string;
  status: ParticipantStatus;
  invitedAt: string;
  registeredAt?: string;
}

export type InvitationStatus = 'Active' | 'Expired' | 'Revoked';

export interface InvitationRecord {
  id: string;
  electionId: string;
  code: string;
  label: string;
  expiryDate: string;
  maxUses: number;
  demoUsesCount: number;
  status: InvitationStatus;
  createdAt: string;
}

export type AdminUserAccountStatus = 'Active' | 'Pending Verification' | 'Suspended';
export type AdminUserAccountType = 'Voter' | 'Creator' | 'Organization';

export interface AdminUserRecord {
  id: string;
  fullName: string;
  contact: string;
  accountType: AdminUserAccountType;
  organization: string;
  joinedDate: string;
  status: AdminUserAccountStatus;
  electionsCreated: number;
  electionsParticipated: number;
}

export type ModerationReportStatus = 'Pending' | 'Under Review' | 'Resolved' | 'Dismissed';
export type ModerationReportCategory =
  | 'Misleading Information'
  | 'Eligibility Dispute'
  | 'Inappropriate Content'
  | 'Technical Issue'
  | 'Duplicate Listing';

export interface ModerationReport {
  id: string;
  category: ModerationReportCategory;
  electionId: string;
  electionTitle: string;
  reportedBy: string;
  submittedAt: string;
  status: ModerationReportStatus;
  summary: string;
  details: string;
  resolutionNote?: string;
}

export interface AdminPlatformSettings {
  platformName: string;
  platformTagline: string;
  logoPreviewUrl: string;
  publicElectionsEnabled: boolean;
  newRegistrationsEnabled: boolean;
  creatorSelfPublishDemo: boolean;
  emailNotificationsEnabled: boolean;
  moderationAlertsEnabled: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export interface ElectionTrendPoint {
  label: string;
  participants: number;
  cumulativePct: number;
}

export interface ElectionCandidateMetric {
  candidateId: string;
  candidateName: string;
  position: string;
  demoCount: number;
  percentage: number;
}
