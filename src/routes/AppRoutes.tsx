import React, { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { UserAppLayout } from '../layouts/UserAppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { PageSkeletonLoader } from '../components/feedback/SkeletonLoader';
import { LandingPage } from '../pages/landing/LandingPage';

// Real Firebase Authentication pages (Prompt 4)
const LoginPage = lazy(() =>
  import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('../pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const VerifyOtpPage = lazy(() =>
  import('../pages/auth/VerifyOtpPage').then((m) => ({ default: m.VerifyOtpPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('../pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);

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
        {/* Protected User Application Layout — requires Firebase Authentication */}
        <Route element={<ProtectedRoute />}>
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

            {/* Creator & Voting Routes */}
            <Route path="/create-election" element={<CreateElectionPage />} />
            <Route path="/creator-dashboard" element={<CreatorDashboardPage />} />
            <Route path="/manage-elections" element={<ManageElectionsPage />} />
            <Route path="/manage-candidates/:electionId" element={<ManageCandidatesPage />} />
            <Route path="/manage-participants/:electionId" element={<ManageParticipantsPage />} />
            <Route path="/election-analytics/:electionId" element={<ElectionAnalyticsPage />} />
            <Route path="/manage-invitations/:electionId" element={<ManageInvitationsPage />} />
            <Route path="/vote/:electionId" element={<VotingInterfacePage />} />

            {/* Admin Console — strictly restricted to verified Super Admins */}
            <Route element={<ProtectedRoute allowedRoles={['super_admin']} />}>
              <Route path="/admin" element={<AdminOverviewPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/reports" element={<AdminReportsPage />} />
              <Route path="/admin/settings" element={<AdminSettingsPage />} />
            </Route>
          </Route>
        </Route>

        {/* Public Landing & Informational Layout (Prompt 1 preserved) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-otp" element={<VerifyOtpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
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
