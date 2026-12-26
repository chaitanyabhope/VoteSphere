import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  FileEdit,
  KeyRound,
  Plus,
  Radio,
  Users,
  Vote,
} from 'lucide-react';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatReadableDate } from '../../utils/discovery';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { DemoBanner } from '../../components/common/DemoBanner';

export const CreatorDashboardPage: React.FC = () => {
  useDocumentTitle('Creator Dashboard');
  const { elections } = usePrompt3();

  const stats = useMemo(() => {
    const total = elections.length;
    const active = elections.filter((e) => e.status === 'Voting Open' || e.status === 'Registration Open').length;
    const draft = elections.filter((e) => e.status === 'Draft').length;
    const completed = elections.filter(
      (e) => e.status === 'Voting Closed' || e.status === 'Results Published'
    ).length;
    const participants = elections.reduce((acc, el) => acc + el.participantCount, 0);
    return { total, active, draft, completed, participants };
  }, [elections]);

  const recentlyCreated = useMemo(
    () => [...elections].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 4),
    [elections]
  );

  const endingSoon = useMemo(
    () =>
      elections
        .filter((e) => e.status === 'Voting Open' || e.status === 'Registration Open')
        .sort((a, b) => (a.votingEnd > b.votingEnd ? 1 : -1))
        .slice(0, 3),
    [elections]
  );

  const summaryCards = [
    { label: 'Total Elections', value: stats.total, icon: Vote, color: 'text-[#4338CA] dark:text-[#22D3EE]' },
    { label: 'Active Elections', value: stats.active, icon: Radio, color: 'text-[#059669] dark:text-[#34D399]' },
    { label: 'Draft Elections', value: stats.draft, icon: FileEdit, color: 'text-[#B45309] dark:text-[#FBBF24]' },
    { label: 'Completed Elections', value: stats.completed, icon: CheckCircle2, color: 'text-[#6D28D9] dark:text-[#A78BFA]' },
    { label: 'Total Participants', value: stats.participants.toLocaleString(), icon: Users, color: 'text-[#0891B2] dark:text-[#22D3EE]' },
  ];

  return (
    <div className="space-y-7">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
            Creator Studio
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Creator Dashboard
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Organize elections, manage candidate slates, track invitations, and review demo analytics.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/manage-elections"
            className="inline-flex items-center justify-center h-10 px-4 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#141B2D] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1A243B] transition-colors whitespace-nowrap"
          >
            Manage All Elections
          </Link>
          <Link
            to="/create-election"
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Election</span>
          </Link>
        </div>
      </section>

      <DemoBanner
        title="Creator Preview Mode"
        description="Counts, newly created drafts, and updates live inside local React state for Prompt 3. Real Firestore persistence arrives in Prompt 4."
      />

      {/* 5 Summary KPI Cards */}
      <section aria-label="Creator summary statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} padding="md" className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <Icon className={`h-4 w-4 shrink-0 ${card.color}`} aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                {card.value}
              </p>
            </Card>
          );
        })}
      </section>

      {/* Main Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {/* Recently Created */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                Recently Created Elections
              </h2>
              <Link
                to="/manage-elections"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
              >
                <span>Open manager</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-[#25304B]">
              {recentlyCreated.map((election) => (
                <div
                  key={election.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusIndicator status={election.status} />
                      <Badge variant="neutral">{election.category}</Badge>
                    </div>
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white truncate">
                      {election.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {election.organization} · {election.candidateCount} candidates ·{' '}
                      <span className="tabular-nums">{election.participantCount.toLocaleString()}</span>{' '}
                      participants
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/manage-candidates/${election.id}`}
                      className="inline-flex items-center h-8 px-3 rounded-lg border border-slate-200 dark:border-[#25304B] text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:border-[#4338CA]/50"
                    >
                      Candidates
                    </Link>
                    <Link
                      to={`/election-analytics/${election.id}`}
                      className="inline-flex items-center h-8 px-3 rounded-lg border border-slate-200 dark:border-[#25304B] text-xs font-medium text-[#4338CA] dark:text-[#22D3EE] hover:border-[#4338CA]/50"
                    >
                      Analytics
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* My Elections Snapshot */}
          <Card padding="lg" className="space-y-4">
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
              My Elections Overview
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#25304B] text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Election</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 pr-4 font-medium">Access</th>
                    <th className="py-2.5 text-right font-medium">Participants</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#25304B]">
                  {elections.slice(0, 6).map((el) => (
                    <tr key={el.id} className="hover:bg-slate-50/70 dark:hover:bg-[#1A243B]/40">
                      <td className="py-3 pr-4 min-w-[200px]">
                        <Link
                          to={`/manage-candidates/${el.id}`}
                          className="font-semibold text-[#0F172A] dark:text-white hover:text-[#4338CA] dark:hover:text-[#22D3EE]"
                        >
                          {el.title}
                        </Link>
                      </td>
                      <td className="py-3 pr-4">
                        <StatusIndicator status={el.status} />
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={el.accessType === 'Public' ? 'primary' : 'violet'}>
                          {el.accessType}
                        </Badge>
                      </td>
                      <td className="py-3 text-right font-medium tabular-nums text-[#0F172A] dark:text-slate-100">
                        {el.participantCount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Sidebar */}
        <aside className="xl:col-span-4 space-y-6">
          <Card padding="lg" className="space-y-4">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
              <span>Elections Ending Soon</span>
            </h2>
            <div className="space-y-3">
              {endingSoon.map((el) => (
                <div
                  key={el.id}
                  className="rounded-lg border border-slate-200 dark:border-[#25304B] bg-[#F4F6FB]/70 dark:bg-[#0F1526] p-3.5 space-y-1.5"
                >
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-white leading-snug">
                    {el.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Closes {formatReadableDate(el.votingEnd)}
                  </p>
                  <Link
                    to={`/election-analytics/${el.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
                  >
                    <span>Check turnout</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="lg" className="space-y-3">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Quick Actions
            </h2>
            <div className="flex flex-col gap-2">
              <Link
                to="/create-election"
                className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-[#25304B] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50"
              >
                <Plus className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                <span>Launch Creation Wizard</span>
              </Link>
              <Link
                to="/manage-participants/el-campus-senate-2027"
                className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-[#25304B] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50"
              >
                <Users className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
                <span>Manage Participant Roll</span>
              </Link>
              <Link
                to="/manage-invitations/el-harborview-committee"
                className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-[#25304B] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50"
              >
                <KeyRound className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                <span>Manage Invitation Codes</span>
              </Link>
              <Link
                to="/election-analytics/el-campus-senate-2027"
                className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-[#25304B] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50"
              >
                <BarChart3 className="h-4 w-4 text-[#059669] dark:text-[#34D399]" aria-hidden="true" />
                <span>Inspect Demo Analytics</span>
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
};
