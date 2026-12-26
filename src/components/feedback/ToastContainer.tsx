import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import type { ToastType } from '../../types';
import { cn } from '../../utils/cn';

const toastStyles: Record<ToastType, { icon: React.ReactNode; border: string }> = {
  info: {
    icon: <Info className="h-4 w-4 text-[#3157D5] dark:text-[#819CFF]" aria-hidden="true" />,
    border: 'border-slate-200 dark:border-[#2B3B57]',
  },
  success: {
    icon: <CheckCircle2 className="h-4 w-4 text-[#16A36A] dark:text-[#34D399]" aria-hidden="true" />,
    border: 'border-[#16A36A]/35',
  },
  warning: {
    icon: <AlertTriangle className="h-4 w-4 text-[#D97706] dark:text-[#E8A23A]" aria-hidden="true" />,
    border: 'border-[#E8A23A]/45',
  },
  error: {
    icon: <AlertCircle className="h-4 w-4 text-[#DC4545] dark:text-[#F87171]" aria-hidden="true" />,
    border: 'border-[#DC4545]/40',
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => {
        const style = toastStyles[toast.type];
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-xl border bg-white dark:bg-[#151F32] p-4 shadow-lg',
              style.border
            )}
          >
            <span className="mt-0.5 shrink-0">{style.icon}</span>
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-sm font-semibold text-[#14213D] dark:text-white">{toast.title}</p>
              {toast.description && (
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-md p-1 text-slate-400 hover:text-[#14213D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1B2840] transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
