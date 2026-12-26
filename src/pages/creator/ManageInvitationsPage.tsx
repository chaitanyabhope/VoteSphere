import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Check, Copy, KeyRound, Plus } from 'lucide-react';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { buildInviteShareLink } from '../../utils/wizardValidation';
import { ElectionSubNav } from '../../components/elections/ElectionSubNav';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Input } from '../../components/forms/Input';
import { Select } from '../../components/forms/Select';
import { EmptyState } from '../../components/feedback/EmptyState';
import type { InvitationRecord, InvitationStatus } from '../../types/prompt3';

const INVITE_BADGE_MAP: Record<InvitationStatus, 'success' | 'warning' | 'error'> = {
  Active: 'success',
  Expired: 'warning',
  Revoked: 'error',
};

export const ManageInvitationsPage: React.FC = () => {
  const { electionId = '' } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const { getElection, getInvitations, generateInvitation, revokeInvitation } = usePrompt3();
  const { showToast } = useToast();

  const election = getElection(electionId);
  const invitations = getInvitations(electionId);

  useDocumentTitle(election ? `Invitations — ${election.title}` : 'Manage Invitations');

  const [label, setLabel] = useState('');
  const [prefix, setPrefix] = useState('VS');
  const [expiryDate, setExpiryDate] = useState(election?.votingEnd ?? '2027-02-15');
  const [maxUses, setMaxUses] = useState('100');
  const [statusFilter, setStatusFilter] = useState<'All' | InvitationStatus>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<InvitationRecord | null>(null);

  useEffect(() => {
    setExpiryDate(election?.votingEnd ?? '2027-02-15');
    setStatusFilter('All');
  }, [electionId, election?.votingEnd]);

  const filteredInvitations = useMemo(() => {
    if (statusFilter === 'All') return invitations;
    return invitations.filter((inv) => inv.status === statusFilter);
  }, [invitations, statusFilter]);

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
          description="Select an election from Manage Elections to configure invitation codes."
          actionLabel="Manage Elections"
          onAction={() => navigate('/manage-elections')}
        />
      </div>
    );
  }

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const record = generateInvitation(election.id, {
      label: label.trim() || 'Demo Invitation Batch',
      expiryDate: expiryDate || election.votingEnd,
      maxUses: Number(maxUses) || 100,
      prefix: prefix.trim() || 'VS',
    });
    showToast({
      title: 'Demo invitation generated',
      description: `Code ${record.code} added to local state.`,
      type: 'success',
    });
    setLabel('');
  };

  const handleCopy = async (id: string, text: string, kind: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(`${id}-${kind}`);
      setTimeout(() => setCopiedId(null), 1600);
      showToast({
        title: kind === 'code' ? 'Code copied' : 'Link copied',
        description: text,
        type: 'success',
      });
    } catch {
      showToast({
        title: `Demo ${kind}`,
        description: text,
        type: 'info',
      });
    }
  };

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <Link
          to="/manage-elections"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#4338CA] dark:hover:text-[#22D3EE]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Manage Elections</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Invitation Management
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {election.title} · {election.accessType} election
        </p>
      </section>

      <ElectionSubNav electionId={election.id} />

      <DemoBanner
        title="Simulated Invitation Codes"
        description="Codes generated here are frontend placeholders for workflow preview only and do not provide cryptographic security. Server-verified invite tokens arrive in Prompt 4."
      />

      {/* Generate Code Form */}
      <Card padding="lg" className="space-y-4">
        <h2 className="text-base sm:text-lg font-semibold text-[#0F172A] dark:text-white flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
          <span>Generate Demo Invitation Code</span>
        </h2>
        <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4">
            <Input
              label="Batch Label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g., Faculty Observers"
            />
          </div>
          <div className="lg:col-span-2">
            <Input
              label="Prefix"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="VS"
            />
          </div>
          <div className="lg:col-span-2">
            <Input
              label="Expiry Date"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
            />
          </div>
          <div className="lg:col-span-2">
            <Input
              label="Max Uses"
              type="number"
              min={1}
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
            />
          </div>
          <div className="lg:col-span-2">
            <Button
              variant="primary"
              type="submit"
              className="w-full"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Generate
            </Button>
          </div>
        </form>
      </Card>

      {/* Invitations Filter & List */}
      {invitations.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
            Issued Demo Codes{' '}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400 tabular-nums">
              ({filteredInvitations.length} of {invitations.length})
            </span>
          </p>
          <div className="w-44">
            <Select
              aria-label="Filter invitations by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | InvitationStatus)}
              options={[
                { value: 'All', label: 'All statuses' },
                { value: 'Active', label: 'Active' },
                { value: 'Expired', label: 'Expired' },
                { value: 'Revoked', label: 'Revoked' },
              ]}
            />
          </div>
        </div>
      )}

      {filteredInvitations.length === 0 ? (
        <EmptyState
          icon={<KeyRound className="h-6 w-6" aria-hidden="true" />}
          title={invitations.length === 0 ? 'No invitation codes yet' : 'No matching invitation codes'}
          description={
            invitations.length === 0
              ? 'Generate a demo invitation batch above to preview link sharing and revocation.'
              : 'Clear the status filter to see all generated codes for this election.'
          }
          actionLabel={invitations.length > 0 ? 'Show All Codes' : undefined}
          onAction={invitations.length > 0 ? () => setStatusFilter('All') : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filteredInvitations.map((inv) => {
            const shareLink = buildInviteShareLink(inv.code, election.id);
            return (
              <Card key={inv.id} padding="md" className="space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="font-mono text-base font-bold text-[#0F172A] dark:text-white">
                        {inv.code}
                      </code>
                      <Badge variant={INVITE_BADGE_MAP[inv.status]}>{inv.status}</Badge>
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {inv.label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Expires {inv.expiryDate} · Uses: {inv.demoUsesCount} / {inv.maxUses}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={
                        copiedId === `${inv.id}-code` ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )
                      }
                      onClick={() => handleCopy(inv.id, inv.code, 'code')}
                    >
                      {copiedId === `${inv.id}-code` ? 'Copied' : 'Copy Code'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(inv.id, shareLink, 'link')}
                    >
                      {copiedId === `${inv.id}-link` ? 'Link Copied' : 'Copy Link'}
                    </Button>
                    {inv.status === 'Active' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Ban className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={() => setRevokeTarget(inv)}
                        className="text-[#DC2626] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        Revoke
                      </Button>
                    )}
                  </div>
                </div>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate bg-[#F4F6FB] dark:bg-[#0F1526] rounded-md px-3 py-1.5">
                  {shareLink}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        title="Revoke Invitation Code (Demo)"
        description={
          revokeTarget
            ? `Mark "${revokeTarget.code}" as Revoked in local demo state?`
            : ''
        }
        confirmLabel="Revoke Code"
        destructive
        onCancel={() => setRevokeTarget(null)}
        onConfirm={() => {
          if (revokeTarget) {
            revokeInvitation(election.id, revokeTarget.id);
            showToast({
              title: 'Invitation revoked (Demo)',
              description: `${revokeTarget.code} is now marked Revoked.`,
              type: 'info',
            });
          }
          setRevokeTarget(null);
        }}
      />
    </div>
  );
};
