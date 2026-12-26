import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Globe, Lock, Users } from 'lucide-react';
import type { PlatformElection } from '../../types/platform';
import { formatReadableDate } from '../../utils/discovery';
import { StatusIndicator } from '../common/StatusIndicator';
import { Badge } from '../common/Badge';
import { cn } from '../../utils/cn';

interface PlatformElectionCardProps {
  election: PlatformElection;
  layout?: 'grid' | 'list';
  actionLabel?: string;
}

export const PlatformElectionCard: React.FC<PlatformElectionCardProps> = ({
  election,
  layout = 'grid',
  actionLabel = 'View Details',
}) => {
  const isPrivate = election.visibility === 'Private';
  const isList = layout === 'list';

  return (
    <article
      className={cn(
        'min-w-0 rounded-xl bg-white dark:bg-[#141B2D] border border-slate-200/90 dark:border-[#25304B] transition-colors hover:border-[#4338CA]/45 dark:hover:border-[#7C3AED]/55',
        isList
          ? 'p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5'
          : 'p-5 sm:p-6 flex flex-col h-full gap-4'
      )}
    >
      <div className={cn('min-w-0 flex-1', isList ? 'space-y-2.5' : 'space-y-3')}>
        {/* Top Metadata Row */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 overflow-hidden">
            <StatusIndicator status={election.status} />
            <span className="text-slate-300 dark:text-[#25304B]" aria-hidden="true">
              ·
            </span>
            <Badge variant="neutral" className="truncate max-w-[130px]">{election.category}</Badge>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0">
            {isPrivate ? (
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
            ) : (
              <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>{election.visibility}</span>
          </span>
        </div>

        {/* Title & Organization */}
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-semibold leading-snug text-[#0F172A] dark:text-white">
            <Link
              to={`/election/${election.id}`}
              className="hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors"
            >
              {election.title}
            </Link>
          </h3>
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
            {election.organization}
          </p>
        </div>

        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
          {election.shortDescription}
        </p>

        {/* Specs Row */}
        <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-slate-600 dark:text-slate-400">
          <div className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#A78BFA] shrink-0" aria-hidden="true" />
            <dt className="sr-only">Candidates</dt>
            <dd className="tabular-nums font-medium text-[#0F172A] dark:text-slate-200">
              {election.candidateIds.length}{' '}
              {election.candidateIds.length === 1 ? 'candidate' : 'candidates'}
            </dd>
          </div>
          <div className="inline-flex items-center gap-1.5">
            <dt className="sr-only">Participants</dt>
            <dd className="tabular-nums">
              <span className="font-medium text-[#0F172A] dark:text-slate-200">
                {election.participantCount.toLocaleString()}
              </span>{' '}
              participants
            </dd>
          </div>
          <div className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#22D3EE] shrink-0" aria-hidden="true" />
            <dt className="sr-only">Dates</dt>
            <dd className="tabular-nums">
              {formatReadableDate(election.startDate)} – {formatReadableDate(election.endDate)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Footer / Action */}
      <div
        className={cn(
          'flex items-center justify-between gap-3',
          isList
            ? 'shrink-0 lg:flex-col lg:items-end lg:justify-center border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100 dark:border-[#25304B]'
            : 'mt-auto pt-4 border-t border-slate-100 dark:border-[#25304B]'
        )}
      >
        <div className="min-w-0 space-y-0.5">
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            {election.resultsPublished
              ? 'Demo results ready'
              : election.status === 'Active'
              ? 'Open in preview'
              : 'Scheduled preview'}
          </span>
          <span className="block font-mono text-[10px] font-medium text-slate-400 dark:text-slate-500">
            DEMO DATA
          </span>
        </div>
        <Link
          to={`/election/${election.id}`}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#1A243B] text-xs font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/60 hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors whitespace-nowrap shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};
