import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Flame, Plus, RefreshCw, Send, Trash2, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  deleteDraftElection,
  listAllElectionsForAdmin,
  listMyCreatedElections,
  updateElectionHighlight,
  updateElectionStatus,
} from '../../services/electionService';
import type { ElectionDoc } from '../../types/firebase';
import {
  formatCategoryLabel,
  formatShortDate,
  getComputedElectionPhase,
  isMainElection,
  sortElectionsFeaturedFirst,
} from '../../utils/liveElection';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SearchBar } from '../../components/forms/SearchBar';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ElectionTierBadge } from '../../components/elections/ElectionTierBadge';

export const ManageElectionsPage: React.FC = () => {
  useDocumentTitle('Manage Elections');
  const navigate = useNavigate();
  const { firebaseUser, isSuperAdmin } = useAuth();
  const { showToast } = useToast();

  const [elections, setElections] = useState<ElectionDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ElectionDoc | null>(null);

  const loadElections = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setError(null);
    try {
      const list = isSuperAdmin
        ? await listAllElectionsForAdmin(100)
        : await listMyCreatedElections(firebaseUser.uid, 100);
      setElections(sortElectionsFeaturedFirst(list));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load elections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadElections();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser?.uid, isSuperAdmin]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return elections;
    return elections.filter((el) =>
      `${el.title} ${el.organization} ${formatCategoryLabel(el.category)}`.toLowerCase().includes(q)
    );
  }, [elections, query]);

  const handleToggleMain = async (el: ElectionDoc) => {
    if (!isSuperAdmin) return;
    setBusyId(el.id);
    try {
      const nextMain = !isMainElection(el);
      await updateElectionHighlight(el.id, {
        electionTier: nextMain ? 'main' : 'normal',
        isFeatured: nextMain,
        isImportant: nextMain,
        importanceTag: nextMain ? 'hot' : 'none',
      });
      await loadElections();
      showToast({
        type: 'success',
        title: nextMain ? 'Marked as 🔥 Main Election' : 'Moved to Community',
        description: `"${el.title}" updated in Firestore.`,
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', description: err instanceof Error ? err.message : 'Could not update.' });
    } finally {
      setBusyId(null);
    }
  };

  const handlePublish = async (el: ElectionDoc) => {
    setBusyId(el.id);
    try {
      await updateElectionStatus(el.id, 'published');
      await loadElections();
      showToast({ type: 'success', title: 'Election published', description: `"${el.title}" is now live.` });
    } catch (err) {
      showToast({ type: 'error', title: 'Publish failed', description: err instanceof Error ? err.message : 'Could not publish.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await deleteDraftElection(deleteTarget.id);
      setDeleteTarget(null);
      await loadElections();
      showToast({ type: 'info', title: 'Election deleted', description: 'Removed from Firestore.' });
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', description: err instanceof Error ? err.message : 'Could not delete.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
            Creator Studio
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Manage Elections
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Publish drafts, manage candidates, or promote official Main elections (Admins only).
          </p>
        </div>
        <Link
          to="/create-election"
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Election</span>
        </Link>
      </section>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadElections()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      <Card padding="md">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by title, organization, or category..."
          ariaLabel="Search managed elections"
        />
      </Card>

      {loading ? (
        <div className="h-56 rounded-xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No elections found"
          description="Create an election to start managing candidates, rules, and publication status."
          actionLabel="Create Election"
          actionTo="/create-election"
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((el) => {
            const phase = getComputedElectionPhase(el);
            const main = isMainElection(el);
            const canDelete = isSuperAdmin || (el.status === 'draft' && el.totalVotes === 0);
            return (
              <Card key={el.id} padding="md" className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <ElectionTierBadge election={el} />
                      <span className="rounded-md border border-slate-200 dark:border-[#25304B] px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                        {phase}
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white leading-snug">
                      {el.title}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                      {el.organization} · {formatShortDate(el.startAt)} – {formatShortDate(el.endAt)}
                    </p>
                  </div>

                  <dl className="flex flex-wrap items-center gap-5 shrink-0 text-xs">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Candidates</dt>
                      <dd className="text-base font-bold text-[#0F172A] dark:text-white tabular-nums">
                        {el.candidateCount}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Votes</dt>
                      <dd className="text-base font-bold text-[#0F172A] dark:text-white tabular-nums">
                        {el.totalVotes.toLocaleString()}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-[#25304B]">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => navigate(`/election/${el.id}`)}
                    >
                      View
                    </Button>
                    <Link
                      to={`/manage-candidates/${el.id}`}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-[#25304B] text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:border-[#4338CA]/50"
                    >
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Candidates</span>
                    </Link>
                    {el.status === 'draft' && (
                      <Button
                        size="sm"
                        isLoading={busyId === el.id}
                        leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={() => void handlePublish(el)}
                      >
                        Publish
                      </Button>
                    )}
                    {isSuperAdmin && (
                      <Button
                        variant={main ? 'outline' : 'secondary'}
                        size="sm"
                        isLoading={busyId === el.id}
                        leftIcon={<Flame className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={() => void handleToggleMain(el)}
                      >
                        {main ? 'Unmark Main' : 'Mark 🔥 Main'}
                      </Button>
                    )}
                  </div>

                  {canDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                      leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => setDeleteTarget(el)}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete election?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" from Firestore? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
};
