import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Home,
  KeyRound,
  Layers,
  Lock,
  PlusCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Vote,
} from 'lucide-react';
import { ELECTION_CATEGORIES, ROUTES, VISUAL_ASSETS } from '../../constants';
import { DEMO_ELECTIONS } from '../../constants/demoData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ElectionCard } from '../../components/cards/ElectionCard';
import { Card } from '../../components/common/Card';
import { DemoBanner } from '../../components/common/DemoBanner';
import type { ElectionCategory } from '../../types';

const categoryIcons: Record<ElectionCategory, React.FC<{ className?: string }>> = {
  education: GraduationCap,
  corporate: Briefcase,
  community: Users,
  housing_society: Home,
  organization: Building2,
  clubs_associations: Compass,
  general_polls: BarChart3,
  other: Layers,
};

const platformFeatures = [
  {
    number: '01',
    title: 'Easy Election Creation',
    description:
      'Create structured elections for your organization, college, housing society, or community group with clear timelines and candidate profiles.',
    icon: PlusCircle,
  },
  {
    number: '02',
    title: 'Secure Voting',
    description:
      'Architecture designed around verified eligibility, controlled one-vote submission, and ballot secrecy separated from voter identity.',
    icon: ShieldCheck,
  },
  {
    number: '03',
    title: 'Real-Time Updates',
    description:
      'Track election lifecycle transitions from scheduled to live and completed using date-driven status calculations.',
    icon: Clock,
  },
  {
    number: '04',
    title: 'Transparent Results',
    description:
      'Structured summaries and audit-ready result publication planned strictly after authorized election close.',
    icon: BarChart3,
  },
  {
    number: '05',
    title: 'Access Control',
    description:
      'Support open community polls or private elections controlled through invitations and hashed access keys.',
    icon: KeyRound,
  },
  {
    number: '06',
    title: 'Mobile Friendly',
    description:
      'Responsive, touch-friendly layouts and accessible typography across desktop computers, tablets, and smartphones.',
    icon: Smartphone,
  },
];

const workflowSteps = [
  {
    step: '01',
    title: 'Register an account',
    description:
      'Set up your VoteSphere profile using mobile number verification (Firebase Phone OTP planned in Part 2).',
  },
  {
    step: '02',
    title: 'Create or discover an election',
    description:
      'Organize a new election with candidates and schedules, or browse eligible public and invited elections.',
  },
  {
    step: '03',
    title: 'Join and cast your vote',
    description:
      'Verify eligibility within the active voting window and submit your protected ballot once backend services connect.',
  },
  {
    step: '04',
    title: 'View published results',
    description:
      'Inspect structured outcomes once the election closes and authorized organizers publish results.',
  },
];

const trustPrinciples = [
  {
    title: 'Eligibility-based participation',
    description: 'Only invited, registered, or key-verified participants should be permitted to access private ballots.',
    status: 'Planned (Part 2–3)',
  },
  {
    title: 'One eligible vote per voter',
    description: 'Server-side transaction checks via Cloud Functions will prevent duplicate ballot submissions.',
    status: 'Planned (Backend)',
  },
  {
    title: 'Ballot confidentiality',
    description: 'Preliminary data models separate voter identity records from protected ballot references.',
    status: 'Type model prepared',
  },
  {
    title: 'Controlled election lifecycle',
    description: 'Draft, Scheduled, Upcoming, Live, Completed, and Cancelled states derive systematically from dates.',
    status: 'Implemented in UI',
  },
  {
    title: 'Transparent result publication',
    description: 'Live vote totals are never exposed prematurely or mocked as real election outcomes.',
    status: 'Enforced in Part 1',
  },
  {
    title: 'Security-focused architecture',
    description: 'No private keys or Admin SDK credentials are stored in frontend code or browser localStorage.',
    status: 'Implemented in Part 1',
  },
];

