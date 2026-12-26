import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getElectionById } from '../../services/electionService';
import { listCandidatesForElection } from '../../services/candidateService';
import {
  getMyParticipationForElection,
  submitVote,
} from '../../services/votingService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import {
  formatCategoryLabel,
  formatShortDate,
  getComputedElectionPhase,
  isMainElection,
} from '../../utils/liveElection';
import type {
  CandidateDoc,
  ElectionDoc,
  ElectionParticipationDoc,
} from '../../types/firebase';
import { VotingCandidateCard } from '../../components/voting/VotingCandidateCard';
import { ElectionTierBadge } from '../../components/elections/ElectionTierBadge';
import { CountdownTimer } from '../../components/elections/CountdownTimer';
import { Avatar } from '../../components/common/Avatar';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/feedback/EmptyState';

type VotingStep = 'select' | 'review' | 'confirmed';

export const VotingInterfacePage: React.FC = () => {
  const { electionId = '' } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const { firebaseUser, isSuperAdmin } = useAuth();

  const [election, setElection] = useState<ElectionDoc | null>(null);
  const [candidates, setCandidates] = useState<CandidateDoc[]>([]);
  const [existingParticipation, setExistingParticipation] =
    useState<ElectionParticipationDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [step, setStep] = useState<VotingStep>('select');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [profileCandidate, setProfileCandidate] = useState<CandidateDoc | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receiptRef, setReceiptRef] = useState<string | null>(null);

  useDocumentTitle(election ? `Ballot — ${election.title}` : 'Ballot');

  useEffect(() => {
    let active = true;

    const loadBallot = async () => {
      if (!electionId) {
        setLoadError('No election ID was provided.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError(null);
      try {
        const [electionData, candidateList, participation] = await Promise.all([
          getElectionById(electionId),
          listCandidatesForElection(electionId).catch(() => [] as CandidateDoc[]),
          firebaseUser?.uid
            ? getMyParticipationForElection(electionId, firebaseUser.uid).catch(() => null)
            : Promise.resolve(null),
        ]);

        if (!active) return;
        setElection(electionData);
        setCandidates(candidateList);
        setExistingParticipation(participation);
        if (participation) {
          setReceiptRef(participation.receiptRef);
        }
      } catch (err) {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load this ballot.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadBallot();
    return () => {
      active = false;
    };
  }, [electionId, firebaseUser?.uid]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="h-5 w-40 rounded bg-slate-200 dark:bg-[#1F2940] animate-pulse" />
        <div className="h-44 rounded-2xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-48 rounded-xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />
          <div className="h-48 rounded-xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />
        </div>
      </div>
    );
  }

  if (loadError || !election) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Explore Elections</span>
        </Link>
        <EmptyState
          title="Election not found"
          description={
            loadError ||
            'This election could not be loaded. It may still be a draft, kept private, or no longer available.'
          }
          actionLabel="Explore Elections"
          actionTo="/explore"
        />
      </div>
    );
  }

  const isOwner = Boolean(firebaseUser?.uid && election.creatorUID === firebaseUser.uid);
  const canManage = isOwner || isSuperAdmin;
  const phase = getComputedElectionPhase(election);
  const isMain = isMainElection(election);
  const isMulti = election.selectionMode === 'multiple';
  const maxSelections = isMulti ? Math.max(1, Math.min(20, election.maxSelections || 1)) : 1;
  const selectionType = isMulti ? 'checkbox' : 'radio';
  const selectedCandidates = candidates.filter((c) => selectedIds.includes(c.id));

  const isOpenForVoting =
    (election.status === 'published' || election.status === 'active') && phase === 'Live';

  const handleToggleCandidate = (candId: string) => {
    setSubmitError(null);
    if (!isMulti) {
      setSelectedIds([candId]);
      return;
    }
    setSelectedIds((prev) => {
      if (prev.includes(candId)) return prev.filter((id) => id !== candId);
      if (prev.length >= maxSelections) return prev;
      return [...prev, candId];
    });
  };

  const handleConfirmVote = async () => {
    setSubmitError(null);
    if (selectedIds.length === 0) {
      setSubmitError('Please select at least one candidate before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitVote(election.id, selectedIds);
      setReceiptRef(result.receiptRef);
      setSelectedIds([]);
      setStep('confirmed');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit your vote right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/election/${election.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#4338CA] dark:hover:text-[#22D3EE]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Election Details</span>
        </Link>
        <Badge variant={isOpenForVoting ? 'success' : 'neutral'}>
          {phase} Ballot
        </Badge>
      </div>

      {/* Election Header */}
      <Card
        padding="lg"
        className={`space-y-4 ${
          isMain ? 'border-orange-300/70 dark:border-orange-500/40' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <ElectionTierBadge election={election} />
            <Badge variant="neutral">{formatCategoryLabel(election.category)}</Badge>
            <Badge variant={election.visibility === 'public' ? 'primary' : 'violet'}>
              <span className="capitalize">{election.visibility.replace('_', ' ')}</span>
            </Badge>
          </div>
          {phase !== 'Draft' && (
            <CountdownTimer startAt={election.startAt} endAt={election.endAt} />
          )}
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            {election.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {election.organization}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-slate-100 dark:border-[#25304B] text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Closes: {formatShortDate(election.endAt)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>
              {isMulti
                ? `Multiple-choice ballot — select up to ${maxSelections} options`
                : 'Single-choice ballot — select one option'}
            </span>
          </span>
        </div>
      </Card>

      {/* Already Voted State */}
      {existingParticipation && step !== 'confirmed' && (
        <Card padding="lg" className="text-center space-y-5">
          <div className="inline-flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-[#059669]/12 text-[#059669] dark:text-[#34D399]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <div className="space-y-2 max-w-xl mx-auto">
            <Badge variant="success">Vote Already Recorded</Badge>
            <h2 className="text-2xl font-bold text-[#0F172A] dark:text-white">
              You have already voted in this election
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Each account can submit one ballot per election. Your participation receipt is saved
              separately from your vote selection.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-[#25304B] bg-[#F4F6FB] dark:bg-[#0F1526] px-4 py-2 text-xs sm:text-sm font-mono text-[#0F172A] dark:text-white mt-2">
              <ShieldCheck className="h-4 w-4 text-[#059669] dark:text-[#34D399]" aria-hidden="true" />
              <span>Receipt: {existingParticipation.receiptRef}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button variant="primary" onClick={() => navigate('/my-votes')}>
              View My Votes
            </Button>
            <Button variant="outline" onClick={() => navigate('/explore')}>
              Explore Elections
            </Button>
          </div>
        </Card>
      )}

      {/* Not Open for Voting State */}
      {!existingParticipation && !isOpenForVoting && step !== 'confirmed' && (
        <EmptyState
          icon={
            phase === 'Upcoming' ? (
              <Clock className="h-6 w-6" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            )
          }
          title={
            phase === 'Draft'
              ? 'This election is still a draft'
              : phase === 'Upcoming'
              ? 'Voting has not started yet'
              : phase === 'Paused'
              ? 'Voting is currently paused'
              : 'Voting has closed'
          }
          description={
            phase === 'Draft'
              ? canManage
                ? 'Publish this election from Election Details or Manage Elections before voters can submit ballots.'
                : 'The organizer has not published this election yet.'
              : phase === 'Upcoming'
              ? `Voting opens on ${formatShortDate(election.startAt)}. Check back once the election goes live.`
              : phase === 'Paused'
              ? 'The election organizer has temporarily paused ballot submissions.'
              : `This election is no longer accepting ballots (ended ${formatShortDate(election.endAt)}).`
          }
          actionLabel="Back to Election Details"
          actionTo={`/election/${election.id}`}
        />
      )}

      {/* STEP 1: SELECTION */}
      {!existingParticipation && isOpenForVoting && step === 'select' && (
        <div className="space-y-5">
          {candidates.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" aria-hidden="true" />}
              title="No candidates published yet"
              description={
                canManage
                  ? 'Add at least one candidate in Candidate Management so voters can cast a ballot.'
                  : 'The organizer has not added candidates to this ballot yet. Please check back soon.'
              }
              actionLabel={canManage ? 'Add Candidates' : 'Explore Elections'}
              actionTo={canManage ? `/manage-candidates/${election.id}` : '/explore'}
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <p className="font-semibold text-[#0F172A] dark:text-white">
                  Choose your selection
                </p>
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {selectedIds.length} of {maxSelections} selected
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {candidates.map((cand) => {
                  const selected = selectedIds.includes(cand.id);
                  const limitReached = isMulti && selectedIds.length >= maxSelections;
                  return (
                    <VotingCandidateCard
                      key={cand.id}
                      candidate={cand}
                      selected={selected}
                      selectionType={selectionType}
                      disabled={limitReached && !selected}
                      onToggle={() => handleToggleCandidate(cand.id)}
                      onViewProfile={() => setProfileCandidate(cand)}
                    />
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-[#25304B]">
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck
                    className="h-4 w-4 text-[#059669] dark:text-[#34D399]"
                    aria-hidden="true"
                  />
                  <span>One ballot per account · Selection stored separately from your receipt</span>
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  disabled={selectedIds.length === 0}
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => setStep('review')}
                >
                  Review Selection
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* STEP 2: REVIEW SCREEN */}
      {!existingParticipation && isOpenForVoting && step === 'review' && (
        <Card padding="lg" className="space-y-6">
          <div className="space-y-1.5">
            <Badge variant="primary">Final Review</Badge>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-white">
              Confirm your ballot selection
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Once submitted, your ballot cannot be changed or withdrawn. Your participation receipt
              will not reveal who you selected.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[#25304B] bg-[#F4F6FB]/75 dark:bg-[#0F1526] p-5 space-y-3">
            {selectedCandidates.map((cand) => (
              <div
                key={cand.id}
                className="flex items-center gap-3.5 rounded-lg bg-white dark:bg-[#141B2D] border border-slate-200 dark:border-[#25304B] p-3.5"
              >
                <Avatar name={cand.name} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                    {cand.name}
                  </p>
                  <p className="text-xs text-[#4338CA] dark:text-[#22D3EE]">
                    {[cand.role, cand.department].filter(Boolean).join(' · ') || 'Candidate'}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
            >
              {submitError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button
              variant="outline"
              disabled={submitting}
              leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setStep('select')}
            >
              Change Selection
            </Button>
            <Button
              variant="primary"
              size="lg"
              isLoading={submitting}
              leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              onClick={() => void handleConfirmVote()}
            >
              Submit Ballot
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 3: SUCCESS CONFIRMATION */}
      {step === 'confirmed' && (
        <Card padding="lg" className="text-center space-y-5">
          <div className="inline-flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-[#059669]/12 text-[#059669] dark:text-[#34D399]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <div className="space-y-2 max-w-xl mx-auto">
            <Badge variant="success">Ballot Submitted</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
              Your vote has been recorded
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Your participation receipt has been stored separately from the ballot collection.
              Your individual choice is never shown in My Votes.
            </p>
            {receiptRef && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-[#25304B] bg-[#F4F6FB] dark:bg-[#0F1526] px-4 py-2 text-xs sm:text-sm font-mono text-[#0F172A] dark:text-white mt-2">
                <ShieldCheck
                  className="h-4 w-4 text-[#059669] dark:text-[#34D399]"
                  aria-hidden="true"
                />
                <span>Receipt: {receiptRef}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button variant="primary" onClick={() => navigate('/my-votes')}>
              View My Votes
            </Button>
            <Button variant="outline" onClick={() => navigate(`/election/${election.id}`)}>
              Election Details
            </Button>
            <Button variant="ghost" onClick={() => navigate('/explore')}>
              Explore Other Elections
            </Button>
          </div>
        </Card>
      )}

      {/* Candidate Profile Preview Modal */}
      <Modal
        open={Boolean(profileCandidate)}
        onClose={() => setProfileCandidate(null)}
        title={profileCandidate?.name ?? 'Candidate Profile'}
        description={
          profileCandidate
            ? [profileCandidate.role, profileCandidate.department].filter(Boolean).join(' · ') ||
              'Candidate'
            : undefined
        }
        size="md"
      >
        {profileCandidate && (
          <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
            <div>
              <h3 className="font-semibold text-[#0F172A] dark:text-white mb-1">Manifesto</h3>
              <p className="whitespace-pre-line leading-relaxed">
                {profileCandidate.manifesto || 'No manifesto has been added for this candidate yet.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
