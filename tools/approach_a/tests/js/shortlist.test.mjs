import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { buildIndex, classify } from '../../../../dashboard/feature-matrix/matrix-logic.mjs';
import { shortlistRows, readShortlist, writeShortlist } from '../../../../dashboard/feature-matrix/shortlist-logic.mjs';
import { demoPayload } from './shortlist-fixture.mjs';

const rows = (data, tiers = [], features = ['F01', 'F07', 'F08']) =>
  shortlistRows(buildIndex(data), new Set(tiers), new Set(features));

test('a selected feature excludes a profile only for an explicit negative status', () => {
  const data = demoPayload();
  assert.deepEqual(rows(data).map((row) => row.profile.id),
    ['alder-enterprise', 'cedar-individual', 'elm-undecided', 'birch-team']);
  const cell = data.cells.find((item) => item.profile_id === 'alder-enterprise' && item.feature_id === 'F01');
  for (const status of ['Unavailable', 'Not established from documentation']) {
    cell.status = status;
    assert.deepEqual(rows(data, ['alder-enterprise']), []);
  }
  assert.deepEqual(rows(data, [], []), []);
  assert.deepEqual(rows(data, ['absent']), []);
});

test('the most demanding feature determines rank and tool name breaks ties', () => {
  const data = demoPayload();
  const ranked = ['Built in', 'Configuration or extension required', 'Custom implementation required'];
  for (const [profileId, status] of [['alder-enterprise', ranked[2]], ['cedar-individual', ranked[1]]]) {
    const cell = data.cells.find((item) => item.profile_id === profileId && item.feature_id === 'F08');
    cell.status = status;
  }
  // Both built-in results survive, including the profile without a recorded tier.
  const birch = data.cells.find((item) => item.profile_id === 'birch-team' && item.feature_id === 'F08');
  Object.assign(birch, { status: 'Built in', assessment_state: 'challenged' });
  assert.deepEqual(rows(data).map(({ profile, requirements }) => [profile.id, requirements[0].label.text]), [
    ['birch-team', ranked[0]], ['elm-undecided', ranked[0]],
    ['cedar-individual', ranked[1]], ['alder-enterprise', ranked[2]],
  ]);
  assert.deepEqual(shortlistRows(buildIndex(data), new Set(), new Set(['F01', 'F07', 'F08']), 'name')
    .map(({ profile }) => profile.tool), ['Alder', 'Birch', 'Cedar', 'Elm']);
});

test('shortlist retains research placeholders and evidence caveats', () => {
  const data = demoPayload();
  const pending = rows(data, ['birch-team'])[0];
  assert.equal(pending.requirements[0].label.text, 'Research pending');
  data.cells = data.cells.filter((item) => item.profile_id !== 'birch-team' || item.feature_id !== 'F08');
  assert.equal(rows(data, ['birch-team'])[0].requirements[0].label.text, 'Cell missing');

  Object.assign(data.cells.find((item) => item.profile_id === 'cedar-individual' && item.feature_id === 'F08'), {
    unsupported_scope: ['Network not isolated'], unestablished_scope: ['Windows'],
    required_setup: 'Enable sandbox', evidence_refs: [], review: { stale: true },
  });
  const result = rows(data, ['cedar-individual'])[0];
  const isolation = result.requirements.find(({ feature }) => feature.id === 'F08');
  assert.equal(isolation.label.text, 'Built in');
  assert.match(isolation.reason, /Network not isolated.*Windows.*Enable sandbox.*quotations are missing.*review is stale/);
});

test('published F08 and F12 intersect on four built-in profiles', () => {
  const data = JSON.parse(readFileSync(new URL('../../../../dashboard/feature-matrix/data/matrix.json', import.meta.url), 'utf8'));
  assert.equal(rows(data, [], ['F08']).length, 6);
  const matches = rows(data, [], ['F08', 'F12']);
  assert.deepEqual(matches.map(({ profile }) => profile.id),
    ['claude-cli', 'codex-app-windows', 'copilot-cli', 'antigravity-cli']);
  assert.ok(matches.every(({ requirements }) => requirements.length === 2
    && requirements.every(({ label }) => label.text === 'Built in')));
});

test('shortlist URL state round-trips without removing overview filters or preview', () => {
  const params = new URLSearchParams('q=existing&preview=matrix.demo.json&profile=p&feature=F01');
  const state = { tiers: new Set(['a', 'b']), features: new Set(['F01', 'F08']), sort: 'name' };
  assert.deepEqual(readShortlist(writeShortlist(params, state).toString()), state);
  assert.equal(params.get('q'), 'existing'); assert.equal(params.get('preview'), 'matrix.demo.json');
  writeShortlist(params, { tiers: new Set(), features: new Set(), sort: 'group' });
  assert.equal(params.has('required'), false); assert.equal(params.has('tier'), false);
});

test('fictional demo uses the existing contract and all 18 catalog features, never published mode', () => {
  const data = demoPayload();
  assert.equal(data.catalog.features.length, 18); assert.equal(data.cells.length, 18 * data.profiles.length);
  assert.equal(classify(data).kind, 'error'); assert.equal(classify(data, { allowPreview: true }).preview, true);
  assert.equal(JSON.stringify(data).includes('shortlist_tiers'), false);
});
