import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Flame,
  Globe,
  Lock,
  ShieldCheck,
  Users,
  Vote,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  getElectionById,
  updateElectionHighlight,
  updateElectionStatus,
} from '../../services/electionService';
import { listCandidatesForElection } from '../../services/candidateService';
import type { CandidateDoc, ElectionDoc } from '../../types/firebase';
import {
  formatCategoryLabel,
  formatShortDate,
  getComputedElectionPhase,
  isHotElection,
  isMainElection,
} from '../../utils/liveElection';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ElectionTierBadge } from '../../components/elections/ElectionTierBadge';
import { CountdownTimer } from '../../components/elections/CountdownTimer';

export const ElectionDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { firebaseUser, isSuperAdmin } = useAuth();
  const { showToast } = useToast();

  const [election, setElection] = useState<ElectionDoc | null>(null);
  const [candidates, setCandidates] = useState<CandidateDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useDocumentTitle(election ? election.title : 'Election Details');

  const loadDetails = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [docData, candidateList] = await Promise.all([
        getElectionById(id),
        listCandidatesForElection(id).catch(() => [] as CandidateDoc[]),
      ]);
      setElection(docData);
      setCandidates(candidateList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load election details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return <div className="h-96 rounded-2xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />;
  }

  if (error || !election) {
    return (
      <div className="space-y-6">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Explore Elections</span>
        </Link>
        <EmptyState
          title="Election not found"
          description={error || 'This election may have been removed, kept private, or is still a draft.'}
          actionLabel="Explore Elections"
          actionTo="/explore"
        />
      </div>
    );
  }

  const isOwner = election.creatorUID === firebaseUser?.uid;
  const canManage = isOwner || isSuperAdmin;
  const phase = getComputedElectionPhase(election);
  const isMain = isMainElection(election);
  const isHot = isHotElection(election);

  const handleToggleMain = async () => {
    if (!isSuperAdmin) return;
    setBusy(true);
    try {
      const nextMain = !isMain;
      await updateElectionHighlight(election.id, {
        electionTier: nextMain ? 'main' : 'normal',
        isFeatured: nextMain,
        isImportant: nextMain,
        importanceTag: nextMain ? 'hot' : 'none',
      });
      await loadDetails();
      showToast({
        type: 'success',
        title: nextMain ? 'Promoted to Main 🔥' : 'Changed to Community',
        description: nextMain
          ? 'This election is now spotlighted as a Main Hot election.'
          : 'This election is now listed as a normal community election.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Unable to update election tier.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await updateElectionStatus(election.id, 'published');
      await loadDetails();
      showToast({ type: 'success', title: 'Election published', description: 'Participants can now view this election.' });
    } catch (err) {
      showToast({ type: 'error', title: 'Publish failed', description: err instanceof Error ? err.message : 'Could not publish.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Explore Elections</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {isSuperAdmin && (
            <Button
              variant={isMain ? 'outline' : 'secondary'}
              size="sm"
              isLoading={busy}
              onClick={() => void handleToggleMain()}
              leftIcon={<Flame className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {isMain ? 'Remove Main Tag' : 'Promote to 🔥 Main'}
            </Button>
          )}
          {canManage && election.status === 'draft' && (
            <Button size="sm" isLoading={busy} onClick={() => void handlePublish()}>
              Publish Election
            </Button>
          )}
          {canManage && (
            <Link
              to={`/manage-candidates/${election.id}`}
              className="inline-flex items-center h-9 px-3.5 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#141B2D] text-xs font-semibold text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50"
            >
              Manage Candidates
            </Link>
          )}
        </div>
      </div>

      {/* Hero Card */}
      <section
        className={`relative overflow-hidden rounded-2xl border p-6 sm:p-8 ${
          isMain
            ? 'border-orange-300/70 dark:border-orange-500/40 bg-gradient-to-br from-white via-orange-50/40 to-indigo-50/45 dark:from-[#161E34] dark:via-[#1E1A2B] dark:to-[#13192D]'
            : 'border-slate-200/90 dark:border-[#25304B] bg-white dark:bg-[#141B2D]'
        }`}
      >
        {isMain && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-orange-500 via-amber-400 to-indigo-500"
          />
        )}

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <ElectionTierBadge election={election} size="md" />
              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-[#25304B] bg-white/80 dark:bg-[#0F1526] px-2.5 py-1 text-xs font-semibold text-[#0F172A] dark:text-white">
                {phase === 'Live' && (
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                )}
                <span>{phase}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                {election.visibility === 'public' ? (
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="capitalize">{election.visibility.replace('_', ' ')}</span>
              </span>
            </div>

            {phase !== 'Draft' && (
              <CountdownTimer startAt={election.startAt} endAt={election.endAt} />
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
              {election.organization} · {formatCategoryLabel(election.category)}
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              {election.title}
            </h1>
            {isMain && isHot && (
              <p className="text-xs font-medium text-orange-700 dark:text-orange-300 inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verified Main Election featured by VoteSphere Administration</span>
              </p>
            )}
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-3xl whitespace-pre-line">
              {election.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200/70 dark:border-[#25304B]">
            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                <span>{formatShortDate(election.startAt)} – {formatShortDate(election.endAt)}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
                <span><strong>{candidates.length}</strong> candidates</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Vote className="h-4 w-4 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                <span><strong>{election.totalVotes.toLocaleString()}</strong> votes</span>
              </span>
            </div>

            {phase === 'Live' && (
              <Link
                to={`/vote/${election.id}`}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-semibold transition-colors shadow-sm"
              >
                <span>Open Ballot</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Candidates & Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">
            Candidates ({candidates.length})
          </h2>

          {candidates.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" aria-hidden="true" />}
              title="No candidates added yet"
              description={
                canManage
                  ? 'Add candidates to this election so voters can review their profiles and manifestos.'
                  : 'The organizer has not published candidates for this election yet.'
              }
              actionLabel={canManage ? 'Add Candidates' : undefined}
              actionTo={canManage ? `/manage-candidates/${election.id}` : undefined}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {candidates.map((candidate) => (
                <Card key={candidate.id} padding="md" className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={candidate.name} size="md" />
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[#0F172A] dark:text-white truncate">
                        {candidate.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {candidate.role || candidate.department || 'Candidate'}
                      </p>
                    </div>
                  </div>
                  {candidate.manifesto && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {candidate.manifesto}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <Card padding="md" className="space-y-3">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Election Rules &amp; Details
            </h2>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Ballot Mode</dt>
                <dd className="font-medium text-[#0F172A] dark:text-white capitalize">
                  {election.selectionMode} choice {election.selectionMode === 'multiple' ? `(up to ${election.maxSelections})` : ''}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Results</dt>
                <dd className="font-medium text-[#0F172A] dark:text-white capitalize">
                  {election.resultsVisibility.replace('_', ' ')}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Organizer</dt>
                <dd className="font-medium text-[#0F172A] dark:text-white truncate">
                  {election.creatorName || election.organization}
                </dd>
              </div>
            </dl>
            {election.rules && (
              <div className="pt-3 border-t border-slate-100 dark:border-[#25304B]">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Eligibility &amp; Guidelines
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {election.rules}
                </p>
              </div>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
};
