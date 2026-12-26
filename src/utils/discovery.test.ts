import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_ELECTIONS } from '../data/elections.ts';
import {
  filterAndSortPlatformElections,
  validateDemoInvitationCode,
} from './discovery.ts';

test('filterAndSortPlatformElections filters by query, visibility, status, and category', () => {
  const byCategory = filterAndSortPlatformElections(DEMO_ELECTIONS, {
    search: '',
    statusFilter: 'All',
    category: 'Housing Society',
    sort: 'recently-added',
  });
  assert.equal(byCategory.length, 1);
  assert.equal(byCategory[0].id, 'el-harborview-committee');

  const byPrivate = filterAndSortPlatformElections(DEMO_ELECTIONS, {
    search: '',
    statusFilter: 'Private',
    category: 'All',
    sort: 'alphabetical',
  });
  assert.ok(byPrivate.every((e) => e.visibility === 'Private'));
  assert.equal(byPrivate.length, 2);

  const bySearch = filterAndSortPlatformElections(DEMO_ELECTIONS, {
    search: 'oakridge',
    statusFilter: 'All',
    category: 'All',
    sort: 'recently-added',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, 'el-library-hours-poll');
});

test('filterAndSortPlatformElections sorts by participants and ending date', () => {
  const mostParticipants = filterAndSortPlatformElections(DEMO_ELECTIONS, {
    search: '',
    statusFilter: 'All',
    category: 'All',
    sort: 'most-participants',
  });
  assert.ok(mostParticipants[0].participantCount >= mostParticipants[1].participantCount);

  const endingSoon = filterAndSortPlatformElections(DEMO_ELECTIONS, {
    search: '',
    statusFilter: 'Active',
    category: 'All',
    sort: 'ending-soon',
  });
  assert.ok(
    new Date(endingSoon[0].endDate).getTime() <= new Date(endingSoon[1].endDate).getTime()
  );
});

test('validateDemoInvitationCode validates simulated codes cleanly', () => {
  assert.equal(validateDemoInvitationCode('', DEMO_ELECTIONS).valid, false);
  assert.equal(validateDemoInvitationCode('abc', DEMO_ELECTIONS).valid, false);
  assert.equal(validateDemoInvitationCode('VS-NOPE-0000', DEMO_ELECTIONS).valid, false);

  const valid = validateDemoInvitationCode('vs-harbor-2027', DEMO_ELECTIONS);
  assert.equal(valid.valid, true);
  assert.equal(valid.election?.id, 'el-harborview-committee');
});
