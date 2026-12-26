import React, { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Compass, HelpCircle, LogIn, UserPlus } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { PageSkeletonLoader } from '../components/feedback/SkeletonLoader';
import { LandingPage } from '../pages/landing/LandingPage';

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

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeletonLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/explore"
            element={
              <StagePlaceholderPage
                eyebrow="Discovery Hub"
                title="Explore Elections"
                description="Browse public and invited elections, filter by category and status, and inspect detailed candidate profiles once Prompt 2 is implemented."
                targetStage="Prompt 2"
                icon={<Compass className="h-5 w-5" aria-hidden="true" />}
                plannedItems={[
                  'Searchable election directory',
                  'Category and status filtering',
                  'Election detail pages & timelines',
                  'Published results UI preview',
                ]}
              />
            }
          />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="/login"
            element={
              <StagePlaceholderPage
                eyebrow="Authentication"
                title="Sign in to VoteSphere"
                description="User sign-in is intentionally disabled in Prompt 1. Real Firebase Authentication and Phone OTP verification will be added in Prompt 4."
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
                description="Account registration and profile creation will connect to Firebase Authentication and Cloud Firestore in Prompt 4. No personal data is collected here yet."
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
                description="Support guides, organizer checklists, and contact channels will be expanded alongside election management features in subsequent prompts."
                targetStage="Prompts 2–4"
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
