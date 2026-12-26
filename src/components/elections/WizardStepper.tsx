import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface WizardStepItem {
  id: number;
  title: string;
  shortTitle: string;
}

interface WizardStepperProps {
  steps: WizardStepItem[];
  currentStep: number;
  maxVisitedStep: number;
  onSelectStep: (step: number) => void;
}

export const WizardStepper: React.FC<WizardStepperProps> = ({
  steps,
  currentStep,
  maxVisitedStep,
  onSelectStep,
}) => {
  return (
    <nav aria-label="Election creation progress" className="w-full">
      <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {steps.map((step) => {
          const isActive = step.id === currentStep;
          const isCompleted = step.id < currentStep;
          const isReachable = step.id <= maxVisitedStep;

          return (
            <li key={step.id} className="min-w-0">
              <button
                type="button"
                onClick={() => isReachable && onSelectStep(step.id)}
                disabled={!isReachable}
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'w-full text-left flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-colors',
                  isActive
                    ? 'border-[#4338CA] dark:border-[#22D3EE] bg-[#4338CA]/[0.07] dark:bg-[#4F46E5]/20 cursor-pointer'
                    : isCompleted
                    ? 'border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] hover:border-[#4338CA]/40 dark:hover:border-[#7C3AED]/50 cursor-pointer'
                    : isReachable
                    ? 'border-slate-200 dark:border-[#25304B] bg-white/80 dark:bg-[#141B2D]/70 hover:border-slate-300 cursor-pointer'
                    : 'border-slate-200/70 dark:border-[#1E2740] bg-slate-50/70 dark:bg-[#0F1526]/70 opacity-65 cursor-not-allowed'
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold shrink-0 tabular-nums',
                    isActive
                      ? 'bg-[#4338CA] dark:bg-[#22D3EE] text-white dark:text-[#0B1020]'
                      : isCompleted
                      ? 'bg-[#059669] text-white'
                      : 'bg-slate-200 dark:bg-[#25304B] text-slate-700 dark:text-slate-300'
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : step.id}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-none">
                    Step {step.id}
                  </p>
                  <p
                    className={cn(
                      'text-xs font-semibold truncate mt-1',
                      isActive
                        ? 'text-[#4338CA] dark:text-[#22D3EE]'
                        : 'text-[#0F172A] dark:text-slate-200'
                    )}
                  >
                    {step.shortTitle}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
