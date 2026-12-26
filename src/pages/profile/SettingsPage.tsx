import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const SettingsPage: React.FC = () => {
  useDocumentTitle('Settings');
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [electionReminders, setElectionReminders] = useState(true);
  const [deactivateOpen, setDeactivateOpen] = useState(false);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-white">
          Settings
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Customize appearance and review notification and account placeholders.
        </p>
      </div>

      {/* Appearance */}
      <Card padding="lg" className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">Appearance</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Choose between the VoteSphere light and dark themes. Stored locally as a UI preference.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors cursor-pointer ${
              theme === 'light'
                ? 'border-[#3157D5] bg-[#3157D5]/6'
                : 'border-slate-200 dark:border-[#24324B] hover:border-slate-300 dark:hover:border-[#3B4E70]'
            }`}
          >
            <Sun className="h-5 w-5 text-[#3157D5]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#14213D] dark:text-white">Light Theme</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Clean canvas (#F6F8FC)</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors cursor-pointer ${
              theme === 'dark'
                ? 'border-[#7657E8] bg-[#7657E8]/10'
                : 'border-slate-200 dark:border-[#24324B] hover:border-slate-300 dark:hover:border-[#3B4E70]'
            }`}
          >
            <Moon className="h-5 w-5 text-[#7657E8] dark:text-[#A892F8]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#14213D] dark:text-white">Dark Theme</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Deep slate (#0B1220)</p>
            </div>
          </button>
        </div>
      </Card>

      {/* Notification preferences */}
      <Card padding="lg" className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
            Notification Preferences
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Preview toggles for future election reminder delivery (local UI state only in Part 1).
          </p>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-[#24324B]">
          <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#14213D] dark:text-white">
                Election start &amp; close reminders
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Receive timely prompts before an eligible voting window closes.
              </p>
            </div>
            <input
              type="checkbox"
              checked={electionReminders}
              onChange={(event) => setElectionReminders(event.target.checked)}
              className="h-4 w-4 accent-[#3157D5]"
            />
          </label>

          <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#14213D] dark:text-white">
                Optional email summaries
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Receive published result notifications when organizers release them.
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(event) => setEmailAlerts(event.target.checked)}
              className="h-4 w-4 accent-[#3157D5]"
            />
          </label>
        </div>
      </Card>

      {/* Account safety */}
      <Card padding="lg" className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">Account Control</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Live account deactivation requires Firebase Authentication integration.
          </p>
        </div>

        <div>
          <Button variant="outline" onClick={() => setDeactivateOpen(true)}>
            Preview Deactivation Dialog
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={deactivateOpen}
        title="Deactivate account (UI Preview)"
        description="No live account exists in Part 1. Once connected to Firebase Authentication, confirming this dialog will initiate secure account deactivation."
        confirmLabel="Understood"
        cancelLabel="Cancel"
        destructive
        onCancel={() => setDeactivateOpen(false)}
        onConfirm={() => {
          setDeactivateOpen(false);
          showToast({
            title: 'No changes made',
            description: 'Account actions remain disabled until Firebase Auth is connected.',
            type: 'info',
          });
        }}
      />
    </div>
  );
};
