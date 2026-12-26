import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit3,
  ExternalLink,
  Eye,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ElectionSubNav } from '../../components/elections/ElectionSubNav';
import { CandidateFormModal } from '../../components/candidates/CandidateFormModal';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { SearchBar } from '../../components/forms/SearchBar';
import { Select } from '../../components/forms/Select';
import { EmptyState } from '../../components/feedback/EmptyState';
import type { ManagedCandidate } from '../../types/prompt3';

type SortOption = 'order' | 'name-asc' | 'name-desc' | 'position';

export const ManageCandidatesPage: React.FC = () => {
  const { electionId = '' } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const { getElection, getCandidates, addCandidate, updateCandidate, removeCandidate } =
    usePrompt3();
  const { showToast } = useToast();

  const election = getElection(electionId);
  const candidates = getCandidates(electionId);

  useDocumentTitle(election ? `Candidates — ${election.title}` : 'Manage Candidates');

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('order');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedCandidate | null>(null);
  const [previewCandidate, setPreviewCandidate] = useState<ManagedCandidate | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ManagedCandidate | null>(null);

  const visibleCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = candidates.filter((c) => {
      if (!q) return true;
      return `${c.fullName} ${c.position} ${c.shortBio}`.toLowerCase().includes(q);
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return a.fullName.localeCompare(b.fullName);
      if (sortBy === 'name-desc') return b.fullName.localeCompare(a.fullName);
      if (sortBy === 'position') return a.position.localeCompare(b.position);
      return a.orderIndex - b.orderIndex;
    });
  }, [candidates, search, sortBy]);

  if (!election) {
    return (
      <div className="space-y-4">
        <Link
          to="/manage-elections"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Manage Elections</span>
        </Link>
        <EmptyState
          title="Election not found"
          description="Select an election from Manage Elections to edit its candidate slate."
          actionLabel="Manage Elections"
          onAction={() => navigate('/manage-elections')}
        />
      </div>
    );
  }

  const handleFormSubmit = (data: Omit<ManagedCandidate, 'id' | 'electionId' | 'orderIndex'>) => {
    if (editing) {
      updateCandidate(election.id, editing.id, data);
      showToast({
        title: 'Candidate updated (Demo)',
        description: `${data.fullName} updated in local state.`,
        type: 'success',
      });
    } else {
      addCandidate(election.id, data);
      showToast({
        title: 'Candidate added (Demo)',
        description: `${data.fullName} added to ${election.title}.`,
        type: 'success',
      });
    }
    setEditing(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    removeCandidate(election.id, deleteTarget.id);
    showToast({
      title: 'Candidate removed (Demo)',
      description: `${deleteTarget.fullName} was removed from local state.`,
      type: 'info',
    });
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <Link
            to="/manage-elections"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#4338CA] dark:hover:text-[#22D3EE]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Manage Elections</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <StatusIndicator status={election.status} />
            <Badge variant="neutral">{candidates.length} candidates</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Candidate Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
            {election.title} · {election.organization}
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          Add Candidate
        </Button>
      </section>

      <ElectionSubNav electionId={election.id} />

      <Card padding="md">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-8">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search candidates by name, position, or bio..."
              ariaLabel="Search candidates"
            />
          </div>
          <div className="md:col-span-4">
            <Select
              aria-label="Sort candidates"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              options={[
                { value: 'order', label: 'Ballot display order' },
                { value: 'name-asc', label: 'Name (A–Z)' },
                { value: 'name-desc', label: 'Name (Z–A)' },
                { value: 'position', label: 'Position / Role' },
              ]}
            />
          </div>
        </div>
      </Card>

      {visibleCandidates.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
          title={candidates.length === 0 ? 'No candidates added yet' : 'No matching candidates'}
          description={
            candidates.length === 0
              ? 'Add candidates with biographies, vision, and manifestos to prepare the ballot preview.'
              : 'Try clearing your search filter to view all candidates.'
          }
          actionLabel={candidates.length === 0 ? 'Add First Candidate' : 'Clear Search'}
          onAction={() => {
            if (candidates.length === 0) {
              setEditing(null);
              setFormOpen(true);
            } else {
              setSearch('');
            }
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleCandidates.map((cand) => {
            const initials = cand.fullName
              .replace(/^Option [A-Z]:\s*/i, '')
              .split(/\s+/)
              .slice(0, 2)
              .map((p) => p[0])
              .join('')
              .toUpperCase();

            return (
              <Card key={cand.id} padding="md" className="flex flex-col h-full gap-4">
                <div className="flex items-start gap-3.5">
                  {cand.photoPreviewUrl ? (
                    <img
                      src={cand.photoPreviewUrl}
                      alt={cand.fullName}
                      className="h-12 w-12 rounded-full object-cover border border-slate-200 dark:border-[#25304B] shrink-0"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: cand.avatarColor }}
                      className="inline-flex h-12 w-12 items-center justify-center rounded-full text-white text-sm font-bold shrink-0"
                    >
                      {initials}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#0F172A] dark:text-white leading-snug">
                      {cand.fullName}
                    </h2>
                    <p className="text-xs font-medium text-[#4338CA] dark:text-[#22D3EE] mt-0.5">
                      {cand.position}
                    </p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {cand.shortBio}
                </p>

                <div className="mt-auto pt-3 border-t border-slate-100 dark:border-[#25304B] flex flex-wrap items-center justify-between gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() => setPreviewCandidate(cand)}
                  >
                    Preview
                  </Button>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => {
                        setEditing(cand);
                        setFormOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => setDeleteTarget(cand)}
                      className="text-[#DC2626] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <CandidateFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        defaultOrganization={election.organization}
        initialCandidate={editing}
        onSubmit={handleFormSubmit}
      />

      <Modal
        open={Boolean(previewCandidate)}
        onClose={() => setPreviewCandidate(null)}
        title={previewCandidate?.fullName ?? 'Candidate Profile'}
        description={previewCandidate?.position}
        size="md"
      >
        {previewCandidate && (
          <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
            <div>
              <h3 className="font-semibold text-[#0F172A] dark:text-white mb-1">Biography</h3>
              <p className="leading-relaxed">{previewCandidate.biography}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-3.5">
                <h3 className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] mb-1">Vision</h3>
                <p className="text-xs leading-relaxed">{previewCandidate.vision}</p>
              </div>
              <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-3.5">
                <h3 className="text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] mb-1">Mission</h3>
                <p className="text-xs leading-relaxed">{previewCandidate.mission}</p>
              </div>
            </div>
            {previewCandidate.manifesto && (
              <div>
                <h3 className="font-semibold text-[#0F172A] dark:text-white mb-1">Manifesto</h3>
                <p className="whitespace-pre-line leading-relaxed text-xs sm:text-sm">
                  {previewCandidate.manifesto}
                </p>
              </div>
            )}
            {previewCandidate.socialLink && (
              <a
                href={previewCandidate.socialLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
              >
                <span>External Profile Link</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Candidate"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.fullName}" from this election in local demo state?`
            : ''
        }
        confirmLabel="Remove Candidate"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
