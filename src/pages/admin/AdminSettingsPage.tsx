import React, { useState } from 'react';
import { ImagePlus, Save, ShieldAlert } from 'lucide-react';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminSectionNav } from '../../components/admin/AdminSectionNav';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/forms/Input';
import { Textarea } from '../../components/forms/Textarea';

export const AdminSettingsPage: React.FC = () => {
  useDocumentTitle('Platform Settings (Demo)');
  const { adminSettings, updateAdminSettings } = usePrompt3();
  const { showToast } = useToast();

  const [form, setForm] = useState(adminSettings);

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setForm((prev) => ({ ...prev, logoPreviewUrl: url }));
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    updateAdminSettings(form);
    showToast({
      title: 'Platform settings saved (Demo)',
      description: 'Updated inside local session state only.',
      type: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
          Platform Administration (Demo)
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Platform Settings
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Preview branding, election availability, notification defaults, and maintenance mode.
        </p>
      </section>

      <AdminSectionNav />

      <form onSubmit={handleSave} className="space-y-6">
        <Card padding="lg" className="space-y-5">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
            Platform Identity
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Platform Name"
              value={form.platformName}
              onChange={(e) => setForm((prev) => ({ ...prev, platformName: e.target.value }))}
            />
            <Input
              label="Platform Tagline"
              value={form.platformTagline}
              onChange={(e) => setForm((prev) => ({ ...prev, platformTagline: e.target.value }))}
            />
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 dark:border-[#2E3C5C] bg-[#F4F6FB]/70 dark:bg-[#0F1526] p-4 flex flex-col sm:flex-row sm:items-center gap-4">
            {form.logoPreviewUrl ? (
              <img
                src={form.logoPreviewUrl}
                alt="Platform logo preview"
                className="h-12 w-12 rounded-xl object-contain bg-white border border-slate-200 dark:border-[#25304B] p-1 shrink-0"
              />
            ) : (
              <BrandLogo size="sm" showWordmark={false} />
            )}
            <div className="space-y-1.5 flex-1">
              <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                Platform Logo Preview
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#141B2D] text-xs font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Upload Logo Preview</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="sr-only" />
                </label>
                {form.logoPreviewUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, logoPreviewUrl: '' }))}
                    className="text-xs font-medium text-[#DC2626] dark:text-[#F87171] hover:underline cursor-pointer"
                  >
                    Reset to default
                  </button>
                )}
              </div>
            </div>
          </div>
        </Card>

        <Card padding="lg" className="space-y-4">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
            Availability &amp; Registration
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                key: 'publicElectionsEnabled' as const,
                label: 'Allow public elections',
                desc: 'Permit organizers to list public ballots in Explore.',
              },
              {
                key: 'newRegistrationsEnabled' as const,
                label: 'Enable new registrations',
                desc: 'Allow new participant onboarding flows.',
              },
              {
                key: 'creatorSelfPublishDemo' as const,
                label: 'Auto-approve demo creator elections',
                desc: 'Skip pending admin review inside local demo state.',
              },
              {
                key: 'emailNotificationsEnabled' as const,
                label: 'Email notification templates',
                desc: 'Placeholder toggle for future transactional alerts.',
              },
              {
                key: 'moderationAlertsEnabled' as const,
                label: 'Moderation alert routing',
                desc: 'Notify administrators when new reports are logged.',
              },
            ].map((toggle) => (
              <label
                key={toggle.key}
                className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-[#25304B] p-3.5 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-[#1A243B]/40"
              >
                <input
                  type="checkbox"
                  checked={form[toggle.key]}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, [toggle.key]: e.target.checked }))
                  }
                  className="mt-0.5 h-4 w-4 rounded accent-[#4338CA]"
                />
                <span>
                  <span className="block text-sm font-medium text-[#0F172A] dark:text-white">
                    {toggle.label}
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {toggle.desc}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </Card>

        <Card padding="lg" className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#D97706] dark:text-[#FBBF24]" aria-hidden="true" />
                <span>Maintenance Mode (Demo Toggle)</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Preview configuring a scheduled platform maintenance notice.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0F172A] dark:text-white cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={form.maintenanceMode}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, maintenanceMode: e.target.checked }))
                }
                className="h-4 w-4 rounded accent-[#D97706]"
              />
              <span>{form.maintenanceMode ? 'Enabled' : 'Disabled'}</span>
            </label>
          </div>
          <Textarea
            label="Maintenance Notice Message"
            rows={2}
            value={form.maintenanceMessage}
            onChange={(e) => setForm((prev) => ({ ...prev, maintenanceMessage: e.target.value }))}
          />
        </Card>

        <div className="flex justify-end">
          <Button
            variant="primary"
            size="lg"
            type="submit"
            leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
          >
            Save Platform Settings (Demo)
          </Button>
        </div>
      </form>
    </div>
  );
};
