import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Layers } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Card } from '../components/common/Card';
import { DemoBanner } from '../components/common/DemoBanner';
import { StatusIndicator } from '../components/common/StatusIndicator';

export interface StagePlaceholderPageProps {
  title: string;
  eyebrow: string;
  description: string;
  targetStage: string;
  plannedItems: string[];
  icon?: React.ReactNode;
}

export const StagePlaceholderPage: React.FC<StagePlaceholderPageProps> = ({
  title,
  eyebrow,
  description,
  targetStage,
  plannedItems,
  icon,
}) => {
  useDocumentTitle(title);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Home</span>
      </Link>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#4338CA]/10 dark:bg-[#4F46E5]/20 text-[#4338CA] dark:text-[#22D3EE]">
            {icon ?? <Compass className="h-5 w-5" aria-hidden="true" />}
          </span>
          <StatusIndicator status="Planned" />
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {eyebrow}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          {title}
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
          {description}
        </p>
      </div>

      <DemoBanner
        title={`Scheduled for ${targetStage}`}
        description="Prompt 2 delivers the interactive user dashboard, election discovery, candidate profiles, results preview, notifications, and settings using local demo data. Real authentication and backend voting arrive in Prompts 3–4."
      />

      <Card padding="lg" className="space-y-5 dark:bg-[#141B2D] dark:border-[#25304B]">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
          <Layers className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
          <span>Planned for this section</span>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600 dark:text-slate-300">
          {plannedItems.map((item) => (
            <li
              key={item}
              className="rounded-lg border border-slate-200/80 dark:border-[#25304B] bg-[#F4F6FB]/70 dark:bg-[#0F1526] px-4 py-3"
            >
              {item}
            </li>
          ))}
        </ul>

        <div className="pt-4 border-t border-slate-200/80 dark:border-[#25304B] flex flex-wrap items-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center h-10 px-4.5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-sm font-medium transition-colors"
          >
            Preview Demo Dashboard
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center h-10 px-4.5 rounded-lg border border-slate-300 dark:border-[#303E5E] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1B243B] transition-colors"
          >
            Discover Elections
          </Link>
        </div>
      </Card>
    </div>
  );
};
