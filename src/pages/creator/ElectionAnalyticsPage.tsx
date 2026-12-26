import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BarChart3, Calendar, CheckCircle2, Circle, TrendingUp, Users } from 'lucide-react';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { calculateParticipationRate } from '../../utils/wizardValidation';
import { ElectionSubNav } from '../../components/elections/ElectionSubNav';
import { Card } from '../../components/common/Card';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { DemoBanner } from '../../components/common/DemoBanner';
import { EmptyState } from '../../components/feedback/EmptyState';

export const ElectionAnalyticsPage: React.FC = () => {
  const { electionId = '' } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const { getElection, getCandidates } = usePrompt3();

  const election = getElection(electionId);
  const candidates = getCandidates(electionId);

  useDocumentTitle(election ? `Analytics — ${election.title}` : 'Election Analytics');

  const candidateDistribution = useMemo(() => {
    if (!election || candidates.length === 0) return [];
    const total = Math.max(election.participantCount, 1);
    const weights = candidates.map((_, idx) => Math.max(12, 48 - idx * 14));
    const weightSum = weights.reduce((a, b) => a + b, 0);
    return candidates.map((cand, idx) => {
      const share = Math.round((weights[idx] / weightSum) * 1000) / 10;
      const demoVotes = Math.round((total * weights[idx]) / weightSum);
      return {
        id: cand.id,
        name: cand.fullName,
        position: cand.position,
        demoVotes,
        percentage: share,
      };
    });
  }, [election, candidates]);

  const participationTrend = useMemo(() => {
    const base = election?.participantCount ?? 0;
    const fractions = [0.12, 0.24, 0.19, 0.21, 0.14, 0.1];
    const labels = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6'];
    return labels.map((label, idx) => {
      const count = Math.round(base * fractions[idx]);
      return { label, count, pctOfPeak: Math.round((fractions[idx] / 0.24) * 100) };
    });
  }, [election]);

  if (!election) {
    return (
      <div className="space-y-4">
        <Link
          to="/creator-dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Creator Dashboard</span>
        </Link>
        <EmptyState
          title="Election not found"
          description="Select an election from Manage Elections to inspect illustrative analytics."
          actionLabel="Manage Elections"
          onAction={() => navigate('/manage-elections')}
        />
      </div>
    );
  }

  const participationRate = calculateParticipationRate(
    election.participantCount,
    election.eligibleCount
  );

  const timelineItems = [
    { label: 'Registration Opened', date: election.registrationStart, done: true },
    { label: 'Registration Closed', date: election.registrationEnd, done: election.status !== 'Draft' },
    {
      label: 'Voting Started',
      date: election.votingStart,
      done: ['Voting Open', 'Voting Closed', 'Results Published', 'Archived'].includes(election.status),
    },
    {
      label: 'Voting Ends',
      date: election.votingEnd,
      done: ['Voting Closed', 'Results Published', 'Archived'].includes(election.status),
    },
  ];

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <Link
          to="/manage-elections"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#4338CA] dark:hover:text-[#22D3EE]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Manage Elections</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <StatusIndicator status={election.status} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Election Analytics
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {election.title} · {election.organization}
        </p>
      </section>

      <ElectionSubNav electionId={election.id} />

      <DemoBanner
        title="Illustrative Demo Analytics Only"
        description="Turnout trends and candidate distribution values shown below are simulated placeholders for interface preview. Live analytics will come from verified Firestore counts in Prompt 4."
      />

      {/* Top Metrics */}
      <section aria-label="Election analytics summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="md" className="space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Eligible Participants</span>
          </p>
          <p className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
            {election.eligibleCount.toLocaleString()}
          </p>
        </Card>
        <Card padding="md" className="space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#059669] dark:text-[#34D399]" aria-hidden="true" />
            <span>Total Participants (Demo)</span>
          </p>
          <p className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
            {election.participantCount.toLocaleString()}
          </p>
        </Card>
        <Card padding="md" className="space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
            <span>Participation Percentage</span>
          </p>
          <p className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
            {participationRate.toFixed(1)}%
          </p>
        </Card>
        <Card padding="md" className="space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Candidates Listed</span>
          </p>
          <p className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
            {candidates.length}
          </p>
        </Card>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Candidate Distribution */}
        <Card padding="lg" className="xl:col-span-7 space-y-5">
          <div className="flex items-center gap-2 text-base font-semibold text-[#0F172A] dark:text-white">
            <BarChart3 className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Illustrative Candidate Distribution (Demo)</span>
          </div>

          {candidateDistribution.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No candidates have been added to this election yet.
            </p>
          ) : (
            <div className="space-y-4">
              {candidateDistribution.map((row, idx) => (
                <div key={row.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <span className="font-semibold text-[#0F172A] dark:text-white">{row.name}</span>
                      <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                        {row.position}
                      </span>
                    </div>
                    <span className="tabular-nums text-xs sm:text-sm whitespace-nowrap">
                      <strong className="text-[#0F172A] dark:text-white">
                        {row.percentage.toFixed(1)}%
                      </strong>{' '}
                      <span className="text-slate-500 dark:text-slate-400">
                        ({row.demoVotes.toLocaleString()} demo)
                      </span>
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={row.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${row.name} demo percentage`}
                    className="h-3.5 w-full rounded-md bg-slate-100 dark:bg-[#1A243B] overflow-hidden"
                  >
                    <div
                      style={{ width: `${row.percentage}%` }}
                      className={
                        idx === 0
                          ? 'h-full rounded-md bg-gradient-to-r from-[#4338CA] via-[#7C3AED] to-[#06B6D4]'
                          : idx === 1
                          ? 'h-full rounded-md bg-[#7C3AED]/75 dark:bg-[#8B5CF6]/80'
                          : 'h-full rounded-md bg-[#0891B2]/75 dark:bg-[#22D3EE]/80'
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Participation Trend */}
        <Card padding="lg" className="xl:col-span-5 space-y-5">
          <div className="flex items-center gap-2 text-base font-semibold text-[#0F172A] dark:text-white">
            <TrendingUp className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Participation Trend (Demo)</span>
          </div>
          <div className="grid grid-cols-6 gap-2.5 items-end h-44 pt-4">
            {participationTrend.map((point) => (
              <div key={point.label} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                  {point.count}
                </span>
                <div className="w-full h-28 rounded-md bg-slate-100 dark:bg-[#1A243B] flex items-end overflow-hidden">
                  <div
                    style={{ height: `${Math.max(point.pctOfPeak, 8)}%` }}
                    className="w-full rounded-t-md bg-[#4338CA] dark:bg-[#22D3EE]"
                  />
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{point.label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Election Timeline */}
      <Card padding="lg" className="space-y-4">
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
          Election Schedule Timeline
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {timelineItems.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-slate-200 dark:border-[#25304B] bg-[#F4F6FB]/70 dark:bg-[#0F1526] p-3.5 space-y-1.5"
            >
              <div className="flex items-center gap-2">
                {item.done ? (
                  <CheckCircle2 className="h-4 w-4 text-[#059669] dark:text-[#34D399]" aria-hidden="true" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-400" aria-hidden="true" />
                )}
                <p className="text-xs font-semibold text-[#0F172A] dark:text-white">{item.label}</p>
              </div>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums pl-6">
                {item.date}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
