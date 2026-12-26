import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getElectionById, incrementCandidateCount } from '../../services/electionService';
import {
  addCandidate,
  deleteCandidate,
  listCandidatesForElection,
} from '../../services/candidateService';
import type { CandidateDoc, ElectionDoc } from '../../types/firebase';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { Input } from '../../components/forms/Input';
import { Textarea } from '../../components/forms/Textarea';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ElectionTierBadge } from '../../components/elections/ElectionTierBadge';

export const ManageCandidatesPage: React.FC = () => {
  const { electionId = '' } = useParams<{ electionId: string }>();
  const { firebaseUser, isSuperAdmin } = useAuth();
  const { showToast } = useToast();

  const [election, setElection] = useState<ElectionDoc | null>(null);
  const [candidates, setCandidates] = useState<CandidateDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('');
  const [manifesto, setManifesto] = useState('');

  useDocumentTitle(election ? `Candidates — ${election.title}` : 'Manage Candidates');

  const loadData = async () => {
    if (!electionId) return;
    setLoading(true);
    try {
      const [el, list] = await Promise.all([
        getElectionById(electionId),
        listCandidatesForElection(electionId).catch(() => [] as CandidateDoc[]),
      ]);
      setElection(el);
      setCandidates(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [electionId]);

  if (loading) {
    return <div className="h-72 rounded-xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />;
  }

  if (!election) {
    return (
      <EmptyState
        title="Election not found"
        description="Return to Manage Elections and select an active election."
        actionLabel="Manage Elections"
        actionTo="/manage-elections"
      />
    );
  }

  const canManage = election.creatorUID === firebaseUser?.uid || isSuperAdmin;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || name.trim().length < 2) return;
    setSaving(true);
    try {
      await addCandidate({
        electionId: election.id,
        name: name.trim(),
        role: role.trim(),
        department: department.trim(),
        manifesto: manifesto.trim(),
        displayOrder: candidates.length,
      });
      await incrementCandidateCount(election.id, 1).catch(() => {});
      setName('');
      setRole('');
      setDepartment('');
      setManifesto('');
      await loadData();
      showToast({ type: 'success', title: 'Candidate added', description: 'Saved to Firestore.' });
    } catch (err) {
      showToast({ type: 'error', title: 'Could not add candidate', description: err instanceof Error ? err.message : 'Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (candidate: CandidateDoc) => {
    try {
      await deleteCandidate(candidate.id);
      await incrementCandidateCount(election.id, -1).catch(() => {});
      await loadData();
      showToast({ type: 'info', title: 'Candidate removed', description: `${candidate.name} was removed.` });
    } catch (err) {
      showToast({ type: 'error', title: 'Could not remove', description: err instanceof Error ? err.message : 'Please try again.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          to={`/election/${election.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Election</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <ElectionTierBadge election={election} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Candidates — {election.title}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {canManage && (
          <Card padding="lg" className="lg:col-span-5">
            <form onSubmit={handleAdd} className="space-y-4">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                Add Candidate
              </h2>
              <Input
                label="Candidate Name"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                required
              />
              <Input
                label="Role / Position (optional)"
                placeholder="e.g. President"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                maxLength={100}
              />
              <Input
                label="Group / Department (optional)"
                placeholder="e.g. Computer Science"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                maxLength={100}
              />
              <Textarea
                label="Manifesto / Summary (optional)"
                placeholder="Key goals and promises for voters."
                value={manifesto}
                onChange={(e) => setManifesto(e.target.value)}
                rows={3}
                maxLength={2000}
              />
              <Button
                type="submit"
                className="w-full"
                isLoading={saving}
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Add Candidate
              </Button>
            </form>
          </Card>
        )}

        <div className={canManage ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'}>
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
            Candidate Slate ({candidates.length})
          </h2>

          {candidates.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" aria-hidden="true" />}
              title="No candidates yet"
              description="Add at least two candidates so voters have choices when voting opens."
            />
          ) : (
            <div className="space-y-3">
              {candidates.map((c) => (
                <Card key={c.id} padding="md" className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <Avatar name={c.name} size="md" />
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-base font-semibold text-[#0F172A] dark:text-white truncate">
                        {c.name}
                      </h3>
                      {(c.role || c.department) && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {[c.role, c.department].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      {c.manifesto && (
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {c.manifesto}
                        </p>
                      )}
                    </div>
                  </div>
                  {canManage && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleRemove(c)}
                      className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 shrink-0"
                      aria-label={`Remove ${c.name}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
