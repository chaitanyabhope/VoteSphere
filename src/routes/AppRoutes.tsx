import React, { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ROUTES } from '../constants';
import { PublicLayout } from '../layouts/PublicLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { PageSkeletonLoader } from '../components/feedback/SkeletonLoader';

// Keep the landing page eager for fast first paint
import { LandingPage } from '../pages/landing/LandingPage';

// Lazy-load secondary and workspace routes for code splitting
const ExploreElectionsPage = lazy(() =>
  import('../pages/elections/ExploreElectionsPage').then((m) => ({
    default: m.ExploreElectionsPage,
  }))
);
const ElectionDetailsPage = lazy(() =>
  import('../pages/elections/ElectionDetailsPage').then((m) => ({
    default: m.ElectionDetailsPage,
  }))
);
const AboutPage = lazy(() =>
  import('../pages/landing/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('../pages/landing/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const LegalPage = lazy(() =>
  import('../pages/landing/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const LoginPage = lazy(() =>
  import('../pages/authentication/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('../pages/authentication/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const VerifyOtpPage = lazy(() =>
  import('../pages/authentication/VerifyOtpPage').then((m) => ({ default: m.VerifyOtpPage }))
);
const DashboardPage = lazy(() =>
  import('../pages/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const MyElectionsPage = lazy(() =>
  import('../pages/dashboard/MyElectionsPage').then((m) => ({ default: m.MyElectionsPage }))
);
const MyVotesPage = lazy(() =>
  import('../pages/dashboard/MyVotesPage').then((m) => ({ default: m.MyVotesPage }))
);
const CreateElectionPage = lazy(() =>
  import('../pages/dashboard/CreateElectionPage').then((m) => ({ default: m.CreateElectionPage }))
);
const NotificationsPage = lazy(() =>
  import('../pages/dashboard/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const ProfilePage = lazy(() =>
  import('../pages/profile/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SettingsPage = lazy(() =>
  import('../pages/profile/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const AdminDashboardPage = lazy(() =>
  import('../pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const NotFoundPage = lazy(() =>
  import('../pages/errors/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeletonLoader />}>
      <Routes>
        {/* Public shell */}
        <Route element={<PublicLayout />}>
          <Route path={ROUTES.home} element={<LandingPage />} />
          <Route path={ROUTES.explore} element={<ExploreElectionsPage />} />
          <Route path={ROUTES.electionDetails} element={<ElectionDetailsPage />} />
          <Route path={ROUTES.about} element={<AboutPage />} />
          <Route path={ROUTES.contact} element={<ContactPage />} />
          <Route path={ROUTES.privacy} element={<LegalPage variant="privacy" />} />
          <Route path={ROUTES.terms} element={<LegalPage variant="terms" />} />
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
          <Route path={ROUTES.verifyOtp} element={<VerifyOtpPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* User workspace shell (prepared for Firebase Auth protection) */}
        <Route element={<ProtectedRoute allowPreviewAccess />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.dashboard} element={<DashboardPage />} />
            <Route path={ROUTES.myElections} element={<MyElectionsPage />} />
            <Route path={ROUTES.myVotes} element={<MyVotesPage />} />
            <Route path={ROUTES.createElection} element={<CreateElectionPage />} />
            <Route path={ROUTES.notifications} element={<NotificationsPage />} />
            <Route path={ROUTES.profile} element={<ProfilePage />} />
            <Route path={ROUTES.settings} element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Admin console shell (UI preparation only — real roles enforced server-side later) */}
        <Route element={<ProtectedRoute allowedRoles={['admin', 'super_admin']} allowPreviewAccess />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.admin} element={<AdminDashboardPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
};
