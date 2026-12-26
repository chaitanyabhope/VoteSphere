import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Plus, RefreshCw, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { listMyCreatedElections } from '../../services/electionService';
import { listMyParticipation } from '../../services/votingService';
import type { ElectionDoc, ElectionParticipationDoc } from '../../types/firebase';
import {
  formatCategoryLabel,
  formatShortDate,
  getComputedElectionPhase,
  sortElectionsFeaturedFirst,
} from '../../utils/liveElection';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Button } from '../../components/common/Button';
import { Tabs } from '../../components/common/Tabs';
import { SearchBar } from '../../components/forms/SearchBar';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ElectionTierBadge } from '../../components/elections/ElectionTierBadge';

type MyElectionsTab = 'created' | 'voted' | 'drafts' | 'closed';

export const MyElectionsPage: React.FC = () => {
  useDocumentTitle('My Elections');
  const { firebaseUser } = useAuth();

  const [created, setCreated] = useState<ElectionDoc[]>([]);
  const [receipts, setReceipts] = useState<ElectionParticipationDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<MyElectionsTab>('created');
  const [search, setSearch] = useState('');

  const loadMine = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setError(null);
    try {
      const [createdDocs, receiptDocs] = await Promise.all([
        listMyCreatedElections(firebaseUser.uid, 100),
        listMyParticipation(firebaseUser.uid).catch(() => [] as ElectionParticipationDoc[]),
      ]);
      setCreated(sortElectionsFeaturedFirst(createdDocs));
      setReceipts(receiptDocs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your elections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMine();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser?.uid]);

  const draftList = useMemo(() => created.filter((e) => e.status === 'draft'), [created]);
  const closedList = useMemo(
    () => created.filter((e) => getComputedElectionPhase(e) === 'Closed'),
    [created]
  );

  const tabOptions = [
    { id: 'created' as const, label: 'Created by Me', count: created.length },
    { id: 'voted' as const, label: 'Voted In', count: receipts.length },
    { id: 'drafts' as const, label: 'Drafts', count: draftList.length },
    { id: 'closed' as const, label: 'Closed', count: closedList.length },
  ];

  const q = search.trim().toLowerCase();

  const visibleCreated = useMemo(() => {
    const source = activeTab === 'drafts' ? draftList : activeTab === 'closed' ? closedList : created;
    if (!q) return source;
    return source.filter((el) =>
      `${el.title} ${el.organization} ${formatCategoryLabel(el.category)}`.toLowerCase().includes(q)
    );
  }, [activeTab, created, draftList, closedList, q]);

  const visibleReceipts = useMemo(() => {
    if (!q) return receipts;
    return receipts.filter((r) =>
      `${r.electionTitle} ${r.receiptRef}`.toLowerCase().includes(q)
    );
  }, [receipts, q]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
            Personal Workspace
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            My Elections
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Track elections you created and review participation receipts for ballots you submitted.
          </p>
        </div>

        <Link
          to="/create-election"
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Election</span>
        </Link>
      </section>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadMine()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <Tabs
          options={tabOptions}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Filter my elections"
        />
        <div className="w-full lg:w-80">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search my elections..."
            ariaLabel="Search my elections"
          />
        </div>
      </div>

      {loading ? (
        <div className="h-56 rounded-xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />
      ) : activeTab === 'voted' ? (
        visibleReceipts.length === 0 ? (
          <EmptyState
            icon={<Search className="h-6 w-6" aria-hidden="true" />}
            title="No voting receipts yet"
            description="When you cast a vote in an election, your confirmation receipt appears here."
            actionLabel="Explore Elections"
            actionTo="/explore"
          />
        ) : (
          <div className="rounded-xl border border-slate-200/90 dark:border-[#25304B] bg-white dark:bg-[#141B2D] divide-y divide-slate-100 dark:divide-[#25304B]">
            {visibleReceipts.map((r) => (
              <div key={r.electionId} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <Link
                    to={`/election/${r.electionId}`}
                    className="text-base font-semibold text-[#0F172A] dark:text-white hover:text-[#4338CA] dark:hover:text-[#22D3EE] block truncate"
                  >
                    {r.electionTitle}
                  </Link>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Receipt ID: {r.receiptRef}
                  </p>
                </div>
                <Link
                  to={`/election/${r.electionId}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline whitespace-nowrap"
                >
                  <span>View Election</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        )
      ) : visibleCreated.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title="No elections found here"
          description="Create your first community election to start adding candidates and inviting participants."
          actionLabel="Create Election"
          actionTo="/create-election"
        />
      ) : (
        <div className="rounded-xl border border-slate-200/90 dark:border-[#25304B] bg-white dark:bg-[#141B2D] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#25304B] bg-slate-50/70 dark:bg-[#0F1526] text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="px-5 py-3.5">Election</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Dates</th>
                  <th className="px-4 py-3.5 text-right">Votes</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#25304B] text-sm">
                {visibleCreated.map((election) => (
                  <tr key={election.id} className="hover:bg-slate-50/70 dark:hover:bg-[#1A243B]/60 transition-colors">
                    <td className="px-5 py-4 min-w-[240px]">
                      <Link
                        to={`/election/${election.id}`}
                        className="font-semibold text-[#0F172A] dark:text-white hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors block"
                      >
                        {election.title}
                      </Link>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {election.organization} · {formatCategoryLabel(election.category)}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <ElectionTierBadge election={election} />
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {getComputedElectionPhase(election)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                        {formatShortDate(election.startAt)} – {formatShortDate(election.endAt)}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-right font-semibold tabular-nums text-[#0F172A] dark:text-white">
                      {election.totalVotes.toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <Link
                        to={`/election/${election.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
                      >
                        <span>Open</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
