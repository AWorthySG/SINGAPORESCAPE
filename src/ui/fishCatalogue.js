import { fishCatalogue } from '../game/skillguide.js';
import { fishCatchXp, NIGHT_TREE_BONUS } from '../game/skilling.js';
import { xpText } from '../game/skillset.js';
import { TACKLE } from '../data/fishingWaters.js';
import { OBJECTS } from '../data/objects.js';
import { itemIconSVG, lazyIcon } from '../render/icons.js';
import { formatNumber } from '../core/utils.js';

const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const habitats = { freshwater: 'Freshwater', brackish: 'Brackish', saltwater: 'Saltwater' };
const filters = { all: 'All fish', level: 'At my level', locked: 'Locked', caught: 'Caught', missing: 'Uncaught', ...habitats };
const orders = { level: 'By level', name: 'A to Z', xp: 'Highest XP' };
const options = (items, current) => Object.entries(items).map(([id, label]) =>
  `<option value="${id}"${id === current ? ' selected' : ''}>${label}</option>`).join('');

// Use the same single-catch award as the tackle picker. Temporary XP
// multipliers and extra fish are separate from the reward per specimen.
export function speciesXp(game, def, fish) {
  const base = fishCatchXp(game, def, fish);
  return game.skills.xpAtLevel?.('fishing', base, 'resource') ?? base;
}

export function fishNavigation(view) {
  return `<div class="sg-fish-nav" role="group" aria-label="Browse Fishing">
    <button type="button" data-fish-view="species" aria-pressed="${!view.waters}">Fish catalogue</button>
    <button type="button" data-fish-view="waters" aria-pressed="${!!view.waters}">Waters &amp; Auto</button>
    <button type="button" data-fishing-tackle="1">Bait &amp; lures</button>
  </div>`;
}

const fishWater = fish => [...new Set(fish.waters.map(w => w.water))];
const art = (fish, size, label = '') =>
  `<span class="sg-fish-art" data-habitat="${fish.waters[0].water}">${lazyIcon(itemIconSVG(fish.id, size))}${label}</span>`;

export function fishPortrait(fish, game) {
  const record = game.lifePlay?.album?.[fish.id];
  const xp = speciesXp(game, OBJECTS[fish.waters[0].key], fish.catch);
  const bonus = fish.catch.night ? game.isNight?.() ? ' · Night bonus included' : ` · +${Math.round((NIGHT_TREE_BONUS - 1) * 100)}% at night` : '';
  const best = record ? `${formatNumber(record.count)} caught · Heaviest ${record.grams < 1000 ? record.grams + ' g' : (record.grams / 1000).toLocaleString('en-GB') + ' kg'} · ${record.cm.toFixed(1)} cm` : 'No catches recorded yet';
  return `<div class="sg-fish-portrait">${art(fish, 240)}
    <div><b>${esc(fish.name)}</b>
    <span>Fishing Lv ${formatNumber(fish.level)} · ${fishWater(fish).map(h => habitats[h]).join(' / ')}</span>
    <strong>${xpText(xp)} XP per fish${bonus}</strong><span>${best}</span></div></div>`;
}

