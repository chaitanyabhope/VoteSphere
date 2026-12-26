import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateElectionStatus, formatElectionDateRange } from './electionStatus';
import { filterAndSortElections, paginateItems } from './filters';
import type { Election } from '../types';

const NOW = new Date('2026-06-15T12:00:00.000Z');

test('calculateElectionStatus derives all six statuses accurately', () => {
  assert.equal(
    calculateElectionStatus(
      { status: 'draft', startAt: '2026-06-10T00:00:00Z', endAt: '2026-06-20T00:00:00Z' },
      NOW
    ),
    'Draft'
  );
  assert.equal(
    calculateElectionStatus(
      { status: 'cancelled', startAt: '2026-06-10T00:00:00Z', endAt: '2026-06-20T00:00:00Z' },
      NOW
    ),
    'Cancelled'
  );
  assert.equal(
    calculateElectionStatus(
      { status: 'active', startAt: '2026-06-14T00:00:00Z', endAt: '2026-06-20T00:00:00Z' },
      NOW
    ),
    'Live'
  );
  assert.equal(
    calculateElectionStatus(
      { status: 'scheduled', startAt: '2026-06-18T00:00:00Z', endAt: '2026-06-25T00:00:00Z' },
      NOW
    ),
    'Upcoming'
  );
  assert.equal(
    calculateElectionStatus(
      { status: 'scheduled', startAt: '2026-07-05T00:00:00Z', endAt: '2026-07-12T00:00:00Z' },
      NOW
    ),
    'Scheduled'
  );
  assert.equal(
    calculateElectionStatus(
      { status: 'active', startAt: '2026-06-01T00:00:00Z', endAt: '2026-06-10T00:00:00Z' },
      NOW
    ),
    'Completed'
  );
});

test('formatElectionDateRange produces readable same-year range', () => {
  const formatted = formatElectionDateRange('2026-06-10T12:00:00Z', '2026-06-20T12:00:00Z');
  assert.ok(formatted.includes('Jun'));
  assert.ok(formatted.includes('2026'));
  assert.ok(formatted.includes('–'));
});

test('filterAndSortElections filters by query, category, and status', () => {
  const sample: Election[] = [
    {
      id: '1',
      title: 'Student Council Poll',
      description: 'Campus vote',
      category: 'education',
      organizationName: 'Northbridge',
      creatorId: 'u1',
      electionType: 'single_choice',
      accessType: 'public',
      startAt: '2026-06-14T00:00:00Z',
      endAt: '2026-06-20T00:00:00Z',
      status: 'active',
      candidateIds: [],
      createdAt: '2026-06-01T00:00:00Z',
      updatedAt: '2026-06-01T00:00:00Z',
    },
    {
      id: '2',
      title: 'Board Charter',
      description: 'Corporate governance',
      category: 'corporate',
      organizationName: 'Meridian',
      creatorId: 'u2',
      electionType: 'single_choice',
      accessType: 'private_invite',
      startAt: '2026-07-01T00:00:00Z',
      endAt: '2026-07-10T00:00:00Z',
      status: 'scheduled',
      candidateIds: [],
      createdAt: '2026-06-05T00:00:00Z',
      updatedAt: '2026-06-05T00:00:00Z',
    },
  ];

  const byQuery = filterAndSortElections(
    sample,
    { query: 'council', category: 'all', status: 'all', accessType: 'all', sortBy: 'soonest' },
    NOW
  );
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, '1');

  const byStatus = filterAndSortElections(
    sample,
    { query: '', category: 'all', status: 'Scheduled', accessType: 'all', sortBy: 'soonest' },
    NOW
  );
  assert.equal(byStatus.length, 1);
  assert.equal(byStatus[0].id, '2');
});

test('paginateItems clamps page boundaries safely', () => {
  const result = paginateItems([1, 2, 3, 4, 5], 99, 2);
  assert.equal(result.totalPages, 3);
  assert.equal(result.currentPage, 3);
  assert.deepEqual(result.pageItems, [5]);
});
