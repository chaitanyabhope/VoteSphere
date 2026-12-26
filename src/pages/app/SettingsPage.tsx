import React from 'react';
import { Bell, Globe, Lock, Palette, Shield, UserCog } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoWorkspace } from '../../contexts/DemoWorkspaceContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import { updateUserProfile as saveRemoteUserProfile } from '../../services/userService';
import type { PreferredLanguage } from '../../types/firebase';
import type { PlatformLanguage } from '../../types/platform';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { DemoBanner } from '../../components/common/DemoBanner';
import { ThemeToggle } from '../../components/common/ThemeToggle';
import { Select } from '../../components/forms/Select';
import { cn } from '../../utils/cn';

const LANG_TO_CODE: Record<PlatformLanguage, PreferredLanguage> = {
  English: 'en',
  Hindi: 'hi',
  Marathi: 'mr',
};

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ id, label, description, checked, onChange }) => (
  <div className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
    <div className="space-y-0.5 min-w-0">
      <label htmlFor={id} className="text-sm font-medium text-[#0F172A] dark:text-white cursor-pointer">
        {label}
      </label>
      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>
    </div>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer mt-0.5',
        checked
          ? 'bg-[#4338CA] border-[#4338CA] dark:bg-[#4F46E5] dark:border-[#4F46E5]'
          : 'bg-slate-200 border-slate-300 dark:bg-[#1A243B] dark:border-[#303E5E]'
      )}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform',
          checked ? 'translate-x-6' : 'translate-x-1'
        )}
      />
    </button>
  </div>
);

