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
        <p className="text-sm font-semibold text-[#4338CA] dark:text-[#22D3EE]">Legal Preview</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Prompt 1 Foundation Draft · Updated December 2026
        </p>
      </div>

      <DemoBanner
        title="Preliminary policy placeholder"
        description="This summary outlines intended VoteSphere principles for the frontend foundation stage. Formal legal review is required before production launch."
      />

      <Card padding="lg" className="space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {isPrivacy ? (
          <>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                1. Data Minimization
              </h2>
              <p>
                VoteSphere is designed to collect only the minimum information required for
                election participation and organization. No personal data is transmitted or stored
                on external servers in Prompt 1.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                2. Ballot Confidentiality Design
              </h2>
              <p>
                In upcoming development stages, voter identities and ballot selections will be
                structurally separated so publicly readable records never expose how any individual
                voted.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                3. Browser Storage
              </h2>
              <p>
                In Prompt 1, browser localStorage is used strictly for the light/dark visual theme
                preference. It is never used as a database replacement or for storing vote choices.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                1. Preview Scope
              </h2>
              <p>
                This Prompt 1 deployment provides UI layouts, navigation flows, and clearly labelled
                DEMO DATA. No binding elections or live votes can be conducted until future stages
                connect authentication, database persistence, and secure voting services.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                2. Responsible Administration
              </h2>
              <p>
                Organizers are responsible for verifying voter eligibility rules, communicating
                clear schedules, and respecting participant privacy.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                3. Planned Security Enforcement
              </h2>
              <p>
                Hiding navigation items in the frontend does not grant or revoke authorization.
                Real access enforcement and audit logging are scheduled for future backend phases.
              </p>
            </section>
          </>
        )}
      </Card>
    </div>
  );
};
