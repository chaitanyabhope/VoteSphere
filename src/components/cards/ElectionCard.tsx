import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileEdit,
  Globe,
  KeyRound,
  Lock,
  Radio,
  Star,
  Users,
  XCircle,
} from 'lucide-react';
import type { Election } from '../../types';
import { ACCESS_TYPE_LABELS, CATEGORY_LABELS, ELECTION_TYPE_LABELS } from '../../constants';
import {
  calculateElectionStatus,
  formatElectionDateRange,
  formatRelativeScheduleLabel,
  getElectionStatusMeta,
} from '../../utils/electionStatus';
import { Card } from '../common/Card';
import { cn } from '../../utils/cn';

const statusIcons = {
  FileEdit,
  CalendarClock,
  Clock,
  Radio,
  CheckCircle2,
  XCircle,
};

export interface ElectionCardProps {
  election: Election;
  className?: string;
}

export const ElectionCard: React.FC<ElectionCardProps> = ({ election, className }) => {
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
    <Card
      interactive
      padding="none"
      className={cn('flex flex-col h-full overflow-hidden', className)}
    >
      <div className="flex-1 p-5 sm:p-6 flex flex-col gap-4">
        {/* Clean unboxed metadata row (no pill sandwich) */}
        <div className="flex items-center justify-between gap-3 text-xs">
          <div className={cn('inline-flex items-center gap-1.5 font-semibold shrink-0', statusMeta.colorClass)}>
            <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{statusMeta.label}</span>
          </div>

          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 min-w-0">
            {election.isFeatured && (
              <span className="inline-flex items-center gap-1 font-medium text-[#7657E8] dark:text-[#A892F8] shrink-0">
                <Star className="h-3 w-3" aria-hidden="true" />
                <span>Featured</span>
              </span>
            )}
            {election.isFeatured && election.isDemoData && <span aria-hidden="true">·</span>}
            {election.isDemoData && (
              <span className="font-semibold text-slate-600 dark:text-slate-300 tracking-wide shrink-0">
                DEMO DATA
              </span>
            )}
          </div>
        </div>

        {/* Title & organization */}
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold leading-snug text-[#14213D] dark:text-white">
            <Link
              to={`/election/${election.id}`}
              className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors focus-visible:rounded"
            >
              {election.title}
            </Link>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {election.organizationName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{CATEGORY_LABELS[election.category]}</span>
          </p>
        </div>

        {/* Description */}
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
          {election.description}
        </p>

        {/* Details grid */}
        <dl className="mt-auto pt-2 grid grid-cols-1 sm:grid-cols-[1.25fr_0.9fr] gap-x-4 gap-y-2.5 text-xs text-slate-600 dark:text-slate-400">
          <div className="space-y-0.5 min-w-0">
            <dt className="text-slate-500 dark:text-slate-500">Schedule</dt>
            <dd className="font-medium text-[#14213D] dark:text-slate-200 tabular-nums whitespace-nowrap truncate">
              {formatElectionDateRange(election.startAt, election.endAt)}
            </dd>
          </div>
          <div className="space-y-0.5">
            <dt className="text-slate-500 dark:text-slate-500">Format</dt>
            <dd className="font-medium text-[#14213D] dark:text-slate-200">
              {ELECTION_TYPE_LABELS[election.electionType]}
            </dd>
          </div>
          <div className="space-y-0.5">
            <dt className="text-slate-500 dark:text-slate-500">Options / Candidates</dt>
            <dd className="font-medium text-[#14213D] dark:text-slate-200 tabular-nums">
              {election.candidateIds.length > 0
                ? `${election.candidateIds.length} listed`
                : 'Not published'}
            </dd>
          </div>
          <div className="space-y-0.5">
            <dt className="text-slate-500 dark:text-slate-500">Access</dt>
            <dd className="inline-flex items-center gap-1 font-medium text-[#14213D] dark:text-slate-200">
              <AccessIcon className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
              <span>{ACCESS_TYPE_LABELS[election.accessType]}</span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Footer action bar */}
      <div className="px-5 sm:px-6 py-3.5 bg-slate-50/75 dark:bg-[#111A2B] border-t border-slate-200/80 dark:border-[#24324B] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 min-w-0">
          <span className="truncate">{formatRelativeScheduleLabel(election)}</span>
          {typeof election.eligibleVoterCount === 'number' && (
            <span className="hidden sm:inline-flex items-center gap-1 tabular-nums shrink-0">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {election.eligibleVoterCount.toLocaleString()}
            </span>
          )}
        </div>

        <Link
          to={`/election/${election.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF] hover:text-[#14213D] dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
        >
          <span>View Details</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
};
