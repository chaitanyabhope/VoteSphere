export type PlatformCategory =
  | 'College'
  | 'University'
  | 'Company'
  | 'Organization'
  | 'Housing Society'
  | 'Club'
  | 'Community'
  | 'Public Poll'
  | 'Custom';

export type ElectionLifecycle = 'Active' | 'Upcoming' | 'Completed';
export type ElectionVisibility = 'Public' | 'Private';
export type UserElectionRole = 'Creator' | 'Participant' | 'Eligible';

export interface ElectionTimelineEvent {
  label: 'Created' | 'Registration started' | 'Voting started' | 'Voting ends' | 'Results published';
  date: string;
  completed: boolean;
  description: string;
}

export interface PlatformElection {
  id: string;
  title: string;
  organization: string;
  category: PlatformCategory;
  status: ElectionLifecycle;
  visibility: ElectionVisibility;
  shortDescription: string;
  description: string;
  eligibility: string;
  instructions: string[];
  rules: string[];
  candidateIds: string[];
  participantCount: number;
  startDate: string;
  endDate: string;
  createdAt: string;
  resultsPublished: boolean;
  /** Clearly marked local demo invitation code (never real security) */
  demoInvitationCode?: string;
  userRole?: UserElectionRole;
  userParticipated?: boolean;
  participationDate?: string;
  recommended?: boolean;
  timeline: ElectionTimelineEvent[];
}

export interface PlatformCandidate {
  id: string;
  electionId: string;
  fullName: string;
  position: string;
  organization: string;
  avatarColor: string;
  shortBio: string;
  biography: string;
  experience: string[];
  vision: string;
  mission: string;
  priorities: string[];
}

export interface PlatformUser {
  id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  joinedDate: string;
  accountType: string;
  organization: string;
  bio: string;
}

export type NotificationCategory = 'Elections' | 'Invitations' | 'Results' | 'System';

export interface PlatformNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  relatedElectionId?: string;
}

export interface PlatformActivityItem {
  id: string;
  type: 'joined' | 'invitation' | 'results' | 'created' | 'reminder';
  title: string;
  description: string;
  timestamp: string;
  relatedElectionId?: string;
}

/**
 * Privacy invariant:
 * Voting history records strictly track whether the user participated.
 * Ballot selections or chosen candidate IDs must NEVER be stored here.
 */
export interface ParticipationRecord {
  id: string;
  electionId: string;
  electionTitle: string;
  organization: string;
  participationDate: string;
  electionStatus: ElectionLifecycle;
  resultsAvailable: boolean;
}

export interface CandidateResultRow {
  candidateId: string;
  candidateName: string;
  position: string;
  votes: number;
  percentage: number;
}

export interface ElectionResult {
  electionId: string;
  electionTitle: string;
  organization: string;
  category: PlatformCategory;
  status: 'Completed';
  totalParticipants: number;
  totalValidVotes: number;
  publishedDate: string;
  winnerCandidateId: string;
  winnerName: string;
  winnerPosition: string;
  rows: CandidateResultRow[];
}

export type ExploreSortOption =
  | 'recently-added'
  | 'ending-soon'
  | 'most-participants'
  | 'alphabetical';

export type ExploreStatusFilter = 'All' | 'Active' | 'Upcoming' | 'Completed' | 'Public' | 'Private';

export type PlatformLanguage = 'English' | 'Hindi' | 'Marathi';

export interface DemoSettings {
  language: PlatformLanguage;
  emailAlerts: boolean;
  electionReminders: boolean;
  invitationAlerts: boolean;
  resultAnnouncements: boolean;
  compactCards: boolean;
  showDemoWatermark: boolean;
  twoFactorPlaceholder: boolean;
}
