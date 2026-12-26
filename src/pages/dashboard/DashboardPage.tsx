import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckSquare,
  FolderKanban,
  Radio,
  Vote,
} from 'lucide-react';
import { DEMO_ACTIVITIES, DEMO_DASHBOARD_SUMMARY, DEMO_ELECTIONS } from '../../constants/demoData';
import { ROUTES } from '../../constants';
import { calculateElectionStatus, formatElectionDate } from '../../utils/electionStatus';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StatCard } from '../../components/cards/StatCard';
import { ElectionCard } from '../../components/cards/ElectionCard';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Card } from '../../components/common/Card';

export const DashboardPage: React.FC = () => {
  useDocumentTitle('Dashboard');

  const activeElections = DEMO_ELECTIONS.filter(
    (election) => calculateElectionStatus(election) === 'Live'
  );
  const upcomingElections = DEMO_ELECTIONS.filter((election) => {
    const s = calculateElectionStatus(election);
    return s === 'Upcoming' || s === 'Scheduled';
  });
  const myCreatedElections = DEMO_ELECTIONS.filter(
    (election) => election.creatorId === 'demo-user-organizer-01'
  );
  const recentlyViewed = DEMO_ELECTIONS.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-white">
            Welcome to VoteSphere
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Dashboard foundation preview showcasing organized elections, schedules, and activity.
          </p>
        </div>
        <Link
          to={ROUTES.explore}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF] hover:text-[#14213D] dark:hover:text-white whitespace-nowrap shrink-0"
        >
          <span>Explore all elections</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <DemoBanner
        title="All dashboard statistics and entries are DEMO DATA"
        description="Cloud Firestore and Firebase Authentication are not connected yet. Metrics below illustrate the Part 1 dashboard layout only."
      />

      {/* Summary KPI cards */}
      <section aria-label="Dashboard summary metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          label="Total Elections"
          value={DEMO_DASHBOARD_SUMMARY.totalElections}
          helperText="Sample catalog"
          icon={<Vote className="h-5 w-5" aria-hidden="true" />}
          isDemo
        />
        <StatCard
          label="Active Elections"
          value={activeElections.length}
          helperText="Open live window"
          icon={<Radio className="h-5 w-5" aria-hidden="true" />}
          isDemo
        />
        <StatCard
          label="Votes Participated"
          value={DEMO_DASHBOARD_SUMMARY.votesParticipated}
          helperText="Preview history"
          icon={<CheckSquare className="h-5 w-5" aria-hidden="true" />}
          isDemo
        />
        <StatCard
          label="Elections Created"
          value={myCreatedElections.length}
          helperText="Organizer drafts"
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
          isDemo
        />
      </section>

      {/* Active Elections */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-[#14213D] dark:text-white">Active Elections</h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            {activeElections.length} live · DEMO DATA
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {activeElections.map((election) => (
            <ElectionCard key={election.id} election={election} />
          ))}
        </div>
      </section>

      {/* Upcoming + Recent Activity split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 space-y-4">
          <h2 className="text-xl font-semibold text-[#14213D] dark:text-white">
            Upcoming Elections
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {upcomingElections.map((election) => (
              <ElectionCard key={election.id} election={election} />
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-4">
          <h2 className="text-xl font-semibold text-[#14213D] dark:text-white">Recent Activity</h2>
          <Card padding="none" className="divide-y divide-slate-200/80 dark:divide-[#24324B]">
            {DEMO_ACTIVITIES.map((item) => (
              <div key={item.id} className="p-4 sm:p-5 flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2F8] dark:bg-[#1B2840] text-[#3157D5] dark:text-[#93ADFF] shrink-0">
                  <Activity className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-semibold text-[#14213D] dark:text-white">
                    {item.title}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-500 tabular-nums">
                    {formatElectionDate(item.timestamp)} · DEMO DATA
                  </p>
                </div>
              </div>
            ))}
          </Card>
        </section>
      </div>

      {/* My Created Elections */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-[#14213D] dark:text-white">
            My Created Elections
          </h2>
          <Link
            to={ROUTES.myElections}
            className="text-sm font-medium text-[#3157D5] dark:text-[#93ADFF] hover:underline whitespace-nowrap"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {myCreatedElections.map((election) => (
            <ElectionCard key={election.id} election={election} />
          ))}
        </div>
      </section>

      {/* Recently Viewed Elections */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[#14213D] dark:text-white">
          Recently Viewed Elections
        </h2>
        <Card padding="none" className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[600px]">
            <thead className="border-b border-slate-200 dark:border-[#24324B] bg-slate-50/75 dark:bg-[#111A2B] text-xs font-semibold text-slate-600 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Election</th>
                <th className="px-5 py-3">Organization</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-[#24324B]">
              {recentlyViewed.map((election) => (
                <tr
                  key={election.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-[#1B2840]/50 transition-colors"
                >
                  <td className="px-5 py-3.5 font-medium text-[#14213D] dark:text-white">
                    {election.title}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">
                    {election.organizationName}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                    {calculateElectionStatus(election)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      to={`/election/${election.id}`}
                      className="font-semibold text-[#3157D5] dark:text-[#93ADFF] hover:underline whitespace-nowrap"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>
    </div>
  );
};
