import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  EyeOff,
  FileSpreadsheet,
  Globe,
  ImagePlus,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Send,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { PLATFORM_CATEGORIES } from '../../data/elections';
import { useAuth } from '../../contexts/AuthContext';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useToast } from '../../contexts/ToastContext';
import { createElection as createRemoteElection } from '../../services/electionService';
import type { ElectionCategory } from '../../types/firebase';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import {
  generateDemoInvitationCode,
  validateWizardStep,
} from '../../utils/wizardValidation';
import { WizardStepper, type WizardStepItem } from '../../components/elections/WizardStepper';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Input } from '../../components/forms/Input';
import { Select } from '../../components/forms/Select';
import { Textarea } from '../../components/forms/Textarea';
import { cn } from '../../utils/cn';
import type {
  ElectionAccessType,
  ElectionWizardDraft,
  EligibilityMode,
  ResultsPublicationOption,
  VotingMode,
} from '../../types/prompt3';
import type { PlatformCategory } from '../../types/platform';

const WIZARD_STEPS: WizardStepItem[] = [
  { id: 1, title: 'Basic Information', shortTitle: 'Basic Info' },
  { id: 2, title: 'Election Schedule', shortTitle: 'Schedule' },
  { id: 3, title: 'Type & Access', shortTitle: 'Access' },
  { id: 4, title: 'Voting Configuration', shortTitle: 'Ballot Rules' },
  { id: 5, title: 'Eligibility', shortTitle: 'Eligibility' },
  { id: 6, title: 'Review & Publish', shortTitle: 'Review' },
];

function createDefaultDraft(): ElectionWizardDraft {
  return {
    title: '',
    category: 'College',
    organization: '',
    description: '',
    purpose: '',
    coverImageUrl: '',
    coverImageName: '',
    registrationStart: '2027-01-10',
    registrationEnd: '2027-01-20',
    votingStart: '2027-01-22',
    votingEnd: '2027-02-02',
    resultsOption: 'manual-after-close',
    resultsPublishDate: '2027-02-05',
    accessType: 'Public',
    invitationCodePrefix: 'VS',
    generatedDemoCode: 'VS-DEMO27',
    requireCodePerParticipant: false,
    votingMode: 'candidate-based',
    maxSelections: 2,
    allowAbstain: true,
    showLiveTurnout: true,
    shuffleCandidates: false,
    requireReviewBeforeSubmit: true,
    eligibilityMode: 'everyone',
    eligibilityDescription: 'All verified members of the organization cohort.',
    manualParticipants: [],
    csvPreviewName: '',
  };
}

