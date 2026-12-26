import type { Candidate, Election, ServiceResult } from '../../types';
import { DEMO_CANDIDATES, DEMO_ELECTIONS } from '../../constants/demoData';
import { isFirebaseConfigured } from '../firebase/config';

/**
 * Election Service Boundary (Part 1 Preparation)
 *
 * Read methods explicitly return labelled DEMO DATA when Firebase is not connected.
 * Write methods refuse to fake database persistence.
 */

export async function listElections(): Promise<{
  elections: Election[];
  isDemoPreview: boolean;
}> {
  if (!isFirebaseConfigured()) {
    return {
      elections: DEMO_ELECTIONS,
      isDemoPreview: true,
    };
  }

  return {
    elections: [],
    isDemoPreview: false,
  };
}

export async function getElectionById(electionId: string): Promise<{
  election: Election | null;
  candidates: Candidate[];
  isDemoPreview: boolean;
}> {
  if (!isFirebaseConfigured()) {
    const election = DEMO_ELECTIONS.find((item) => item.id === electionId) ?? null;
    const candidates = DEMO_CANDIDATES.filter((cand) => cand.electionId === electionId);
    return { election, candidates, isDemoPreview: true };
  }

  return { election: null, candidates: [], isDemoPreview: false };
}

export async function createElectionDraft(
  _input: Partial<Election>
): Promise<ServiceResult<Election>> {
  return {
    ok: false,
    code: 'NOT_CONFIGURED',
    error:
      'Election creation requires Cloud Firestore and authenticated user permissions. Database writes will be enabled in a future phase.',
  };
}
