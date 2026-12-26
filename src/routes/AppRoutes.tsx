import React, { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { HelpCircle, LogIn, UserPlus } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { UserAppLayout } from '../layouts/UserAppLayout';
import { PageSkeletonLoader } from '../components/feedback/SkeletonLoader';
import { LandingPage } from '../pages/landing/LandingPage';

// Public Prompt 1 routes
const HowItWorksPage = lazy(() =>
  import('../pages/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage }))
);
const FeaturesPage = lazy(() =>
  import('../pages/FeaturesPage').then((m) => ({ default: m.FeaturesPage }))
);
const AboutPage = lazy(() =>
  import('../pages/landing/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const LegalPage = lazy(() =>
  import('../pages/landing/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const StagePlaceholderPage = lazy(() =>
  import('../pages/StagePlaceholderPage').then((m) => ({ default: m.StagePlaceholderPage }))
);
const NotFoundPage = lazy(() =>
  import('../pages/errors/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

// Prompt 2 User Workspace routes
const DashboardPage = lazy(() =>
  import('../pages/app/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ExplorePage = lazy(() =>
  import('../pages/app/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);
const ElectionDetailsPage = lazy(() =>
  import('../pages/app/ElectionDetailsPage').then((m) => ({ default: m.ElectionDetailsPage }))
);
const CandidateProfilePage = lazy(() =>
  import('../pages/app/CandidateProfilePage').then((m) => ({ default: m.CandidateProfilePage }))
);
const VotePlaceholderPage = lazy(() =>
  import('../pages/app/VotePlaceholderPage').then((m) => ({ default: m.VotePlaceholderPage }))
);
const MyElectionsPage = lazy(() =>
  import('../pages/app/MyElectionsPage').then((m) => ({ default: m.MyElectionsPage }))
);
const MyVotesPage = lazy(() =>
  import('../pages/app/MyVotesPage').then((m) => ({ default: m.MyVotesPage }))
);
const ResultsPage = lazy(() =>
  import('../pages/app/ResultsPage').then((m) => ({ default: m.ResultsPage }))
);
const NotificationsPage = lazy(() =>
  import('../pages/app/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const ProfilePage = lazy(() =>
  import('../pages/app/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SettingsPage = lazy(() =>
  import('../pages/app/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const InvitationPage = lazy(() =>
  import('../pages/app/InvitationPage').then((m) => ({ default: m.InvitationPage }))
);

// Prompt 3 Creator, Voting & Demo Admin routes
const CreateElectionPage = lazy(() =>
  import('../pages/creator/CreateElectionPage').then((m) => ({ default: m.CreateElectionPage }))
);
const CreatorDashboardPage = lazy(() =>
  import('../pages/creator/CreatorDashboardPage').then((m) => ({ default: m.CreatorDashboardPage }))
);
const ManageElectionsPage = lazy(() =>
  import('../pages/creator/ManageElectionsPage').then((m) => ({ default: m.ManageElectionsPage }))
);
const ManageCandidatesPage = lazy(() =>
  import('../pages/creator/ManageCandidatesPage').then((m) => ({ default: m.ManageCandidatesPage }))
);
const ManageParticipantsPage = lazy(() =>
  import('../pages/creator/ManageParticipantsPage').then((m) => ({ default: m.ManageParticipantsPage }))
);
const ElectionAnalyticsPage = lazy(() =>
  import('../pages/creator/ElectionAnalyticsPage').then((m) => ({ default: m.ElectionAnalyticsPage }))
);
const ManageInvitationsPage = lazy(() =>
  import('../pages/creator/ManageInvitationsPage').then((m) => ({ default: m.ManageInvitationsPage }))
);
const VotingInterfacePage = lazy(() =>
  import('../pages/voting/VotingInterfacePage').then((m) => ({ default: m.VotingInterfacePage }))
);
const AdminOverviewPage = lazy(() =>
  import('../pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminUsersPage = lazy(() =>
  import('../pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminReportsPage = lazy(() =>
  import('../pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('../pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeletonLoader />}>
      <Routes>
        {/* User Application Layout (Prompts 2 & 3) */}
        <Route element={<UserAppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/election/:id" element={<ElectionDetailsPage />} />
          <Route path="/candidate/:id" element={<CandidateProfilePage />} />
          <Route path="/vote-placeholder/:id" element={<VotePlaceholderPage />} />
          <Route path="/my-elections" element={<MyElectionsPage />} />
          <Route path="/my-votes" element={<MyVotesPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/invitation" element={<InvitationPage />} />

          {/* Prompt 3 Routes */}
          <Route path="/create-election" element={<CreateElectionPage />} />
          <Route path="/creator-dashboard" element={<CreatorDashboardPage />} />
          <Route path="/manage-elections" element={<ManageElectionsPage />} />
          <Route path="/manage-candidates/:electionId" element={<ManageCandidatesPage />} />
          <Route path="/manage-participants/:electionId" element={<ManageParticipantsPage />} />
          <Route path="/election-analytics/:electionId" element={<ElectionAnalyticsPage />} />
          <Route path="/manage-invitations/:electionId" element={<ManageInvitationsPage />} />
          <Route path="/vote/:electionId" element={<VotingInterfacePage />} />
          <Route path="/admin" element={<AdminOverviewPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
          <Route path="/admin/settings" element={<AdminSettingsPage />} />
        </Route>

        {/* Public Landing & Informational Layout (Prompt 1 preserved) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="/login"
            element={
              <StagePlaceholderPage
                eyebrow="Authentication"
                title="Sign in to VoteSphere"
                description="User sign-in is intentionally disabled in Prompt 2. You can explore the full demo workspace now, while Firebase Authentication and Phone OTP arrive in Prompt 4."
                targetStage="Prompt 4"
                icon={<LogIn className="h-5 w-5" aria-hidden="true" />}
                plannedItems={[
                  'Firebase Authentication integration',
                  'Mobile Phone OTP sign-in',
                  'Protected server-verified sessions',
                  'No fake local login flows',
                ]}
              />
            }
          />
          <Route
            path="/register"
            element={
              <StagePlaceholderPage
                eyebrow="Account Setup"
                title="Create a VoteSphere Account"
                description="Account registration will connect to Firebase Authentication and Cloud Firestore in Prompt 4. Preview the interactive user dashboard and election directory today using demo data."
                targetStage="Prompt 4"
                icon={<UserPlus className="h-5 w-5" aria-hidden="true" />}
                plannedItems={[
                  'Guided participant onboarding',
                  'Phone OTP identity verification',
                  'User profile & preferences storage',
                  'Privacy-conscious data collection',
                ]}
              />
            }
          />
          <Route
            path="/help"
            element={
              <StagePlaceholderPage
                eyebrow="Help & Support"
                title="Help & Support"
                description="Support guides, organizer checklists, and verified contact channels will be connected alongside backend workflows in Prompt 4."
                targetStage="Prompt 4"
                icon={<HelpCircle className="h-5 w-5" aria-hidden="true" />}
                plannedItems={[
                  'Organizer setup guide',
                  'Participant FAQ & accessibility notes',
                  'GitHub Pages deployment instructions',
                  'Verified support contact workflow',
                ]}
              />
            }
          />
          <Route path="/privacy" element={<LegalPage variant="privacy" />} />
          <Route path="/terms" element={<LegalPage variant="terms" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
};
