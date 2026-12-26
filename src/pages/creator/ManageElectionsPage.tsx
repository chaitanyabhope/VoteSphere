import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  BarChart3,
  Copy,
  Edit3,
  Eye,
  KeyRound,
  Plus,
  UserCheck,
  Users,
} from 'lucide-react';
import { PLATFORM_CATEGORIES } from '../../data/elections';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SearchBar } from '../../components/forms/SearchBar';
import { Select } from '../../components/forms/Select';
import { EmptyState } from '../../components/feedback/EmptyState';
import type { CreatorElectionRecord, ElectionLifecycleFull } from '../../types/prompt3';

const LIFECYCLE_FILTER_OPTIONS: Array<'All' | ElectionLifecycleFull> = [
  'All',
  'Draft',
  'Scheduled',
  'Registration Open',
  'Voting Open',
  'Voting Closed',
  'Results Published',
  'Archived',
  'Suspended',
];

export const ManageElectionsPage: React.FC = () => {
  useDocumentTitle('Manage Elections');
  const navigate = useNavigate();
  const { elections, duplicateElection, setElectionStatus } = usePrompt3();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ElectionLifecycleFull>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [archiveTarget, setArchiveTarget] = useState<CreatorElectionRecord | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return elections.filter((el) => {
      if (statusFilter !== 'All' && el.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && el.category !== categoryFilter) return false;
      if (q && !`${el.title} ${el.organization} ${el.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [elections, query, statusFilter, categoryFilter]);

  const handleDuplicate = (election: CreatorElectionRecord) => {
    const copy = duplicateElection(election.id);
    if (copy) {
      showToast({
        title: 'Election duplicated (Demo)',
        description: `"${copy.title}" saved as Draft in local state.`,
        type: 'success',
      });
    }
  };

  const handleConfirmArchive = () => {
    if (!archiveTarget) return;
    setElectionStatus(archiveTarget.id, 'Archived');
    showToast({
      title: 'Election archived (Demo)',
      description: `"${archiveTarget.title}" moved to Archived status.`,
      type: 'info',
    });
    setArchiveTarget(null);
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
            Search, filter, duplicate, archive, or open candidate and participant tools.
          </p>
        </div>
        <Link
          to="/create-election"
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Election</span>
        </Link>
      </section>

      <Card padding="md">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search by title, organization, or category..."
              ariaLabel="Search managed elections"
            />
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by lifecycle status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | ElectionLifecycleFull)}
              options={LIFECYCLE_FILTER_OPTIONS.map((st) => ({
                value: st,
                label: st === 'All' ? 'All statuses' : st,
              }))}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              options={[
                { value: 'All', label: 'All categories' },
                ...PLATFORM_CATEGORIES.map((c) => ({ value: c, label: c })),
              ]}
            />
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching elections"
          description="Try adjusting your search keywords or lifecycle filter."
          actionLabel="Clear Filters"
          onAction={() => {
            setQuery('');
            setStatusFilter('All');
            setCategoryFilter('All');
          }}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((el) => (
            <Card key={el.id} padding="md" className="space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusIndicator status={el.status} />
                    <Badge variant="neutral">{el.category}</Badge>
                    <Badge variant={el.accessType === 'Public' ? 'primary' : 'violet'}>
                      {el.accessType}
                    </Badge>
                    {el.isDemoCreated && <Badge variant="success">Created in Session</Badge>}
                  </div>
                  <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white leading-snug">
                    {el.title}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {el.organization} · Voting: <span className="tabular-nums">{el.votingStart}</span> to{' '}
                    <span className="tabular-nums">{el.votingEnd}</span>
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
                    <dt className="text-slate-500 dark:text-slate-400">Participants</dt>
                    <dd className="text-base font-bold text-[#0F172A] dark:text-white tabular-nums">
                      {el.participantCount.toLocaleString()}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-[#25304B]">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/manage-candidates/${el.id}`}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-[#25304B] text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:border-[#4338CA]/50"
                  >
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Candidates</span>
                  </Link>
                  <Link
                    to={`/manage-participants/${el.id}`}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-[#25304B] text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:border-[#4338CA]/50"
                  >
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Participants</span>
                  </Link>
                  <Link
                    to={`/manage-invitations/${el.id}`}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-[#25304B] text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:border-[#4338CA]/50"
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Invitations</span>
                  </Link>
                  <Link
                    to={`/election-analytics/${el.id}`}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-[#25304B] text-xs font-medium text-[#4338CA] dark:text-[#22D3EE] hover:border-[#4338CA]/50"
                  >
                    <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Analytics</span>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() => navigate(`/election/${el.id}`)}
                  >
                    View
                  </Button>
                  {el.status === 'Draft' && (
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => navigate(`/create-election?edit=${el.id}`)}
                    >
                      Edit Draft
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() => handleDuplicate(el)}
                  >
                    Duplicate
                  </Button>
                  {el.status !== 'Archived' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Archive className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => setArchiveTarget(el)}
                      className="text-[#DC2626] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      Archive
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive Election (Demo)"
        description={
          archiveTarget
            ? `Move "${archiveTarget.title}" to Archived status in local demo state?`
            : ''
        }
        confirmLabel="Archive Election"
        destructive
        onCancel={() => setArchiveTarget(null)}
        onConfirm={handleConfirmArchive}
      />
    </div>
  );
};
