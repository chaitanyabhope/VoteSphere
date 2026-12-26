import type { ServiceResult } from '../../types';
import {
  getElectionResults,
  getMyParticipationForElection,
  listMyParticipation,
  submitVote,
  type SubmitVoteResult,
} from '../votingService';

export {
  getElectionResults,
  getMyParticipationForElection,
  listMyParticipation,
  submitVote,
  type SubmitVoteResult,
};

export async function submitBallot(payload: {
  electionId: string;
  selectionIds: string[];
}): Promise<ServiceResult<SubmitVoteResult>> {
  if (!payload.selectionIds.length) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Select at least one candidate before submitting a ballot.',
    };
  }
  try {
    const res = await submitVote(payload.electionId, payload.selectionIds);
    return { ok: true, data: res };
  } catch (err) {
    return {
      ok: false,
      code: 'UNKNOWN',
      error: err instanceof Error ? err.message : 'Unable to submit ballot.',
    };
  }
}
