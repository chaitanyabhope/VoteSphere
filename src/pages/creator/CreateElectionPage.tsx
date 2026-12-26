import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Flame,
  Globe,
  Lock,
  Save,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { createElection } from '../../services/electionService';
import type {
  ElectionCategory,
  ElectionImportanceTag,
  ElectionTier,
  ElectionVisibility,
  ResultsVisibility,
  SelectionMode,
} from '../../types/firebase';
import { formatCategoryLabel, formatShortDate } from '../../utils/liveElection';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/forms/Input';
import { Select } from '../../components/forms/Select';
import { Textarea } from '../../components/forms/Textarea';
import { cn } from '../../utils/cn';

const CATEGORIES: ElectionCategory[] = [
  'campus',
  'workplace',
  'community',
  'association',
  'nonprofit',
  'other',
];

function defaultDateOffset(days: number): string {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

export const CreateElectionPage: React.FC = () => {
  useDocumentTitle('Create Election');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { firebaseUser, profile, isSuperAdmin } = useAuth();
  const { showToast } = useToast();

  const requestedMain = searchParams.get('tier') === 'main' && isSuperAdmin;

  const [electionTier, setElectionTier] = useState<ElectionTier>(requestedMain ? 'main' : 'normal');
  const [importanceTag, setImportanceTag] = useState<ElectionImportanceTag>(requestedMain ? 'hot' : 'none');
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState(profile?.organization || '');
  const [category, setCategory] = useState<ElectionCategory>('community');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState('');
  const [visibility, setVisibility] = useState<ElectionVisibility>('public');
  const [resultsVisibility, setResultsVisibility] = useState<ResultsVisibility>('after_close');
  const [selectionMode, setSelectionMode] = useState<SelectionMode>('single');
  const [maxSelections, setMaxSelections] = useState(2);
  const [startAt, setStartAt] = useState(() => defaultDateOffset(0));
  const [endAt, setEndAt] = useState(() => defaultDateOffset(7));
  const [submitting, setSubmitting] = useState<'draft' | 'published' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const effectiveTier: ElectionTier = isSuperAdmin ? electionTier : 'normal';
  const effectiveTag: ElectionImportanceTag = isSuperAdmin && effectiveTier === 'main' ? importanceTag : 'none';

  const previewDateRange = useMemo(() => {
    if (!startAt || !endAt) return 'Select dates';
    return `${formatShortDate(startAt)} – ${formatShortDate(endAt)}`;
  }, [startAt, endAt]);

  const handleSubmit = async (status: 'draft' | 'published') => {
    setError(null);
    if (!firebaseUser) {
      setError('Please sign in to create an election.');
      return;
    }
    if (title.trim().length < 3) {
      setError('Election title must be at least 3 characters.');
      return;
    }
    if (organization.trim().length < 2) {
      setError('Please enter your organization, campus, or group name.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please add a brief description (at least 10 characters).');
      return;
    }
    if (!startAt || !endAt || new Date(endAt).getTime() <= new Date(startAt).getTime()) {
      setError('End date must be after the start date.');
      return;
    }

    setSubmitting(status);
    try {
      const created = await createElection(
        {
          title: title.trim(),
          shortDescription: shortDescription.trim() || description.trim().slice(0, 180),
          description: description.trim(),
          organization: organization.trim(),
          category,
          electionTier: effectiveTier,
          isFeatured: effectiveTier === 'main',
          isImportant: effectiveTier === 'main',
          importanceTag: effectiveTag,
          visibility,
          resultsVisibility,
          selectionMode,
          maxSelections: selectionMode === 'multiple' ? maxSelections : 1,
          rules: rules.trim(),
          startAt,
          endAt,
          status,
        },
        profile?.fullName || firebaseUser.displayName || 'Organizer'
      );

      showToast({
        type: 'success',
        title: status === 'published' ? 'Election published!' : 'Draft saved',
        description:
          effectiveTier === 'main'
            ? `"${created.title}" is now created as a featured Main election.`
            : `"${created.title}" has been saved to Firestore.`,
      });
      navigate(`/election/${created.id}`, { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to save election to Firestore.';
      setError(message);
      showToast({ type: 'error', title: 'Could not create election', description: message });
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Create an Election
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Configure your election details, choose its schedule, and publish directly to VoteSphere.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {/* Election Type Selector */}
          <Card padding="lg" className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                Election Type
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Anyone can create a Community election. Featured Main elections are reserved for verified administrators.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Community / Normal */}
              <button
                type="button"
                onClick={() => {
                  setElectionTier('normal');
                  setImportanceTag('none');
                }}
                className={cn(
                  'text-left rounded-xl border-2 p-4 space-y-2 transition-all cursor-pointer',
                  effectiveTier === 'normal'
                    ? 'border-[#4338CA] bg-[#4338CA]/5 dark:border-[#6366F1] dark:bg-[#4F46E5]/15'
                    : 'border-slate-200 dark:border-[#25304B] hover:border-slate-300 dark:hover:border-[#3A476C]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#4338CA]/10 text-[#4338CA] dark:bg-[#4F46E5]/20 dark:text-[#22D3EE]">
                    <Users className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  {effectiveTier === 'normal' && (
                    <CheckCircle2 className="h-5 w-5 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                  )}
                </div>
                <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Community Election
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Open to every signed-in member. Great for clubs, college teams, societies, and group polls.
                </p>
              </button>

              {/* Main / Hot (Admin Only) */}
              <button
                type="button"
                disabled={!isSuperAdmin}
                onClick={() => {
                  if (!isSuperAdmin) return;
                  setElectionTier('main');
                  setImportanceTag('hot');
                }}
                className={cn(
                  'relative text-left rounded-xl border-2 p-4 space-y-2 transition-all',
                  !isSuperAdmin
                    ? 'border-slate-200 dark:border-[#25304B] bg-slate-50/80 dark:bg-[#0F1526]/70 opacity-75 cursor-not-allowed'
                    : effectiveTier === 'main'
                    ? 'border-orange-500 bg-gradient-to-br from-orange-50/80 to-amber-50/60 dark:from-orange-500/20 dark:to-amber-500/10 cursor-pointer'
                    : 'border-slate-200 dark:border-[#25304B] hover:border-orange-400/60 cursor-pointer'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-300">
                    <Flame className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  {isSuperAdmin ? (
                    effectiveTier === 'main' ? (
                      <CheckCircle2 className="h-5 w-5 text-orange-600 dark:text-orange-300" aria-hidden="true" />
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-orange-500/15 px-2 py-0.5 text-[10px] font-bold text-orange-700 dark:text-orange-200">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        ADMIN
                      </span>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-200 dark:bg-[#25304B] px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      ADMIN ONLY
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                  <span aria-hidden="true">🔥</span>
                  <span>Main Election (Hot / Important)</span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isSuperAdmin
                    ? 'Pinned at the top of Dashboard & Explore with the Hot badge and spotlight card.'
                    : 'Only verified administrators can create featured Main elections. Enforced by Firestore security rules.'}
                </p>
              </button>
            </div>

            {isSuperAdmin && effectiveTier === 'main' && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
                  Highlight tag:
                </span>
                {[
                  { id: 'hot' as const, label: '🔥 Hot · Main' },
                  { id: 'official' as const, label: '🛡️ Official Main' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setImportanceTag(opt.id)}
                    className={cn(
                      'h-8 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer',
                      importanceTag === opt.id
                        ? 'border-orange-500 bg-orange-500/15 text-orange-700 dark:text-orange-200'
                        : 'border-slate-200 dark:border-[#25304B] text-slate-600 dark:text-slate-300'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </Card>

          {/* Basic Info */}
          <Card padding="lg" className="space-y-4">
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
              Basic Details
            </h2>
            <Input
              label="Election Title"
              placeholder="e.g. Annual Student Council Election 2027"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Organization / Group"
                placeholder="e.g. Pune Tech Society"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                maxLength={120}
                required
              />
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ElectionCategory)}
                options={CATEGORIES.map((c) => ({ value: c, label: formatCategoryLabel(c) }))}
              />
            </div>
            <Input
              label="Short Summary (optional)"
              placeholder="One-line overview shown on election cards"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              maxLength={240}
            />
            <Textarea
              label="Full Description"
              placeholder="Explain what this election is about, why it matters, and key information for voters."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={2000}
              required
            />
          </Card>

          {/* Schedule & Rules */}
          <Card padding="lg" className="space-y-4">
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
              Schedule &amp; Voting Rules
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Start Date"
                type="date"
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
                required
              />
              <Input
                label="End Date"
                type="date"
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
                required
              />
              <Select
                label="Visibility"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as ElectionVisibility)}
                options={[
                  { value: 'public', label: 'Public — visible in Explore' },
                  { value: 'private', label: 'Private — organizer only' },
                  { value: 'invite_only', label: 'Invite Only' },
                ]}
              />
              <Select
                label="Results Visibility"
                value={resultsVisibility}
                onChange={(e) => setResultsVisibility(e.target.value as ResultsVisibility)}
                options={[
                  { value: 'after_close', label: 'After Voting Closes' },
                  { value: 'live', label: 'Live Turnout & Tallies' },
                  { value: 'admin_only', label: 'Organizer / Admin Only' },
                ]}
              />
              <Select
                label="Ballot Mode"
                value={selectionMode}
                onChange={(e) => setSelectionMode(e.target.value as SelectionMode)}
                options={[
                  { value: 'single', label: 'Single Choice (pick 1)' },
                  { value: 'multiple', label: 'Multiple Choice' },
                ]}
              />
              {selectionMode === 'multiple' && (
                <Input
                  label="Max Selections"
                  type="number"
                  min={2}
                  max={20}
                  value={String(maxSelections)}
                  onChange={(e) => setMaxSelections(Math.max(2, Math.min(20, Number(e.target.value) || 2)))}
                />
              )}
            </div>
            <Textarea
              label="Eligibility & Rules (optional)"
              placeholder="Who is eligible to vote, conduct rules, or tie-breaker guidelines."
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              rows={3}
              maxLength={2000}
            />
          </Card>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button
              variant="outline"
              size="lg"
              isLoading={submitting === 'draft'}
              disabled={submitting !== null}
              onClick={() => void handleSubmit('draft')}
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
            >
              Save as Draft
            </Button>
            <Button
              size="lg"
              isLoading={submitting === 'published'}
              disabled={submitting !== null}
              onClick={() => void handleSubmit('published')}
              leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
            >
              {effectiveTier === 'main' ? 'Publish 🔥 Main Election' : 'Publish Election'}
            </Button>
          </div>
        </div>

        {/* Live Card Preview */}
        <aside className="xl:col-span-4 space-y-3 xl:sticky xl:top-24">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Live Card Preview
          </p>
          <div
            className={cn(
              'relative overflow-hidden rounded-2xl border p-5 space-y-4',
              effectiveTier === 'main'
                ? 'border-orange-300/70 dark:border-orange-500/40 bg-gradient-to-br from-white via-orange-50/40 to-indigo-50/40 dark:from-[#161E34] dark:via-[#1E1A2B] dark:to-[#13192D]'
                : 'border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D]'
            )}
          >
            {effectiveTier === 'main' && (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-500 via-amber-400 to-indigo-500"
              />
            )}
            <div className="flex flex-wrap items-center gap-2">
              {effectiveTier === 'main' ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-orange-400/50 bg-orange-500/15 px-2.5 py-0.5 text-xs font-semibold text-orange-700 dark:text-orange-200">
                  {effectiveTag === 'hot' ? (
                    <>
                      <span aria-hidden="true">🔥</span>
                      <span>Hot · Main Election</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Official Main Election</span>
                    </>
                  )}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:border-[#25304B] dark:bg-[#1A243B] dark:text-slate-300">
                  <Users className="h-3 w-3" aria-hidden="true" />
                  <span>Community</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {visibility === 'public' ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                <span className="capitalize">{visibility.replace('_', ' ')}</span>
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {organization || 'Your Organization'} · {formatCategoryLabel(category)}
              </p>
              <h3 className="text-lg font-bold text-[#0F172A] dark:text-white leading-snug">
                {title.trim() || 'Your Election Title'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                {shortDescription.trim() || description.trim() || 'Your election summary will appear here for voters to preview.'}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200/70 dark:border-[#25304B] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {previewDateRange}
              </span>
              <span className="font-semibold text-[#4338CA] dark:text-[#22D3EE] capitalize">
                {selectionMode} choice
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Elections are saved directly to Cloud Firestore. After creating your election, you can add candidates and manage participants immediately.
          </p>
        </aside>
      </div>
    </div>
  );
};
