/**
 * Prompt 1 Illustrative Demo Data
 *
 * Strictly separated from UI presentation components.
 * All statistics, election previews, and categories below are sample/illustrative
 * placeholders for frontend demonstration only — no live database or backend exists yet.
 */

export interface DemoMetric {
  id: string;
  value: string;
  label: string;
  note: string;
}

export interface WorkflowStep {
  step: string;
  title: string;
  description: string;
  iconName: 'PlusCircle' | 'UserPlus' | 'Vote' | 'BarChart3';
}

export interface PlannedFeature {
  id: string;
  number: string;
  title: string;
  description: string;
  iconName:
    | 'PlusCircle'
    | 'ShieldCheck'
    | 'Lock'
    | 'Globe'
    | 'Users'
    | 'BarChart3'
    | 'Smartphone'
    | 'LayoutDashboard';
  stage: string;
}

export interface CategoryPreview {
  id: string;
  title: string;
  description: string;
  iconName:
    | 'GraduationCap'
    | 'Building2'
    | 'Home'
    | 'Users'
    | 'Megaphone'
    | 'SlidersHorizontal';
}

export interface FeaturedDemoElection {
  id: string;
  title: string;
  organization: string;
  category: string;
  status: 'Open' | 'Upcoming' | 'Closed';
  candidatesCount: number;
  closingDate: string;
  accessType: 'Invite Only' | 'Public' | 'Access Key';
  summary: string;
}

export const DEMO_HERO_STATS: DemoMetric[] = [
  {
    id: 'stat-elections',
    value: '1,240+',
    label: 'Elections modeled',
    note: 'Illustrative demo metric',
  },
  {
    id: 'stat-categories',
    value: '6',
    label: 'Community categories',
    note: 'Campus to civic polls',
  },
  {
    id: 'stat-ballots',
    value: '48,500+',
    label: 'Sample participant scale',
    note: 'Illustrative demo metric',
  },
];

export const HOW_IT_WORKS_STEPS: WorkflowStep[] = [
  {
    step: '01',
    title: 'Create an Election',
    description:
      'Set your title, voting dates, category, and ballot choices through a guided organizer setup flow.',
    iconName: 'PlusCircle',
  },
  {
    step: '02',
    title: 'Invite Participants',
    description:
      'Keep polls open to the public or restrict participation using invited member lists and private access keys.',
    iconName: 'UserPlus',
  },
  {
    step: '03',
    title: 'Cast Your Vote',
    description:
      'Eligible participants review candidate profiles and submit one protected ballot inside the active voting window.',
    iconName: 'Vote',
  },
  {
    step: '04',
    title: 'View Results',
    description:
      'Review clear, structured outcomes and participation summaries once the election closes and results are published.',
    iconName: 'BarChart3',
  },
];

export const PLANNED_FEATURES: PlannedFeature[] = [
  {
    id: 'feat-creation',
    number: '01',
    title: 'Easy Election Creation',
    description:
      'Structured wizard for titles, schedules, ballot types, and eligibility settings without technical overhead.',
    iconName: 'PlusCircle',
    stage: 'Planned · Prompt 3',
  },
  {
    id: 'feat-security',
    number: '02',
    title: 'Secure Voting Architecture',
    description:
      'Designed around verified eligibility, one-vote enforcement, and separating voter identity from ballot records.',
    iconName: 'ShieldCheck',
    stage: 'Planned · Prompt 4',
  },
  {
    id: 'feat-private',
    number: '03',
    title: 'Private Elections',
    description:
      'Restrict sensitive organizational votes using invitation lists or hashed access keys controlled server-side.',
    iconName: 'Lock',
    stage: 'Planned · Prompts 3–4',
  },
  {
    id: 'feat-public',
    number: '04',
    title: 'Public Elections',
    description:
      'Host open community polls and campus consultations discoverable from the public exploration hub.',
    iconName: 'Globe',
    stage: 'Planned · Prompt 2',
  },
  {
    id: 'feat-candidates',
    number: '05',
    title: 'Candidate Management',
    description:
      'Publish candidate biographies, roles, portraits, and concise manifestos so voters decide with context.',
    iconName: 'Users',
    stage: 'Planned · Prompt 3',
  },
  {
    id: 'feat-analytics',
    number: '06',
    title: 'Live Results and Analytics',
    description:
      'Clean participation charts and certified outcome summaries released after authorized election close.',
    iconName: 'BarChart3',
    stage: 'Planned · Prompts 2 & 4',
  },
  {
    id: 'feat-mobile',
    number: '07',
    title: 'Mobile-Friendly Experience',
    description:
      'Touch-friendly controls, responsive navigation, and accessible contrast across phones, tablets, and desktops.',
    iconName: 'Smartphone',
    stage: 'Foundation Ready',
  },
  {
    id: 'feat-dashboard',
    number: '08',
    title: 'Election Management Dashboard',
    description:
      'Dedicated workspaces for voters, organizers, and platform administrators to coordinate every stage clearly.',
    iconName: 'LayoutDashboard',
    stage: 'Planned · Prompts 2–3',
  },
];

