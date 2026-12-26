import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { cn } from '../../utils/cn';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className, showLabel = false }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn(
        'inline-flex items-center justify-center gap-2 h-9 rounded-lg border border-slate-200 dark:border-[#2B3B57] bg-white dark:bg-[#151F32] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1B2840] transition-colors cursor-pointer shrink-0',
        showLabel ? 'px-3 text-sm font-medium' : 'w-9',
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      {showLabel && <span className="whitespace-nowrap">{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
};
