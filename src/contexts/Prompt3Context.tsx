import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  buildInitialManagedCandidates,
  INITIAL_CREATOR_ELECTIONS,
} from '../data/creatorElections';
import { INITIAL_PARTICIPANTS_BY_ELECTION } from '../data/participants';
import { INITIAL_INVITATIONS_BY_ELECTION } from '../data/invitations';
import {
  DEFAULT_ADMIN_SETTINGS,
  INITIAL_ADMIN_USERS,
  INITIAL_MODERATION_REPORTS,
} from '../data/admin';
import type {
  AdminPlatformSettings,
  AdminUserAccountStatus,
  AdminUserRecord,
  CreatorElectionRecord,
  ElectionLifecycleFull,
  ElectionWizardDraft,
  InvitationRecord,
  ManagedCandidate,
  ModerationReport,
  ModerationReportStatus,
  ParticipantRecord,
} from '../types/prompt3';
import { generateDemoInvitationCode } from '../utils/wizardValidation';

interface Prompt3ContextValue {
  elections: CreatorElectionRecord[];
  candidatesByElection: Record<string, ManagedCandidate[]>;
  participantsByElection: Record<string, ParticipantRecord[]>;
  invitationsByElection: Record<string, InvitationRecord[]>;
  adminUsers: AdminUserRecord[];
  adminReports: ModerationReport[];
  adminSettings: AdminPlatformSettings;
  /** Session-only election IDs that completed the demo review step. Ballot choices are NEVER stored. */
  demoCompletedElectionIds: string[];

  getElection: (id: string) => CreatorElectionRecord | undefined;
  createElectionFromDraft: (draft: ElectionWizardDraft, asDraft: boolean) => CreatorElectionRecord;
  updateElectionDetails: (id: string, patch: Partial<CreatorElectionRecord>) => void;
  duplicateElection: (id: string) => CreatorElectionRecord | undefined;
  setElectionStatus: (id: string, status: ElectionLifecycleFull) => void;
  approveElection: (id: string) => void;

  getCandidates: (electionId: string) => ManagedCandidate[];
  addCandidate: (electionId: string, input: Omit<ManagedCandidate, 'id' | 'electionId' | 'orderIndex'>) => ManagedCandidate;
  updateCandidate: (electionId: string, candidateId: string, patch: Partial<Omit<ManagedCandidate, 'id' | 'electionId'>>) => void;
  removeCandidate: (electionId: string, candidateId: string) => void;

  getParticipants: (electionId: string) => ParticipantRecord[];
  addParticipant: (electionId: string, input: { fullName: string; contact: string; groupLabel: string }) => ParticipantRecord;
  removeParticipant: (electionId: string, participantId: string) => void;

  getInvitations: (electionId: string) => InvitationRecord[];
  generateInvitation: (electionId: string, input: { label: string; expiryDate: string; maxUses: number; prefix?: string }) => InvitationRecord;
  revokeInvitation: (electionId: string, invitationId: string) => void;

  updateReportStatus: (reportId: string, status: ModerationReportStatus, resolutionNote?: string) => void;
  updateAdminUserStatus: (userId: string, status: AdminUserAccountStatus) => void;
  updateAdminSettings: (patch: Partial<AdminPlatformSettings>) => void;

  /** Records only that the demo voting flow was completed (no candidate selection accepted). */
  recordDemoParticipationOnly: (electionId: string) => void;
}

const Prompt3Context = createContext<Prompt3ContextValue | undefined>(undefined);