export const ELECTION_CATEGORY_CARDS: CategoryPreview[] = [
  {
    id: 'cat-colleges',
    title: 'Colleges and Universities',
    description:
      'Student councils, academic senates, department representatives, and campus referendum votes.',
    iconName: 'GraduationCap',
  },
  {
    id: 'cat-companies',
    title: 'Companies and Organizations',
    description:
      'Board resolutions, employee council delegates, and internal leadership or policy polls.',
    iconName: 'Building2',
  },
  {
    id: 'cat-housing',
    title: 'Housing Societies',
    description:
      'Managing committee elections, resident bylaw approvals, and annual maintenance priorities.',
    iconName: 'Home',
  },
  {
    id: 'cat-clubs',
    title: 'Clubs and Communities',
    description:
      'Sports leagues, alumni guilds, volunteer networks, and neighborhood association leadership.',
    iconName: 'Users',
  },
  {
    id: 'cat-public',
    title: 'Public Polls',
    description:
      'Open feedback surveys, event scheduling choices, and community-wide preference consultations.',
    iconName: 'Megaphone',
  },
  {
    id: 'cat-custom',
    title: 'Custom Elections',
    description:
      'Flexible formats tailored for independent collectives, cohorts, and specialized governance rules.',
    iconName: 'SlidersHorizontal',
  },
];

export const FEATURED_DEMO_ELECTIONS: FeaturedDemoElection[] = [
  {
    id: 'demo-student-senate',
    title: 'Student Senate Executive Election 2027',
    organization: 'Northbridge Institute of Technology',
    category: 'Colleges and Universities',
    status: 'Open',
    candidatesCount: 6,
    closingDate: 'Jan 12, 2027',
    accessType: 'Invite Only',
    summary:
      'Sample election demonstrating executive officer selection with candidate manifestos and scheduled ballot closing.',
  },
  {
    id: 'demo-harborview-rwa',
    title: 'Managing Committee Annual Ballot',
    organization: 'Harborview Residency Society',
    category: 'Housing Societies',
    status: 'Open',
    candidatesCount: 5,
    closingDate: 'Jan 18, 2027',
    accessType: 'Access Key',
    summary:
      'Sample housing society election for resident representatives overseeing maintenance budgets and solar upgrades.',
  },
  {
    id: 'demo-civic-plaza-poll',
    title: 'Community Library Weekend Hours Poll',
    organization: 'Oakridge Civic Forum',
    category: 'Public Polls',
    status: 'Upcoming',
    candidatesCount: 3,
    closingDate: 'Feb 04, 2027',
    accessType: 'Public',
    summary:
      'Sample public consultation gathering resident preferences on weekend study room hours and outdoor seating.',
  },
  {
    id: 'demo-photo-guild-curator',
    title: 'Autumn Exhibition Theme & Curator',
    organization: 'Metro Lens Collective',
    category: 'Clubs and Communities',
    status: 'Closed',
    candidatesCount: 4,
    closingDate: 'Dec 15, 2026',
    accessType: 'Public',
    summary:
      'Sample completed election preview. No fabricated real-world vote tallies are displayed in Prompt 1.',
  },
];
