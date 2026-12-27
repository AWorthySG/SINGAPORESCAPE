import { fieldMoves,recovers } from '../data/fieldStudy.js';
import { formatNumber } from '../core/utils.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { GATHER_SKILLS, PICK_SKILLS } from '../game/skillguide.js';
import { CON_TIERS } from '../data/construction.js';
import { OBJECTS } from '../data/objects.js';
import { ORCHID_BY_ITEM } from '../data/orchids.js';
import { optionalModel } from './menuArt.js';
import { menuItemModel, chooseItemModel } from './itemModel.js';
import { showModel, menuModel } from './modelViewer.js';
import { methodKeywords, resourceCatalogue } from '../game/resourceCatalogue.js';
import { extraFindAt } from '../game/extraFinds.js';
import { xpText } from '../game/skillset.js';
import { hunterXpMult } from '../game/culling.js';
import { itemIconSVG, lazyIcon } from '../render/icons.js';
import { portArtSrc } from '../data/portArchitecture.js';
import { catalogueNodeArt } from '../render/sprites.js';
import { mountGallery, originBadges } from './skillGallery.js';
import { nodeOddsHTML, oddsToolKey, recipeOddsHTML, sourceOdds } from './skillOdds.js';
import { dropPercent } from '../game/codex.js';
import { RESOURCE_COUNTRIES, resourceCountries, resourceCountry, resourceCountryTabs, resourcePlaces, resourceSiteArt } from './resourceCountries.js';

const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const page = 36;
const guideLabels = {
  mining: 'Rocks & Auto', woodcutting: 'Trees & Auto', hunter: 'Hunting grounds & Auto',
  diving: 'Reefs & Auto', archaeology: 'Dig sites & Auto', farming: 'Patches & Auto',
  beekeeping: 'Hives', kampong_keeping: 'Pens', agility: 'Courses', thieving: 'Targets',
  orchids: 'Orchid guide', firemaking: 'Logs & fires',
};
const gathering = skill => GATHER_SKILLS.includes(skill) || skill === 'orchids';

// A gem, herb or field find can be earned at many different sites. Match
// countries to the source rather than inferring them from the item name.
function methodCountries(method) {
  if (method.node) return resourceCountries(method.node.key);
  if (method.sites?.length) {
    return RESOURCE_COUNTRIES.filter(country => method.sites.some(site => resourceCountries(site.key).includes(country)));
  }
  return resourceCountries(method.recipe?.stations?.[0]);
}

function methodAt(game, method, country) {
  if (country === 'all' || !method.sites?.length) return method;
  return extraFindAt(game, method, method.sites.find(site => resourceCountries(site.key).includes(country)));
}

export function resourceNavigation(view) {
  const { skill } = view;
  view.showCatalogue ??= gathering(skill) && !['agility', 'thieving'].includes(skill);
  const guide = guideLabels[skill] || (PICK_SKILLS.has(skill) ? 'Sites & Auto' : 'Recipes & guide');
  return `<div class="sg-gallery-nav" role="group" aria-label="Browse ${esc(SKILL_BY_ID[skill].name)}">
    <button type="button" data-life-view="catalogue" aria-pressed="${view.showCatalogue}">Resource catalogue</button>
    <button type="button" data-life-view="guide" aria-pressed="${!view.showCatalogue}">${esc(guide)}</button>
  </div>`;
}

function siteArt(node, country) {
  const id = node?.objIds?.[0];
  return id && resourceSiteArt(id, country, OBJECTS[id]?.type);
}

function harvestArt({ node, recipe }, country) {
  const local = siteArt(node, country);
  if (local) return { src: portArtSrc(local) };
  if (node?.objIds) return catalogueNodeArt(node.key);
  switch (recipe?.kind) {
    case 'farm': return catalogueNodeArt('farm_patch', recipe.output.id);
    case 'orchid': return catalogueNodeArt('orchid_pot');
    case 'pen': case 'hive': return catalogueNodeArt(recipe.stations[0]);
    default: return null;
  }
}

