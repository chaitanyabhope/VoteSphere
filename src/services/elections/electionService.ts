import { DEMO_CANDIDATES, DEMO_ELECTIONS } from '../../constants/demoData';
import type { Candidate, Election, ServiceResult } from '../../types';
import {
  addParticipant,
  callPublishElection,
  createElection,
  deleteDraftElection,
  incrementCandidateCount,
  listMyCreatedElections,
  listParticipants,
  listPublicElections,
  removeParticipant,
  updateElectionStatus,
  type CreateElectionInput,
} from '../electionService';

export {
  addParticipant,
  callPublishElection,
  createElection,
  deleteDraftElection,
  incrementCandidateCount,
  listMyCreatedElections,
  listParticipants,
  listPublicElections,
  removeParticipant,
  updateElectionStatus,
  type CreateElectionInput,
};

export async function listElections(): Promise<{ elections: Election[]; isDemoPreview: boolean }> {
  return { elections: DEMO_ELECTIONS, isDemoPreview: true };
}

export async function getElectionById(
  electionId: string
): Promise<{ election: Election | null; candidates: Candidate[]; isDemoPreview: boolean }> {
  const election = DEMO_ELECTIONS.find((e) => e.id === electionId) ?? null;
  const candidates = election ? DEMO_CANDIDATES.filter((c) => c.electionId === election.id) : [];
  return { election, candidates, isDemoPreview: true };
}

export async function createElectionDraft(
  _input: Partial<Election>
): Promise<ServiceResult<Election>> {
  return {
    ok: false,
    code: 'NOT_CONFIGURED',
    error: 'Use the Creator Wizard (/create-election) while signed in to save elections to Firestore.',
  };
}
