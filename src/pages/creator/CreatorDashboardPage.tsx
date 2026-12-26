import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileEdit, Flame, Plus, Radio, RefreshCw, Vote } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { listAllElectionsForAdmin, listMyCreatedElections } from '../../services/electionService';
import type { ElectionDoc } from '../../types/firebase';
import { getComputedElectionPhase, isMainElection, sortElectionsFeaturedFirst } from '../../utils/liveElection';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/feedback/EmptyState';
import { LiveElectionCard } from '../../components/elections/LiveElectionCard';

export const CreatorDashboardPage: React.FC = () => {
  useDocumentTitle('Creator Dashboard');
  const { firebaseUser, isSuperAdmin } = useAuth();
  const [elections, setElections] = useState<ElectionDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setError(null);
    try {
      const list = isSuperAdmin
        ? await listAllElectionsForAdmin(100)
        : await listMyCreatedElections(firebaseUser.uid, 100);
      setElections(sortElectionsFeaturedFirst(list));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load creator dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser?.uid, isSuperAdmin]);

  const stats = useMemo(() => {
    const active = elections.filter((e) => getComputedElectionPhase(e) === 'Live').length;
    const drafts = elections.filter((e) => e.status === 'draft').length;
    const main = elections.filter((e) => isMainElection(e)).length;
    const totalVotes = elections.reduce((acc, el) => acc + el.totalVotes, 0);
    return { total: elections.length, active, drafts, main, totalVotes };
  }, [elections]);

  const summaryCards = [
    { label: 'Total Elections', value: stats.total, icon: Vote, color: 'text-[#4338CA] dark:text-[#22D3EE]' },
    { label: 'Live Now', value: stats.active, icon: Radio, color: 'text-emerald-600 dark:text-emerald-300' },
    { label: 'Main Elections', value: stats.main, icon: Flame, color: 'text-orange-600 dark:text-orange-300' },
    { label: 'Drafts', value: stats.drafts, icon: FileEdit, color: 'text-amber-600 dark:text-amber-300' },
    { label: 'Total Votes', value: stats.totalVotes.toLocaleString(), icon: CheckCircle2, color: 'text-[#7C3AED] dark:text-[#A78BFA]' },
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
            {isSuperAdmin
              ? 'Manage all platform elections, spotlight Main Hot elections, and review live turnout.'
              : 'Launch community elections, add candidates, and track your live elections.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/manage-elections"
            className="inline-flex items-center justify-center h-10 px-4 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#141B2D] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50 transition-colors whitespace-nowrap"
          >
            Manage All
          </Link>
          <Link
            to="/create-election"
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Election</span>
          </Link>
        </div>
      </section>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      <section aria-label="Creator summary statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} padding="md" className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
                <Icon className={`h-4 w-4 shrink-0 ${card.color}`} aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                {loading ? '—' : card.value}
              </p>
            </Card>
          );
        })}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
            Your Elections
          </h2>
          <Link
            to="/manage-elections"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
          >
            <span>Open manager</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="h-52 rounded-xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />
            ))}
          </div>
        ) : elections.length === 0 ? (
          <EmptyState
            icon={<Vote className="h-6 w-6" aria-hidden="true" />}
            title="No elections created yet"
            description="Create your first election to start adding candidates, inviting voters, and tracking real results."
            actionLabel="Create Election"
            actionTo="/create-election"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {elections.slice(0, 6).map((el) => (
              <LiveElectionCard key={el.id} election={el} isOwner />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