export const Prompt3Provider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [elections, setElections] = useState<CreatorElectionRecord[]>(INITIAL_CREATOR_ELECTIONS);
  const [candidatesByElection, setCandidatesByElection] = useState<Record<string, ManagedCandidate[]>>(
    () => buildInitialManagedCandidates()
  );
  const [participantsByElection, setParticipantsByElection] = useState<Record<string, ParticipantRecord[]>>(
    INITIAL_PARTICIPANTS_BY_ELECTION
  );
  const [invitationsByElection, setInvitationsByElection] = useState<Record<string, InvitationRecord[]>>(
    INITIAL_INVITATIONS_BY_ELECTION
  );
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>(INITIAL_ADMIN_USERS);
  const [adminReports, setAdminReports] = useState<ModerationReport[]>(INITIAL_MODERATION_REPORTS);
  const [adminSettings, setAdminSettings] = useState<AdminPlatformSettings>(DEFAULT_ADMIN_SETTINGS);
  const [demoCompletedElectionIds, setDemoCompletedElectionIds] = useState<string[]>([]);

  const getElection = useCallback(
    (id: string) => elections.find((item) => item.id === id),
    [elections]
  );

  const createElectionFromDraft = useCallback(
    (draft: ElectionWizardDraft, asDraft: boolean): CreatorElectionRecord => {
      const id = `el-demo-${Date.now().toString(36)}`;
      const today = new Date().toISOString().slice(0, 10);
      const code =
        draft.accessType === 'Private' || draft.accessType === 'Unlisted'
          ? draft.generatedDemoCode.trim() || generateDemoInvitationCode(draft.invitationCodePrefix)
          : undefined;

      const record: CreatorElectionRecord = {
        id,
        title: draft.title.trim(),
        organization: draft.organization.trim(),
        category: draft.category,
        description: draft.description.trim(),
        purpose: draft.purpose.trim(),
        coverImageUrl: draft.coverImageUrl || undefined,
        status: asDraft ? 'Draft' : draft.votingStart <= today ? 'Voting Open' : 'Scheduled',
        accessType: draft.accessType,
        votingMode: draft.votingMode,
        maxSelections: draft.votingMode === 'multiple-choice' ? Math.max(2, draft.maxSelections) : 1,
        registrationStart: draft.registrationStart,
        registrationEnd: draft.registrationEnd,
        votingStart: draft.votingStart,
        votingEnd: draft.votingEnd,
        resultsOption: draft.resultsOption,
        eligibilityMode: draft.eligibilityMode,
        eligibilitySummary: draft.eligibilityDescription.trim(),
        eligibleCount: Math.max(draft.manualParticipants.length, 0),
        participantCount: 0,
        candidateCount: 0,
        demoInvitationCode: code,
        createdAt: today,
        updatedAt: today,
        ownerName: 'Ananya Deshmukh',
        approvedByAdmin: !asDraft && adminSettings.creatorSelfPublishDemo,
        isDemoCreated: true,
        allowAbstain: draft.allowAbstain,
        showLiveTurnout: draft.showLiveTurnout,
        shuffleCandidates: draft.shuffleCandidates,
      };

      setElections((prev) => [record, ...prev]);

      if (draft.manualParticipants.length > 0) {
        const seeded: ParticipantRecord[] = draft.manualParticipants.map((p, idx) => ({
          id: `pt-${Date.now().toString(36)}-${idx}`,
          electionId: id,
          fullName: p.fullName,
          contact: p.contact,
          contactType: p.contact.includes('@') ? 'email' : 'mobile',
          groupLabel: 'Added in Wizard',
          status: 'Invited',
          invitedAt: today,
        }));
        setParticipantsByElection((prev) => ({ ...prev, [id]: seeded }));
      }

      if (code) {
        setInvitationsByElection((prev) => ({
          ...prev,
          [id]: [
            {
              id: `inv-${Date.now().toString(36)}`,
              electionId: id,
              code,
              label: 'Initial Access Code',
              expiryDate: draft.votingEnd || today,
              maxUses: Math.max(draft.manualParticipants.length || 100, 100),
              demoUsesCount: 0,
              status: 'Active',
              createdAt: today,
            },
          ],
        }));
      }

      return record;
    },
    [adminSettings.creatorSelfPublishDemo]
  );

  const updateElectionDetails = useCallback((id: string, patch: Partial<CreatorElectionRecord>) => {
    const today = new Date().toISOString().slice(0, 10);
    setElections((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch, updatedAt: today } : item))
    );
  }, []);

  const duplicateElection = useCallback(
    (id: string): CreatorElectionRecord | undefined => {
      const source = elections.find((item) => item.id === id);
      if (!source) return undefined;
      const today = new Date().toISOString().slice(0, 10);
      const copy: CreatorElectionRecord = {
        ...source,
        id: `${source.id}-copy-${Date.now().toString(36).slice(-4)}`,
        title: `${source.title} (Copy)`,
        status: 'Draft',
        participantCount: 0,
        createdAt: today,
        updatedAt: today,
        approvedByAdmin: false,
        isDemoCreated: true,
      };
      setElections((prev) => [copy, ...prev]);

      const sourceCandidates = candidatesByElection[id] ?? [];
      if (sourceCandidates.length > 0) {
        setCandidatesByElection((prev) => ({
          ...prev,
          [copy.id]: sourceCandidates.map((c, idx) => ({
            ...c,
            id: `${c.id}-copy-${idx}-${Date.now().toString(36).slice(-3)}`,
            electionId: copy.id,
          })),
        }));
      }
      return copy;
    },
    [elections, candidatesByElection]
  );

  const setElectionStatus = useCallback((id: string, status: ElectionLifecycleFull) => {
    const today = new Date().toISOString().slice(0, 10);
    setElections((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status, updatedAt: today } : item))
    );
  }, []);

  const approveElection = useCallback((id: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setElections((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              approvedByAdmin: true,
              status: item.status === 'Suspended' ? 'Voting Open' : item.status === 'Draft' ? 'Scheduled' : item.status,
              updatedAt: today,
            }
          : item
      )
    );
  }, []);

  const getCandidates = useCallback(
    (electionId: string) => candidatesByElection[electionId] ?? [],
    [candidatesByElection]
  );

  const addCandidate = useCallback(
    (electionId: string, input: Omit<ManagedCandidate, 'id' | 'electionId' | 'orderIndex'>): ManagedCandidate => {
      const existing = candidatesByElection[electionId] ?? [];
      const created: ManagedCandidate = {
        ...input,
        id: `cand-${Date.now().toString(36)}`,
        electionId,
        orderIndex: existing.length,
      };
      setCandidatesByElection((prev) => ({
        ...prev,
        [electionId]: [...(prev[electionId] ?? []), created],
      }));
      setElections((prev) =>
        prev.map((el) =>
          el.id === electionId ? { ...el, candidateCount: existing.length + 1 } : el
        )
      );
      return created;
    },
    [candidatesByElection]
  );

  const updateCandidate = useCallback(
    (
      electionId: string,
      candidateId: string,
      patch: Partial<Omit<ManagedCandidate, 'id' | 'electionId'>>
    ) => {
      setCandidatesByElection((prev) => ({
        ...prev,
        [electionId]: (prev[electionId] ?? []).map((c) =>
          c.id === candidateId ? { ...c, ...patch } : c
        ),
      }));
    },
    []
  );

  const removeCandidate = useCallback(
    (electionId: string, candidateId: string) => {
      const nextList = (candidatesByElection[electionId] ?? []).filter(
        (c) => c.id !== candidateId
      );
      setCandidatesByElection((prev) => ({ ...prev, [electionId]: nextList }));
      setElections((els) =>
        els.map((el) => (el.id === electionId ? { ...el, candidateCount: nextList.length } : el))
      );
    },
    [candidatesByElection]
  );

  const getParticipants = useCallback(
    (electionId: string) => participantsByElection[electionId] ?? [],
    [participantsByElection]
  );

  const addParticipant = useCallback(
    (electionId: string, input: { fullName: string; contact: string; groupLabel: string }): ParticipantRecord => {
      const today = new Date().toISOString().slice(0, 10);
      const record: ParticipantRecord = {
        id: `pt-${Date.now().toString(36)}`,
        electionId,
        fullName: input.fullName.trim(),
        contact: input.contact.trim(),
        contactType: input.contact.includes('@') ? 'email' : 'mobile',
        groupLabel: input.groupLabel.trim() || 'General',
        status: 'Invited',
        invitedAt: today,
      };
      setParticipantsByElection((prev) => ({
        ...prev,
        [electionId]: [record, ...(prev[electionId] ?? [])],
      }));
      return record;
    },
    []
  );

  const removeParticipant = useCallback((electionId: string, participantId: string) => {
    setParticipantsByElection((prev) => ({
      ...prev,
      [electionId]: (prev[electionId] ?? []).filter((p) => p.id !== participantId),
    }));
  }, []);

  const getInvitations = useCallback(
    (electionId: string) => invitationsByElection[electionId] ?? [],
    [invitationsByElection]
  );

  const generateInvitation = useCallback(
    (
      electionId: string,
      input: { label: string; expiryDate: string; maxUses: number; prefix?: string }
    ): InvitationRecord => {
      const today = new Date().toISOString().slice(0, 10);
      const record: InvitationRecord = {
        id: `inv-${Date.now().toString(36)}`,
        electionId,
        code: generateDemoInvitationCode(input.prefix || 'VS'),
        label: input.label.trim() || 'Generated Demo Batch',
        expiryDate: input.expiryDate,
        maxUses: Math.max(1, input.maxUses || 50),
        demoUsesCount: 0,
        status: 'Active',
        createdAt: today,
      };
      setInvitationsByElection((prev) => ({
        ...prev,
        [electionId]: [record, ...(prev[electionId] ?? [])],
      }));
      return record;
    },
    []
  );

  const revokeInvitation = useCallback((electionId: string, invitationId: string) => {
    setInvitationsByElection((prev) => ({
      ...prev,
      [electionId]: (prev[electionId] ?? []).map((inv) =>
        inv.id === invitationId ? { ...inv, status: 'Revoked' } : inv
      ),
    }));
  }, []);

  const updateReportStatus = useCallback(
    (reportId: string, status: ModerationReportStatus, resolutionNote?: string) => {
      setAdminReports((prev) =>
        prev.map((rep) =>
          rep.id === reportId
            ? {
                ...rep,
                status,
                resolutionNote: resolutionNote ?? rep.resolutionNote,
              }
            : rep
        )
      );
    },
    []
  );

  const updateAdminUserStatus = useCallback((userId: string, status: AdminUserAccountStatus) => {
    setAdminUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
  }, []);

  const updateAdminSettings = useCallback((patch: Partial<AdminPlatformSettings>) => {
    setAdminSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const recordDemoParticipationOnly = useCallback((electionId: string) => {
    setDemoCompletedElectionIds((prev) =>
      prev.includes(electionId) ? prev : [...prev, electionId]
    );
  }, []);

  const value = useMemo<Prompt3ContextValue>(
    () => ({
      elections,
      candidatesByElection,
      participantsByElection,
      invitationsByElection,
      adminUsers,
      adminReports,
      adminSettings,
      demoCompletedElectionIds,
      getElection,
      createElectionFromDraft,
      updateElectionDetails,
      duplicateElection,
      setElectionStatus,
      approveElection,
      getCandidates,
      addCandidate,
      updateCandidate,
      removeCandidate,
      getParticipants,
      addParticipant,
      removeParticipant,
      getInvitations,
      generateInvitation,
      revokeInvitation,
      updateReportStatus,
      updateAdminUserStatus,
      updateAdminSettings,
      recordDemoParticipationOnly,
    }),
    [
      elections,
      candidatesByElection,
      participantsByElection,
      invitationsByElection,
      adminUsers,
      adminReports,
      adminSettings,
      demoCompletedElectionIds,
      getElection,
      createElectionFromDraft,
      updateElectionDetails,
      duplicateElection,
      setElectionStatus,
      approveElection,
      getCandidates,
      addCandidate,
      updateCandidate,
      removeCandidate,
      getParticipants,
      addParticipant,
      removeParticipant,
      getInvitations,
      generateInvitation,
      revokeInvitation,
      updateReportStatus,
      updateAdminUserStatus,
      updateAdminSettings,
      recordDemoParticipationOnly,
    ]
  );

  return <Prompt3Context.Provider value={value}>{children}</Prompt3Context.Provider>;
};

export function usePrompt3(): Prompt3ContextValue {
  const ctx = useContext(Prompt3Context);
  if (!ctx) {
    throw new Error('usePrompt3 must be used within a Prompt3Provider');
  }
  return ctx;
}
