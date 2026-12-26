import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className,
}) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex items-center justify-center gap-1.5', className)}
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
        className="inline-flex items-center justify-center h-9 px-3 rounded-lg border border-slate-200 dark:border-[#24324B] bg-white dark:bg-[#151F32] text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1B2840] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {pages.map((page) => {
        const active = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex items-center justify-center h-9 min-w-9 px-2.5 rounded-lg text-sm font-medium tabular-nums transition-colors cursor-pointer',
              active
                ? 'bg-[#3157D5] text-white'
                : 'border border-slate-200 dark:border-[#24324B] bg-white dark:bg-[#151F32] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1B2840]'
            )}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
        className="inline-flex items-center justify-center h-9 px-3 rounded-lg border border-slate-200 dark:border-[#24324B] bg-white dark:bg-[#151F32] text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1B2840] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
};
