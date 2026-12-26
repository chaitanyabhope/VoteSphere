import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'voter' | 'creator' | 'superAdmin';
export type AccountStatus = 'active' | 'suspended' | 'pending';
export type PreferredLanguage = 'en' | 'hi' | 'mr' | 'ta' | 'te';

export interface UserProfileDoc {
  uid: string;
  fullName: string;
  phoneNumber?: string;
  email?: string;
  photoURL?: string;
  organization?: string;
  bio?: string;
  preferredLanguage: PreferredLanguage;
  emailNotifications?: boolean;
  accountStatus: AccountStatus;
  roles: UserRole[];
  profileCompleted: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export type ElectionCategory =
  | 'campus'
  | 'workplace'
  | 'community'
  | 'association'
  | 'nonprofit'
  | 'other';

export type ElectionStatus =
  | 'draft'
  | 'published'
  | 'active'
  | 'paused'
  | 'closed'
  | 'cancelled'
  | 'archived'
  | 'suspended';

export type ElectionVisibility = 'public' | 'private' | 'invite_only';
export type ResultsVisibility = 'after_close' | 'live' | 'admin_only';
export type SelectionMode = 'single' | 'multiple';
export type ElectionTier = 'main' | 'normal';
export type ElectionImportanceTag = 'hot' | 'official' | 'none';

export interface ElectionDoc {
  id: string;
  title: string;
  shortDescription?: string;
  description: string;
  organization: string;
  category: ElectionCategory;
  electionTier?: ElectionTier;
  isFeatured?: boolean;
  isImportant?: boolean;
  importanceTag?: ElectionImportanceTag;
  creatorUID: string;
  creatorName?: string;
  status: ElectionStatus;
  visibility: ElectionVisibility;
  resultsVisibility: ResultsVisibility;
  selectionMode: SelectionMode;
  maxSelections: number;
  rules?: string;
  startAt: string;
  endAt: string;
  bannerURL?: string;
  totalVotes: number;
  candidateCount: number;
  eligibleCount: number;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface CandidateDoc {
  id: string;
  electionId: string;
  name: string;
  role?: string;
  department?: string;
  manifesto?: string;
  photoURL?: string;
  displayOrder: number;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface EligibleParticipantDoc {
  id: string;
  electionId: string;
  identifier: string;
  displayName?: string;
  status: 'invited' | 'eligible' | 'revoked';
  addedBy: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface ElectionParticipationDoc {
  electionId: string;
  voterUID: string;
  electionTitle: string;
  status: 'submitted';
  receiptRef: string;
  participatedAt?: Timestamp | string;
}

export interface InvitationDoc {
  id: string;
  electionId: string;
  creatorUID: string;
  label: string;
  accessCodeHash: string;
  maxUses: number;
  usedCount: number;
  status: 'active' | 'revoked' | 'expired';
  expiresAt: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface NotificationDoc {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: 'election' | 'invitation' | 'result' | 'security' | 'system';
  read: boolean;
  link?: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface ElectionResultTally {
  candidateId: string;
  name: string;
  votes: number;
  percentage: number;
}

export interface ElectionResultDoc {
  electionId: string;
  status: 'preliminary' | 'published';
  visibility: ResultsVisibility;
  totalBallots: number;
  tallies: ElectionResultTally[];
  publishedAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface AuditLogDoc {
  id: string;
  action: string;
  actorUID: string;
  targetType: string;
  targetId: string;
  summary?: string;
  createdAt?: Timestamp | string;
}

export interface ModerationReportDoc {
  id: string;
  reporterUID: string;
  electionId: string;
  reason: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface PlatformSettingsDoc {
  maintenanceMode: boolean;
  allowNewElections: boolean;
  maxCandidatesPerElection: number;
  requireAdminApproval: boolean;
  updatedBy: string;
  updatedAt?: Timestamp | string;
}

export function participationDocumentId(electionId: string, voterUID: string): string {
  return `${electionId}_${voterUID}`;
}
