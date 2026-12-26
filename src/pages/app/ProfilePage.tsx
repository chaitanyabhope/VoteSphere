import React, { useState } from 'react';
import { Calendar, Edit3, Mail, Phone, Save, Shield, User as UserIcon, X } from 'lucide-react';
import { DEMO_ELECTIONS } from '../../data/elections';
import { DEMO_PARTICIPATIONS } from '../../data/activity';
import { useDemoWorkspace } from '../../contexts/DemoWorkspaceContext';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatReadableDate } from '../../utils/discovery';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Input } from '../../components/forms/Input';
import { Textarea } from '../../components/forms/Textarea';

export const ProfilePage: React.FC = () => {
  useDocumentTitle('My Profile');
  const { user, updateUserProfile } = useDemoWorkspace();
  const { showToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [mobileNumber, setMobileNumber] = useState(user.mobileNumber);
  const [organization, setOrganization] = useState(user.organization);
  const [bio, setBio] = useState(user.bio);

  const createdCount = DEMO_ELECTIONS.filter((e) => e.userRole === 'Creator').length;
  const participatedCount = DEMO_PARTICIPATIONS.length;

  const startEditing = () => {
    setFullName(user.fullName);
    setEmail(user.email);
    setMobileNumber(user.mobileNumber);
    setOrganization(user.organization);
    setBio(user.bio);
    setIsEditing(true);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!fullName.trim()) {
      showToast({
        title: 'Full name required',
        description: 'Please enter a display name for the demo profile.',
        type: 'warning',
      });
      return;
    }
    updateUserProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      mobileNumber: mobileNumber.trim(),
      organization: organization.trim(),
      bio: bio.trim(),
    });
    setIsEditing(false);
    showToast({
      title: 'Demo profile updated',
      description: 'Changes apply only to local React state and are not saved to any server.',
      type: 'success',
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
            Account Summary
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            My Profile
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Inspect and edit placeholder profile details for the VoteSphere demo workspace.
          </p>
        </div>

        {!isEditing && (
          <Button
            variant="primary"
            size="md"
            onClick={startEditing}
            leftIcon={<Edit3 className="h-4 w-4" aria-hidden="true" />}
          >
            Edit Profile
          </Button>
        )}
      </section>

      <DemoBanner
        title="Local Session Profile Only"
        description="Edits are kept purely in frontend React state for preview. No data is transmitted to a server or synced across devices."
      />

      {/* Profile Header Card */}
      <Card padding="lg" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <Avatar name={user.fullName} size="xl" />
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="violet">{user.accountType}</Badge>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                ID: {user.id}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-white">
              {user.fullName}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{user.organization}</p>
          </div>
        </div>

        {/* Summary Counters */}
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-100 dark:border-[#25304B]">
          <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-4 space-y-0.5">
            <dt className="text-xs text-slate-500 dark:text-slate-400">Participated Elections</dt>
            <dd className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
              {participatedCount}
            </dd>
          </div>
          <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-4 space-y-0.5">
            <dt className="text-xs text-slate-500 dark:text-slate-400">Created Elections</dt>
            <dd className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
              {createdCount}
            </dd>
          </div>
          <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-4 space-y-0.5">
            <dt className="text-xs text-slate-500 dark:text-slate-400">Joined Date</dt>
            <dd className="text-lg font-bold text-[#0F172A] dark:text-white tabular-nums pt-0.5">
              {formatReadableDate(user.joinedDate)}
            </dd>
          </div>
        </dl>
      </Card>

      {/* View / Edit Form */}
      {isEditing ? (
        <Card padding="lg">
          <form onSubmit={handleSave} className="space-y-5">
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
              Edit Demo Profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="Organization"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
              />
              <Input
                label="Email (Placeholder)"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Mobile Number (Placeholder)"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
              />
            </div>
            <Textarea
              label="Short Bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
            />
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-[#25304B]">
              <Button
                variant="outline"
                onClick={() => setIsEditing(false)}
                leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
              >
                Save Local Changes
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card padding="lg" className="space-y-5">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
            Profile Details
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Email placeholder</dt>
                <dd className="font-medium text-[#0F172A] dark:text-slate-100 break-all">
                  {user.email}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  Mobile number placeholder
                </dt>
                <dd className="font-medium text-[#0F172A] dark:text-slate-100 tabular-nums">
                  {user.mobileNumber}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <UserIcon className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">User ID placeholder</dt>
                <dd className="font-mono font-medium text-[#0F172A] dark:text-slate-100">
                  {user.id}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Account type</dt>
                <dd className="font-medium text-[#0F172A] dark:text-slate-100">
                  {user.accountType}
                </dd>
              </div>
            </div>
          </dl>

          <div className="pt-4 border-t border-slate-100 dark:border-[#25304B] space-y-1.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">About</p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{user.bio}</p>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-[#25304B] flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Shield className="h-4 w-4 text-[#059669] dark:text-[#34D399] shrink-0" aria-hidden="true" />
            <span>No real personal identity numbers or Aadhaar credentials are ever requested.</span>
          </div>
        </Card>
      )}
    </div>
  );
};