export function fishGallery(game, { text = '', filter = 'all', order = 'level' } = {}) {
  const all = fishCatalogue(), album = game.lifePlay?.album || {};
  const level = game.skills.level('fishing');
  const terms = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const caught = all.filter(f => album[f.id]?.count).length;
  const list = [];
  for (const fish of all) {
    const record = album[fish.id], locked = fish.level > level;
    if (filter === 'level' && locked || filter === 'locked' && !locked) continue;
    if (filter === 'caught' && !record || filter === 'missing' && record) continue;
    const waters = fishWater(fish);
    if (habitats[filter] && !waters.includes(filter)) continue;
    if (terms.length) {
      const words = [fish.name, ...waters, ...fish.waters.flatMap(w => [w.name, ...w.rigs.map(r => TACKLE[r.id].name)])].join(' ').toLowerCase();
      if (!terms.every(term => words.includes(term))) continue;
    }
    const xp = speciesXp(game, OBJECTS[fish.waters[0].key], fish.catch);
    list.push({ fish, xp, record, locked, waters });
  }
  if (order === 'name') list.sort((a, b) => a.fish.name.localeCompare(b.fish.name));
  if (order === 'xp') list.sort((a, b) => b.xp - a.xp);
  const cards = list.map(({ fish, xp, record, locked, waters }) => {
    const status = record ? `<span class="sg-fish-caught">${record.trophy ? '★ Trophy' : '✓ Caught'}</span>` : '';
    const badge = `<span class="sg-fish-level${locked ? ' locked' : ''}">${locked ? 'Locked · ' : ''}Lv ${formatNumber(fish.level)}</span>`;
    return `<button type="button" class="sg-fish-card" data-item="${fish.id}">
      ${art(fish, 160, badge + status)}
      <b>${esc(fish.name)}</b><span>${waters.map(h => habitats[h]).join(' / ')}</span>
      <strong>${xpText(xp)} XP${fish.catch.night && game.isNight?.() ? ' · Night' : ''}</strong></button>`;
  });
  return `<div class="sg-fish-count" role="status"><b>${list.length} species shown</b>
    <span>${caught} / ${all.length} caught</span></div>`
    + (cards.length ? `<div class="sg-fish-grid">${cards.join('')}</div>`
      : '<div class="sg-fish-empty">No fish match these filters. <button type="button" data-reset-fish>Show all fish</button></div>');
}

export function mountFishGallery(ui, body, view) {
  const game = ui.game, state = view.catalogue ||= { text: '', filter: 'all', order: 'level' };
  body.insertAdjacentHTML('beforeend', `<section class="sg-fish-catalogue" aria-label="Fish catalogue">
    <div class="sg-fish-controls">
      <input type="search" aria-label="Search by fish, water or tackle" placeholder="Fish, water or tackle…" value="${esc(state.text)}">
      <select aria-label="Filter species">${options(filters, state.filter)}</select>
      <select aria-label="Sort species">${options(orders, state.order)}</select>
    </div>
    <div data-fish-results>${fishGallery(game, state)}</div></section>`);
  const panel = body.querySelector('.sg-fish-catalogue');
  const search = panel.querySelector('input'), [filter, order] = panel.querySelectorAll('select');
  const results = panel.querySelector('[data-fish-results]');
  const redraw = () => {
    const active = body.ownerDocument.activeElement;
    const focused = results.contains(active) && active.dataset.item;
    results.innerHTML = fishGallery(game, state);
    if (focused) (results.querySelector(`[data-item="${focused}"]`) || filter).focus({ preventScroll: true });
  };
  search.addEventListener('input', () => { state.text = search.value; redraw(); });
  filter.addEventListener('change', () => { state.filter = filter.value; redraw(); });
  order.addEventListener('change', () => { state.order = order.value; redraw(); });
  results.addEventListener('click', e => {
    if (!e.target.closest('[data-reset-fish]')) return;
    state.text = search.value = '';
    state.filter = filter.value = 'all';
    redraw();
    search.focus();
  });
  // Auto fishing continues behind the guide. Only a new record status,
  // level, XP multiplier or night change needs to refresh the cards.
  const snapshot = () => [game.skills.level('fishing'), game.skills.xpAtLevel?.('fishing', 1, 'resource'),
    game.isNight?.(), ...fishCatalogue().map(f => {
      const record = game.lifePlay?.album?.[f.id];
      return record?.trophy ? 2 : record ? 1 : 0;
    })].join('|');
  let previous = snapshot();
  ui.modal.syncLifeAuto = () => {
    if (!body.contains(panel)) return;
    const current = snapshot();
    if (current !== previous) { previous = current; redraw(); }
  };
}
