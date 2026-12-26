import type { PlatformNotification } from '../types/platform';

export const INITIAL_DEMO_NOTIFICATIONS: PlatformNotification[] = [
  {
    id: 'notif-1',
    category: 'Invitations',
    title: 'You have been invited to an election',
    message:
      'Harborview Residency Society invited eligible members to Managing Committee Annual Ballot. Demo code: VS-HARBOR-2027.',
    timestamp: '15 mins ago',
    read: false,
    relatedElectionId: 'el-harborview-committee',
  },
  {
    id: 'notif-2',
    category: 'Elections',
    title: 'An election is now open',
    message:
      'Student Senate Executive Election 2027 is open for preview. Review candidate profiles and election rules.',
    timestamp: '2 hours ago',
    read: false,
    relatedElectionId: 'el-campus-senate-2027',
  },
  {
    id: 'notif-3',
    category: 'Elections',
    title: 'An election is ending soon',
    message:
      'Campus Coding Guild Leads 2027 is scheduled to close on Jan 08, 2027. Check the timeline details.',
    timestamp: 'Yesterday',
    read: false,
    relatedElectionId: 'el-tech-guild-leads',
  },
  {
    id: 'notif-4',
    category: 'Results',
    title: 'Results have been published',
    message:
      'Illustrative demo results for Autumn Exhibition Theme & Curator 2026 are now available in the Results center.',
    timestamp: '3 days ago',
    read: true,
    relatedElectionId: 'el-metro-lens-curator',
  },
  {
    id: 'notif-5',
    category: 'System',
    title: 'Prompt 2 frontend preview active',
    message:
      'All profile edits, notifications, and invitation checks run locally in React state with sample demo data.',
    timestamp: '1 week ago',
    read: true,
  },
  {
    id: 'notif-6',
    category: 'Invitations',
    title: 'Upcoming private workplace election',
    message:
      'Meridian Systems Employee Council Delegate Selection opens Jan 15, 2027 (demo code: VS-BOARD-2027).',
    timestamp: '1 week ago',
    read: true,
    relatedElectionId: 'el-meridian-council',
  },
];
