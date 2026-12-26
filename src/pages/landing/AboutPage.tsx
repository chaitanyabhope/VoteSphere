import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Layers, Shield } from 'lucide-react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SectionHeading } from '../../components/common/SectionHeading';
import { Card } from '../../components/common/Card';

export const AboutPage: React.FC = () => {
  useDocumentTitle('About');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-14">
      <div className="max-w-3xl space-y-6">
        <SectionHeading
          as="h1"
          eyebrow="About VoteSphere"
          title="Modern civic technology built for transparent group decisions"
          description="VoteSphere empowers colleges, organizations, housing societies, clubs, and communities to run structured, accessible elections without confusing spreadsheets or unverified polls."
        />
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          This repository represents Prompt 1 of a 4-prompt build sequence — focusing strictly on
          reusable UI components, responsive layouts, accessible light/dark themes, and GitHub
          Pages deployment readiness.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/how-it-works"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-sm font-medium transition-colors"
          >
            <span>How It Works</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-slate-300 dark:border-[#303E5E] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1B243B] transition-colors"
          >
            Explore Elections
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card padding="lg" className="space-y-3 dark:bg-[#141B2D] dark:border-[#25304B]">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#4338CA]/10 dark:bg-[#4F46E5]/20 text-[#4338CA] dark:text-[#22D3EE]">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Modular Foundation</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Clean separation between components, routes, demo data, and hooks makes Prompts 2, 3,
            and 4 straightforward to add without rewriting existing pages.
          </p>
        </Card>

        <Card padding="lg" className="space-y-3 dark:bg-[#141B2D] dark:border-[#25304B]">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20 text-[#7C3AED] dark:text-[#A78BFA]">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Security First</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Authentication, eligibility verification, ballot secrecy, and Firestore rules are
            reserved for Prompt 4 rather than simulated on the client.
          </p>
        </Card>

        <Card padding="lg" className="space-y-3 dark:bg-[#141B2D] dark:border-[#25304B]">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#06B6D4]/12 dark:bg-[#06B6D4]/20 text-[#0891B2] dark:text-[#22D3EE]">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Accessible Design</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Built with semantic HTML, keyboard navigation, clear status labels, light/dark themes,
            and reduced-motion animation safeguards.
          </p>
        </Card>
      </div>
    </div>
  );
};
