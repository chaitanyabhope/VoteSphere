import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Award, BarChart3, Calendar, CheckCircle2, Users } from 'lucide-react';
import { DEMO_ELECTION_RESULTS } from '../../data/results';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { DemoBanner } from '../../components/common/DemoBanner';
import { cn } from '../../utils/cn';

export const ResultsPage: React.FC = () => {
  useDocumentTitle('Election Results');
  const [searchParams] = useSearchParams();
  const initialElectionId = searchParams.get('election');

  const [selectedId, setSelectedId] = useState<string>(() => {
    const match = DEMO_ELECTION_RESULTS.find((r) => r.electionId === initialElectionId);
    return match ? match.electionId : DEMO_ELECTION_RESULTS[0].electionId;
  });

  const selectedResult = useMemo(
    () =>
      DEMO_ELECTION_RESULTS.find((r) => r.electionId === selectedId) ?? DEMO_ELECTION_RESULTS[0],
    [selectedId]
  );

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
          Outcome Reports
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Election Results
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Browse completed demo elections and inspect illustrative outcome distributions.
        </p>
      </section>

      <DemoBanner
        title="Illustrative Demo Results Only"
        description="These are illustrative demo results. Actual election results will be available after backend integration."
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Completed Elections List */}
        <aside className="xl:col-span-4 space-y-3" aria-label="Completed demo elections">
          <h2 className="text-sm font-semibold text-[#0F172A] dark:text-slate-200 px-1">
            Completed Demo Elections ({DEMO_ELECTION_RESULTS.length})
          </h2>
          <div className="space-y-2.5">
            {DEMO_ELECTION_RESULTS.map((item) => {
              const active = item.electionId === selectedResult.electionId;
              return (
                <button
                  key={item.electionId}
                  type="button"
                  onClick={() => setSelectedId(item.electionId)}
                  aria-pressed={active}
                  className={cn(
                    'w-full text-left rounded-xl border p-4 space-y-2 transition-colors cursor-pointer',
                    active
                      ? 'bg-white dark:bg-[#141B2D] border-[#4338CA] dark:border-[#22D3EE] ring-1 ring-[#4338CA]/20 dark:ring-[#22D3EE]/25'
                      : 'bg-white/80 dark:bg-[#141B2D]/70 border-slate-200 dark:border-[#25304B] hover:border-[#4338CA]/40 dark:hover:border-[#7C3AED]/50'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusIndicator status={item.status} />
                    <Badge variant="neutral">{item.category}</Badge>
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-white leading-snug">
                    {item.electionTitle}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span>{item.organization}</span>
                    <span aria-hidden="true">·</span>
                    <span className="whitespace-nowrap tabular-nums">
                      Published {item.publishedDate}
                    </span>
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Selected Result Breakdown */}
        <div className="xl:col-span-8 space-y-5">
          <Card padding="lg" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusIndicator status={selectedResult.status} />
                  <Badge variant="neutral">{selectedResult.category}</Badge>
                  <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    DEMO DATA
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-white">
                  {selectedResult.electionTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {selectedResult.organization}
                </p>
              </div>
              <Link
                to={`/election/${selectedResult.electionId}`}
                className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline whitespace-nowrap shrink-0"
              >
                View Election Details
              </Link>
            </div>

            {/* Key Totals */}
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-[#25304B]">
              <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-4 space-y-1">
                <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Users className="h-3.5 w-3.5 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                  <span>Total Participants</span>
                </dt>
                <dd className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                  {selectedResult.totalParticipants.toLocaleString()}
                </dd>
              </div>
              <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-4 space-y-1">
                <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#059669] dark:text-[#34D399]" aria-hidden="true" />
                  <span>Total Valid Votes (Demo)</span>
                </dt>
                <dd className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                  {selectedResult.totalValidVotes.toLocaleString()}
                </dd>
              </div>
              <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-4 space-y-1">
                <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
                  <span>Result Publication Date</span>
                </dt>
                <dd className="text-lg font-bold text-[#0F172A] dark:text-white tabular-nums pt-0.5">
                  {selectedResult.publishedDate}
                </dd>
              </div>
            </dl>

            {/* Winner Announcement */}
            <div className="rounded-xl border border-[#4338CA]/25 dark:border-[#7C3AED]/40 bg-gradient-to-r from-[#4338CA]/[0.07] via-[#7C3AED]/[0.05] to-[#06B6D4]/[0.06] dark:from-[#4338CA]/20 dark:via-[#7C3AED]/15 dark:to-[#06B6D4]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#4338CA] dark:bg-[#4F46E5] text-white shrink-0">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
                    Illustrative Winner Announcement (Demo)
                  </p>
                  <p className="text-lg font-bold text-[#0F172A] dark:text-white">
                    {selectedResult.winnerName}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {selectedResult.winnerPosition}
                  </p>
                </div>
              </div>
              <Link
                to={`/candidate/${selectedResult.winnerCandidateId}`}
                className="inline-flex items-center justify-center h-9 px-4 rounded-lg border border-[#4338CA]/30 dark:border-[#22D3EE]/35 bg-white dark:bg-[#141B2D] text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:bg-slate-50 dark:hover:bg-[#1A243B] transition-colors whitespace-nowrap shrink-0"
              >
                View Candidate Profile
              </Link>
            </div>

            {/* Horizontal Bar Distribution Chart */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
                <BarChart3 className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                <span>Candidate Results &amp; Percentage Distribution</span>
              </div>

              <div className="space-y-4">
                {selectedResult.rows.map((row) => {
                  const isWinner = row.candidateId === selectedResult.winnerCandidateId;
                  return (
                    <div key={row.candidateId} className="space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                        <div className="min-w-0">
                          <Link
                            to={`/candidate/${row.candidateId}`}
                            className="font-semibold text-[#0F172A] dark:text-white hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors"
                          >
                            {row.candidateName}
                          </Link>
                          <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                            {isWinner ? 'Leading (Demo)' : row.position}
                          </span>
                        </div>
                        <div className="text-right tabular-nums whitespace-nowrap">
                          <span className="font-semibold text-[#0F172A] dark:text-white">
                            {row.percentage.toFixed(1)}%
                          </span>
                          <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                            ({row.votes.toLocaleString()} votes)
                          </span>
                        </div>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuenow={row.percentage}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${row.candidateName} illustrative share`}
                        className="h-3.5 w-full rounded-md bg-slate-100 dark:bg-[#1A243B] overflow-hidden"
                      >
                        <div
                          style={{ width: `${row.percentage}%` }}
                          className={cn(
                            'h-full rounded-md transition-[width] duration-500',
                            isWinner
                              ? 'bg-gradient-to-r from-[#4338CA] via-[#7C3AED] to-[#06B6D4]'
                              : 'bg-slate-400 dark:bg-slate-500'
                          )}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">
                These are illustrative demo results. Actual election results will be available after
                backend integration.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
