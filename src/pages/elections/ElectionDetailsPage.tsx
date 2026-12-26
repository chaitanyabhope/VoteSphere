import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileEdit,
  Globe,
  KeyRound,
  Lock,
  Radio,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import type { Candidate, Election } from '../../types';
import {
  ACCESS_TYPE_LABELS,
  CATEGORY_LABELS,
  ELECTION_TYPE_LABELS,
  ROUTES,
} from '../../constants';
import { getElectionById } from '../../services/elections/electionService';
import { submitBallot } from '../../services/voting/votingService';
import {
  calculateElectionStatus,
  formatElectionDate,
  formatRelativeScheduleLabel,
  getElectionStatusMeta,
} from '../../utils/electionStatus';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Modal } from '../../components/common/Modal';
import { CandidateCard } from '../../components/cards/CandidateCard';
import { EmptyState } from '../../components/feedback/EmptyState';
import { PageSkeletonLoader } from '../../components/feedback/SkeletonLoader';
import { cn } from '../../utils/cn';

const statusIcons = {
  FileEdit,
  CalendarClock,
  Clock,
  Radio,
  CheckCircle2,
  XCircle,
};

export const ElectionDetailsPage: React.FC = () => {
  const { electionId = '' } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [election, setElection] = useState<Election | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isDemoPreview, setIsDemoPreview] = useState(true);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [votingNoticeOpen, setVotingNoticeOpen] = useState(false);

  useDocumentTitle(election ? election.title : 'Election Details');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getElectionById(electionId)
      .then((res) => {
        if (!active) return;
        setElection(res.election);
        setCandidates(res.candidates);
        setIsDemoPreview(res.isDemoPreview);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [electionId]);

  const handleOpenVotingNotice = async () => {
    if (!election) return;
    const response = await submitBallot({ electionId: election.id, selectionIds: [] });
    if (!response.ok) {
      setVotingNoticeOpen(true);
      showToast({
        title: 'Voting is not enabled in Part 1',
        description: 'Ballot submission awaits Firebase Cloud Functions integration.',
        type: 'warning',
      });
    }
  };

  if (loading) {
    return <PageSkeletonLoader />;
  }

  if (!election) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          title="Election not found"
          description="The election you requested could not be found in the Part 1 preview catalog."
          actionLabel="Back to Explore Elections"
          onAction={() => navigate(ROUTES.explore)}
        />
      </div>
    );
  }

  const status = calculateElectionStatus(election);
  const statusMeta = getElectionStatusMeta(status);
  const StatusIcon = statusIcons[statusMeta.iconName];

  const AccessIcon =
    election.accessType === 'public'
      ? Globe
      : election.accessType === 'access_key'
        ? KeyRound
        : Lock;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <Link
        to={ROUTES.explore}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#14213D] dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Explore Elections</span>
      </Link>

      {isDemoPreview && (
        <DemoBanner
          title="DEMO DATA — Election Detail Preview"
          description="This record is fictional sample data for Part 1 layout review. No real votes are accepted and no vote counts are fabricated."
        />
      )}

      {/* Header overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className={cn('inline-flex items-center gap-1.5 font-semibold', statusMeta.colorClass)}>
              <StatusIcon className="h-4 w-4" aria-hidden="true" />
              <span>{statusMeta.label}</span>
            </span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="font-medium text-slate-600 dark:text-slate-300">
              {CATEGORY_LABELS[election.category]}
            </span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="font-semibold text-slate-600 dark:text-slate-300">DEMO DATA</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14213D] dark:text-white">
            {election.title}
          </h1>

          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {election.description}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <Card padding="sm" className="space-y-1">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Organization</dt>
              <dd className="text-sm font-semibold text-[#14213D] dark:text-white">
                {election.organizationName}
              </dd>
            </Card>
            <Card padding="sm" className="space-y-1">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Election Format</dt>
              <dd className="text-sm font-semibold text-[#14213D] dark:text-white">
                {ELECTION_TYPE_LABELS[election.electionType]}
              </dd>
            </Card>
            <Card padding="sm" className="space-y-1">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Starts</dt>
              <dd className="text-sm font-semibold text-[#14213D] dark:text-white tabular-nums">
                {formatElectionDate(election.startAt)}
              </dd>
            </Card>
            <Card padding="sm" className="space-y-1">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Closes</dt>
              <dd className="text-sm font-semibold text-[#14213D] dark:text-white tabular-nums">
                {formatElectionDate(election.endAt)}
              </dd>
            </Card>
          </dl>
        </div>

        {/* Participation readiness panel */}
        <Card padding="lg" className="lg:col-span-4 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
              Participation Status
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {statusMeta.description}
            </p>
          </div>

          <div className="space-y-3 text-sm border-y border-slate-200/80 dark:border-[#24324B] py-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Schedule</span>
              <span className="font-medium text-[#14213D] dark:text-slate-100 text-right">
                {formatRelativeScheduleLabel(election)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Access control</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#14213D] dark:text-slate-100">
                <AccessIcon className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                {ACCESS_TYPE_LABELS[election.accessType]}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Eligible voters</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#14213D] dark:text-slate-100 tabular-nums">
                <Users className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                {election.eligibleVoterCount
                  ? `${election.eligibleVoterCount.toLocaleString()} (demo)`
                  : 'Restricted'}
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            leftIcon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            onClick={handleOpenVotingNotice}
          >
            Check Ballot Readiness
          </Button>

          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Vote submission is intentionally disabled in Part 1 to avoid fake voting or insecure
            client-side tallying.
          </p>
        </Card>
      </div>

      {/* Candidates / Ballot options */}
      <section className="space-y-6 pt-4 border-t border-slate-200 dark:border-[#24324B]">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold text-[#14213D] dark:text-white">
            Candidates &amp; Ballot Options
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {candidates.length > 0
              ? `Showing ${candidates.length} sample entries listed for preview.`
              : 'No candidates or ballot options have been published for this sample record.'}
          </p>
        </div>

        {candidates.length === 0 ? (
          <EmptyState
            title="No candidates listed yet"
            description="Ballot options will appear here once published by an authorized organizer."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {candidates.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                onViewManifesto={(item) => setSelectedCandidate(item)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Results transparency block */}
      <Card padding="lg" className="space-y-2">
        <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
          Results Publication
        </h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {status === 'Completed'
            ? 'This sample election is marked Completed. In Part 1, no fabricated vote counts or charts are displayed as real outcomes. Certified result publication will be implemented after backend integration.'
            : 'Results remain sealed until the election closes and authorized organizers publish verified counts.'}
        </p>
      </Card>

      {/* Candidate Manifesto Modal */}
      <Modal
        open={Boolean(selectedCandidate)}
        onClose={() => setSelectedCandidate(null)}
        title={selectedCandidate?.name ?? ''}
        description={selectedCandidate?.roleTitle}
        footer={
          <Button variant="primary" onClick={() => setSelectedCandidate(null)}>
            Close
          </Button>
        }
      >
        <div className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <p>{selectedCandidate?.description}</p>
          <div className="pt-4 border-t border-slate-200/80 dark:border-[#24324B] space-y-2">
            <h3 className="text-sm font-semibold text-[#14213D] dark:text-white">
              Statement / Manifesto (DEMO DATA)
            </h3>
            <p>{selectedCandidate?.manifesto}</p>
          </div>
        </div>
      </Modal>

      {/* Ballot Readiness Modal */}
      <Modal
        open={votingNoticeOpen}
        onClose={() => setVotingNoticeOpen(false)}
        title="Secure Voting Pending Backend Setup"
        description="Part 1 UI Foundation"
        footer={
          <>
            <Button variant="outline" onClick={() => setVotingNoticeOpen(false)}>
              Close
            </Button>
            <Link
              to={ROUTES.login}
              className="inline-flex items-center justify-center h-10 px-4.5 rounded-lg bg-[#3157D5] text-white text-sm font-medium hover:bg-[#2646B5] transition-colors"
            >
              Preview Login UI
            </Link>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Real ballot submission requires authenticated voter eligibility verification,
          one-vote-per-voter enforcement, and protected ballot storage inside Firebase Cloud
          Functions and Firestore Security Rules. Those backend systems are scheduled for future
          phases — no vote has been recorded.
        </p>
      </Modal>
    </div>
  );
};
