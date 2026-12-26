import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Info,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { submitVote } from '../../services/votingService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatReadableDate } from '../../utils/discovery';
import { VotingCandidateCard } from '../../components/voting/VotingCandidateCard';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { DemoBanner } from '../../components/common/DemoBanner';
import { EmptyState } from '../../components/feedback/EmptyState';
import type { ManagedCandidate } from '../../types/prompt3';

type VotingStep = 'select' | 'review' | 'confirmed';

export const VotingInterfacePage: React.FC = () => {
  const { electionId = '' } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, isDemoMode } = useAuth();
  const { getElection, getCandidates, recordDemoParticipationOnly } = usePrompt3();
  const useLive = isAuthenticated && !isDemoMode;

  const election = getElection(electionId);
  const baseCandidates = getCandidates(electionId);

  useDocumentTitle(election ? `Demo Ballot — ${election.title}` : 'Demo Ballot');

  const candidates = useMemo<ManagedCandidate[]>(() => {
    if (!election) return [];
    if (baseCandidates.length > 0) return baseCandidates;
    if (election.votingMode === 'yes-no') {
      return [
        {
          id: 'opt-yes',
          electionId: election.id,
          fullName: 'Yes — Approve Proposal',
          position: 'Motion Option',
          organization: election.organization,
          avatarColor: '#059669',
          shortBio: 'Vote in favor of adopting the proposed motion or charter update.',
          biography: 'Select this option to signal support during this demo ballot walkthrough.',
          vision: 'Proceed with proposal adoption.',
          mission: 'Reflect affirmative consensus in the demo preview.',
          manifesto: '',
          orderIndex: 0,
        },
        {
          id: 'opt-no',
          electionId: election.id,
          fullName: 'No — Decline Proposal',
          position: 'Motion Option',
          organization: election.organization,
          avatarColor: '#DC2626',
          shortBio: 'Vote against adopting the proposed motion or charter update.',
          biography: 'Select this option to signal opposition during this demo ballot walkthrough.',
          vision: 'Hold proposal for further revision.',
          mission: 'Reflect dissenting consensus in the demo preview.',
          manifesto: '',
          orderIndex: 1,
        },
      ];
    }
    return [];
  }, [election, baseCandidates]);

  const [step, setStep] = useState<VotingStep>('select');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [abstained, setAbstained] = useState(false);
  const [profileCandidate, setProfileCandidate] = useState<ManagedCandidate | null>(null);
  const [submittingLive, setSubmittingLive] = useState(false);
  const [liveSubmitError, setLiveSubmitError] = useState<string | null>(null);
  const [receiptRef, setReceiptRef] = useState<string | null>(null);

  if (!election) {
    return (
      <div className="space-y-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Explore Elections</span>
        </Link>
        <EmptyState
          title="Election not found"
          description="We could not locate that election ID for the demo ballot preview."
          actionLabel="Explore Elections"
          onAction={() => navigate('/explore')}
        />
      </div>
    );
  }

  const isMulti = election.votingMode === 'multiple-choice';
  const maxSelections = isMulti ? Math.max(2, election.maxSelections || 2) : 1;
  const selectionType = isMulti ? 'checkbox' : 'radio';

  const handleToggleCandidate = (candId: string) => {
    setAbstained(false);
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

  const handleToggleAbstain = () => {
    if (abstained) {
      setAbstained(false);
    } else {
      setAbstained(true);
      setSelectedIds([]);
    }
  };

  const canProceedToReview = abstained || selectedIds.length > 0;
  const selectedCandidates = candidates.filter((c) => selectedIds.includes(c.id));

  const handleConfirmVote = async () => {
    setLiveSubmitError(null);
    if (useLive) {
      if (selectedIds.length === 0) {
        setLiveSubmitError('Select at least one candidate to submit a live ballot via Cloud Functions.');
        return;
      }
      setSubmittingLive(true);
      try {
        const res = await submitVote(election.id, selectedIds);
        setReceiptRef(res.receiptRef);
        setSelectedIds([]);
        setAbstained(false);
        setStep('confirmed');
      } catch (err) {
        // NEVER silently fall back to fake success if Firebase/Functions rejects the vote.
        setLiveSubmitError(
          err instanceof Error ? err.message : 'Unable to submit your ballot to the backend.'
        );
      } finally {
        setSubmittingLive(false);
      }
      return;
    }

    // Privacy invariant: record only that the demo flow finished — NEVER pass selected candidate IDs.
    recordDemoParticipationOnly(election.id);
    setSelectedIds([]);
    setAbstained(false);
    setStep('confirmed');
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
        <Badge variant="warning">Frontend Demo Ballot</Badge>
      </div>

      {/* Election Header */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusIndicator status={election.status} />
          <Badge variant="neutral">{election.category}</Badge>
          <Badge variant={election.accessType === 'Public' ? 'primary' : 'violet'}>
            {election.accessType}
          </Badge>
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
            <span>Deadline: {formatReadableDate(election.votingEnd)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>
              {isMulti
                ? `Multiple-choice ballot — select up to ${maxSelections} options`
                : election.votingMode === 'yes-no'
                ? 'Yes / No ballot — select one option'
                : 'Single-choice ballot — select one option'}
            </span>
          </span>
        </div>
      </Card>

      {/* STEP 1: SELECTION */}
      {step === 'select' && (
        <div className="space-y-5">
          <DemoBanner
            title="Demo Voting Preview"
            description="Your choice stays strictly inside temporary memory for the review screen and is immediately cleared after confirmation. Nothing is recorded in My Votes or browser storage."
          />

          {candidates.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" aria-hidden="true" />}
              title="No ballot options published yet"
              description="Add candidates in Candidate Management to preview this interactive demo ballot."
              actionLabel="Manage Candidates"
              onAction={() => navigate(`/manage-candidates/${election.id}`)}
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <p className="font-semibold text-[#0F172A] dark:text-white">
                  Choose your selection
                </p>
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {abstained
                    ? 'Abstain selected'
                    : `${selectedIds.length} of ${maxSelections} selected`}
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

              {election.allowAbstain && (
                <button
                  type="button"
                  onClick={handleToggleAbstain}
                  aria-pressed={abstained}
                  className={`w-full text-left rounded-xl border p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                    abstained
                      ? 'border-[#4338CA] dark:border-[#22D3EE] bg-[#4338CA]/[0.05] dark:bg-[#4F46E5]/15'
                      : 'border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] hover:border-slate-300'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                      Abstain (No Selection)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Preview submitting a ballot without choosing a candidate or option.
                    </p>
                  </div>
                  <span
                    className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      abstained
                        ? 'border-[#4338CA] dark:border-[#22D3EE] bg-[#4338CA] dark:bg-[#22D3EE]'
                        : 'border-slate-300 dark:border-[#3D4E72]'
                    }`}
                  >
                    {abstained && <span className="h-2 w-2 rounded-full bg-white dark:bg-[#0B1020]" />}
                  </span>
                </button>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-[#25304B]">
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#059669] dark:text-[#34D399]" aria-hidden="true" />
                  <span>Selection privacy preserved locally</span>
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  disabled={!canProceedToReview}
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
      {step === 'review' && (
        <Card padding="lg" className="space-y-6">
          <div className="space-y-1.5">
            <Badge variant="primary">Review Step</Badge>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-white">
              Please review your selection before continuing.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Confirm below to complete the frontend demonstration walkthrough. Your selection will
              not be transmitted or saved anywhere.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[#25304B] bg-[#F4F6FB]/75 dark:bg-[#0F1526] p-5 space-y-3">
            {abstained ? (
              <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                Selected option: Abstain (No Selection)
              </p>
            ) : (
              selectedCandidates.map((cand) => (
                <div
                  key={cand.id}
                  className="flex items-center gap-3.5 rounded-lg bg-white dark:bg-[#141B2D] border border-slate-200 dark:border-[#25304B] p-3.5"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: cand.avatarColor }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white text-xs font-bold shrink-0"
                  >
                    {cand.fullName
                      .replace(/^Option [A-Z]:\s*/i, '')
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join('')
                      .toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                      {cand.fullName}
                    </p>
                    <p className="text-xs text-[#4338CA] dark:text-[#22D3EE]">{cand.position}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {liveSubmitError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
            >
              {liveSubmitError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button
              variant="outline"
              disabled={submittingLive}
              leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setStep('select')}
            >
              Change Selection
            </Button>
            <Button
              variant="primary"
              size="lg"
              isLoading={submittingLive}
              leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              onClick={handleConfirmVote}
            >
              {useLive ? 'Submit Official Ballot' : 'Confirm Demo Selection'}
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
            <Badge variant="success">
              {receiptRef ? 'Ballot Recorded on Server' : 'Demo Walkthrough Complete'}
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
              {receiptRef ? 'Participation Recorded' : 'Demo Selection Confirmed'}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {receiptRef
                ? `Your participation receipt (${receiptRef}) has been stored separately from the ballot. Your individual choice is never shown in My Votes.`
                : 'This was a demo walkthrough. Sign in and deploy the Cloud Functions package to enable server-verified ballot submission.'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
              Your temporary selection has been cleared from memory.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button variant="primary" onClick={() => navigate('/explore')}>
              Explore Other Elections
            </Button>
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Return to Dashboard
            </Button>
            <Button variant="ghost" onClick={() => setStep('select')}>
              Try Demo Again
            </Button>
          </div>
        </Card>
      )}

      {/* Candidate Profile Preview Modal */}
      <Modal
        open={Boolean(profileCandidate)}
        onClose={() => setProfileCandidate(null)}
        title={profileCandidate?.fullName ?? 'Candidate Profile'}
        description={profileCandidate?.position}
        size="md"
      >
        {profileCandidate && (
          <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
            <div>
              <h3 className="font-semibold text-[#0F172A] dark:text-white mb-1">Biography</h3>
              <p className="leading-relaxed">{profileCandidate.biography}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-3.5">
                <h3 className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] mb-1">Vision</h3>
                <p className="text-xs leading-relaxed">{profileCandidate.vision}</p>
              </div>
              <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-3.5">
                <h3 className="text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] mb-1">Mission</h3>
                <p className="text-xs leading-relaxed">{profileCandidate.mission}</p>
              </div>
            </div>
            {profileCandidate.manifesto && (
              <div>
                <h3 className="font-semibold text-[#0F172A] dark:text-white mb-1">Manifesto</h3>
                <p className="whitespace-pre-line leading-relaxed text-xs sm:text-sm">
                  {profileCandidate.manifesto}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
