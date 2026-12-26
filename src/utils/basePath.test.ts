import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBasePath } from './basePath';

test('normalizeBasePath handles empty, root, and repository subpaths', () => {
  assert.equal(normalizeBasePath(undefined), '/');
  assert.equal(normalizeBasePath(''), '/');
  assert.equal(normalizeBasePath('/'), '/');
  assert.equal(normalizeBasePath('votesphere'), '/votesphere/');
  assert.equal(normalizeBasePath('/votesphere'), '/votesphere/');
  assert.equal(normalizeBasePath('/votesphere/'), '/votesphere/');
  assert.equal(normalizeBasePath('  /org/votesphere  '), '/org/votesphere/');
});