export const LandingPage: React.FC = () => {
  useDocumentTitle();
  const featuredElections = DEMO_ELECTIONS.filter((election) => election.isFeatured).slice(0, 3);

  return (
    <div className="divide-y divide-slate-200/75 dark:divide-[#1F2C44]">
      {/* SECTION 1 — HERO */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-gradient-to-b from-[#3157D5]/[0.06] via-[#7657E8]/[0.03] to-transparent dark:from-[#3157D5]/[0.12] dark:via-[#7657E8]/[0.05]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero copy */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF] tracking-tight">
                Your Voice. Your Vote. Your Future.
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08] text-[#14213D] dark:text-white">
                Your Voice Deserves to Be Heard.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                Create elections, invite participants and make every vote count with VoteSphere,
                your modern digital voting platform built for clarity, accessibility, and
                transparent administration.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={ROUTES.explore}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#3157D5] text-white text-[15px] font-medium hover:bg-[#2646B5] transition-colors whitespace-nowrap"
                >
                  <span>Explore Elections</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={ROUTES.createElection}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg border border-slate-300 dark:border-[#334666] bg-white dark:bg-[#151F32] text-[#14213D] dark:text-slate-100 text-[15px] font-medium hover:bg-slate-50 dark:hover:bg-[#1B2840] transition-colors whitespace-nowrap"
                >
                  <span>Create an Election</span>
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A36A]" aria-hidden="true" />
                  <span>Responsive on desktop &amp; mobile</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-[#3157D5] dark:text-[#819CFF]" aria-hidden="true" />
                  <span>Part 1 UI Foundation — Firebase Ready</span>
                </span>
              </div>
            </div>

            {/* Hero visual */}
            <div className="lg:col-span-6 space-y-4">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-[#24324B] bg-[#14213D] aspect-[16/10] shadow-sm">
                <img
                  src={VISUAL_ASSETS.heroBallot}
                  alt="Minimalist digital ballot card entering a translucent glass ballot box representing VoteSphere"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1220]/70 via-transparent to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 rounded-xl bg-white/95 dark:bg-[#151F32]/95 backdrop-blur-sm border border-slate-200/80 dark:border-[#2B3B57] px-4 py-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Interface Preview · DEMO DATA
                    </p>
                    <p className="text-sm font-semibold text-[#14213D] dark:text-white truncate">
                      Student Council Executive Board Election
                    </p>
                  </div>
                  <Link
                    to="/election/demo-student-council-2026"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#3157D5] dark:text-[#93ADFF] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Preview</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — PLATFORM FEATURES */}
      <section id="features" className="py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF]">
              Platform Features
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14213D] dark:text-white">
              Structured tools for clear, trustworthy elections
            </h2>
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
              VoteSphere combines approachable participant flows with disciplined administrative
              boundaries designed for future Firebase integration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {platformFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.number} padding="lg" className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2F8] dark:bg-[#1B2840] text-[#3157D5] dark:text-[#93ADFF]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-mono font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                      {feature.number}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-[#14213D] dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3 — HOW IT WORKS */}
      <section
        id="how-it-works"
        className="py-16 sm:py-20 lg:py-24 bg-white dark:bg-[#0F172A]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF]">
                How It Works
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14213D] dark:text-white">
                Four steps from setup to published outcome
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Every step is clearly separated so organizers configure rules cleanly and eligible
              participants can focus on making an informed choice.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {workflowSteps.map((item) => (
              <div
                key={item.step}
                className="flex flex-col gap-3 pt-6 border-t border-slate-200 dark:border-[#24324B]"
              >
                <span className="font-mono text-sm font-semibold text-[#7657E8] dark:text-[#A892F8] tabular-nums">
                  Step {item.step}
                </span>
                <h3 className="text-lg font-semibold text-[#14213D] dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 — ELECTION CATEGORIES */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF]">
                Election Categories
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14213D] dark:text-white">
                Built for every community that governs together
              </h2>
            </div>
            <Link
              to={ROUTES.explore}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF] hover:text-[#14213D] dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Browse all categories</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ELECTION_CATEGORIES.map((category) => {
              const Icon = categoryIcons[category.id];
              return (
                <Link
                  key={category.id}
                  to={`${ROUTES.explore}?category=${category.id}`}
                  className="group rounded-xl border border-slate-200/90 dark:border-[#24324B] bg-white dark:bg-[#151F32] p-5 flex flex-col gap-3 hover:border-[#3157D5]/50 dark:hover:border-[#7657E8]/60 transition-colors"
                >
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2F8] dark:bg-[#1B2840] text-[#14213D] dark:text-[#CBD5E1] group-hover:text-[#3157D5] dark:group-hover:text-[#93ADFF] transition-colors">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-[#14213D] dark:text-white">
                      {category.label}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {category.shortDescription}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5 — FEATURED ELECTIONS (DEMO DATA) */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white dark:bg-[#0F172A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF]">
                Featured Elections
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14213D] dark:text-white">
                Explore sample election layouts
              </h2>
              <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Preview how election cards, schedules, access indicators, and lifecycle statuses
                appear across organizations.
              </p>
            </div>
            <Link
              to={ROUTES.explore}
              className="inline-flex items-center justify-center gap-2 h-10 px-4.5 rounded-lg border border-slate-300 dark:border-[#2B3B57] text-sm font-medium text-[#14213D] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1B2840] transition-colors whitespace-nowrap shrink-0"
            >
              <span>View All Elections</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <DemoBanner
            title="All sample elections below are labelled DEMO DATA"
            description="These fictional previews illustrate the VoteSphere Part 1 interface only. No live database records or real voting results are shown."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredElections.map((election) => (
              <ElectionCard key={election.id} election={election} />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 — TRUST AND SECURITY */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF]">
                  Trust &amp; Security Principles
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14213D] dark:text-white">
                  Honest architecture before big claims
                </h2>
                <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  VoteSphere separates UI presentation from backend security enforcement. We only
                  claim capabilities that are genuinely implemented and verified.
                </p>
              </div>

              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-[#24324B] aspect-[4/3] bg-[#14213D]">
                <img
                  src={VISUAL_ASSETS.trustGlass}
                  alt="Layered frosted glass shields arranged on a deep navy surface symbolizing separation of concerns and ballot privacy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Note: Cryptographic end-to-end verifiability is not claimed in Part 1. Server-side
                ballot protection, Firebase Security Rules, and audit trails are planned for
                subsequent backend phases.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {trustPrinciples.map((principle) => (
                <Card key={principle.title} padding="md" className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#14213D] dark:text-white leading-snug">
                      {principle.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {principle.description}
                  </p>
                  <p className="pt-2 border-t border-slate-100 dark:border-[#24324B] text-xs font-medium text-[#3157D5] dark:text-[#93ADFF]">
                    {principle.status}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — CALL TO ACTION */}
      <section className="py-16 sm:py-20 bg-[#14213D] dark:bg-[#0F172A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#A8BFFF]">
                <Vote className="h-4 w-4" aria-hidden="true" />
                <span>Start exploring VoteSphere</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Ready to Make Every Vote Count?
              </h2>
              <p className="text-base leading-relaxed text-slate-300">
                Inspect the election discovery flow, dashboard preview, and authentication UI
                foundation prepared for future Firebase deployment.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={ROUTES.createElection}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#3157D5] text-white text-[15px] font-medium hover:bg-[#4169E8] transition-colors whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Create Your Election</span>
              </Link>
              <Link
                to={ROUTES.explore}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg border border-white/25 text-white text-[15px] font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <span>Explore Elections</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