export const SettingsPage: React.FC = () => {
  useDocumentTitle('Settings');
  const { firebaseUser, profile, isAuthenticated, isDemoMode, refreshProfile } = useAuth();
  const { settings, updateSettings, user } = useDemoWorkspace();
  const { theme } = useTheme();
  const { showToast } = useToast();

  const useLive = isAuthenticated && !isDemoMode && Boolean(firebaseUser);

  const handleLanguageChange = async (nextLang: PlatformLanguage) => {
    updateSettings('language', nextLang);
    if (useLive && firebaseUser) {
      try {
        await saveRemoteUserProfile(firebaseUser.uid, {
          preferredLanguage: LANG_TO_CODE[nextLang] ?? 'en',
        });
        await refreshProfile();
        showToast({
          title: `Language preference saved (${nextLang})`,
          description: 'Stored in your VoteSphere Firestore profile.',
          type: 'success',
        });
      } catch (err) {
        showToast({
          title: 'Could not save preference',
          description: err instanceof Error ? err.message : 'Please try again.',
          type: 'error',
        });
      }
      return;
    }
    showToast({
      title: `Language set to ${nextLang} (Demo)`,
      description: 'Sign in to save preferences to your Firestore account.',
      type: 'info',
    });
  };

  const handleEmailAlertToggle = async (val: boolean) => {
    updateSettings('emailAlerts', val);
    if (useLive && firebaseUser) {
      try {
        await saveRemoteUserProfile(firebaseUser.uid, { emailNotifications: val });
        await refreshProfile();
      } catch (err) {
        showToast({
          title: 'Could not update email alerts',
          description: err instanceof Error ? err.message : 'Please try again.',
          type: 'error',
        });
      }
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <section className="space-y-1.5">
        <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">Preferences</p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Settings
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          {useLive
            ? 'Manage appearance, language, and notification preferences synced with your account.'
            : 'Customize workspace appearance, language placeholders, and sample notification controls.'}
        </p>
      </section>

      {!useLive && (
        <DemoBanner
          title="Demo Preferences Mode"
          description="Light/dark theme is saved in browser localStorage. Sign in to sync language and email notification preferences to Firestore."
        />
      )}

      {/* Account Preferences */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5 text-[#4338CA] dark:text-[#22D3EE]">
          <UserCog className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
            Account Preferences
          </h2>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-[#25304B]">
          <ToggleRow
            id="pref-demo-watermark"
            label="Show demo data labels"
            description="Keep DEMO DATA badges visible across sample elections, metrics, and results."
            checked={settings.showDemoWatermark}
            onChange={(val) => updateSettings('showDemoWatermark', val)}
          />
          <ToggleRow
            id="pref-compact-cards"
            label="Compact election density"
            description="Reserved layout preference for workspace density customization."
            checked={settings.compactCards}
            onChange={(val) => updateSettings('compactCards', val)}
          />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Active account:{' '}
          <span className="font-medium">{useLive ? profile?.fullName || firebaseUser?.email || firebaseUser?.phoneNumber : user.fullName}</span>{' '}
          ({useLive ? firebaseUser?.uid : user.id})
        </p>
      </Card>

      {/* Appearance */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5 text-[#7C3AED] dark:text-[#A78BFA]">
          <Palette className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Appearance</h2>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-[#0F172A] dark:text-white">Color theme</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Currently active: <span className="capitalize font-semibold">{theme}</span> mode.
              Saved locally in your browser.
            </p>
          </div>
          <ThemeToggle showLabel />
        </div>
      </Card>

      {/* Language */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5 text-[#0891B2] dark:text-[#22D3EE]">
          <Globe className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Language</h2>
        </div>
        <div className="max-w-xs">
          <Select
            label="Display Language (Placeholder)"
            value={settings.language}
            onChange={(e) => handleLanguageChange(e.target.value as PlatformLanguage)}
            options={[
              { value: 'English', label: 'English' },
              { value: 'Hindi', label: 'Hindi (हिन्दी)' },
              { value: 'Marathi', label: 'Marathi (मराठी)' },
            ]}
            hint="UI placeholder only — full localization is planned for a future release."
          />
        </div>
      </Card>

      {/* Notifications */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5 text-[#4338CA] dark:text-[#22D3EE]">
          <Bell className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Notifications</h2>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-[#25304B]">
          <ToggleRow
            id="notif-email"
            label="Email alerts"
            description="Receive summaries when new community elections match your categories."
            checked={settings.emailAlerts}
            onChange={handleEmailAlertToggle}
          />
          <ToggleRow
            id="notif-reminders"
            label="Election reminders"
            description="Get reminded before active election deadlines close."
            checked={settings.electionReminders}
            onChange={(val) => updateSettings('electionReminders', val)}
          />
          <ToggleRow
            id="notif-invites"
            label="Invitation alerts"
            description="Notify when private organizations share an access invitation."
            checked={settings.invitationAlerts}
            onChange={(val) => updateSettings('invitationAlerts', val)}
          />
          <ToggleRow
            id="notif-results"
            label="Result announcements"
            description="Notify when certified results are published for elections you joined."
            checked={settings.resultAnnouncements}
            onChange={(val) => updateSettings('resultAnnouncements', val)}
          />
        </div>
      </Card>

      {/* Privacy & Security */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card padding="lg" className="space-y-3">
          <div className="flex items-center gap-2.5 text-[#059669] dark:text-[#34D399]">
            <Shield className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Privacy</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            VoteSphere separates voter participation status from ballot choices. Personal voting
            history never reveals who you voted for.
          </p>
        </Card>

        <Card padding="lg" className="space-y-3">
          <div className="flex items-center gap-2.5 text-[#7C3AED] dark:text-[#A78BFA]">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Security</h2>
          </div>
          <ToggleRow
            id="sec-2fa-placeholder"
            label="Phone OTP verification"
            description="Uses Firebase Authentication with reCAPTCHA protection. Enable the Phone provider in Firebase Console for SMS delivery."
            checked={settings.twoFactorPlaceholder}
            onChange={(val) => updateSettings('twoFactorPlaceholder', val)}
          />
        </Card>
      </div>
    </div>
  );
};
