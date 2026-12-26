import type { ParticipationRecord, PlatformActivityItem } from '../types/platform';

export const DEMO_ACTIVITY_TIMELINE: PlatformActivityItem[] = [
  {
    id: 'act-1',
    type: 'joined',
    title: 'You joined a college election',
    description: 'Student Senate Executive Election 2027 was added to your demo participation list.',
    timestamp: '2 hours ago',
    relatedElectionId: 'el-campus-senate-2027',
  },
  {
    id: 'act-2',
    type: 'invitation',
    title: 'A new election invitation is available',
    description: 'Harborview Residency Society shared a private ballot preview (demo code: VS-HARBOR-2027).',
    timestamp: 'Yesterday',
    relatedElectionId: 'el-harborview-committee',
  },
  {
    id: 'act-3',
    type: 'results',
    title: 'Results were published for an election',
    description: 'Autumn Exhibition Theme & Curator 2026 illustrative results are now ready to review.',
    timestamp: '3 days ago',
    relatedElectionId: 'el-metro-lens-curator',
  },
  {
    id: 'act-4',
    type: 'created',
    title: 'Draft election schedule posted',
    description: 'Open Governance Standards Charter Vote timeline was added to My Elections.',
    timestamp: '1 week ago',
    relatedElectionId: 'el-civic-standards-org',
  },
];

/**
 * Strict privacy design:
 * Records show participation status and dates ONLY — never which candidate was selected.
 */
export const DEMO_PARTICIPATIONS: ParticipationRecord[] = [
  {
    id: 'part-1',
    electionId: 'el-uni-alumni-board',
    electionTitle: 'University Alumni Advisory Board 2027',
    organization: 'Westfield State University Alumni',
    participationDate: 'Dec 21, 2026',
    electionStatus: 'Active',
    resultsAvailable: false,
  },
  {
    id: 'part-2',
    electionId: 'el-metro-lens-curator',
    electionTitle: 'Autumn Exhibition Theme & Curator 2026',
    organization: 'Metro Lens Collective',
    participationDate: 'Dec 09, 2026',
    electionStatus: 'Completed',
    resultsAvailable: true,
  },
  {
    id: 'part-3',
    electionId: 'el-greenway-park-2026',
    electionTitle: 'Riverbend Greenway Coordinator Ballot',
    organization: 'Riverbend Neighborhood Coalition',
    participationDate: 'Nov 29, 2026',
    electionStatus: 'Completed',
    resultsAvailable: true,
  },
  {
    id: 'part-4',
    electionId: 'el-custom-cohort-showcase',
    electionTitle: 'Annual Cohort Demo Day Track Vote',
    organization: 'Open Makers Fellowship',
    participationDate: 'Nov 10, 2026',
    electionStatus: 'Completed',
    resultsAvailable: true,
  },
];
