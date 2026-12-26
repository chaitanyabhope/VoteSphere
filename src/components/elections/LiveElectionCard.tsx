import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Globe, Lock, Users, Vote } from 'lucide-react';
import type { ElectionDoc } from '../../types/firebase';
import {
  formatCategoryLabel,
  formatShortDate,
  getComputedElectionPhase,
  isMainElection,
} from '../../utils/liveElection';
import { ElectionTierBadge } from './ElectionTierBadge';
import { CountdownTimer } from './CountdownTimer';
import { cn } from '../../utils/cn';

interface LiveElectionCardProps {
  election: ElectionDoc;
  layout?: 'grid' | 'list' | 'spotlight';
  isOwner?: boolean;
}

const PHASE_STYLES: Record<string, string> = {
  Live: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/35',
  Upcoming: 'bg-sky-500/12 text-sky-700 border-sky-500/30 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/35',
  Draft: 'bg-amber-500/12 text-amber-800 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/35',
  Paused: 'bg-amber-500/12 text-amber-800 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/35',
  Closed: 'bg-slate-500/10 text-slate-600 border-slate-300/70 dark:bg-slate-700/30 dark:text-slate-300 dark:border-slate-600/50',
  Cancelled: 'bg-red-500/10 text-red-700 border-red-300/60 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/35',
  Archived: 'bg-slate-500/10 text-slate-600 border-slate-300/70 dark:bg-slate-700/30 dark:text-slate-300 dark:border-slate-600/50',
  Suspended: 'bg-red-500/10 text-red-700 border-red-300/60 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/35',
};

export const LiveElectionCard: React.FC<LiveElectionCardProps> = ({
  election,
  layout = 'grid',
  isOwner = false,
}) => {
  const phase = getComputedElectionPhase(election);
  const isMain = isMainElection(election);
  const turnoutPct =
    election.eligibleCount > 0
      ? Math.min(100, Math.round((election.totalVotes / election.eligibleCount) * 100))
      : 0;

  if (layout === 'spotlight') {
    return (
      <article className="group relative overflow-hidden rounded-2xl border border-orange-300/60 dark:border-orange-500/35 bg-gradient-to-br from-white via-orange-50/35 to-indigo-50/40 dark:from-[#161E34] dark:via-[#1C1A2B] dark:to-[#13192D] p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-500/10">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-500 via-amber-400 to-indigo-500"
        />

        <div className="flex flex-col gap-5 h-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <ElectionTierBadge election={election} size="md" />
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold',
                  PHASE_STYLES[phase]
                )}
              >
                {phase === 'Live' && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                )}
                <span>{phase}</span>
              </span>
            </div>

            {phase !== 'Draft' && (
              <CountdownTimer startAt={election.startAt} endAt={election.endAt} />
            )}
          </div>

          <div className="space-y-2 flex-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {election.organization} · {formatCategoryLabel(election.category)}
            </p>
            <h3 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-white group-hover:text-[#4338CA] dark:group-hover:text-[#22D3EE] transition-colors">
              <Link to={`/election/${election.id}`} className="focus:outline-none">
                {election.title}
              </Link>
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
              {election.shortDescription || election.description}
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-orange-200/50 dark:border-[#2B3554]">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-4 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                  <strong>{election.candidateCount}</strong> candidates
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Vote className="h-3.5 w-3.5 text-orange-600 dark:text-orange-300" aria-hidden="true" />
                  <strong>{election.totalVotes.toLocaleString()}</strong> votes
                </span>
              </div>
              {election.eligibleCount > 0 && (
                <span className="font-semibold tabular-nums text-[#0F172A] dark:text-white">
                  {turnoutPct}% turnout
                </span>
              )}
            </div>

            {election.eligibleCount > 0 && (
              <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-[#25304B] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-indigo-500 transition-all duration-500"
                  style={{ width: `${turnoutPct}%` }}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {formatShortDate(election.startAt)} – {formatShortDate(election.endAt)}
              </span>

              <div className="flex items-center gap-2">
                {isOwner && (
                  <Link
                    to={`/manage-candidates/${election.id}`}
                    className="inline-flex items-center h-9 px-3 rounded-lg border border-slate-200 dark:border-[#303E5E] bg-white/80 dark:bg-[#141B2D] text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:border-[#4338CA]/50 transition-colors"
                  >
                    Manage
                  </Link>
                )}
                <Link
                  to={`/election/${election.id}`}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-xs font-semibold transition-colors"
                >
                  <span>{phase === 'Live' ? 'View & Vote' : 'View Details'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        'group relative overflow-hidden rounded-xl border bg-white dark:bg-[#141B2D] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-950/5 dark:hover:shadow-black/25',
        isMain
          ? 'border-orange-300/70 dark:border-orange-500/35'
          : 'border-slate-200/90 dark:border-[#25304B]',
        layout === 'list' ? 'p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5' : 'p-5 flex flex-col gap-4'
      )}
    >
      {isMain && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-orange-500 via-amber-400 to-indigo-500"
        />
      )}

      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <ElectionTierBadge election={election} />
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold',
              PHASE_STYLES[phase]
            )}
          >
            {phase === 'Live' && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            )}
            <span>{phase}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {election.visibility === 'public' ? (
              <Globe className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Lock className="h-3 w-3" aria-hidden="true" />
            )}
            <span className="capitalize">{election.visibility.replace('_', ' ')}</span>
          </span>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {election.organization} · {formatCategoryLabel(election.category)}
          </p>
          <h3 className="text-base sm:text-lg font-semibold text-[#0F172A] dark:text-white group-hover:text-[#4338CA] dark:group-hover:text-[#22D3EE] transition-colors line-clamp-2">
            <Link to={`/election/${election.id}`}>{election.title}</Link>
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
            {election.shortDescription || election.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {formatShortDate(election.startAt)} – {formatShortDate(election.endAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {election.candidateCount} candidates
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Vote className="h-3.5 w-3.5" aria-hidden="true" />
            {election.totalVotes.toLocaleString()} votes
          </span>
        </div>
      </div>

      <div
        className={cn(
          'flex items-center justify-between gap-3 shrink-0',
          layout === 'grid' && 'pt-3 border-t border-slate-100 dark:border-[#25304B]'
        )}
      >
        {phase !== 'Draft' ? (
          <CountdownTimer startAt={election.startAt} endAt={election.endAt} compact />
        ) : (
          <span className="text-xs font-medium text-amber-700 dark:text-amber-300">Unpublished draft</span>
        )}

        <Link
          to={`/election/${election.id}`}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <span>{phase === 'Live' ? 'Open' : 'Details'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};
