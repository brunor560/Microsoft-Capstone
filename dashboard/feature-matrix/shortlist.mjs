import { h, clear } from './dom.mjs';
import { accountScope, profileCategoryLabel, surfaceName } from './profile-scope.mjs';
import { profileScope, toolName } from './tool-brand.mjs';
import { badge } from './views.mjs';

import { groupOrder, shortlistRows } from './shortlist-logic.mjs';
export { shortlistRows } from './shortlist-logic.mjs';

function checklist(title, sections, selected, onChange, { searchable = false, defaultLabel = '' } = {}) {
  const summary = h('summary', { class: 'btn' });
  const choices = sections.map(({ label, items }) => ({
    label,
    options: items.map(({ id, name }) => ({
      name,
      el: h('label', {}, h('input', { type: 'checkbox', value: id, checked: selected.has(id), onchange: (event) => {
        if (event.target.checked) selected.add(id);
        else selected.delete(id);
        updateLabel();
        onChange();
      } }), ' ', name),
    })),
  }));
  const sectionsEl = choices.map(({ label, options }) =>
    h('fieldset', {}, h('legend', {}, label), options.map(({ el }) => el)));
  function updateLabel() {
    summary.textContent = title + (selected.size ? ' (' + selected.size + ')' : defaultLabel);
  }
  updateLabel();
  const picker = h('details', { class: 'shortlist-picker', onkeydown: (event) => {
    if (event.key === 'Escape') { picker.open = false; summary.focus(); }
  } }, summary,
    searchable ? h('input', { type: 'search', placeholder: 'Search features', 'aria-label': 'Search required features',
      oninput: (event) => {
        const query = event.target.value.trim().toLowerCase();
        choices.forEach(({ label, options }, index) => {
          options.forEach(({ name, el }) => { el.hidden = !(label + ' ' + name).toLowerCase().includes(query); });
          sectionsEl[index].hidden = options.every(({ el }) => el.hidden);
        });
      } }) : null,
    sectionsEl.length ? sectionsEl : h('p', { class: 'small' }, 'Tier eligibility has yet to be recorded in this dataset.'));
  return picker;
}

export function shortlist(ix, onEvidence, state, onChange, cellUrl) {
  const tierKeys = state.tiers;
  const featureIds = state.features;
  const changed = () => { state.sort = sort.value; onChange(); draw(); };
  const results = h('div');
  const selected = h('p', { class: 'small' });
  const count = h('p', { class: 'count', role: 'status' });
  const sort = h('select', { 'aria-label': 'Sort candidates', onchange: changed },
    h('option', { value: 'group' }, 'Feature status'), h('option', { value: 'name' }, 'Tool name'));
  const profileSections = [...new Set(ix.profiles.map((p) => p.tool))].map((tool) => ({
    label: tool, items: ix.profiles.filter((p) => p.tool === tool).map((profile) => ({
      id: profile.id, name: surfaceName(profile) + ' · ' + profileCategoryLabel(profile, ix.categories) + ' · ' + profile.id,
    })),
  }));
  const featureSections = ix.areas.map((area) => ({
    label: area, items: ix.features.filter((feature) => feature.area === area)
      .map((feature) => ({ id: feature.id, name: feature.id + ' ' + feature.name })),
  }));

  function resultCard(row) {
    const { profile, requirements } = row;
    const first = requirements[0];
    return h('details', { class: 'card shortlist-result', 'data-tool-brand': profile.tool_key },
      h('summary', {},
        h('span', { class: 'shortlist-result-head' }, h('strong', {}, toolName(profile)), badge(first.label)),
        profileScope(profile, ix.categories),
        h('span', { class: 'small shortlist-reason' }, first.feature.name, first.reason && ' · ' + first.reason)),
      h('p', { class: 'small' }, 'Account and tier scope · ', accountScope(profile) || 'Not recorded'),
      h('ul', {}, requirements.map(({ feature, label, reason }) =>
        h('li', {}, h('strong', {}, feature.name), ' · ', label.text, '. ', reason, ' ',
          h('a', { class: 'btn', href: cellUrl(profile.id, feature.id), 'data-profile': profile.id, 'data-feature': feature.id, onclick: (event) => {
            if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
              event.preventDefault(); onEvidence(profile.id, feature.id);
            }
          } }, 'View matrix cell')))));
  }

  function draw() {
    const chosenFeatures = ix.features.filter((feature) => featureIds.has(feature.id));
    selected.textContent = chosenFeatures.length
      ? 'Required · ' + chosenFeatures.map((feature) => feature.name).join(' · ')
      : 'Select at least one required feature to compare profiles.';
    const rows = shortlistRows(ix, tierKeys, featureIds, state.sort);
    const total = tierKeys.size ? ix.profiles.filter((profile) => tierKeys.has(profile.id)).length : ix.profiles.length;
    count.textContent = chosenFeatures.length
      ? rows.length + ' of ' + total + ' profiles on the shortlist'
      : '';
    clear(results);
    if (chosenFeatures.length && !rows.length) results.append(h('p', {}, total
      ? 'Every selected profile has an unavailable or not established feature.'
      : 'No profiles match the selected profile filter.'));
    if (state.sort === 'name') results.append(...rows.map(resultCard));
    else for (const [rank, status] of groupOrder.entries()) {
      const matches = rows.filter((row) => row.rank === rank);
      if (matches.length) results.append(h('section', {}, h('h3', {}, status), matches.map(resultCard)));
    }
  }

  const panel = h('div', {},
    h('section', { class: 'card', 'aria-label': 'Client requirements' },
      h('h2', {}, 'Client requirements'),
      h('p', { class: 'small' }, 'Profiles are excluded when any required feature is unavailable or not established. The feature that requires the most setup or implementation determines each profile’s status group.'),
      h('div', { class: 'shortlist-filters' },
        checklist('Tool profiles', profileSections, tierKeys, changed, { defaultLabel: ' · All profiles' }),
        checklist('Required features', featureSections, featureIds, changed, { searchable: true }),
        h('label', {}, 'Sort ', sort)),
      selected),
    count, results);
  sort.value = state.sort;
  draw();
  return panel;
}
