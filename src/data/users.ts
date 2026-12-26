import type { DemoSettings, PlatformUser } from '../types/platform';

export const DEMO_USER: PlatformUser = {
  id: 'VS-DEMO-1048',
  fullName: 'Ananya Deshmukh',
  email: 'ananya.demo@votesphere.example',
  mobileNumber: '+91 98XXX X4210',
  joinedDate: '2026-08-14',
  accountType: 'Verified Participant (Demo)',
  organization: 'Northbridge Institute of Technology',
  bio: 'Final-year Computer Science representative coordinating campus clubs and community initiatives. Placeholder profile used solely for Prompt 2 frontend previews.',
};

export const INITIAL_DEMO_SETTINGS: DemoSettings = {
  language: 'English',
  emailAlerts: true,
  electionReminders: true,
  invitationAlerts: true,
  resultAnnouncements: true,
  compactCards: false,
  showDemoWatermark: true,
  twoFactorPlaceholder: false,
};
