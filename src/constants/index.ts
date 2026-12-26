import type { ElectionCategory, ElectionType, ElectionAccessType } from '../types';
import heroBallotImg from '../assets/images/hero_digital_ballot_1798275174622.jpg';
import electionHallImg from '../assets/images/election_hall_modern_1798275175185.jpg';
import trustGlassImg from '../assets/images/trust_glass_layers_1798275173913.jpg';
import coordinatorAvatarImg from '../assets/images/avatar_coordinator_1798275175815.jpg';

export const APP_INFO = {
  name: 'VoteSphere',
  tagline: 'Your Voice. Your Vote. Your Future.',
  description:
    'A modern digital platform for creating, managing, and participating in elections with transparent administration, secure voting workflows, and accessible user experiences.',
  copyrightYear: 2026,
  contactEmail: 'hello@votesphere.example',
  supportNote: 'Demo placeholder contact — backend mail handling is not yet connected.',
} as const;

export const VISUAL_ASSETS = {
  heroBallot: heroBallotImg,
  electionHall: electionHallImg,
  trustGlass: trustGlassImg,
  coordinatorAvatar: coordinatorAvatarImg,
} as const;

export const ELECTION_CATEGORIES: Array<{
  id: ElectionCategory;
  label: string;
  shortDescription: string;
}> = [
  {
    id: 'education',
    label: 'Education',
    shortDescription: 'Student councils, senate seats, faculty committees, and academic boards.',
  },
  {
    id: 'corporate',
    label: 'Corporate',
    shortDescription: 'Board resolutions, shareholder proxies, and employee representative polls.',
  },
  {
    id: 'community',
    label: 'Community',
    shortDescription: 'Neighborhood initiatives, volunteer leads, and local budget priorities.',
  },
  {
    id: 'housing_society',
    label: 'Housing Society',
    shortDescription: 'Managing committee elections, resident bylaws, and maintenance votes.',
  },
  {
    id: 'organization',
    label: 'Organization',
    shortDescription: 'Non-profit trustees, trade chapters, and member governance decisions.',
  },
  {
    id: 'clubs_associations',
    label: 'Clubs and Associations',
    shortDescription: 'Sports clubs, alumni networks, hobby guilds, and event committees.',
  },
  {
    id: 'general_polls',
    label: 'General Polls',
    shortDescription: 'Structured feedback polls, scheduling choices, and team preferences.',
  },
  {
    id: 'other',
    label: 'Other',
    shortDescription: 'Custom election formats tailored for independent groups and collectives.',
  },
];

export const CATEGORY_LABELS: Record<ElectionCategory, string> = ELECTION_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item.label;
    return acc;
  },
  {} as Record<ElectionCategory, string>
);

export const ELECTION_TYPE_LABELS: Record<ElectionType, string> = {
  single_choice: 'Single Choice',
  multiple_choice: 'Multiple Choice',
  ranked_choice: 'Ranked Choice',
  referendum: 'Yes / No Resolution',
};

export const ACCESS_TYPE_LABELS: Record<ElectionAccessType, string> = {
  public: 'Public',
  private_invite: 'Invite Only',
  access_key: 'Access Key',
};

export const ROUTES = {
  home: '/',
  explore: '/explore',
  electionDetails: '/election/:electionId',
  about: '/about',
  contact: '/contact',
  privacy: '/privacy',
  terms: '/terms',
  login: '/login',
  register: '/register',
  verifyOtp: '/verify-otp',
  dashboard: '/dashboard',
  myElections: '/my-elections',
  myVotes: '/my-votes',
  createElection: '/create-election',
  notifications: '/notifications',
  profile: '/profile',
  settings: '/settings',
  admin: '/admin',
} as const;

export const PUBLIC_NAV_ITEMS = [
  { label: 'Explore Elections', path: ROUTES.explore },
  { label: 'How It Works', path: '/#how-it-works' },
  { label: 'About', path: ROUTES.about },
  { label: 'Contact', path: ROUTES.contact },
] as const;

export const USER_NAV_ITEMS = [
  { label: 'Dashboard', path: ROUTES.dashboard, icon: 'LayoutDashboard' },
  { label: 'Explore Elections', path: ROUTES.explore, icon: 'Compass' },
  { label: 'My Elections', path: ROUTES.myElections, icon: 'FolderKanban' },
  { label: 'My Votes', path: ROUTES.myVotes, icon: 'CheckSquare' },
  { label: 'Create Election', path: ROUTES.createElection, icon: 'PlusCircle' },
  { label: 'Notifications', path: ROUTES.notifications, icon: 'Bell' },
  { label: 'Profile', path: ROUTES.profile, icon: 'User' },
  { label: 'Settings', path: ROUTES.settings, icon: 'Settings' },
] as const;

export const ADMIN_NAV_ITEMS = [
  { label: 'Admin Overview', section: 'overview', icon: 'Shield' },
  { label: 'Manage Elections', section: 'elections', icon: 'Vote' },
  { label: 'Manage Users', section: 'users', icon: 'Users' },
  { label: 'Featured Elections', section: 'featured', icon: 'Star' },
  { label: 'Reports', section: 'reports', icon: 'BarChart3' },
  { label: 'Platform Settings', section: 'settings', icon: 'SlidersHorizontal' },
  { label: 'Audit Logs', section: 'audit', icon: 'FileText' },
] as const;