function art(skill, method, size, country, badge = '', tracks = false) {
  const node = harvestArt(method, country);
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

export function showResourceModel(page,game,view) {
  if (!game.camera?.view3d?.portrait) return;
  const header = page.querySelector('.sg-gallery-portrait');
  if (!header) return menuItemModel(page.querySelector('.sgx-item-head'),game,view.id);
  if (CON_TIERS.some(row=>row.furniture===view.id)) {
    const name=header.querySelector('b')?.textContent||'Furniture';
    menuModel(header,game,{type:'furniture',id:view.id,name},
      {tilt:.31,animate:view.id==='heartwood_rocking_chair'||view.id==='moonwood_wayang_stage'});
    return;
  }
  if (!view.catalogueSkill) {
    return menuItemModel(header,game,view.id);
  }
  const row = resourceCatalogue(game,view.catalogueSkill).find(r=>r.id===view.id);
  if (!row) return menuItemModel(header,game,view.id);
  const {node,recipe} = methodAt(game,row.methods[view.method]||row.methods[0],view.country||'all');
  const farm = recipe?.kind==='farm', orchid = recipe?.kind==='orchid';
  const id = farm?'farm_patch':orchid?'orchid_pot':node?.objIds?.[0]||recipe?.stations?.[0];
  const def = OBJECTS[id];
  if (!def) return menuItemModel(header,game,view.id);
  const region=view.country && view.country!=='all'?view.country:resourceCountry(game);
  const work=fieldMoves[def.type];
  const modes = farm||orchid ? [['ready','Mature'],['sprout','Growing'],['empty','Empty']]
    : work ? [['ready','Ready'],['work',work[1]],...(recovers(def)?[['empty',def.type==='tree'?'Stump':'Depleted']]:[])] : null;
  return optionalModel(header,game,button=>chooseItemModel(button,game,view.id,after=>showModel(after,game,{type:'source',name:def.name,id,art:siteArt(node,region),mode:'ready',modes,product:view.id,
    captions:work?{ready:def.name+' · Drag to rotate',work:'Example find · '+row.name,empty:def.name+' · Harvested'}:null,
    kind:orchid?ORCHID_BY_ITEM[recipe.output.id]?.id:null,
    crop:farm?recipe.output.id:null},{
      tilt:.369,animate:!!work||!['tree','rock','forage','garden','farm','orchid','reclaim'].includes(def.type),
      caption:def.name+' · Drag to rotate',
    })),{label:'Inspect source in 3D'});
}

export function resourcePortrait(game, skill, id, index, country = 'all') {
  const row = resourceCatalogue(game, skill).find(r => r.id === id);
  if (!row) return '';
  const selected = row.methods[index] || row.methods[0];
  const method = methodAt(game, selected, country);
  const odds = sourceOdds(game, skill);
  // The normal item page already lists every node and recipe with directions.
  // Include secondary harvests, cache rewards and other independent finds here.
  const extras = row.methods.filter(m => m !== selected && !m.node && (m.bonus || !m.recipe)
    && (country === 'all' || methodCountries(m).includes(country))).map(m => methodAt(game, m, country));
  const places = resourcePlaces(method.node?.key, country);
  return `<div class="sg-gallery-portrait">${art(skill, method, 240, country === 'all' ? resourceCountry(game) : country)}
    <div><b>${esc(row.name)}</b>${gathering(skill) ? originBadges(methodCountries(method)) : ''}
    ${methodText(game, method, odds)}${places.length ? `<span>${esc(places.join(' · '))}</span>` : ''}</div></div>`
    + (extras.length ? `<details class="sg-gallery-extras"><summary>More ways to find this item (${extras.length})</summary>
      ${extras.map(m => `<div>${methodText(game, m, odds)}</div>`).join('')}</details>` : '');
}

function card(game, skill, { row, method, index, locked, found, origins, count, place }, tracks, odds, country) {
  const level = `<span class="sg-gallery-level${locked ? ' locked' : ''}">${locked ? 'Locked · ' : ''}Lv ${formatNumber(method.level)}</span>`;
  return `<button type="button" class="sg-gallery-card" data-item="${row.id}" data-catalogue-skill="${skill}" data-method="${index}">
    ${art(skill, method, 160, country, level, tracks)}
    <b>${found ? '<i class="sg-found" aria-label="Discovered">✓</i> ' : ''}${esc(tracks ? method.source : row.name)}</b>
    ${originBadges(origins, true)}
    <span>${esc(tracks ? row.name : method.source)}${count ? ` · +${count} more` : ''}${place ? `<br>${esc(place)}` : ''}</span>
    ${shared(method) ? `<span class="sg-shared">${method.offerChance ? dropPercent(method.offerChance) + ' chance' : 'Bonus'} · No extra XP</span>` : ''}
    ${locked ? '' : methodOdds(game, method, odds)}
    <strong>${rewardText(method)}</strong></button>`;
}

export function resourceGallery(game, skill, { text = '', filter = 'all', order = 'level', shown, country = 'all' } = {}, all = resourceCatalogue(game, skill)) {
  const level = game.skills.level(skill);
  const regional = gathering(skill);
  if (!regional || !RESOURCE_COUNTRIES.includes(country)) country = 'all';
  const scopes = regional ? ['all', ...RESOURCE_COUNTRIES] : ['all'];
  const counts = Object.fromEntries(scopes.map(id => [id, 0]));
  const tracks = skill === 'hunter' && filter === 'tracks';
  const terms = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = [];
  let discovered = 0, count = 0;
  for (const row of all) {
    const found = game.discovery?.hasItem?.(row.id);
    const words = terms.filter(term => !row.name.toLowerCase().includes(term));
    let methods = tracks ? row.methods.filter(m => m.node?.tracking && !m.bonus) : row.methods;
    if (!methods.length) continue;
    const origins = new Map();
    if (regional) for (const m of methods) origins.set(m, methodCountries(m));
    if (row.id !== 'coins' && (country === 'all' || methods.some(m => origins.get(m).includes(country)))) {
      count++;
      if (found) discovered++;
    }
    if (filter === 'missing' && (found || row.id === 'coins')) continue;
    if (filter === 'main') methods = methods.filter(m => !m.bonus);
    if (filter === 'bonus') methods = methods.filter(m => m.bonus);
    if (words.length) methods = methods.filter(m => {
      const keywords = methodKeywords(m);
      if (words.every(word => keywords.includes(word))) return true;
      if (!regional) return false;
      const matching = origins.get(m).filter(id => {
        const locations = [id, ...resourcePlaces(m.node?.key, id)].join(' ').toLowerCase();
        return words.every(word => keywords.includes(word) || locations.includes(word));
      });
      origins.set(m, matching);
      return matching.length > 0;
    });
    if (!methods.length) continue;
    // Count each item once per country. A Singapore source at the player's
    // level mustn't unlock a higher level source on another map.
    const countries = regional ? RESOURCE_COUNTRIES.filter(id => methods.some(m => origins.get(m).includes(id))) : [];
    for (const scope of scopes) {
      const local = scope === 'all' ? methods : methods.filter(m => origins.get(m).includes(scope));
      if (!local.length) continue;
      const available = local.filter(m => methodAt(game, m, scope).level <= level);
      const locked = !available.length;
      if (filter === 'level' && locked || filter === 'locked' && !locked) continue;
      counts[scope]++;
      if (scope !== country) continue;
      const candidates = locked ? local : available;
      const selected = candidates.find(m => !m.bonus) || candidates[0];
      const method = methodAt(game, selected, country);
      const place = resourcePlaces(method.node?.key, country)[0];
      list.push({ row, method, index: row.methods.indexOf(selected), locked, found, origins: countries, count: local.length - 1, place });
    }
  }
  list.sort((a, b) => (order === 'name' ? 0 : order === 'xp'
    ? b.method.xp - a.method.xp : a.method.level - b.method.level || Number(!!a.method.bonus) - Number(!!b.method.bonus))
    || (tracks ? a.method.source.localeCompare(b.method.source) : a.row.name.localeCompare(b.row.name)));
  const odds = sourceOdds(game, skill);
  const region = country === 'all' ? resourceCountry(game) : country;
  const cards = list.slice(0, shown || page).map(item => card(game, skill, item, tracks, odds, region));
  const left = list.length - cards.length;
  return (regional ? resourceCountryTabs(country, counts) : '')
    + `<div class="sg-gallery-count" role="status"><b>${cards.length} of ${list.length} shown</b>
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
  if (gathering(skill)) {
    const here = resourceCountry(game);
    view.country ??= rows.some(row => row.methods.some(m => methodCountries(m).includes(here))) ? here : 'all';
  }
  if (rows.some(row => row.methods.some(m => m.bonus))) Object.assign(filters, { main: 'Main yields', bonus: 'Bonus finds' });
  mountGallery(ui, body, view, {
    label: 'Resource catalogue', searchBy: gathering(skill) ? 'Item, source, place or tool' : 'Item or ingredient',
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