export const CreateElectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const { firebaseUser, profile, isAuthenticated, isDemoMode } = useAuth();
  const useLive = isAuthenticated && !isDemoMode && Boolean(firebaseUser);
  const { getElection, createElectionFromDraft, updateElectionDetails } = usePrompt3();
  const { showToast } = useToast();

  const editingElection = useMemo(
    () => (editId ? getElection(editId) : undefined),
    [editId, getElection]
  );

  useDocumentTitle(editingElection ? 'Edit Election Draft' : 'Create Election');

  const [draft, setDraft] = useState<ElectionWizardDraft>(() => {
    if (!editingElection) return createDefaultDraft();
    return {
      ...createDefaultDraft(),
      title: editingElection.title,
      category: editingElection.category,
      organization: editingElection.organization,
      description: editingElection.description,
      purpose: editingElection.purpose,
      coverImageUrl: editingElection.coverImageUrl ?? '',
      registrationStart: editingElection.registrationStart,
      registrationEnd: editingElection.registrationEnd,
      votingStart: editingElection.votingStart,
      votingEnd: editingElection.votingEnd,
      resultsOption: editingElection.resultsOption,
      accessType: editingElection.accessType,
      generatedDemoCode: editingElection.demoInvitationCode ?? 'VS-DEMO27',
      votingMode: editingElection.votingMode,
      maxSelections: editingElection.maxSelections || 2,
      allowAbstain: editingElection.allowAbstain,
      showLiveTurnout: editingElection.showLiveTurnout,
      shuffleCandidates: editingElection.shuffleCandidates,
      eligibilityMode: editingElection.eligibilityMode,
      eligibilityDescription: editingElection.eligibilitySummary,
    };
  });

  const [step, setStep] = useState(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState(editingElection ? 6 : 1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newParticipantName, setNewParticipantName] = useState('');
  const [newParticipantContact, setNewParticipantContact] = useState('');
  const [publishedRecordId, setPublishedRecordId] = useState<string | null>(null);
  const [publishedAsDraft, setPublishedAsDraft] = useState(false);

  const updateField = <K extends keyof ElectionWizardDraft>(
    key: K,
    value: ElectionWizardDraft[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (errors[key as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as string];
        return next;
      });
    }
  };

  const handleCoverUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setDraft((prev) => ({ ...prev, coverImageUrl: url, coverImageName: file.name }));
  };

  const handleCsvPreview = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setDraft((prev) => ({ ...prev, csvPreviewName: file.name }));
    showToast({
      title: 'CSV preview attached',
      description: `${file.name} selected locally. Real server CSV parsing arrives in Prompt 4.`,
      type: 'info',
    });
  };

  const handleAddManualParticipant = () => {
    if (!newParticipantName.trim() || !newParticipantContact.trim()) {
      showToast({
        title: 'Name and contact required',
        description: 'Enter both a participant name and email/mobile placeholder.',
        type: 'warning',
      });
      return;
    }
    setDraft((prev) => ({
      ...prev,
      manualParticipants: [
        ...prev.manualParticipants,
        {
          id: `mp-${Date.now().toString(36)}`,
          fullName: newParticipantName.trim(),
          contact: newParticipantContact.trim(),
        },
      ],
    }));
    setNewParticipantName('');
    setNewParticipantContact('');
  };

  const handleNext = () => {
    const stepErrors = validateWizardStep(step, draft);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      showToast({
        title: 'Please check highlighted fields',
        description: 'Fix validation items before moving to the next step.',
        type: 'warning',
      });
      return;
    }
    setErrors({});
    const nextStep = Math.min(6, step + 1);
    setStep(nextStep);
    setMaxVisitedStep((prev) => Math.max(prev, nextStep));
  };

  const handleBack = () => {
    setErrors({});
    setStep((prev) => Math.max(1, prev - 1));
  };

  const mapCategory = (cat: PlatformCategory): ElectionCategory => {
    switch (cat) {
      case 'College':
      case 'University':
        return 'campus';
      case 'Company':
      case 'Organization':
        return 'workplace';
      case 'Community':
      case 'Housing Society':
      case 'Public Poll':
        return 'community';
      case 'Club':
        return 'association';
      default:
        return 'other';
    }
  };

  const handleFinalize = async (asDraft: boolean) => {
    for (let s = 1; s <= 5; s += 1) {
      const check = validateWizardStep(s, draft);
      if (Object.keys(check).length > 0) {
        setStep(s);
        setErrors(check);
        showToast({
          title: `Incomplete details in Step ${s}`,
          description: 'Complete required fields before saving your election.',
          type: 'warning',
        });
        return;
      }
    }

    if (useLive && !editingElection) {
      try {
        const createdRemote = await createRemoteElection(
          {
            title: draft.title.trim(),
            shortDescription: draft.purpose.trim(),
            description: draft.description.trim(),
            organization: draft.organization.trim(),
            category: mapCategory(draft.category),
            visibility:
              draft.accessType === 'Public'
                ? 'public'
                : draft.accessType === 'Private'
                  ? 'private'
                  : 'invite_only',
            resultsVisibility:
              draft.resultsOption === 'scheduled-date'
                ? 'after_close'
                : 'after_close',
            selectionMode: draft.votingMode === 'multiple-choice' ? 'multiple' : 'single',
            maxSelections: draft.votingMode === 'multiple-choice' ? draft.maxSelections : 1,
            rules: draft.eligibilityDescription.trim(),
            startAt: draft.votingStart,
            endAt: draft.votingEnd,
            status: asDraft ? 'draft' : 'published',
          },
          profile?.fullName || firebaseUser?.displayName || 'Organizer'
        );
        setPublishedRecordId(createdRemote.id);
        setPublishedAsDraft(asDraft);
        showToast({
          title: asDraft ? 'Draft saved to Firestore' : 'Election published to Firestore',
          description: `"${createdRemote.title}" was created in Cloud Firestore.`,
          type: 'success',
        });
      } catch (err) {
        // Never silently fall back to local demo state when a real Firebase write fails.
        showToast({
          title: 'Could not save election to Firebase',
          description: err instanceof Error ? err.message : 'Please try again.',
          type: 'error',
        });
      }
      return;
    }

    if (editingElection) {
      const today = new Date().toISOString().slice(0, 10);
      updateElectionDetails(editingElection.id, {
        title: draft.title.trim(),
        organization: draft.organization.trim(),
        category: draft.category,
        description: draft.description.trim(),
        purpose: draft.purpose.trim(),
        coverImageUrl: draft.coverImageUrl || undefined,
        registrationStart: draft.registrationStart,
        registrationEnd: draft.registrationEnd,
        votingStart: draft.votingStart,
        votingEnd: draft.votingEnd,
        resultsOption: draft.resultsOption,
        accessType: draft.accessType,
        demoInvitationCode:
          draft.accessType === 'Public' ? undefined : draft.generatedDemoCode.trim(),
        votingMode: draft.votingMode,
        maxSelections: draft.votingMode === 'multiple-choice' ? draft.maxSelections : 1,
        allowAbstain: draft.allowAbstain,
        showLiveTurnout: draft.showLiveTurnout,
        shuffleCandidates: draft.shuffleCandidates,
        eligibilityMode: draft.eligibilityMode,
        eligibilitySummary: draft.eligibilityDescription.trim(),
        status: asDraft ? 'Draft' : draft.votingStart <= today ? 'Voting Open' : 'Scheduled',
      });
      setPublishedRecordId(editingElection.id);
      setPublishedAsDraft(asDraft);
      showToast({
        title: asDraft ? 'Draft updated (Demo)' : 'Election published (Demo)',
        description: 'Stored in local frontend state for this browser session.',
        type: 'success',
      });
      return;
    }

    const created = createElectionFromDraft(draft, asDraft);
    setPublishedRecordId(created.id);
    setPublishedAsDraft(asDraft);
    showToast({
      title: asDraft ? 'Election saved as draft (Demo)' : 'Election published (Demo)',
      description: 'Added to your local Creator Dashboard. Sign in to save elections to Firestore.',
      type: 'success',
    });
  };

  if (publishedRecordId) {
    return (
      <div className="max-w-2xl mx-auto py-8 space-y-6">
        <Card padding="lg" className="text-center space-y-5">
          <div className="inline-flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-[#059669]/12 text-[#059669] dark:text-[#34D399]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <Badge variant={publishedAsDraft ? 'warning' : 'success'}>
              {publishedAsDraft ? 'Draft Saved (Demo)' : 'Published in Demo State'}
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
              {publishedAsDraft ? 'Your draft is ready to finish' : 'Election created in demo mode'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg mx-auto">
              <strong>{draft.title}</strong> is stored in local session state only. Next, add
              candidates, invite participants, or preview the ballot interface.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              variant="primary"
              onClick={() => navigate(`/manage-candidates/${publishedRecordId}`)}
            >
              Manage Candidates
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/manage-elections')}
            >
              View All Elections
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate(`/vote/${publishedRecordId}`)}
            >
              Preview Ballot
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            to="/creator-dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#4338CA] dark:hover:text-[#22D3EE]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Creator Dashboard</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            {editingElection ? 'Edit Election Draft' : 'Create an Election'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Configure metadata, schedule, access rules, ballot behavior, and participant eligibility.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
          DEMO WIZARD · STEP {step} OF 6
        </span>
      </section>

      <WizardStepper
        steps={WIZARD_STEPS}
        currentStep={step}
        maxVisitedStep={maxVisitedStep}
        onSelectStep={(next) => {
          setErrors({});
          setStep(next);
        }}
      />

      <Card padding="lg" className="space-y-6">
        <div className="border-b border-slate-100 dark:border-[#25304B] pb-4">
          <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-white">
            Step {step}: {WIZARD_STEPS[step - 1].title}
          </h2>
        </div>

        {/* STEP 1: BASIC INFORMATION */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Election Title"
                required
                value={draft.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g., Annual Student Senate Election 2027"
                error={errors.title}
              />
              <Select
                label="Election Category"
                required
                value={draft.category}
                onChange={(e) => updateField('category', e.target.value as PlatformCategory)}
                options={PLATFORM_CATEGORIES.map((cat) => ({ value: cat, label: cat }))}
              />
            </div>

            <Input
              label="Organization Name"
              required
              value={draft.organization}
              onChange={(e) => updateField('organization', e.target.value)}
              placeholder="e.g., Northbridge Institute of Technology"
              error={errors.organization}
            />

            <Textarea
              label="Election Description"
              required
              rows={3}
              value={draft.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Explain what participants are voting on and any essential context."
              error={errors.description}
            />

            <Textarea
              label="Election Purpose"
              required
              rows={2}
              value={draft.purpose}
              onChange={(e) => updateField('purpose', e.target.value)}
              placeholder="State the goal or mandate of this election."
              error={errors.purpose}
            />

            <div className="rounded-xl border border-dashed border-slate-300 dark:border-[#2E3C5C] bg-[#F4F6FB]/70 dark:bg-[#0F1526] p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              {draft.coverImageUrl ? (
                <img
                  src={draft.coverImageUrl}
                  alt="Uploaded cover preview"
                  className="h-20 w-32 rounded-lg object-cover border border-slate-200 dark:border-[#25304B] shrink-0"
                />
              ) : (
                <div className="h-20 w-32 rounded-lg bg-slate-200/70 dark:bg-[#1A243B] flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0">
                  <ImagePlus className="h-6 w-6" aria-hidden="true" />
                </div>
              )}
              <div className="space-y-1.5 flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                  Election Logo or Cover Image (Preview Only)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {draft.coverImageName
                    ? `Selected: ${draft.coverImageName}`
                    : 'PNG, JPG, or SVG preview stays strictly inside your browser.'}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#141B2D] text-xs font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 cursor-pointer">
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Choose Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="sr-only"
                    />
                  </label>
                  {draft.coverImageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, coverImageUrl: '', coverImageName: '' }))
                      }
                      className="text-xs font-medium text-[#DC2626] dark:text-[#F87171] hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: SCHEDULE */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Registration Start Date"
                type="date"
                required
                value={draft.registrationStart}
                onChange={(e) => updateField('registrationStart', e.target.value)}
                error={errors.registrationStart}
              />
              <Input
                label="Registration End Date"
                type="date"
                required
                value={draft.registrationEnd}
                onChange={(e) => updateField('registrationEnd', e.target.value)}
                error={errors.registrationEnd}
              />
              <Input
                label="Voting Start Date"
                type="date"
                required
                value={draft.votingStart}
                onChange={(e) => updateField('votingStart', e.target.value)}
                error={errors.votingStart}
              />
              <Input
                label="Voting End Date"
                type="date"
                required
                value={draft.votingEnd}
                onChange={(e) => updateField('votingEnd', e.target.value)}
                error={errors.votingEnd}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-[#25304B]">
              <Select
                label="Results Publication Option"
                value={draft.resultsOption}
                onChange={(e) =>
                  updateField('resultsOption', e.target.value as ResultsPublicationOption)
                }
                options={[
                  { value: 'manual-after-close', label: 'Manual review & publish after closing' },
                  { value: 'auto-after-close', label: 'Publish automatically after closing' },
                  { value: 'scheduled-date', label: 'Publish on a scheduled date' },
                ]}
              />
              {draft.resultsOption === 'scheduled-date' && (
                <Input
                  label="Scheduled Publication Date"
                  type="date"
                  required
                  value={draft.resultsPublishDate}
                  onChange={(e) => updateField('resultsPublishDate', e.target.value)}
                  error={errors.resultsPublishDate}
                />
              )}
            </div>

            <div className="flex items-start gap-2.5 rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] p-3.5 text-xs text-slate-600 dark:text-slate-300">
              <CalendarClock className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Dates are validated logically: registration must end on or after it starts, voting
                must begin on or after registration closes, and voting must end after it begins.
              </span>
            </div>
          </div>
        )}

        {/* STEP 3: TYPE & ACCESS */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(
                [
                  {
                    type: 'Public' as ElectionAccessType,
                    title: 'Public Election',
                    icon: Globe,
                    desc: 'Discoverable inside the Explore Elections directory for eligible participants.',
                  },
                  {
                    type: 'Private' as ElectionAccessType,
                    title: 'Private Election',
                    icon: Lock,
                    desc: 'Invitation-based access only. Requires a demo invitation code configured below.',
                  },
                  {
                    type: 'Unlisted' as ElectionAccessType,
                    title: 'Unlisted Election',
                    icon: EyeOff,
                    desc: 'Hidden from Explore. Accessible via a direct link or shared invitation code.',
                  },
                ]
              ).map((option) => {
                const Icon = option.icon;
                const active = draft.accessType === option.type;
                return (
                  <button
                    key={option.type}
                    type="button"
                    onClick={() => updateField('accessType', option.type)}
                    aria-pressed={active}
                    className={cn(
                      'text-left rounded-xl border p-5 space-y-2.5 transition-colors cursor-pointer',
                      active
                        ? 'border-[#4338CA] dark:border-[#22D3EE] bg-[#4338CA]/[0.06] dark:bg-[#4F46E5]/15 ring-1 ring-[#4338CA]/25 dark:ring-[#22D3EE]/30'
                        : 'border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#0F1526] hover:border-[#4338CA]/40'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex h-10 w-10 items-center justify-center rounded-lg',
                        active
                          ? 'bg-[#4338CA] dark:bg-[#22D3EE] text-white dark:text-[#0B1020]'
                          : 'bg-slate-100 dark:bg-[#1A243B] text-slate-600 dark:text-slate-300'
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="text-base font-semibold text-[#0F172A] dark:text-white">
                      {option.title}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {option.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {(draft.accessType === 'Private' || draft.accessType === 'Unlisted') && (
              <div className="rounded-xl border border-slate-200 dark:border-[#25304B] bg-[#F4F6FB]/70 dark:bg-[#0F1526] p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
                  <KeyRound className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
                  <span>Invitation Code Configuration (Demo UI)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <Input
                    label="Code Prefix"
                    value={draft.invitationCodePrefix}
                    onChange={(e) => updateField('invitationCodePrefix', e.target.value)}
                    placeholder="VS"
                  />
                  <Input
                    label="Generated Demo Code"
                    required
                    value={draft.generatedDemoCode}
                    onChange={(e) => updateField('generatedDemoCode', e.target.value)}
                    error={errors.generatedDemoCode}
                    className="font-mono uppercase"
                  />
                  <Button
                    variant="outline"
                    leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
                    onClick={() =>
                      updateField(
                        'generatedDemoCode',
                        generateDemoInvitationCode(draft.invitationCodePrefix)
                      )
                    }
                  >
                    Regenerate Code
                  </Button>
                </div>
                <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.requireCodePerParticipant}
                    onChange={(e) => updateField('requireCodePerParticipant', e.target.checked)}
                    className="h-4 w-4 rounded accent-[#4338CA]"
                  />
                  <span>Reserve unique single-use invitation codes per participant (Prompt 4 backend)</span>
                </label>
              </div>
            )}
          </div>
        )}

        {/* STEP 4: VOTING CONFIGURATION */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(
                [
                  {
                    mode: 'candidate-based' as VotingMode,
                    title: 'Candidate-based Election',
                    desc: 'Structured ballot with candidate cards, photos, biographies, and manifesto links.',
                  },
                  {
                    mode: 'single-choice' as VotingMode,
                    title: 'Single-choice Voting',
                    desc: 'Participants select exactly one option from the list.',
                  },
                  {
                    mode: 'multiple-choice' as VotingMode,
                    title: 'Multiple-choice Voting',
                    desc: 'Participants can choose up to a configured maximum number of options.',
                  },
                  {
                    mode: 'yes-no' as VotingMode,
                    title: 'Yes / No Poll',
                    desc: 'Simple motion or charter ratification question with approve/reject choices.',
                  },
                ]
              ).map((item) => {
                const active = draft.votingMode === item.mode;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => updateField('votingMode', item.mode)}
                    aria-pressed={active}
                    className={cn(
                      'text-left rounded-xl border p-4 space-y-1 transition-colors cursor-pointer',
                      active
                        ? 'border-[#4338CA] dark:border-[#22D3EE] bg-[#4338CA]/[0.06] dark:bg-[#4F46E5]/15'
                        : 'border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#0F1526] hover:border-[#4338CA]/40'
                    )}
                  >
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {draft.votingMode === 'multiple-choice' && (
              <div className="max-w-xs">
                <Input
                  label="Maximum Selections Allowed"
                  type="number"
                  min={2}
                  max={10}
                  value={String(draft.maxSelections)}
                  onChange={(e) => updateField('maxSelections', Number(e.target.value))}
                  hint="Choose between 2 and 10 options."
                  error={errors.maxSelections}
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-[#25304B]">
              {(
                [
                  {
                    key: 'allowAbstain' as const,
                    label: 'Allow abstain option',
                    desc: 'Let eligible voters explicitly skip a selection.',
                  },
                  {
                    key: 'showLiveTurnout' as const,
                    label: 'Show aggregate turnout',
                    desc: 'Display participation count without revealing ballot choices.',
                  },
                  {
                    key: 'shuffleCandidates' as const,
                    label: 'Randomize candidate order',
                    desc: 'Reduces positional bias on ballot cards.',
                  },
                  {
                    key: 'requireReviewBeforeSubmit' as const,
                    label: 'Require review step',
                    desc: 'Prompt participants to verify choices before confirming.',
                  },
                ]
              ).map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-[#25304B] p-3.5 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-[#1A243B]/40"
                >
                  <input
                    type="checkbox"
                    checked={draft[toggle.key]}
                    onChange={(e) => updateField(toggle.key, e.target.checked)}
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
          </div>
        )}

        {/* STEP 5: ELIGIBILITY */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(
                [
                  {
                    mode: 'everyone' as EligibilityMode,
                    title: 'Open to Eligible Group',
                    desc: 'All verified members matching your organization criteria.',
                  },
                  {
                    mode: 'invite-only' as EligibilityMode,
                    title: 'Invitation Only',
                    desc: 'Only participants carrying a valid invitation code.',
                  },
                  {
                    mode: 'manual' as EligibilityMode,
                    title: 'Manual Roster',
                    desc: 'Add specific participants below or preview a CSV list.',
                  },
                ]
              ).map((opt) => {
                const active = draft.eligibilityMode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    onClick={() => updateField('eligibilityMode', opt.mode)}
                    aria-pressed={active}
                    className={cn(
                      'text-left rounded-xl border p-4 space-y-1 transition-colors cursor-pointer',
                      active
                        ? 'border-[#4338CA] dark:border-[#22D3EE] bg-[#4338CA]/[0.06] dark:bg-[#4F46E5]/15'
                        : 'border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#0F1526]'
                    )}
                  >
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                      {opt.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{opt.desc}</p>
                  </button>
                );
              })}
            </div>

            <Textarea
              label="Eligibility Criteria Summary"
              required
              rows={2}
              value={draft.eligibilityDescription}
              onChange={(e) => updateField('eligibilityDescription', e.target.value)}
              error={errors.eligibilityDescription}
              placeholder="Describe who may participate in this election."
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2 border-t border-slate-100 dark:border-[#25304B]">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                  <UserPlus className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                  <span>Add Participants Manually (Demo)</span>
                </h3>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    value={newParticipantName}
                    onChange={(e) => setNewParticipantName(e.target.value)}
                    placeholder="Full name"
                    aria-label="Participant full name"
                  />
                  <Input
                    value={newParticipantContact}
                    onChange={(e) => setNewParticipantContact(e.target.value)}
                    placeholder="Email or mobile placeholder"
                    aria-label="Participant contact"
                  />
                  <Button
                    variant="outline"
                    leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                    onClick={handleAddManualParticipant}
                  >
                    Add
                  </Button>
                </div>

                {draft.manualParticipants.length > 0 && (
                  <ul className="divide-y divide-slate-100 dark:divide-[#25304B] rounded-lg border border-slate-200 dark:border-[#25304B]">
                    {draft.manualParticipants.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-medium text-[#0F172A] dark:text-white truncate">{p.fullName}</p>
                          <p className="text-slate-500 dark:text-slate-400 truncate">{p.contact}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              'manualParticipants',
                              draft.manualParticipants.filter((item) => item.id !== p.id)
                            )
                          }
                          aria-label={`Remove ${p.fullName}`}
                          className="p-1 text-slate-400 hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white flex items-center gap-1.5">
                  <FileSpreadsheet className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
                  <span>CSV Import Placeholder UI</span>
                </h3>
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-[#2E3C5C] bg-[#F4F6FB]/70 dark:bg-[#0F1526] p-4 space-y-2">
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Select a sample CSV file to preview the import workflow. Expected columns:{' '}
                    <code className="font-mono">full_name, contact, group</code>.
                  </p>
                  <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#141B2D] text-xs font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 cursor-pointer">
                    <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{draft.csvPreviewName ? 'Change CSV File' : 'Select CSV Preview'}</span>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleCsvPreview}
                      className="sr-only"
                    />
                  </label>
                  {draft.csvPreviewName && (
                    <p className="text-xs font-mono text-[#059669] dark:text-[#34D399]">
                      Attached locally: {draft.csvPreviewName}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: REVIEW & PUBLISH */}
        {step === 6 && (
          <div className="space-y-5">
            <DemoBanner
              title="Frontend Demo Publishing"
              description="Saving a draft or publishing creates a local demo record inside this session only. Real Firestore persistence and security rules will be connected in Prompt 4."
            />

            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-[#25304B] p-5 bg-[#F4F6FB]/60 dark:bg-[#0F1526]">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Election Title</dt>
                <dd className="text-sm font-semibold text-[#0F172A] dark:text-white mt-0.5">{draft.title}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Organization &amp; Category</dt>
                <dd className="text-sm font-semibold text-[#0F172A] dark:text-white mt-0.5">
                  {draft.organization} · {draft.category}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Registration Window</dt>
                <dd className="text-sm font-medium text-[#0F172A] dark:text-slate-200 tabular-nums mt-0.5">
                  {draft.registrationStart} to {draft.registrationEnd}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Voting Window</dt>
                <dd className="text-sm font-medium text-[#0F172A] dark:text-slate-200 tabular-nums mt-0.5">
                  {draft.votingStart} to {draft.votingEnd}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Access Type</dt>
                <dd className="text-sm font-semibold text-[#0F172A] dark:text-white mt-0.5 flex items-center gap-2">
                  <span>{draft.accessType}</span>
                  {draft.accessType !== 'Public' && draft.generatedDemoCode && (
                    <code className="font-mono text-xs text-[#4338CA] dark:text-[#22D3EE]">
                      ({draft.generatedDemoCode})
                    </code>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Ballot Format</dt>
                <dd className="text-sm font-medium text-[#0F172A] dark:text-slate-200 mt-0.5">
                  {draft.votingMode}
                  {draft.votingMode === 'multiple-choice' ? ` (max ${draft.maxSelections})` : ''}
                </dd>
              </div>
              <div className="md:col-span-2">
                <dt className="text-xs text-slate-500 dark:text-slate-400">Eligibility Summary</dt>
                <dd className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                  {draft.eligibilityDescription}
                  {draft.manualParticipants.length > 0 &&
                    ` · ${draft.manualParticipants.length} manual participant(s) queued`}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-slate-100 dark:border-[#25304B]">
          <Button
            variant="outline"
            leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            onClick={handleBack}
            disabled={step === 1}
          >
            Back
          </Button>

          <div className="flex flex-wrap items-center gap-2.5">
            {step === 6 ? (
              <>
                <Button
                  variant="outline"
                  leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => handleFinalize(true)}
                >
                  Save as Draft
                </Button>
                <Button
                  variant="primary"
                  leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => handleFinalize(false)}
                >
                  Publish Election (Demo)
                </Button>
              </>
            ) : (
              <Button
                variant="primary"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                onClick={handleNext}
              >
                Continue
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
