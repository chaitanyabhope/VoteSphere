import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  FilePlus2,
  KeyRound,
  Radio,
  Users,
} from 'lucide-react';
import { DEMO_ACTIVITY_TIMELINE } from '../../data/activity';
import { DEMO_ELECTIONS } from '../../data/elections';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Card } from '../../components/common/Card';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { PlatformElectionCard } from '../../components/cards/PlatformElectionCard';
import { formatReadableDate } from '../../utils/discovery';

const activityIcons = {
  joined: Users,
  invitation: KeyRound,
  results: BarChart3,
  created: FilePlus2,
  reminder: Bell,
};

export const DashboardPage: React.FC = () => {
  useDocumentTitle('Dashboard');
  const { firebaseUser, profile } = useAuth();
  const displayName =
    profile?.fullName ||
    firebaseUser?.displayName ||
    firebaseUser?.phoneNumber ||
    firebaseUser?.email ||
    'Member';
  const organization = profile?.organization || 'Your VoteSphere Workspace';

  const activeElections = DEMO_ELECTIONS.filter((e) => e.status === 'Active');
  const upcomingElections = DEMO_ELECTIONS.filter((e) => e.status === 'Upcoming');
  const completedElections = DEMO_ELECTIONS.filter((e) => e.status === 'Completed');
  const myParticipations = DEMO_ELECTIONS.filter((e) => e.userParticipated);
  const awaitingParticipation = activeElections.filter((e) => !e.userParticipated);
  const recentlyJoined = DEMO_ELECTIONS.filter((e) => e.userRole === 'Participant').slice(0, 2);
  const recommended = DEMO_ELECTIONS.filter((e) => e.recommended).slice(0, 4);

  const summaryStats = [
    {
      label: 'Available Elections',
      value: DEMO_ELECTIONS.length,
      helper: 'Across 9 demo categories',
      icon: Compass,
      accent: 'text-[#4338CA] dark:text-[#22D3EE] bg-[#4338CA]/10 dark:bg-[#4F46E5]/20',
    },
    {
      label: 'My Participations',
      value: myParticipations.length,
      helper: 'Recorded in demo history',
      icon: CheckCircle2,
      accent: 'text-[#059669] dark:text-[#34D399] bg-[#059669]/10 dark:bg-[#059669]/20',
    },
    {
      label: 'Active Elections',
      value: activeElections.length,
      helper: 'Open for preview now',
      icon: Radio,
      accent: 'text-[#7C3AED] dark:text-[#A78BFA] bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20',
    },
    {
      label: 'Completed Elections',
      value: completedElections.length,
      helper: 'Demo results published',
      icon: BarChart3,
      accent: 'text-[#0891B2] dark:text-[#22D3EE] bg-[#0891B2]/10 dark:bg-[#0891B2]/20',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
            Overview · {organization}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Welcome back, {displayName}!
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Stay informed, participate in elections, and make your voice count.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/invitation"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#141B2D] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50 transition-colors"
          >
            <KeyRound className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
            <span>Enter Invite Code</span>
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium transition-colors"
          >
            <span>Explore Elections</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <DemoBanner
        title="Sample Dashboard Content — Demo Mode Preview"
        description="Counts, activity entries, and recommended elections below are illustrative preview records. Sign in and switch to Live mode in the sidebar to connect your real Firebase profile, participation receipts, notifications, and live election workflows."
      />

      {/* Summary Stat Cards */}
      <section aria-label="Election summary statistics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {summaryStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} padding="md" className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${stat.accent}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  DEMO
                </span>
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white tabular-nums font-[var(--font-display)]">
                  {stat.value}
                </p>
                <p className="text-sm font-medium text-[#0F172A] dark:text-slate-200">
                  {stat.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{stat.helper}</p>
              </div>
            </Card>
          );
        })}
      </section>

      {/* Main Grid: Your Election Activity + Recent Activity Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-white">
              Your Election Activity
            </h2>
            <Link
              to="/my-elections"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline whitespace-nowrap"
            >
              <span>Manage all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Recently Joined */}
            <Card padding="md" className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
                <Users className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                <span>Recently Joined Elections</span>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-[#25304B]">
                {recentlyJoined.map((election) => (
                  <li key={election.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                    <Link
                      to={`/election/${election.id}`}
                      className="text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors block"
                    >
                      {election.title}
                    </Link>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="truncate">{election.organization}</span>
                      <StatusIndicator status={election.status} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Awaiting Participation */}
            <Card padding="md" className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
                <Clock className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
                <span>Awaiting Participation</span>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-[#25304B]">
                {awaitingParticipation.slice(0, 2).map((election) => (
                  <li key={election.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                    <Link
                      to={`/election/${election.id}`}
                      className="text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors block"
                    >
                      {election.title}
                    </Link>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="tabular-nums">Closes {formatReadableDate(election.endDate)}</span>
                      <Link
                        to={`/election/${election.id}`}
                        className="font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline whitespace-nowrap"
                      >
                        Review
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Upcoming Elections */}
            <Card padding="md" className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
                <CalendarClock className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                <span>Upcoming Elections</span>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-[#25304B]">
                {upcomingElections.slice(0, 2).map((election) => (
                  <li key={election.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                    <Link
                      to={`/election/${election.id}`}
                      className="text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors block"
                    >
                      {election.title}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Opens {formatReadableDate(election.startDate)} · {election.category}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Completed Elections */}
            <Card padding="md" className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
                <CheckCircle2 className="h-4 w-4 text-[#059669] dark:text-[#34D399]" aria-hidden="true" />
                <span>Completed Elections</span>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-[#25304B]">
                {completedElections.slice(0, 2).map((election) => (
                  <li key={election.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                    <Link
                      to={`/results?election=${election.id}`}
                      className="text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors block"
                    >
                      {election.title}
                    </Link>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="tabular-nums">Ended {formatReadableDate(election.endDate)}</span>
                      <Link
                        to={`/results?election=${election.id}`}
                        className="font-medium text-[#059669] dark:text-[#34D399] hover:underline whitespace-nowrap"
                      >
                        Demo Results
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </section>

        {/* Recent Activity Timeline */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-white">
              Recent Activity
            </h2>
            <Link
              to="/notifications"
              className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline whitespace-nowrap"
            >
              Notifications
            </Link>
          </div>

          <Card padding="md">
            <ol className="space-y-5">
              {DEMO_ACTIVITY_TIMELINE.map((item, idx) => {
                const Icon = activityIcons[item.type];
                const isLast = idx === DEMO_ACTIVITY_TIMELINE.length - 1;
                return (
                  <li key={item.id} className="relative flex gap-3.5">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[15px] top-9 -bottom-4 w-px bg-slate-200 dark:bg-[#25304B]"
                      />
                    )}
                    <span className="relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4338CA]/10 dark:bg-[#4F46E5]/20 text-[#4338CA] dark:text-[#22D3EE] shrink-0">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm font-medium text-[#0F172A] dark:text-white leading-snug">
                        {item.title}
                      </p>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.description}
                      </p>
                      <div className="flex items-center gap-3 pt-0.5">
                        <span className="text-[11px] text-slate-500 dark:text-slate-500">
                          {item.timestamp}
                        </span>
                        {item.relatedElectionId && (
                          <Link
                            to={`/election/${item.relatedElectionId}`}
                            className="text-[11px] font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline"
                          >
                            View election
                          </Link>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </section>
      </div>

      {/* Recommended for You */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-white">
              Recommended for You
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Sample elections curated based on campus and community categories (demo content).
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Browse all elections</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {recommended.map((election) => (
            <PlatformElectionCard
              key={election.id}
              election={election}
              actionLabel="View Election"
            />
          ))}
        </div>
      </section>
    </div>
  );
};
