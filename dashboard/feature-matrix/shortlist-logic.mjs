import { cellLabel } from './matrix-logic.mjs';
import { scopeWording } from './profile-scope.mjs';

export const groupOrder = ['Built in', 'Configuration or extension required', 'Custom implementation required', 'Research pending'];
const excludedStatuses = new Set(['Unavailable', 'Not established from documentation']);

function requirementFinding(ix, profile, feature, cell, label) {
  const statusRank = groupOrder.indexOf(label.text);
  const rank = statusRank === -1 ? groupOrder.length - 1 : statusRank;
  if (label.tone === 'pending') {
    return { feature, label, rank, reason: 'A matrix finding is still pending for this feature.' };
  }
  const refs = cell.evidence_refs || [];
  const quotationsMatched = refs.length && refs.every((id) => ix.evidence.get(id)?.quotation_matched === true);
  const review = cell.review;
  const notes = [cell.supported_scope, ...(cell.unsupported_scope || []).map((s) => 'Unsupported: ' + s),
    ...(cell.unestablished_scope || []).map((s) => 'Not established: ' + s), cell.gap_reason,
    cell.required_setup && 'Required setup: ' + scopeWording(profile, cell.required_setup),
    ...(cell.constraints || []).map((s) => 'Constraint: ' + scopeWording(profile, s)),
    !quotationsMatched && 'Supporting quotations are missing or not matched to their sources.',
    review && (review.stale || review.decision !== 'agree' || !review.independent)
      && 'The review is stale, disputed or not independent.'];
  return { feature, label, rank, reason: notes.filter(Boolean).join(' ') };
}

export function shortlistRows(ix, tierKeys, featureIds, sort = 'group') {
  const features = ix.features.filter((feature) => featureIds.has(feature.id));
  if (!features.length) return [];
  const rows = [];
  for (const profile of ix.profiles) {
    if (tierKeys.size && !tierKeys.has(profile.id)) continue;
    const findings = features.map((feature) => {
      const cell = ix.cells.get(profile.id + '/' + feature.id);
      return { feature, cell, label: cellLabel(cell, false) };
    });
    if (findings.some(({ label }) => excludedStatuses.has(label.text))) continue;
    const requirements = findings.map(({ feature, cell, label }) => requirementFinding(ix, profile, feature, cell, label))
      .sort((a, b) => b.rank - a.rank);
    rows.push({ profile, requirements, rank: requirements[0].rank });
  }
  return rows.sort((a, b) => (sort === 'group' ? a.rank - b.rank : 0)
    || a.profile.tool.localeCompare(b.profile.tool) || a.profile.id.localeCompare(b.profile.id));
}

export function readShortlist(search) {
  const params = new URLSearchParams(search);
  return { tiers: new Set(params.getAll('tier')), features: new Set(params.getAll('required')),
    sort: params.get('sort') === 'name' ? 'name' : 'group' };
}

export function writeShortlist(params, state) {
  params.delete('tier'); params.delete('required'); params.delete('sort');
  for (const id of state.tiers) params.append('tier', id);
  for (const id of state.features) params.append('required', id);
  if (state.sort === 'name') params.set('sort', 'name');
  return params;
}
