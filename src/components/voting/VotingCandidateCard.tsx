import React from 'react';
import { Check, Eye } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { ManagedCandidate } from '../../types/prompt3';

interface VotingCandidateCardProps {
  candidate: ManagedCandidate;
  selected: boolean;
  selectionType: 'radio' | 'checkbox';
  disabled?: boolean;
  onToggle: () => void;
  onViewProfile: () => void;
}

export const VotingCandidateCard: React.FC<VotingCandidateCardProps> = ({
  candidate,
  selected,
  selectionType,
  disabled = false,
  onToggle,
  onViewProfile,
}) => {
  const initials = candidate.fullName
    .replace(/^Option [A-Z]:\s*/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div
      className={cn(
        'flex flex-col h-full rounded-xl border p-5 transition-all',
        selected
          ? 'border-[#4338CA] dark:border-[#22D3EE] bg-[#4338CA]/[0.05] dark:bg-[#4F46E5]/15 ring-1 ring-[#4338CA]/30 dark:ring-[#22D3EE]/35'
          : 'border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] hover:border-[#4338CA]/45 dark:hover:border-[#7C3AED]/55',
        disabled && !selected && 'opacity-60'
      )}
    >
      <div className="flex items-start gap-3.5">
        {candidate.photoPreviewUrl ? (
          <img
            src={candidate.photoPreviewUrl}
            alt={candidate.fullName}
            className="h-12 w-12 rounded-full object-cover border border-slate-200 dark:border-[#25304B] shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            style={{ backgroundColor: candidate.avatarColor }}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full text-white text-sm font-bold shrink-0 select-none"
          >
            {initials}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-[#0F172A] dark:text-white leading-snug">
            {candidate.fullName}
          </h3>
          <p className="text-xs font-medium text-[#4338CA] dark:text-[#22D3EE] mt-0.5">
            {candidate.position}
          </p>
        </div>

        <button
          type="button"
          role={selectionType}
          aria-checked={selected}
          aria-label={`Select ${candidate.fullName}`}
          disabled={disabled && !selected}
          onClick={onToggle}
          className={cn(
            'inline-flex h-6 w-6 items-center justify-center border-2 shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed',
            selectionType === 'radio' ? 'rounded-full' : 'rounded-md',
            selected
              ? 'border-[#4338CA] dark:border-[#22D3EE] bg-[#4338CA] dark:bg-[#22D3EE] text-white dark:text-[#0B1020]'
              : 'border-slate-300 dark:border-[#3D4E72] bg-white dark:bg-[#0F1526]'
          )}
        >
          {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>
      </div>

      <p className="mt-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {candidate.shortBio}
      </p>

      <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-[#25304B]/80">
        <button
          type="button"
          onClick={onViewProfile}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#4338CA] dark:hover:text-[#22D3EE] cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>View Profile</span>
        </button>

        <button
          type="button"
          disabled={disabled && !selected}
          onClick={onToggle}
          className={cn(
            'inline-flex items-center justify-center h-9 px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed',
            selected
              ? 'bg-[#4338CA] dark:bg-[#22D3EE] text-white dark:text-[#0B1020]'
              : 'border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#0F1526] text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50'
          )}
        >
          {selected ? 'Selected' : 'Select'}
        </button>
      </div>
    </div>
  );
};
