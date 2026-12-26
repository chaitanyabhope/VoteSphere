import type { ServiceResult, Vote } from '../../types';

/**
 * Voting Service Boundary (Part 1 Preparation)
 *
 * Security rules for future phases:
 * - Never store actual vote selections in localStorage.
 * - Never allow clients to directly edit vote counts.
 * - Enforce one eligible vote per voter and ballot secrecy server-side via Cloud Functions.
 */

export interface CastBallotRequest {
  electionId: string;
  selectionIds: string[];
  accessKey?: string;
}

export async function submitBallot(_request: CastBallotRequest): Promise<ServiceResult<Vote>> {
  return {
    ok: false,
    code: 'NOT_CONFIGURED',
    error:
      'Secure ballot submission is not active in Part 1. Server-side eligibility verification and ballot recording will be added with Firebase Cloud Functions.',
  };
}
