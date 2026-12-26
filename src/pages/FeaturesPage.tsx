import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Globe,
  LayoutDashboard,
  Lock,
  PlusCircle,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import { PLANNED_FEATURES } from '../data/demoData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { SectionHeading } from '../components/common/SectionHeading';
import { DemoBanner } from '../components/common/DemoBanner';
import { Card } from '../components/common/Card';

const featureIcons = {
  PlusCircle,
  ShieldCheck,
  Lock,
  Globe,
  Users,
  BarChart3,
  Smartphone,
  LayoutDashboard,
};

export const FeaturesPage: React.FC = () => {
  useDocumentTitle('Features');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
      <SectionHeading
        as="h1"
        eyebrow="Platform Features"
        title="Eight pillars of the VoteSphere platform"
        description="Review each planned capability across the four-prompt development sequence. Security, live ballots, and real-time analytics are scheduled for later phases."
      />

      <DemoBanner
        title="Honest stage disclosure"
        description="In Prompt 1, only the responsive design system, theme toggle, navigation, and landing previews are implemented. Backend security and live voting arrive in Prompt 4."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {PLANNED_FEATURES.map((feature) => {
          const Icon = featureIcons[feature.iconName];
          return (
            <Card key={feature.id} padding="md" className="flex flex-col gap-4 dark:bg-[#141B2D] dark:border-[#25304B]">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#4338CA]/10 dark:bg-[#4F46E5]/20 text-[#4338CA] dark:text-[#22D3EE]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">{feature.number}</span>
              </div>
              <div className="space-y-1.5 flex-1">
                <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">{feature.title}</h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{feature.description}</p>
              </div>
              <p className="pt-3 border-t border-slate-100 dark:border-[#25304B] text-xs font-medium text-[#4338CA] dark:text-[#22D3EE]">
                {feature.stage}
              </p>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/explore"
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-sm font-medium transition-colors"
        >
          <span>Explore Elections Placeholder</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          to="/about"
          className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-slate-300 dark:border-[#303E5E] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1B243B] transition-colors"
        >
          About VoteSphere
        </Link>
      </div>
    </div>
  );
};
