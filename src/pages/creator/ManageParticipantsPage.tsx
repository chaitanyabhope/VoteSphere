import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  FileSpreadsheet,
  KeyRound,
  Plus,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { buildInviteShareLink } from '../../utils/wizardValidation';
import { ElectionSubNav } from '../../components/elections/ElectionSubNav';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Input } from '../../components/forms/Input';
import { SearchBar } from '../../components/forms/SearchBar';
import { Select } from '../../components/forms/Select';
import { EmptyState } from '../../components/feedback/EmptyState';
import type { ParticipantRecord, ParticipantStatus } from '../../types/prompt3';

const STATUS_BADGE_MAP: Record<ParticipantStatus, 'neutral' | 'primary' | 'success' | 'warning'> = {
  Invited: 'primary',
  Registered: 'neutral',
  Participated: 'success',
  Pending: 'warning',
};

export const ManageParticipantsPage: React.FC = () => {
  const { electionId = '' } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const { getElection, getParticipants, addParticipant, removeParticipant } = usePrompt3();
  const { showToast } = useToast();

  const election = getElection(electionId);
  const participants = getParticipants(electionId);

  useDocumentTitle(election ? `Participants — ${election.title}` : 'Manage Participants');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ParticipantStatus>('All');
  const [addOpen, setAddOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [groupLabel, setGroupLabel] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [csvName, setCsvName] = useState('');
  const [removeTarget, setRemoveTarget] = useState<ParticipantRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return participants.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (q && !`${p.fullName} ${p.contact} ${p.groupLabel}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [participants, search, statusFilter]);

  const counts = useMemo(() => {
    const invited = participants.filter((p) => p.status === 'Invited').length;
    const registered = participants.filter((p) => p.status === 'Registered').length;
    const participated = participants.filter((p) => p.status === 'Participated').length;
    const pending = participants.filter((p) => p.status === 'Pending').length;
    return {
      eligible: Math.max(election?.eligibleCount ?? 0, participants.length),
      invited,
      registered,
      participated,
      pending,
    };
  }, [participants, election]);

  if (!election) {
    return (
      <div className="space-y-4">
        <Link
          to="/manage-elections"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Manage Elections</span>
        </Link>
        <EmptyState
          title="Election not found"
          description="Select a valid election from Manage Elections."
          actionLabel="Manage Elections"
          onAction={() => navigate('/manage-elections')}
        />
      </div>
    );
  }

  const demoCode = election.demoInvitationCode ?? 'VS-OPEN-DEMO';
  const inviteLink = buildInviteShareLink(demoCode, election.id);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
      showToast({
        title: 'Invite link copied',
        description: 'Demo invitation link copied to your clipboard.',
        type: 'success',
      });
    } catch {
      showToast({
        title: 'Copy preview link',
        description: inviteLink,
        type: 'info',
      });
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !contact.trim()) {
      showToast({
        title: 'Missing details',
        description: 'Enter both participant name and email/mobile placeholder.',
        type: 'warning',
      });
      return;
    }
    addParticipant(election.id, { fullName, contact, groupLabel });
    showToast({
      title: 'Participant added (Demo)',
      description: `${fullName.trim()} added to the local roster.`,
      type: 'success',
    });
    setFullName('');
    setContact('');
    setGroupLabel('');
    setAddOpen(false);
  };

  const handleCsvPreview = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setCsvName(file.name);
    showToast({
      title: 'CSV preview ready',
      description: `${file.name} attached locally. Bulk server import arrives in Prompt 4.`,
      type: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <Link
            to="/manage-elections"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#4338CA] dark:hover:text-[#22D3EE]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Manage Elections</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Participant Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
            {election.title} · {election.organization}
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => setAddOpen(true)}
        >
          Add Participant
        </Button>
      </section>

      <ElectionSubNav electionId={election.id} />

      {/* 5 Summary Counters */}
      <section aria-label="Participant summary" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Eligible (Cohort)', value: counts.eligible.toLocaleString() },
          { label: 'Invited (Roster)', value: counts.invited },
          { label: 'Registered', value: counts.registered },
          { label: 'Participated', value: counts.participated },
          { label: 'Pending', value: counts.pending },
        ].map((item) => (
          <Card key={item.label} padding="sm" className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
              {item.value}
            </p>
          </Card>
        ))}
      </section>

      {/* Invitation Preview & CSV Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
            <KeyRound className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Invitation Code &amp; Link Preview</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F4F6FB] dark:bg-[#0F1526] px-3 py-2.5">
            <code className="font-mono text-sm font-semibold text-[#0F172A] dark:text-white">
              {demoCode}
            </code>
            <Button
              variant="outline"
              size="sm"
              leftIcon={copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              onClick={handleCopyInvite}
            >
              {copiedLink ? 'Copied' : 'Copy Invite Link'}
            </Button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono">
            {inviteLink}
          </p>
        </Card>

        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
            <FileSpreadsheet className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
            <span>CSV Import Preview (UI Only)</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Attach a sample CSV roster (<code className="font-mono">full_name, contact, group</code>)
            to preview bulk onboarding. Server-side validation runs in Prompt 4.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#0F1526] text-xs font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 cursor-pointer">
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{csvName ? 'Replace CSV File' : 'Select CSV File'}</span>
              <input type="file" accept=".csv,text/csv" onChange={handleCsvPreview} className="sr-only" />
            </label>
            {csvName && (
              <span className="text-xs font-mono text-[#059669] dark:text-[#34D399] truncate">
                {csvName}
              </span>
            )}
          </div>
        </Card>
      </div>

      {/* Filters & Roster Table */}
      <Card padding="md" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-8">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search participants by name, contact, or group..."
              ariaLabel="Search participants"
            />
          </div>
          <div className="md:col-span-4">
            <Select
              aria-label="Filter by participant status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | ParticipantStatus)}
              options={[
                { value: 'All', label: 'All statuses' },
                { value: 'Invited', label: 'Invited' },
                { value: 'Registered', label: 'Registered' },
                { value: 'Participated', label: 'Participated' },
                { value: 'Pending', label: 'Pending' },
              ]}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" aria-hidden="true" />}
            title="No participants in this view"
            description="Add a participant manually or adjust your search and status filters."
            actionLabel="Add Participant"
            onAction={() => setAddOpen(true)}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#25304B] text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">Participant</th>
                  <th className="py-2.5 pr-4 font-medium">Contact (Placeholder)</th>
                  <th className="py-2.5 pr-4 font-medium">Group</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#25304B]">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-[#1A243B]/40">
                    <td className="py-3 pr-4 font-medium text-[#0F172A] dark:text-white whitespace-nowrap">
                      {p.fullName}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {p.contact}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {p.groupLabel}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={STATUS_BADGE_MAP[p.status]}>{p.status}</Badge>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setRemoveTarget(p)}
                        aria-label={`Remove ${p.fullName}`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#DC2626] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
        <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Privacy note: Participant status indicates participation only. Ballot selections are never
          linked or displayed in participant rosters.
        </span>
      </p>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Participant (Demo)"
        description="Use placeholder email or mobile details for frontend preview."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="add-participant-form">
              Add Participant
            </Button>
          </>
        }
      >
        <form id="add-participant-form" onSubmit={handleAddSubmit} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Priya Nair"
          />
          <Input
            label="Email or Mobile Placeholder"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="name@example.org or +91 98XXX XXX00"
          />
          <Input
            label="Department / Group"
            value={groupLabel}
            onChange={(e) => setGroupLabel(e.target.value)}
            placeholder="e.g., Tower A or Computer Science"
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove Participant"
        description={
          removeTarget ? `Remove "${removeTarget.fullName}" from this demo roster?` : ''
        }
        confirmLabel="Remove"
        destructive
        onCancel={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (removeTarget) {
            removeParticipant(election.id, removeTarget.id);
            showToast({
              title: 'Participant removed (Demo)',
              description: `${removeTarget.fullName} removed from local state.`,
              type: 'info',
            });
          }
          setRemoveTarget(null);
        }}
      />
    </div>
  );
};
