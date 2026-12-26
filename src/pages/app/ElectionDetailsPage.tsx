import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Globe,
  Info,
  KeyRound,
  Lock,
  ShieldCheck,
  Users,
  Vote,
} from 'lucide-react';
import { getElectionById } from '../../data/elections';
import { getCandidatesForElection } from '../../data/candidates';
import { useDemoWorkspace } from '../../contexts/DemoWorkspaceContext';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatReadableDate } from '../../utils/discovery';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { DemoBanner } from '../../components/common/DemoBanner';
import { EmptyState } from '../../components/feedback/EmptyState';
import type { PlatformCandidate, PlatformElection } from '../../types/platform';

export const ElectionDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { unlockedElectionIds } = useDemoWorkspace();
  const { getElection: getP3Election, getCandidates: getP3Candidates } = usePrompt3();

  const staticElection = id ? getElectionById(id) : undefined;
  const p3Election = id ? getP3Election(id) : undefined;

  const election: PlatformElection | undefined =
    staticElection ??
    (p3Election
      ? {
          id: p3Election.id,
          title: p3Election.title,
          organization: p3Election.organization,
          category: p3Election.category,
          status:
            p3Election.status === 'Voting Closed' || p3Election.status === 'Results Published'
              ? 'Completed'
              : p3Election.status === 'Voting Open'
              ? 'Active'
              : 'Upcoming',
          visibility: p3Election.accessType === 'Public' ? 'Public' : 'Private',
          shortDescription: p3Election.purpose,
          description: p3Election.description,
          eligibility: p3Election.eligibilitySummary,
          instructions: [
            'This is a frontend demo election created in your current session.',
            'Proceed to Open Demo Ballot to test the interactive voting walkthrough.',
          ],
          rules: [
            `Ballot mode: ${p3Election.votingMode}`,
            'Real voting verification will be enabled after backend integration in Prompt 4.',
          ],
          candidateIds: getP3Candidates(p3Election.id).map((c) => c.id),
          participantCount: p3Election.participantCount,
          startDate: p3Election.votingStart,
          endDate: p3Election.votingEnd,
          createdAt: p3Election.createdAt,
          resultsPublished: p3Election.status === 'Results Published',
          demoInvitationCode: p3Election.demoInvitationCode,
          userRole: 'Creator',
          timeline: [
            { label: 'Created', date: p3Election.createdAt, completed: true, description: 'Created in local demo wizard.' },
            { label: 'Registration started', date: p3Election.registrationStart, completed: p3Election.status !== 'Draft', description: 'Registration window.' },
            { label: 'Voting started', date: p3Election.votingStart, completed: p3Election.status === 'Voting Open' || p3Election.status === 'Results Published', description: 'Scheduled voting start.' },
            { label: 'Voting ends', date: p3Election.votingEnd, completed: p3Election.status === 'Voting Closed' || p3Election.status === 'Results Published', description: 'Scheduled voting close.' },
          ],
        }
      : undefined);

  const staticCandidates = staticElection ? getCandidatesForElection(staticElection.id) : [];
  const p3Candidates = p3Election ? getP3Candidates(p3Election.id) : [];
  const candidates: PlatformCandidate[] = p3Election
    ? p3Candidates.map((c) => {
        const matched = staticCandidates.find((sc) => sc.id === c.id);
        return {
          id: c.id,
          electionId: c.electionId,
          fullName: c.fullName,
          position: c.position,
          organization: c.organization,
          avatarColor: c.avatarColor,
          shortBio: c.shortBio,
          biography: c.biography,
          experience: matched?.experience ?? [],
          vision: c.vision,
          mission: c.mission,
          priorities: c.manifesto ? c.manifesto.split('\n').filter(Boolean) : [],
        };
      })
    : staticCandidates;

  useDocumentTitle(election ? election.title : 'Election Details');

  if (!election) {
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
          description="We could not locate that sample election ID. Choose an election from the discovery directory."
          actionLabel="Explore Elections"
          onAction={() => {
            window.location.hash = '#/explore';
          }}
        />
      </div>
    );
  }

  const isPrivate = election.visibility === 'Private';
  const isUnlocked = unlockedElectionIds.includes(election.id);
  const accessRestricted = isPrivate && !isUnlocked && election.status !== 'Completed';

  return (
    <div className="space-y-8">
      {/* Breadcrumb Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Discover Elections</span>
        </Link>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
          DEMO DATA · ID: {election.id}
        </span>
      </div>

      {/* A. Election Header */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusIndicator status={election.status} />
          <Badge variant="neutral">{election.category}</Badge>
          <Badge variant={isPrivate ? 'violet' : 'primary'}>
            {isPrivate ? (
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Private
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Globe className="h-3 w-3" aria-hidden="true" />
                Public
              </span>
            )}
          </Badge>
          {isUnlocked && (
            <Badge variant="success">Invite Unlocked (Demo)</Badge>
          )}
        </div>

        <div className="space-y-2 max-w-3xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            {election.title}
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-500 dark:text-slate-400">
            {election.organization}
          </p>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 pt-1">
            {election.description}
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-[#25304B] text-sm">
          <div className="flex items-start gap-2.5">
            <Calendar className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Voting window</dt>
              <dd className="font-medium text-[#0F172A] dark:text-slate-100 tabular-nums">
                {formatReadableDate(election.startDate)} – {formatReadableDate(election.endDate)}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Users className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Candidates listed</dt>
              <dd className="font-medium text-[#0F172A] dark:text-slate-100 tabular-nums">
                {candidates.length} {candidates.length === 1 ? 'candidate' : 'candidates'}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Info className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Demo participants</dt>
              <dd className="font-medium text-[#0F172A] dark:text-slate-100 tabular-nums">
                {election.participantCount.toLocaleString()}
              </dd>
            </div>
          </div>
        </dl>
      </Card>

      {/* Main Content + Participation Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-6">
          {/* B. Election Information */}
          <Card padding="lg" className="space-y-6">
            <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-white">
              Election Information
            </h2>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                Eligibility
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {election.eligibility}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-[#25304B]">
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                  Voting Instructions
                </h3>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {election.instructions.map((step) => (
                    <li key={step} className="flex items-start gap-2">
                      <CheckCircle2
                        className="h-4 w-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                  Election Rules
                </h3>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {election.rules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <ShieldCheck
                        className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>

          {/* C. Candidates Preview */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-white">
                Candidates Preview
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {candidates.length} listed
              </span>
            </div>

            {candidates.length === 0 ? (
              <EmptyState
                icon={<Users className="h-6 w-6" aria-hidden="true" />}
                title="Candidate slate not published yet"
                description="This upcoming election preview does not have published candidates yet. Check back after registration opens."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {candidates.map((candidate) => (
                  <Card key={candidate.id} padding="md" className="flex flex-col h-full gap-4">
                    <div className="flex items-start gap-3.5">
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: candidate.avatarColor }}
                        className="inline-flex h-12 w-12 items-center justify-center rounded-full text-white text-sm font-bold shrink-0 select-none"
                      >
                        {candidate.fullName
                          .replace(/^Option [A-Z]:\s*/i, '')
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((p) => p[0])
                          .join('')
                          .toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#0F172A] dark:text-white leading-snug">
                          {candidate.fullName}
                        </h3>
                        <p className="text-xs font-medium text-[#4338CA] dark:text-[#22D3EE]">
                          {candidate.position}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {candidate.shortBio}
                    </p>

                    <div className="mt-auto pt-3 border-t border-slate-100 dark:border-[#25304B]">
                      <Link
                        to={`/candidate/${candidate.id}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
                      >
                        <span>View profile</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* D. Election Timeline */}
          <Card padding="lg" className="space-y-5">
            <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-white">
              Election Timeline
            </h2>
            <ol className="space-y-4">
              {election.timeline.map((event, idx) => {
                const isLast = idx === election.timeline.length - 1;
                return (
                  <li key={event.label} className="relative flex gap-3.5">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[11px] top-6 -bottom-3 w-px ${
                          event.completed
                            ? 'bg-[#4338CA]/50 dark:bg-[#22D3EE]/50'
                            : 'bg-slate-200 dark:bg-[#25304B]'
                        }`}
                      />
                    )}
                    {event.completed ? (
                      <CheckCircle2
                        className="relative z-10 h-6 w-6 text-[#4338CA] dark:text-[#22D3EE] bg-white dark:bg-[#141B2D] rounded-full shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="relative z-10 h-6 w-6 text-slate-300 dark:text-[#3A4A6D] bg-white dark:bg-[#141B2D] rounded-full shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                          {event.label}
                        </p>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {event.date}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {event.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>

        {/* E. Participation Panel */}
        <aside className="space-y-4 xl:sticky xl:top-24">
          <Card padding="lg" className="space-y-5">
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
              Participation Panel
            </h2>

            {accessRestricted ? (
              <div className="space-y-4">
                <div className="rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/8 dark:bg-[#7C3AED]/15 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#5B21B6] dark:text-[#C4B5FD]">
                    <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Access is restricted without an invitation</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    This private election requires a valid invitation code. For demo testing,
                    use code{' '}
                    <code className="font-mono font-semibold text-[#0F172A] dark:text-white">
                      {election.demoInvitationCode}
                    </code>
                    .
                  </p>
                </div>
                <Link
                  to="/invitation"
                  className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium transition-colors"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>Enter Invitation Code</span>
                </Link>
              </div>
            ) : election.status === 'Upcoming' ? (
              <div className="space-y-4">
                <div className="rounded-lg border border-[#0891B2]/30 bg-[#0891B2]/8 dark:bg-[#0891B2]/15 p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0E7490] dark:text-[#22D3EE]">
                    <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Voting has not started</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Scheduled to open on {formatReadableDate(election.startDate)}. Preview candidates
                    and rules ahead of launch.
                  </p>
                </div>
                <Link
                  to={`/vote-placeholder/${election.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#1A243B] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50 transition-colors"
                >
                  <span>Preview Voting Notice</span>
                </Link>
              </div>
            ) : election.status === 'Completed' ? (
              <div className="space-y-4">
                <div className="rounded-lg border border-[#059669]/30 bg-[#059669]/8 dark:bg-[#059669]/15 p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#047857] dark:text-[#34D399]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Results are available</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    This sample election closed on {formatReadableDate(election.endDate)}. View the
                    illustrative outcome distribution in Results.
                  </p>
                </div>
                <Link
                  to={`/results?election=${election.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium transition-colors"
                >
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  <span>View Demo Results</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg border border-[#059669]/30 bg-[#059669]/8 dark:bg-[#059669]/15 p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#047857] dark:text-[#34D399]">
                    <Vote className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Election is open</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {election.userParticipated
                      ? 'Marked as participated in demo history (ballot choice is never stored or displayed).'
                      : `Scheduled closing date: ${formatReadableDate(election.endDate)}.`}
                  </p>
                </div>
                <Link
                  to={`/vote/${election.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium transition-colors"
                >
                  <Vote className="h-4 w-4" aria-hidden="true" />
                  <span>Open Demo Ballot</span>
                </Link>
                <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  Opens the frontend voting demonstration. Real ballot submission and verification
                  will be enabled after backend integration in Prompt 4.
                </p>
              </div>
            )}
          </Card>

          <DemoBanner
            title="Illustrative Record"
            description="Eligibility checks, participant totals, and invitation unlocking operate on local demo state only."
          />
        </aside>
      </div>
    </div>
  );
};
