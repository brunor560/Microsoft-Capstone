// Rendering safety tests with a minimal fake DOM (no dependencies): text in data must stay text.
import test from 'node:test';
import assert from 'node:assert/strict';

class Node_ { }
class Text extends Node_ { constructor(t) { super(); this.text = t; } get textContent() { return this.text; } }
class El extends Node_ {
  constructor(tag) { super(); this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; this.className = ''; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(k, fn) { this.listeners[k] = fn; }
  append(...kids) { this.children.push(...kids); }
  get textContent() { return this.children.map((c) => c.textContent).join(''); }
  set textContent(value) { this.children = [new Text(value)]; }
  get firstChild() { return this.children[0]; }
  removeChild(child) { this.children.splice(this.children.indexOf(child), 1); }
  all() { return [this, ...this.children.flatMap((c) => (c instanceof El ? c.all() : []))]; }
}
globalThis.Node = Node_;
globalThis.document = { createElement: (t) => new El(t), createTextNode: (t) => new Text(t) };

const { h } = await import('../../../../dashboard/feature-matrix/dom.mjs');
const { detail, evidenceItem, profileCard } = await import('../../../../dashboard/feature-matrix/views.mjs');
const { buildIndex } = await import('../../../../dashboard/feature-matrix/matrix-logic.mjs');

const EVIL = '<img src=x onerror=alert(1)><script>alert(2)</script>';
const feature = { id: 'F08', area: 'A', name: 'Feat', capability: 'cap', examine: 'ex' };
const profile = { id: 'p', tool: 'Tool', surface_label: 'CLI', exclusions: [EVIL], version: { value: '1' }, modes: [], platforms: [], documentation_base: 'javascript:alert(1)' };
const cell = {
  feature_id: 'F08', profile_id: 'p', status: 'Built in', assessment_state: 'reviewed', supported_scope: EVIL, unsupported_scope: [EVIL],
  unestablished_scope: [], required_setup: EVIL, activation_state: 'default', control_mechanism: 'enforced', constraints: [EVIL],
  gap_reason: EVIL, evidence_refs: ['E01', 'E02'], limitations: 'lim', assessment_date: '2026-10-21', cell_sha256: 'h',
  author: { recorded: true }, review: { decision: 'agree', independent: true, stale: false, reviewed_at: '2026-11-01' },
};
const evidence = [
  { id: 'E01', url: 'javascript:alert(1)', quote: EVIL, quotation_matched: true, page_title: EVIL, section: EVIL },
  { id: 'E02', url: 'https://example.invalid/x', quote: 'ok', quotation_matched: false },
];
const ix = buildIndex({ catalog: { features: [feature], statuses: [{ name: 'Built in', meaning: 'm' }] }, profiles: [profile], cells: [cell], evidence });

test('markup in data is rendered as text, never as elements', () => {
  const tree = detail(ix, profile, feature, cell, false);
  assert.equal(tree.all().some((e) => ['img', 'script'].includes(e.tag)), false);
  assert.ok(tree.textContent.includes(EVIL));
  const card = profileCard(profile);
  assert.equal(card.all().some((e) => ['img', 'script'].includes(e.tag)), false);
});

test('unsafe URLs are not linked; https URLs are, with noopener', () => {
  const bad = evidenceItem(evidence[0]);
  assert.equal(bad.all().some((e) => e.tag === 'a'), false);
  assert.match(bad.textContent, /Link withheld/);
  const good = evidenceItem(evidence[1]).all().find((e) => e.tag === 'a');
  assert.equal(good.attrs.href, 'https://example.invalid/x');
  assert.match(good.attrs.rel, /noopener/);
  assert.equal(profileCard(profile).all().some((e) => e.tag === 'a'), false);
});

test('evidence shows MATRIX: id and the quotation-matched wording, not "verified"', () => {
  const text = detail(ix, profile, feature, cell, false).textContent;
  assert.match(text, /MATRIX:E01/);
  assert.match(text, /Quotation matched to source/);
  assert.match(text, /Quotation not matched to source/);
  assert.equal(/verified capability/i.test(text), false);
});

test('a pending cell shows a placeholder notice instead of a finding', () => {
  const pending = { ...cell, assessment_state: 'pending', status: 'Not established from documentation' };
  const text = detail(ix, profile, feature, pending, true).textContent;
  assert.match(text, /placeholder, not a finding/);
  assert.equal(text.includes('Documented support'), false);
});

test('h() skips null attributes and ignores falsy children', () => {
  const el = h('div', { class: 'x', id: null, hidden: false }, null, false, 'a', ['b', undefined]);
  assert.equal(el.className, 'x');
  assert.deepEqual(el.attrs, {});
  assert.equal(el.textContent, 'ab');
});

test('h() renders deeply nested child arrays (no "[object Object]")', () => {
  const el = h('div', {}, [[h('b', {}, 'x'), [h('i', {}, 'y')]], 'z']);
  assert.equal(el.textContent, 'xyz');
});

test('the detail panel renders evidence and review lines as elements', () => {
  const text = detail(ix, profile, feature, cell, false).textContent;
  assert.equal(text.includes('[object Object]'), false);
  assert.match(text, /Independently reviewed/);
  assert.match(text, /Documentation gap or conflict/);
});


test('shortlist preserves grouped controls, documentary reasons, safe text and exact cell links', async () => {
  const { shortlist } = await import('../../../../dashboard/feature-matrix/shortlist.mjs');
  const profileWithTier = { ...profile, account_and_tier: 'Recorded tier' };
  const data = { catalog: { features: [feature], statuses: [] }, profiles: [profileWithTier], cells: [{ ...cell, evidence_refs: ['E01'] }], evidence };
  const state = { tiers: new Set(['p']), features: new Set(['F08']), sort: 'group' };
  const tree = shortlist(buildIndex(data), () => {}, state, () => {},
    (p, f) => '?profile=' + p + '&feature=' + f);
  assert.equal(tree.all().some((e) => ['img', 'script'].includes(e.tag)), false);
  assert.ok(tree.textContent.includes(EVIL));
  assert.match(tree.textContent, /Built in/);
  const fieldsets = tree.all().filter((e) => e.tag === 'fieldset');
  assert.equal(fieldsets.length, 2);
  const checked = tree.all().filter((e) => e.tag === 'input' && 'checked' in e.attrs);
  assert.equal(checked.length, 2);
  const links = tree.all().filter((e) => e.tag === 'a');
  assert.equal(links.length, 1);
  assert.equal(links[0].attrs.href, '?profile=p&feature=F08');
});

test('shortlist shows feature status and preserves pending account scope in the details', async () => {
  const { shortlist } = await import('../../../../dashboard/feature-matrix/shortlist.mjs');
  const pendingProfile = { ...profile, account_and_tier: 'Proposed: Individual; pending team confirmation' };
  const supportedCell = { ...cell, evidence_refs: ['E01'], unsupported_scope: [], gap_reason: null, evidence_basis: 'documented_support' };
  const data = { catalog: { features: [feature], statuses: [] }, profiles: [pendingProfile], cells: [supportedCell], evidence };
  for (const sort of ['group', 'name']) {
    const state = { tiers: new Set(), features: new Set(['F08']), sort };
    const tree = shortlist(buildIndex(data), () => {}, state, () => {}, () => '?feature=F08');
    assert.match(tree.textContent, /Account and tier scope.*pending team confirmation/);
    assert.doesNotMatch(tree.textContent, /Needs verification/);
    assert.match(tree.textContent, /1 of 1 profiles on the shortlist/);
    assert.equal(tree.all().some((el) => el.tag === 'h3' && el.textContent === 'Built in'), sort === 'group');
  }
});

test('Profiles groups by tool_key while preserving surface and category labels in collapsed disclosures', async () => {
  const { profileGroups } = await import('../../../../dashboard/feature-matrix/views.mjs');
  const profiles = [
    { ...profile, tool_key: 'shared', category_tags: ['T2'], account_and_tier: 'Individual' },
    { ...profile, id: 'desktop', tool: 'Alternate display name', tool_key: 'shared', surface_label: 'Desktop', category_tags: ['T1', 'T5'], account_and_tier: 'Pending team choice' },
    { ...profile, id: 'other', tool_key: 'different' },
  ];
  const categories = new Map([['T1', 'Agents inside an editor or IDE'], ['T2', 'Terminal or command-line agents'],
    ['T5', 'Specialized development agents']]);
  const groups = profileGroups(profiles, categories);
  assert.equal(groups.length, 2);
  const headerParts = (className) => groups[0].all().filter((e) => e.className?.split(' ').includes(className)).map((e) => e.textContent);
  assert.deepEqual(headerParts('surface-name'), ['CLI', 'Desktop']);
  assert.deepEqual(headerParts('profile-category'), [
    'T2 · Terminal or command-line agents', 'T1 · Agents inside an editor or IDE / T5 · Specialized development agents',
  ]);
  assert.equal(groups[0].all().filter(e => e.attrs['data-profile']).length, 2);
  assert.ok(groups[0].all().filter(e => e.tag === 'details').every(e => !('open' in e.attrs)));
  assert.match(groups[0].textContent, /Operating systems/);
});

test('all five statuses stay available with a sparse catalog; compact grid labels preserve full detail labels', async () => {
  const { controls } = await import('../../../../dashboard/feature-matrix/controls.mjs');
  const { grid } = await import('../../../../dashboard/feature-matrix/grid.mjs');
  const { STATUSES, STATUS_LABELS, emptyFilters, visibleRows } = await import('../../../../dashboard/feature-matrix/matrix-logic.mjs');
  const { presentationPayload } = await import('./shortlist-fixture.mjs');
  const data = presentationPayload();
  data.catalog.statuses = [];
  const index = buildIndex(data);
  const filters = emptyFilters();
  const select = controls(index, filters, () => {}, () => {}).all().find(e => e.attrs.id === 'fStatus');
  assert.deepEqual(select.children.slice(1).map(e => e.textContent), STATUSES);
  const ctx = { f: filters, sel: {}, preview: true, select() {} };
  const { rows, columns } = visibleRows(index, filters);
  const tree = grid(ctx, index, rows, columns);
  for (const [status, compact] of Object.entries(STATUS_LABELS)) {
    assert.ok(tree.textContent.includes(compact));
    const matching = visibleRows(index, { ...filters, status }).rows.flatMap(r => r.cells.filter(c => c.match));
    assert.ok(matching.length);
    assert.ok(matching.every(c => c.cell.status === status && c.cell.assessment_state !== 'pending'));
    const c = matching[0];
    const f = index.features.find(f => f.id === c.cell.feature_id);
    assert.ok(detail(index, c.profile, f, c.cell, true).textContent.includes(status));
  }
  assert.match(tree.textContent, /Research pending/);
});
