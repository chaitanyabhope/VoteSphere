import React from 'react';
import { cn } from '../../utils/cn';

interface BrandLogoProps {
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const iconSizes = {
  sm: 'h-7 w-7',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
};

const wordmarkSizes = {
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-2xl',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  showWordmark = true,
  size = 'md',
  className,
}) => {
  return (
    <span className={cn('inline-flex items-center gap-2.5 shrink-0 select-none', className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={cn(iconSizes[size], 'shrink-0')}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" className="fill-[#312E81] dark:fill-[#3730A3]" />
        <circle cx="32" cy="32" r="20" stroke="#7C3AED" strokeWidth="2.5" />
        <path
          d="M16 32C16 23.163 23.163 16 32 16"
          stroke="#22D3EE"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="21"
          y="21"
          width="22"
          height="22"
          rx="5"
          fill="#FFFFFF"
          fillOpacity="0.09"
          stroke="#FFFFFF"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        <path
          d="M25.5 32.5L30 37L39 26.5"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            'font-[var(--font-display)] font-bold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap',
            wordmarkSizes[size]
          )}
        >
          VoteSphere
        </span>
      )}
    </span>
  );
};
