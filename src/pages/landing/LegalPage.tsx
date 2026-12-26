import React from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Card } from '../../components/common/Card';

interface LegalPageProps {
  variant: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ variant }) => {
  const isPrivacy = variant === 'privacy';
  useDocumentTitle(isPrivacy ? 'Privacy Policy' : 'Terms of Service');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="space-y-3">
        <p className="text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF]">Legal Preview</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14213D] dark:text-white">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Part 1 Foundation Draft · Updated December 2026
        </p>
      </div>

      <DemoBanner
        title="Preliminary policy placeholder"
        description="This summary outlines intended VoteSphere principles for Part 1. Formal legal review is required before production deployment."
      />

      <Card padding="lg" className="space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {isPrivacy ? (
          <>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
                1. Data Minimization &amp; No Sensitive ID Collection
              </h2>
              <p>
                VoteSphere is designed to collect only the minimum information required for
                election participation and organization. The platform does not collect Aadhaar
                numbers or Aadhaar OTPs.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
                2. Ballot Confidentiality Design
              </h2>
              <p>
                Voter identities and ballot selections are structurally separated in our TypeScript
                data models so publicly readable records never expose who voted for whom.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
                3. Browser Storage
              </h2>
              <p>
                In Part 1, browser localStorage is used strictly for the light/dark visual theme
                preference. It is never used as a database replacement or for storing vote choices.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
                1. Preview Scope
              </h2>
              <p>
                This Part 1 deployment provides UI layouts, navigation flows, and clearly labelled
                DEMO DATA. No binding elections or real votes can be conducted until Firebase
                Authentication, Cloud Firestore rules, and Cloud Functions are deployed.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
                2. Responsible Administration
              </h2>
              <p>
                Organizers are responsible for verifying voter eligibility rules, communicating
                clear schedules, and respecting participant privacy.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
                3. Security Boundaries
              </h2>
              <p>
                Hiding navigation items in the frontend does not grant or revoke authorization.
                Real access enforcement will run exclusively on cloud backend rules.
              </p>
            </section>
          </>
        )}
      </Card>
    </div>
  );
};
