import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, PlusCircle, UserPlus, Vote } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../data/demoData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { SectionHeading } from '../components/common/SectionHeading';
import { Card } from '../components/common/Card';

const stepIcons = { PlusCircle, UserPlus, Vote, BarChart3 };

export const HowItWorksPage: React.FC = () => {
  useDocumentTitle('How It Works');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-14">
      <SectionHeading
        as="h1"
        eyebrow="How It Works"
        title="A clear, four-step voting lifecycle"
        description="VoteSphere separates election configuration, participant onboarding, ballot submission, and certified result publication so every stage remains transparent."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {HOW_IT_WORKS_STEPS.map((item) => {
          const Icon = stepIcons[item.iconName];
          return (
            <Card key={item.step} padding="lg" className="space-y-4 dark:bg-[#141B2D] dark:border-[#25304B]">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#4338CA]/10 dark:bg-[#4F46E5]/20 text-[#4338CA] dark:text-[#22D3EE]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="font-mono text-sm font-semibold text-[#7C3AED] dark:text-[#A78BFA] tabular-nums">
                  Step {item.step}
                </span>
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-semibold text-[#0F172A] dark:text-white">{item.title}</h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            </Card>
          );
        })}
      </div>

      <Card padding="lg" className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 dark:bg-[#141B2D] dark:border-[#25304B]">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
            Explore the planned platform roadmap
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Prompts 2 through 4 progressively deliver discovery, organizer tools, and Firebase backend services.
          </p>
        </div>
        <Link
          to="/features"
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <span>View Features</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Card>
    </div>
  );
};
