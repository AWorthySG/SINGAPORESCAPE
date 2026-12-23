import { formatNumber } from '../core/utils.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { GATHER_SKILLS, PICK_SKILLS } from '../game/skillguide.js';
import { methodKeywords, resourceCatalogue } from '../game/resourceCatalogue.js';
import { xpText } from '../game/skillset.js';
import { hunterXpMult } from '../game/culling.js';
import { itemIconSVG, lazyIcon } from '../render/icons.js';
import { catalogueNodeArt } from '../render/sprites.js';
import { mountGallery } from './skillGallery.js';
import { nodeOddsHTML, oddsToolKey, recipeOddsHTML, sourceOdds } from './skillOdds.js';
import { dropPercent } from '../game/codex.js';

const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const page = 36;
const guideLabels = {
  mining: 'Rocks & Auto', woodcutting: 'Trees & Auto', hunter: 'Hunting grounds & Auto',
  diving: 'Reefs & Auto', archaeology: 'Dig sites & Auto', farming: 'Patches & Auto',
  beekeeping: 'Hives', kampong_keeping: 'Pens', agility: 'Courses', thieving: 'Targets',
  orchids: 'Orchid guide', firemaking: 'Logs & fires',
};
const gathering = skill => GATHER_SKILLS.includes(skill) || skill === 'orchids';

export function resourceNavigation(view) {
  const { skill } = view;
  view.showCatalogue ??= gathering(skill) && !['agility', 'thieving'].includes(skill);
  const guide = guideLabels[skill] || (PICK_SKILLS.has(skill) ? 'Sites & Auto' : 'Recipes & guide');
  return `<div class="sg-gallery-nav" role="group" aria-label="Browse ${esc(SKILL_BY_ID[skill].name)}">
    <button type="button" data-life-view="catalogue" aria-pressed="${view.showCatalogue}">Resource catalogue</button>
    <button type="button" data-life-view="guide" aria-pressed="${!view.showCatalogue}">${esc(guide)}</button>
  </div>`;
}

function harvestArt({ node, recipe }) {
  if (node?.objIds) return catalogueNodeArt(node.key);
  switch (recipe?.kind) {
    case 'farm': return catalogueNodeArt('farm_patch', recipe.output.id);
    case 'orchid': return catalogueNodeArt('orchid_pot');
    case 'pen': case 'hive': return catalogueNodeArt(recipe.stations[0]);
    default: return null;
  }
}

function art(skill, method, size, badge = '', tracks = false) {
  const node = harvestArt(method);
  if (tracks && node) {
    return `<span class="sg-gallery-art" data-resource="hunter">
      <img loading="lazy" decoding="async" width="${size}" height="${size}" src="${esc(node.src)}" alt="">
      ${lazyIcon(itemIconSVG(method.id, 70, 'sg-node-art'))}${badge}</span>`;
  }
  const spot = node ? `<img class="sg-node-art" loading="lazy" decoding="async" alt="" src="${esc(node.src)}"
    ${node.tint ? `style="filter:${esc(node.tint)}"` : ''}>` : '';
  return `<span class="sg-gallery-art" data-resource="${skill}">
    ${lazyIcon(itemIconSVG(method.id, size))}${spot}${badge}</span>`;
}

// A source may pay once for a whole bundle, or pay nothing extra for an
// incidental find. Show its unit even on the smallest card.
function rewardText(method) {
  return `${method.extra ? '+' : ''}${xpText(method.xp)} XP ${method.unit}`;
}
const shared = m => m.bonus && !m.extra && (m.node || m.recipe);

// A whole tree awards logs, not a whole tree's worth of incidental nests.
function methodOdds(game, m, odds) {
  if (m.bonus) return '';
  return m.node ? nodeOddsHTML(m.node, odds) : recipeOddsHTML(game, m.recipe);
}

function methodText(game, m, odds) {
  return `<span>Lv ${formatNumber(m.level)} · ${esc(m.source)}</span>
    ${m.offerChance ? `<span>${dropPercent(m.offerChance)} chance per search</span>` : ''}
    ${methodOdds(game, m, odds)}
    <strong>${rewardText(m)}</strong>${shared(m) ? '<span>Bonus item · No extra XP</span>' : ''}
    ${m.note ? `<span>${esc(m.note)}</span>` : ''}`;
}

export function resourcePortrait(game, skill, id, index) {
  const row = resourceCatalogue(game, skill).find(r => r.id === id);
  if (!row) return '';
  const method = row.methods[index] || row.methods[0];
  const odds = sourceOdds(game, skill);
  // The normal item page already lists every node and recipe with directions.
  // Include secondary harvests, cache rewards and other independent finds here.
  const extras = row.methods.filter(m => m !== method && !m.node && (m.bonus || !m.recipe));
  return `<div class="sg-gallery-portrait">${art(skill, method, 240)}
    <div><b>${esc(row.name)}</b>${methodText(game, method, odds)}</div></div>`
    + (extras.length ? `<details class="sg-gallery-extras"><summary>More ways to find this item (${extras.length})</summary>
      ${extras.map(m => `<div>${methodText(game, m, odds)}</div>`).join('')}</details>` : '');
}

