import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, CheckCircle2, Compass, Eye, Target } from 'lucide-react';
import { getCandidateById } from '../../data/candidates';
import { getElectionById } from '../../data/elections';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { DemoBanner } from '../../components/common/DemoBanner';
import { EmptyState } from '../../components/feedback/EmptyState';

export const CandidateProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const candidate = id ? getCandidateById(id) : undefined;
  const election = candidate ? getElectionById(candidate.electionId) : undefined;

  useDocumentTitle(candidate ? candidate.fullName : 'Candidate Profile');

  if (!candidate) {
    return (
      <div className="space-y-6">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Discover Elections</span>
        </Link>
        <EmptyState
          title="Candidate profile not found"
          description="We could not locate that candidate record in the local demo catalog."
          actionLabel="Explore Elections"
          onAction={() => {
            window.location.hash = '#/explore';
          }}
        />
      </div>
    );
  }

  const initials = candidate.fullName
    .replace(/^Option [A-Z]:\s*/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={election ? `/election/${election.id}` : '/explore'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{election ? `Back to ${election.title}` : 'Back to Elections'}</span>
        </Link>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
          DEMO CANDIDATE
        </span>
      </div>

      <DemoBanner
        title="Illustrative Candidate Profile"
        description="This profile contains fictional sample information created strictly to preview VoteSphere's candidate presentation UI."
      />

      {/* Profile Header */}
      <Card padding="lg" className="flex flex-col sm:flex-row sm:items-center gap-6">
        <span
          role="img"
          aria-label={candidate.fullName}
          style={{ backgroundColor: candidate.avatarColor }}
          className="inline-flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl text-white text-2xl sm:text-3xl font-bold shrink-0 select-none"
        >
          {initials}
        </span>
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">{candidate.position}</Badge>
            {election && <Badge variant="neutral">{election.category}</Badge>}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            {candidate.fullName}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {candidate.organization}
            {election && (
              <>
                {' · '}
                <Link
                  to={`/election/${election.id}`}
                  className="text-[#4338CA] dark:text-[#22D3EE] hover:underline font-medium"
                >
                  {election.title}
                </Link>
              </>
            )}
          </p>
        </div>
      </Card>

      {/* Biography */}
      <Card padding="lg" className="space-y-3">
        <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Biography</h2>
        <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {candidate.biography}
        </p>
      </Card>

      {/* Vision & Mission */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card padding="lg" className="space-y-2.5">
          <div className="flex items-center gap-2 text-[#4338CA] dark:text-[#22D3EE]">
            <Eye className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Vision</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {candidate.vision}
          </p>
        </Card>

        <Card padding="lg" className="space-y-2.5">
          <div className="flex items-center gap-2 text-[#7C3AED] dark:text-[#A78BFA]">
            <Compass className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Mission</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {candidate.mission}
          </p>
        </Card>
      </div>

      {/* Experience & Priorities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card padding="lg" className="space-y-3">
          <div className="flex items-center gap-2 text-[#0891B2] dark:text-[#22D3EE]">
            <Briefcase className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Experience</h2>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            {candidate.experience.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="lg" className="space-y-3">
          <div className="flex items-center gap-2 text-[#059669] dark:text-[#34D399]">
            <Target className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Key Priorities</h2>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            {candidate.priorities.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
};
