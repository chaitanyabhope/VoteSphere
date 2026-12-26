import React, { useState } from 'react';
import { VISUAL_ASSETS } from '../../constants';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../contexts/ToastContext';
import { validateDisplayName, validateEmail } from '../../utils/validation';
import { Avatar } from '../../components/common/Avatar';
import { Card } from '../../components/common/Card';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Input } from '../../components/forms/Input';
import { Button } from '../../components/common/Button';

export const ProfilePage: React.FC = () => {
  useDocumentTitle('Profile');
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState('Ananya Deshmukh');
  const [email, setEmail] = useState('ananya.preview@votesphere.example');
  const [organization, setOrganization] = useState('Northbridge Institute of Technology');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleValidate = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const nameRes = validateDisplayName(displayName);
    if (!nameRes.valid && nameRes.error) nextErrors.displayName = nameRes.error;
    const emailRes = validateEmail(email, false);
    if (!emailRes.valid && emailRes.error) nextErrors.email = emailRes.error;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    showToast({
      title: 'Profile validated (preview only)',
      description: 'Cloud Firestore profile persistence will be connected in Part 2.',
      type: 'info',
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-white">
          Profile
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Preview how verified participant profiles will be managed across VoteSphere.
        </p>
      </div>

      <DemoBanner
        title="DEMO DATA — Fictional Profile Preview"
        description="No live account is signed in. Mobile verification and server-side profile updates await Firebase integration."
      />

      <Card padding="lg" className="space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-200/80 dark:border-[#24324B]">
          <Avatar
            name={displayName}
            src={VISUAL_ASSETS.coordinatorAvatar}
            size="xl"
          />
          <div className="space-y-1 min-w-0">
            <h2 className="text-lg font-semibold text-[#14213D] dark:text-white truncate">
              {displayName || 'Participant Name'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Planned Role: Voter / Organizer · Phone Verification Pending
            </p>
          </div>
        </div>

        <form onSubmit={handleValidate} noValidate className="space-y-4">
          <Input
            label="Display name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            error={errors.displayName}
            required
          />

          <Input
            label="Verified mobile number (future Firebase Phone Auth)"
            value="+91 ••••• •••10"
            disabled
            hint="Managed exclusively via Firebase Phone Authentication once connected."
          />

          <Input
            label="Email address (optional)"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />

          <Input
            label="Primary organization"
            value={organization}
            onChange={(event) => setOrganization(event.target.value)}
          />

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary">
              Validate Profile Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