function card(game, skill, { row, method, locked, found }, tracks, odds) {
  const level = `<span class="sg-gallery-level${locked ? ' locked' : ''}">${locked ? 'Locked · ' : ''}Lv ${formatNumber(method.level)}</span>`;
  const count = row.methods.length - 1;
  return `<button type="button" class="sg-gallery-card" data-item="${row.id}" data-catalogue-skill="${skill}" data-method="${row.methods.indexOf(method)}">
    ${art(skill, method, 160, level, tracks)}
    <b>${found ? '<i class="sg-found" aria-label="Discovered">✓</i> ' : ''}${esc(tracks ? method.source : row.name)}</b>
    <span>${esc(tracks ? row.name : method.source)}${count ? ` · +${count} more` : ''}</span>
    ${shared(method) ? `<span class="sg-shared">${method.offerChance ? dropPercent(method.offerChance) + ' chance' : 'Bonus'} · No extra XP</span>` : ''}
    ${locked ? '' : methodOdds(game, method, odds)}
    <strong>${rewardText(method)}</strong></button>`;
}

export function resourceGallery(game, skill, { text = '', filter = 'all', order = 'level', shown } = {}, all = resourceCatalogue(game, skill)) {
  const level = game.skills.level(skill);
  const tracks = skill === 'hunter' && filter === 'tracks';
  if (tracks) all = all.filter(row => row.methods.some(m => m.node?.tracking && !m.bonus));
  const terms = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = [];
  let discovered = 0;
  for (const row of all) {
    const found = game.discovery?.hasItem?.(row.id);
    if (found && row.id !== 'coins') discovered++;
    if (filter === 'missing' && (found || row.id === 'coins')) continue;
    const words = terms.filter(term => !row.name.toLowerCase().includes(term));
    let methods = row.methods;
    if (filter === 'main') methods = methods.filter(m => !m.bonus);
    if (tracks) methods = methods.filter(m => m.node?.tracking && !m.bonus);
    if (filter === 'bonus') methods = methods.filter(m => m.bonus);
    if (words.length) methods = methods.filter(m => words.every(word => methodKeywords(m).includes(word)));
    if (!methods.length) continue;
    // Prefer a direct source at the player's level. A locked gem rock
    // mustn't hide the same gem already available from an ordinary rock.
    const available = methods.filter(m => m.level <= level);
    const locked = !available.length;
    if (filter === 'level' && locked || filter === 'locked' && !locked) continue;
    if (!locked) methods = available;
    const method = methods.find(m => !m.bonus) || methods[0];
    list.push({ row, method, locked, found });
  }
  list.sort((a, b) => (order === 'name' ? 0 : order === 'xp'
    ? b.method.xp - a.method.xp : a.method.level - b.method.level || Number(!!a.method.bonus) - Number(!!b.method.bonus))
    || (tracks ? a.method.source.localeCompare(b.method.source) : a.row.name.localeCompare(b.row.name)));
  const odds = sourceOdds(game, skill);
  const cards = list.slice(0, shown || page).map(item => card(game, skill, item, tracks, odds));
  const left = list.length - cards.length;
  const count = all.filter(row => row.id !== 'coins').length;
  return `<div class="sg-gallery-count" role="status"><b>${cards.length} of ${list.length} shown</b>
    <span>${discovered} / ${count} discovered</span></div>`
    + (cards.length ? `<div class="sg-gallery-grid">${cards.join('')}</div>`
      : '<div class="sg-gallery-empty">No matches. <button type="button" data-reset-gallery>Show all resources</button></div>')
    + (left ? `<button type="button" class="cx-more sgx-more" data-gallery-more="${page}">Show more (${left} left)</button>` : '');
}

export function mountResourceGallery(ui, body, view) {
  const { game } = ui, { skill } = view;
  const filters = { all: 'All resources', level: 'At my level', locked: 'Locked', missing: 'Undiscovered' };
  if (skill === 'hunter') filters.tracks = 'Wildlife tracks';
  let rows = resourceCatalogue(game, skill);
  if (rows.some(row => row.methods.some(m => m.bonus))) Object.assign(filters, { main: 'Main yields', bonus: 'Bonus finds' });
  mountGallery(ui, body, view, {
    label: 'Resource catalogue', searchBy: gathering(skill) ? 'Item, source or tool' : 'Item or ingredient',
    plural: 'resources', filters,
    hint: 'XP includes quiz bonuses. Golden Hours, rested XP, streaks and Focus apply separately.',
    // Searching and paging a large workshop should only filter its rows.
    render: (state, changed) => {
      if (changed) rows = resourceCatalogue(game, skill);
      return resourceGallery(game, skill, state, rows);
    },
    snapshot: () => [game.discovery?.items?.size, game.jobClass, oddsToolKey(game, skill), skill === 'hunter' && hunterXpMult(game),
      skill === 'hunter' && game.inventory?.count?.('hunter_bait') > 0].join('|'),
  });
}
