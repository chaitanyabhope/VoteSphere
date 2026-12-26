import React from 'react';
import { cn } from '../../utils/cn';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
  className?: string;
  id?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = 'left',
  as = 'h2',
  className,
  id,
}) => {
  const HeadingTag = as;
  return (
    <div
      className={cn(
        'space-y-3',
        align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl',
        className
      )}
    >
      {eyebrow && (
        <p className="text-sm font-semibold text-[#4338CA] dark:text-[#22D3EE] tracking-tight">
          {eyebrow}
        </p>
      )}
      <HeadingTag
        id={id}
        className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-[1.14]"
      >
        {title}
      </HeadingTag>
      {description && (
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {description}
        </p>
      )}
    </div>
  );
};
