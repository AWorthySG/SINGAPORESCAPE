import { mountGallery, originBadges } from './skillGallery.js';
import { RESOURCE_COUNTRIES, resourceCountries, resourceCountry, resourceCountryTabs, resourcePlaces } from './resourceCountries.js';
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
// Use the same single-catch award as the tackle picker. Temporary XP
// multipliers and extra fish are separate from the reward per specimen.
export function speciesXp(game, def, fish) {
  const base = fishCatchXp(game, def, fish);
  return game.skills.xpAtLevel?.('fishing', base, 'resource') ?? base;
}

export function fishNavigation(view) {
  return `<div class="sg-gallery-nav" role="group" aria-label="Browse Fishing">
    <button type="button" data-fish-view="species" aria-pressed="${!view.waters}">Fish catalogue</button>
    <button type="button" data-fish-view="waters" aria-pressed="${!!view.waters}">Waters &amp; Auto</button>
    <button type="button" data-fishing-tackle="1">Bait &amp; lures</button>
  </div>`;
}

const fishWater = fish => [...new Set(fish.waters.map(w => w.water))];
const locations = fish => RESOURCE_COUNTRIES.filter(id => fish.waters.some(w => resourceCountries(w.key).includes(id)));

// The catalogue stores waters in unlock order. Recompute the displayed
// level and catch from the first eligible water on the selected map.
function fishAt(fish, waters) {
  const { key, level } = waters[0];
  const catchData = OBJECTS[key].catches.find(c => c.id === fish.id);
  return { ...fish, waters, level, catch: catchData || fish.catch };
}
const art = (fish, size, label = '') =>
  `<span class="sg-gallery-art" data-habitat="${fish.waters[0].water}">${lazyIcon(itemIconSVG(fish.id, size))}${label}</span>`;

export function fishPortrait(fish, game, country = 'all') {
  const origins = locations(fish);
  const local = fish.waters.filter(w => resourceCountries(w.key).includes(country));
  if (local.length) fish = fishAt(fish, local);
  const record = game.lifePlay?.album?.[fish.id];
  const xp = speciesXp(game, OBJECTS[fish.waters[0].key], fish.catch);
  const bonus = fish.catch.night ? game.isNight?.() ? ' · Night bonus included' : ` · +${Math.round((NIGHT_TREE_BONUS - 1) * 100)}% at night` : '';
  const best = record ? `${formatNumber(record.count)} caught · Heaviest ${record.grams < 1000 ? record.grams + ' g' : (record.grams / 1000).toLocaleString('en-GB') + ' kg'} · ${record.cm.toFixed(1)} cm` : 'No catches recorded yet';
  return `<div class="sg-gallery-portrait">${art(fish, 240)}
    <div><b>${esc(fish.name)}</b>${originBadges(origins)}
    <span>Fishing Lv ${formatNumber(fish.level)} · ${fishWater(fish).map(h => habitats[h]).join(' / ')}</span>
    <strong>${xpText(xp)} XP per fish${bonus}</strong><span>${best}</span></div></div>`;
}

export function fishGallery(game, { text = '', filter = 'all', order = 'level', country = 'all' } = {}) {
  const all = fishCatalogue(), album = game.lifePlay?.album || {};
  const level = game.skills.level('fishing');
  const terms = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!RESOURCE_COUNTRIES.includes(country)) country = 'all';
  const scopes = ['all', ...RESOURCE_COUNTRIES];
  const counts = Object.fromEntries(scopes.map(scope => [scope, 0]));
  let caught = 0, total = 0;
  const list = [];
  for (const fish of all) {
    const record = album[fish.id], origins = locations(fish);
    if (country === 'all' || origins.includes(country)) {
      total++;
      if (record?.count) caught++;
    }
    if (filter === 'caught' && !record || filter === 'missing' && record) continue;
    for (const scope of scopes) {
      if (scope !== 'all' && !origins.includes(scope)) continue;
      const waters = fish.waters.filter(w => {
        if (habitats[filter] && w.water !== filter) return false;
        const countries = resourceCountries(w.key);
        if (scope !== 'all' && !countries.includes(scope)) return false;
        if (!terms.length) return true;
        const places = (scope === 'all' ? countries : [scope]).flatMap(id =>
          [id, ...(id === 'Singapore' ? [w.name] : resourcePlaces(w.key, id))]);
        const words = [fish.name, w.water, ...places, ...w.rigs.map(r => TACKLE[r.id].name)].join(' ').toLowerCase();
        return terms.every(term => words.includes(term));
      });
      if (!waters.length) continue;
      const locked = waters[0].level > level;
      if (filter === 'level' && locked || filter === 'locked' && !locked) continue;
      counts[scope]++;
      if (scope !== country) continue;
      const local = fishAt(fish, waters);
      const xp = speciesXp(game, OBJECTS[waters[0].key], local.catch);
      const place = resourcePlaces(waters[0].key, country)[0];
      list.push({ fish: local, xp, record, locked, waters: fishWater(local), origins, place });
    }
  }
  if (order === 'level') list.sort((a, b) => a.fish.level - b.fish.level || a.fish.name.localeCompare(b.fish.name));
  if (order === 'name') list.sort((a, b) => a.fish.name.localeCompare(b.fish.name));
  if (order === 'xp') list.sort((a, b) => b.xp - a.xp);
  const cards = list.map(({ fish, xp, record, locked, waters, origins, place }) => {
    const status = record ? `<span class="sg-gallery-caught">${record.trophy ? '★ Trophy' : '✓ Caught'}</span>` : '';
    const badge = `<span class="sg-gallery-level${locked ? ' locked' : ''}">${locked ? 'Locked · ' : ''}Lv ${formatNumber(fish.level)}</span>`;
    return `<button type="button" class="sg-gallery-card" data-item="${fish.id}">
      ${art(fish, 160, badge + status)}
      <b>${esc(fish.name)}</b>${originBadges(origins, true)}
      <span>${waters.map(h => habitats[h]).join(' / ')}${place ? `<br>${esc(place)}` : ''}</span>
      <strong>${xpText(xp)} XP${fish.catch.night && game.isNight?.() ? ' · Night' : ''}</strong></button>`;
  });
  return resourceCountryTabs(country, counts)
    + `<div class="sg-gallery-count" role="status"><b>${list.length} species shown</b>
    <span>${caught} / ${total} caught</span></div>`
    + (cards.length ? `<div class="sg-gallery-grid">${cards.join('')}</div>`
      : '<div class="sg-gallery-empty">No fish match these filters. <button type="button" data-reset-gallery>Show all fish</button></div>');
}

export function mountFishGallery(ui, body, view) {
  const game = ui.game;
  view.country ??= resourceCountry(game);
  mountGallery(ui, body, view, {
    label: 'Fish catalogue', searchBy: 'Fish, water or tackle', plural: 'species', filters,
    render: state => fishGallery(game, state),
    snapshot: () => fishCatalogue().map(f => {
      const record = game.lifePlay?.album?.[f.id];
      return record?.trophy ? 2 : record ? 1 : 0;
    }).join(''),
  });
}
