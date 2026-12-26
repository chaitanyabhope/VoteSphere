import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  Globe,
  GraduationCap,
  Home,
  LayoutDashboard,
  Lock,
  Megaphone,
  PlusCircle,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  UserPlus,
  Users,
  Vote,
} from 'lucide-react';
import {
  DEMO_HERO_STATS,
  ELECTION_CATEGORY_CARDS,
  FEATURED_DEMO_ELECTIONS,
  HOW_IT_WORKS_STEPS,
  PLANNED_FEATURES,
  type FeaturedDemoElection,
} from '../../data/demoData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../contexts/ToastContext';
import { HeroBallotGraphic } from '../../components/common/HeroBallotGraphic';
import { SectionHeading } from '../../components/common/SectionHeading';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Tooltip } from '../../components/common/Tooltip';

const workflowIcons = { PlusCircle, UserPlus, Vote, BarChart3 };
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
const categoryIcons = {
  GraduationCap,
  Building2,
  Home,
  Users,
  Megaphone,
  SlidersHorizontal,
};

export const LandingPage: React.FC = () => {
  useDocumentTitle();
  const { showToast } = useToast();
  const [selectedElection, setSelectedElection] = useState<FeaturedDemoElection | null>(null);

  const handleCreateElectionNotice = () => {
    showToast({
      title: 'Coming in Prompt 3',
      description:
        'The election creation wizard and candidate manager will be added in a later development stage.',
      type: 'info',
    });
  };

  return (
    <div className="divide-y divide-slate-200/75 dark:divide-[#1F2A44]">
      {/* B. HERO SECTION */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-[#4338CA]/[0.07] via-[#7C3AED]/[0.03] to-transparent dark:from-[#4338CA]/[0.18] dark:via-[#7C3AED]/[0.08]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <p className="text-sm font-semibold text-[#4338CA] dark:text-[#22D3EE] tracking-tight">
                Your Voice. Your Vote. Your Future.
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.07] text-[#0F172A] dark:text-white">
                Every Voice Deserves to Be Heard.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                Create elections, bring communities together, and make every vote count with a
                simple, transparent, and accessible digital voting platform.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/explore"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-[15px] font-medium transition-all active:scale-[0.99] whitespace-nowrap"
                >
                  <span>Explore Elections</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleCreateElectionNotice}
                >
                  Create an Election
                </Button>
              </div>

              {/* Illustrative demo trust statistics */}
              <div className="pt-6 border-t border-slate-200/80 dark:border-[#25304B]">
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                  {DEMO_HERO_STATS.map((stat) => (
                    <div key={stat.id} className="space-y-0.5 min-w-0">
                      <dt className="text-xs leading-snug text-slate-500 dark:text-slate-400">
                        {stat.label}
                      </dt>
                      <dd className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white tabular-nums font-[var(--font-display)]">
                        {stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                  Illustrative demo values for UI preview only — not live platform metrics.
                </p>
              </div>
            </div>

            {/* Custom geometric SVG voting graphic */}
            <div className="lg:col-span-6 animate-fade-up-delay-1">
              <HeroBallotGraphic />
            </div>
          </div>
        </div>
      </section>

      {/* C. HOW IT WORKS */}
      <section id="how-it-works" className="py-16 sm:py-20 lg:py-24 bg-white dark:bg-[#0F1526]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <SectionHeading
              eyebrow="How It Works"
              title="From setup to shared outcome in four clear steps"
              description="VoteSphere organizes the complete election lifecycle into approachable stages designed for both first-time organizers and everyday participants."
            />
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Learn more</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {/* Subtle connecting rail on desktop */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute top-7 left-10 right-10 h-px bg-gradient-to-r from-[#4338CA]/40 via-[#7C3AED]/40 to-[#06B6D4]/40"
            />
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = workflowIcons[item.iconName];
              return (
                <div key={item.step} className="relative flex flex-col gap-4">
                  <div className="flex items-center">
                    <div className="relative z-10 inline-flex items-center gap-3 bg-white dark:bg-[#0F1526] pr-3">
                      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F6FB] dark:bg-[#141B2D] border border-slate-200 dark:border-[#25304B] text-[#4338CA] dark:text-[#22D3EE]">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] tabular-nums">
                        Step {item.step}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. PLATFORM FEATURES */}
      <section id="features" className="py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Platform Features"
              title="Planned capabilities built for trustworthy decisions"
              description="Each module below represents our structured product roadmap across Prompts 1–4. Backend voting and security features are scheduled for later stages."
            />
            <Link
              to="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Explore all features</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PLANNED_FEATURES.map((feature) => {
              const Icon = featureIcons[feature.iconName];
              return (
                <Card
                  key={feature.id}
                  interactive
                  padding="md"
                  className="flex flex-col gap-4 border-slate-200/90 dark:border-[#25304B] dark:bg-[#141B2D] hover:-translate-y-0.5 transition-transform duration-150"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#4338CA]/10 dark:bg-[#4F46E5]/20 text-[#4338CA] dark:text-[#22D3EE]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                      {feature.number}
                    </span>
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <h3 className="text-base font-semibold text-[#0F172A] dark:text-white leading-snug">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {feature.description}
                    </p>
                  </div>
                  <p className="pt-3 border-t border-slate-100 dark:border-[#25304B] text-xs font-medium text-slate-500 dark:text-slate-400">
                    {feature.stage}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. ELECTION CATEGORIES */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white dark:bg-[#0F1526]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <SectionHeading
            eyebrow="Election Categories"
            title="Flexible enough for every community and organization"
            description="From student senates to residential committees and open public polls, VoteSphere adapts to how your group governs together."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ELECTION_CATEGORY_CARDS.map((category) => {
              const Icon = categoryIcons[category.iconName];
              return (
                <Link
                  key={category.id}
                  to={`/explore?category=${encodeURIComponent(category.title)}`}
                  className="group rounded-xl border border-slate-200/90 dark:border-[#25304B] bg-[#F4F6FB]/70 dark:bg-[#141B2D] p-6 flex items-start gap-4 hover:border-[#4338CA]/50 dark:hover:border-[#22D3EE]/50 hover:-translate-y-0.5 transition-all duration-150"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white dark:bg-[#1B243B] border border-slate-200/80 dark:border-[#2D3B5C] text-[#312E81] dark:text-[#22D3EE] group-hover:bg-[#4338CA] group-hover:text-white group-hover:border-[#4338CA] transition-colors shrink-0">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="space-y-1.5 min-w-0">
                    <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
                      {category.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {category.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. FEATURED ELECTIONS PREVIEW (DEMO DATA) */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Featured Elections Preview"
              title="Explore sample election cards"
              description="A preview of how elections, categories, candidate counts, closing dates, and status labels will appear in future stages."
            />
            <Link
              to="/explore"
              className="inline-flex items-center justify-center gap-2 h-10 px-4.5 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#141B2D] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1B243B] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Browse Election Hub</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <DemoBanner
            title="Sample / Demo Data Only"
            description="Every election card below is illustrative placeholder data created for frontend preview. No real database records, authentication, or voting results exist in Prompt 1."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FEATURED_DEMO_ELECTIONS.map((election) => (
              <Card
                key={election.id}
                interactive
                padding="none"
                className="flex flex-col h-full overflow-hidden dark:bg-[#141B2D] dark:border-[#25304B]"
              >
                <div className="flex-1 p-6 space-y-4">
                  {/* Quiet unboxed metadata header */}
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <StatusIndicator status={election.status} />
                    <span className="text-slate-500 dark:text-slate-400">
                      {election.category} · <span className="font-semibold text-slate-600 dark:text-slate-300">DEMO DATA</span>
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-semibold leading-snug text-[#0F172A] dark:text-white">
                      {election.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {election.organization} · {election.accessType}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {election.summary}
                  </p>

                  <dl className="pt-2 grid grid-cols-2 gap-4 text-xs">
                    <div className="space-y-0.5">
                      <dt className="text-slate-500 dark:text-slate-400">Candidates</dt>
                      <dd className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A] dark:text-slate-100 tabular-nums">
                        <Users className="h-3.5 w-3.5 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                        <span>{election.candidatesCount} candidates</span>
                      </dd>
                    </div>
                    <div className="space-y-0.5">
                      <dt className="text-slate-500 dark:text-slate-400">Closing date</dt>
                      <dd className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A] dark:text-slate-100 tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
                        <span>{election.closingDate}</span>
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="px-6 py-3.5 bg-slate-50/80 dark:bg-[#101626] border-t border-slate-200/80 dark:border-[#25304B] flex items-center justify-between gap-3">
                  <Tooltip content="Opens a sample preview dialog — full election pages arrive in Prompt 2.">
                    <span className="text-xs text-slate-500 dark:text-slate-400 cursor-help">
                      Preview only
                    </span>
                  </Tooltip>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedElection(election)}
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* G. CALL TO ACTION */}
      <section className="py-16 sm:py-20 bg-[#312E81] dark:bg-[#141B2D] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Ready to Make Your Voice Count?
              </h2>
              <p className="text-base leading-relaxed text-indigo-100 dark:text-slate-300">
                Bring your community together and make decision-making easier.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-[#0F172A] text-[15px] font-semibold transition-colors whitespace-nowrap"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Election Preview Modal */}
      <Modal
        open={Boolean(selectedElection)}
        onClose={() => setSelectedElection(null)}
        title={selectedElection?.title ?? ''}
        description={
          selectedElection
            ? `${selectedElection.organization} · ${selectedElection.category}`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedElection(null)}>
              Close
            </Button>
            <Link
              to="/explore"
              onClick={() => setSelectedElection(null)}
              className="inline-flex items-center justify-center h-10 px-4.5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-sm font-medium transition-colors"
            >
              Go to Election Hub
            </Link>
          </>
        }
      >
        {selectedElection && (
          <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-[#25304B]">
              <StatusIndicator status={selectedElection.status} />
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                DEMO DATA
              </span>
            </div>

            <p className="leading-relaxed">{selectedElection.summary}</p>

            <dl className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 dark:bg-[#0F1526] p-4 text-xs border border-slate-200/70 dark:border-[#25304B]">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Candidates listed</dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A] dark:text-white tabular-nums">
                  {selectedElection.candidatesCount}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Closing date</dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A] dark:text-white tabular-nums">
                  {selectedElection.closingDate}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Access type</dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A] dark:text-white">
                  {selectedElection.accessType}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Data source</dt>
                <dd className="mt-0.5 font-semibold text-[#0F172A] dark:text-white">
                  Sample placeholder
                </dd>
              </div>
            </dl>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Full election detail pages, results UI, and user dashboards will be implemented in
              Prompt 2. Live voting and Firebase backend services arrive in Prompt 4.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};
