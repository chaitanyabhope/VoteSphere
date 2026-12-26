import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, RefreshCw, Vote } from 'lucide-react';
import { listPublicElections } from '../../services/electionService';
import type { ElectionDoc } from '../../types/firebase';
import {
  formatCategoryLabel,
  formatShortDate,
  getComputedElectionPhase,
  sortElectionsFeaturedFirst,
} from '../../utils/liveElection';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ElectionTierBadge } from '../../components/elections/ElectionTierBadge';

export const ResultsPage: React.FC = () => {
  useDocumentTitle('Election Results');
  const [elections, setElections] = useState<ElectionDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listPublicElections(100);
      const eligible = list.filter(
        (e) => getComputedElectionPhase(e) === 'Closed' || e.resultsVisibility === 'live'
      );
      setElections(sortElectionsFeaturedFirst(eligible));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load election results.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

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
          Review live turnout and published totals for closed public elections.
        </p>
      </section>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[0, 1].map((idx) => (
            <div key={idx} className="h-44 rounded-xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />
          ))}
        </div>
      ) : elections.length === 0 ? (
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" aria-hidden="true" />}
          title="No published results yet"
          description="Results appear here automatically when elections close or publish live tallies."
          actionLabel="Explore Elections"
          actionTo="/explore"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {elections.map((el) => (
            <Card key={el.id} padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <ElectionTierBadge election={el} />
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {getComputedElectionPhase(el)}
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {el.organization} · {formatCategoryLabel(el.category)}
                </p>
                <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">{el.title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatShortDate(el.startAt)} – {formatShortDate(el.endAt)}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-[#25304B] flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] dark:text-white tabular-nums">
                  <Vote className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                  {el.totalVotes.toLocaleString()} votes recorded
                </span>
                <Link
                  to={`/election/${el.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
                >
                  <span>View Election</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
