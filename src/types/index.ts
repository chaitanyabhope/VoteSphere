export type UserRole = 'voter' | 'organizer' | 'admin' | 'super_admin';

export type AccountStatus = 'pending_verification' | 'active' | 'suspended' | 'deactivated';

export interface User {
  uid: string;
  displayName: string;
  phoneNumber: string;
  email?: string;
  photoURL?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  createdAt: string;
  updatedAt: string;
}

export type ElectionCategory =
  | 'education'
  | 'corporate'
  | 'community'
  | 'housing_society'
  | 'organization'
  | 'clubs_associations'
  | 'general_polls'
  | 'other';

export type ElectionType = 'single_choice' | 'multiple_choice' | 'ranked_choice' | 'referendum';

export type ElectionAccessType = 'public' | 'private_invite' | 'access_key';

export type ElectionLifecycleState = 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled';

export type ElectionStatus =
  | 'Draft'
  | 'Scheduled'
  | 'Upcoming'
  | 'Live'
  | 'Completed'
  | 'Cancelled';

export interface Election {
  id: string;
  title: string;
  description: string;
  category: ElectionCategory;
  organizationName: string;
  creatorId: string;
  electionType: ElectionType;
  accessType: ElectionAccessType;
  accessKeyHash?: string;
  startAt: string;
  endAt: string;
  status: ElectionLifecycleState;
  candidateIds: string[];
  eligibleVoterCount?: number;
  isFeatured?: boolean;
  isDemoData?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Candidate {
  id: string;
  electionId: string;
  name: string;
  roleTitle?: string;
  description: string;
  photoURL?: string;
  manifesto: string;
  createdAt: string;
}

/**
 * Preliminary frontend type definition only.
 * NEVER store a voter's identity directly inside a publicly readable ballot record.
 * Actual encrypted/protected ballot records and server-authoritative write logic
 * will be implemented in backend Cloud Functions in a later phase.
 */
export interface Vote {
  id: string;
  electionId: string;
  encryptedOrProtectedBallotReference: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'election' | 'participation' | 'system' | 'security';
  isDemoData?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  category: 'election' | 'reminder' | 'account';
  isDemoData?: boolean;
}

export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  code?: 'NOT_CONFIGURED' | 'VALIDATION_ERROR' | 'UNAUTHENTICATED' | 'FORBIDDEN' | 'NOT_FOUND' | 'UNKNOWN';
}

export type ThemeMode = 'light' | 'dark';

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
  duration?: number;
}
