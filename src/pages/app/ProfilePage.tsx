import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Calendar, Edit3, Mail, Phone, Save, Shield, User as UserIcon, X } from 'lucide-react';
import { DEMO_ELECTIONS } from '../../data/elections';
import { DEMO_PARTICIPATIONS } from '../../data/activity';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoWorkspace } from '../../contexts/DemoWorkspaceContext';
import { useToast } from '../../contexts/ToastContext';
import { updateUserProfile as saveRemoteUserProfile } from '../../services/userService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatReadableDate } from '../../utils/discovery';
import { validateDisplayName, validateEmail } from '../../utils/validation';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Input } from '../../components/forms/Input';
import { Textarea } from '../../components/forms/Textarea';

export const ProfilePage: React.FC = () => {
  useDocumentTitle('My Profile');
  const {
    firebaseUser,
    profile,
    roles,
    isAuthenticated,
    isDemoMode,
    refreshProfile,
  } = useAuth();
  const { user: demoUser, updateUserProfile: updateDemoProfile } = useDemoWorkspace();
  const { showToast } = useToast();

  const useLive = isAuthenticated && !isDemoMode && Boolean(firebaseUser);

  const activeName = useLive ? profile?.fullName || firebaseUser?.displayName || 'VoteSphere Member' : demoUser.fullName;
  const activeEmail = useLive ? profile?.email || firebaseUser?.email || '' : demoUser.email;
  const activePhone = useLive ? profile?.phoneNumber || firebaseUser?.phoneNumber || '' : demoUser.mobileNumber;
  const activeOrg = useLive ? profile?.organization || '' : demoUser.organization;
  const activeBio = useLive ? profile?.bio || '' : demoUser.bio;
  const activeId = useLive ? firebaseUser?.uid || '' : demoUser.id;
  const activeRoleLabel = useLive ? roles.join(' · ') || 'voter' : demoUser.accountType;

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fullName, setFullName] = useState(activeName);
  const [email, setEmail] = useState(activeEmail);
  const [mobileNumber, setMobileNumber] = useState(activePhone);
  const [organization, setOrganization] = useState(activeOrg);
  const [bio, setBio] = useState(activeBio);

  useEffect(() => {
    if (!isEditing) {
      setFullName(activeName);
      setEmail(activeEmail);
      setMobileNumber(activePhone);
      setOrganization(activeOrg);
      setBio(activeBio);
    }
  }, [activeName, activeEmail, activePhone, activeOrg, activeBio, isEditing]);

  const createdCount = DEMO_ELECTIONS.filter((e) => e.userRole === 'Creator').length;
  const participatedCount = DEMO_PARTICIPATIONS.length;

  const startEditing = () => {
    setSaveError(null);
    setFullName(activeName);
    setEmail(activeEmail);
    setMobileNumber(activePhone);
    setOrganization(activeOrg);
    setBio(activeBio);
    setIsEditing(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaveError(null);

    const nameCheck = validateDisplayName(fullName);
    if (!nameCheck.valid) {
      setSaveError(nameCheck.error || 'Please enter a valid full name.');
      return;
    }
    const emailCheck = validateEmail(email, false);
    if (!emailCheck.valid) {
      setSaveError(emailCheck.error || 'Please enter a valid email address.');
      return;
    }

    if (useLive && firebaseUser) {
      setSaving(true);
      try {
        await saveRemoteUserProfile(firebaseUser.uid, {
          fullName: fullName.trim(),
          email: email.trim(),
          phoneNumber: mobileNumber.trim(),
          organization: organization.trim(),
          bio: bio.trim(),
          profileCompleted: true,
        });
        await refreshProfile();
        setIsEditing(false);
        showToast({
          title: 'Profile saved to Firestore',
          description: 'Your VoteSphere account profile has been updated.',
          type: 'success',
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to save profile changes.';
        setSaveError(message);
        showToast({
          title: 'Could not save profile',
          description: message,
          type: 'error',
        });
      } finally {
        setSaving(false);
      }
      return;
    }

    updateDemoProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      mobileNumber: mobileNumber.trim(),
      organization: organization.trim(),
      bio: bio.trim(),
    });
    setIsEditing(false);
    showToast({
      title: 'Demo profile updated',
      description: 'Changes apply only to local preview state. Sign in to save to Firebase.',
      type: 'success',
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
            {useLive ? 'Authenticated Account' : 'Account Summary'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            My Profile
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            {useLive
              ? 'Manage your verified VoteSphere account profile stored in Cloud Firestore.'
              : 'Preview profile details in Demo Mode or sign in to save your real profile.'}
          </p>
        </div>

        {!isEditing && (
          <div className="flex items-center gap-2.5">
            {!isAuthenticated && (
              <Link to="/login">
                <Button variant="outline" size="md">
                  Sign In
                </Button>
              </Link>
            )}
            <Button
              variant="primary"
              size="md"
              onClick={startEditing}
              leftIcon={<Edit3 className="h-4 w-4" aria-hidden="true" />}
            >
              Edit Profile
            </Button>
          </div>
        )}
      </section>

      {!useLive && (
        <DemoBanner
          title="Demo Preview Profile"
          description="You are viewing local demo data. Sign in with Google or Phone OTP to load and update your private Firestore profile."
        />
      )}

      {saveError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{saveError}</span>
        </div>
      )}

      <Card padding="lg" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <Avatar name={activeName} size="xl" />
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="violet">{activeRoleLabel}</Badge>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 break-all">
                ID: {activeId}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-white">
              {activeName}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {activeOrg || (useLive ? 'No organization added yet' : demoUser.organization)}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-100 dark:border-[#25304B]">
          <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-4 space-y-0.5">
            <dt className="text-xs text-slate-500 dark:text-slate-400">Account Status</dt>
            <dd className="text-xl font-bold capitalize text-[#0F172A] dark:text-white">
              {useLive ? profile?.accountStatus || 'active' : 'Demo'}
            </dd>
          </div>
          <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-4 space-y-0.5">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              {useLive ? 'Preferred Language' : 'Participated (Demo)'}
            </dt>
            <dd className="text-xl font-bold uppercase text-[#0F172A] dark:text-white tabular-nums">
              {useLive ? profile?.preferredLanguage || 'en' : participatedCount}
            </dd>
          </div>
          <div className="rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-4 space-y-0.5">
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              {useLive ? 'Profile Status' : 'Created (Demo)'}
            </dt>
            <dd className="text-lg font-bold text-[#0F172A] dark:text-white tabular-nums pt-0.5">
              {useLive ? (profile?.profileCompleted ? 'Complete' : 'Incomplete') : createdCount}
            </dd>
          </div>
        </dl>
      </Card>

      {isEditing ? (
        <Card padding="lg">
          <form onSubmit={handleSave} className="space-y-5">
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
              {useLive ? 'Edit Account Profile' : 'Edit Demo Profile'}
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
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Mobile Number"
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
                disabled={saving}
                leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={saving}
                leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
              >
                {useLive ? 'Save to Firestore' : 'Save Local Changes'}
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
                <dt className="text-xs text-slate-500 dark:text-slate-400">Email</dt>
                <dd className="font-medium text-[#0F172A] dark:text-slate-100 break-all">
                  {activeEmail || 'Not provided'}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Mobile number</dt>
                <dd className="font-medium text-[#0F172A] dark:text-slate-100 tabular-nums">
                  {activePhone || 'Not provided'}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <UserIcon className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Account ID</dt>
                <dd className="font-mono font-medium text-[#0F172A] dark:text-slate-100 break-all">
                  {activeId}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  {useLive ? 'Sign-in method' : 'Joined Date (Demo)'}
                </dt>
                <dd className="font-medium text-[#0F172A] dark:text-slate-100">
                  {useLive
                    ? firebaseUser?.providerData.map((p) => p.providerId).join(', ') || 'Firebase Auth'
                    : formatReadableDate(demoUser.joinedDate)}
                </dd>
              </div>
            </div>
          </dl>

          <div className="pt-4 border-t border-slate-100 dark:border-[#25304B] space-y-1.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">About</p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activeBio || 'No bio added yet.'}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-[#25304B] flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Shield className="h-4 w-4 text-[#059669] dark:text-[#34D399] shrink-0" aria-hidden="true" />
            <span>
              Your profile document is private and accessible only to you and verified administrators. Aadhaar credentials are never requested.
            </span>
          </div>
        </Card>
      )}
    </div>
  );
};
