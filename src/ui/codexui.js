// The Monster Codex window: browse every monster and boss, filter and sort
// them, and open an entry for the full story (art, stats, matchups, where it
// lives, drops, a boss's signature move). The facts come from src/game/codex.js;
// this file only turns them into HTML and wires the controls. ui.js just opens
// it: from the Bestiary button, by right-clicking a monster in the world, and
// by tapping the portrait on the battle bar.
//
// The list is drawn a page at a time ("Show more"), never all ~600 rows at
// once, so it stays quick on phones. The page-building functions return plain
// strings, so the tests can render them without a DOM.
import { clearGameTimer, setGameTimeout } from '../core/loop-controller.js';
import { partInfo } from '../game/bossPartInfo.js';
import { menuModel } from './modelViewer.js';
import { SUMMIT_PHASES } from '../data/summitCombat.js';
import { knownBossMove } from '../game/bosspractice.js';
import { bossAnatomy } from '../data/bossAnatomy.js';
import { bossPartBonuses } from '../data/bossPartBonuses.js';
import { ARMOUR, WEAPON, SOURCE, PART_COSTS, PIERCE, BLOW_REDUCTION, FOLLOW_MS, FOLLOW_BOOST, breakPair } from '../game/bossPartRules.js';
import { goToBoss } from '../game/bossfinder.js';
import { openBossPractice } from './bosspracticeui.js';
import { gearCompareButtonHTML, openGearComparison } from './gearcompareui.js';
import { signatureAbilitiesHTML } from './signatureui.js';
import { getNpc, rankOf } from '../data/npcs.js';
import { OVERSEAS_CREATURES } from '../data/overseasCreatures.js';
import { regionalMonster } from '../game/regionalLevels.js';
import { gearSignature, getItem, wearLevel } from '../data/items.js';
import { RACES, raceOf } from '../data/races.js';
import { formatNumber } from '../core/utils.js';
import { itemIconSVG, playIconHTML, mechIcon } from '../render/icons.js';
import { portraitFor } from '../render/sprites.js';
import { worldCreatureScale } from '../render/creatureanim.js';
import { rankBadgeHTML } from '../render/rankart.js';
import { cutoutPortrait, hasWhiteMatte, loadCutoutPortraits } from '../render/worldcutout.js';
import {
  CODEX_IDS, TYPE_FILTERS, SORTS, CHAMPION_STYLE_NAME, codexList, codexEntry, codexProgress, codexRegions, codexHabitats,
  isDiscovered, killsOf, championCapable, chanceText, dropPercent, nearestSpawn, codexRegion,
} from '../game/codex.js';
import { isHarmless, cullHunterBase, masteryProgress, masterySummary, earnedTitles, setTitle, MASTERY_TIERS, RACE_MASTERY_CAP, raceMastery } from '../game/culling.js';
import { codexSwitchHTML, renderCompendium, defaultCompendiumState } from './compendiumui.js';
import { renderEncyclopedia, ENCY_VIEWS } from './encyclopediaui.js';
import { creatureFlavour } from '../data/flavour.js';
import { districtArtwork } from '../data/districtVisuals.js';
import { placeSlots, watchListArt } from './slotgrid.js';

export const PAGE_SIZE = 40;
const ARMOUR_ART = { plated: 'item-iron_kiteshield', warded: 'item-arcane_shard', evasive: 'skill-agility', thick: 'item-leather_body' };

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Stats in full ("2,700,000"), as the battle bar shows them, not shortened to "2.7M".
const full = (n) => Number(n || 0).toLocaleString('en-GB');
const pct = (a, b) => (b ? Math.floor((a / b) * 100) : 0);

/** The filters the window opens with (remembered on the UI between openings). */
export function defaultCodexState() {
  return { search: '', region: 'all', race: 'all', type: 'all', disc: 'seen', sort: 'level', minLevel: null, maxLevel: null, shown: PAGE_SIZE, id: null };
}

/** How many of the folded filters (region, race, type, seen, levels) are
 *  set away from how the window opens: the count on the Filters chip. */
export function activeFilterCount(st) {
  const d = defaultCodexState();
  return ['region', 'race', 'type', 'disc'].filter((k) => (st[k] ?? d[k]) !== d[k]).length
    + (st.minLevel != null ? 1 : 0) + (st.maxLevel != null ? 1 : 0);
}

/** The creature's painted art (the same file the world draws), or null. */
function artSrc(id) {
  try { return portraitFor(id, getNpc(id))?.src || null; } catch { return null; }
}

/** A picture of the creature; an undiscovered one is a dark silhouette. Falls
 *  back to its race's emoji when there's no art. */
function artHTML(id, cls, seen) {
  const src = artSrc(id);
  const d = getNpc(id);
  const fallback = playIconHTML(seen ? 'ui-monster-journal' : 'ui-lock', 34);
  if (!src) return `<span class="${cls} cx-noart" role="img" aria-label="${seen ? esc(d.name) : 'Unknown creature'}">${fallback}</span>`;
  // A borrowed picture wears its recolouring (not on a silhouette, which has its own filter).
  let tint = null;
  try { tint = seen ? portraitFor(id, d)?.tint : null; } catch { tint = null; }
  const matte = hasWhiteMatte(src);
  const deferred = matte && cls === 'cx-thumb';
  const source = matte ? `data-cutout-src="${esc(src)}"` : '';
  const image = `<img class="${cls}${seen ? '' : ' cx-silhouette'}" ${source}${!matte || deferred ? ` src="${esc(src)}"` : ''}${tint ? ` style="filter:${esc(tint)}"` : ''} alt="${seen ? esc(d.name) : 'Unknown creature'}" loading="lazy" decoding="async" />`;
  if (!deferred) return image;
  return `<span class="cx-thumb cx-lazy-thumb"><span aria-hidden="true">${fallback}</span>${image}</span>`;
}
const codexRaceId = (id) => raceOf(getNpc(id), id);
const CODEX_SET = new Set([...CODEX_IDS, ...Object.keys(OVERSEAS_CREATURES)]);

/** A progress bar: "12 / 593". The label word has its own span, so a banner
 *  can set it over the count (styles/codexwindows.css). */
function barHTML(seen, total, label = '') {
  return `<div class="cx-prog"><span class="cx-prog-label">${label ? `<span class="cx-prog-what">${label}</span>` : ''}<b>${formatNumber(seen)} / ${formatNumber(total)}</b> · ${pct(seen, total)}%</span>` +
    `<span class="cx-bar"><i style="width:${pct(seen, total)}%"></i></span></div>`;
}

/** The completion counter at the top of the list, with every region's own. */
export function codexProgressHTML(game) {
  const p = codexProgress(game);
  const regions = p.regions.map((r) => `<div class="cx-reg${r.seen === r.total ? ' done' : ''}"><span>${esc(r.name)}</span>` +
    `<span class="cx-bar"><i style="width:${pct(r.seen, r.total)}%"></i></span><b>${r.seen}/${r.total}</b></div>`).join('');
  // The banner's painted tile (styles/codexwindows.css): the bestiary's book.
  return `<div class="cx-head"><span class="cx-head-art">${playIconHTML('ui-monster-journal', 44)}</span>${barHTML(p.seen, p.total, 'Discovered ')}` +
    `<details class="cx-regions"><summary>By region</summary><div class="cx-reg-grid">${regions}</div></details>${masteryHeadHTML(game)}</div>`;
}

// Roman numerals for the mastery badge, coloured bronze, silver and gold.
const TIER_MARK = ['', 'I', 'II', 'III'];
const tierBadge = (t) => (t ? `<span class="cx-tag mastery t${t}" title="${MASTERY_TIERS[t - 1].name} codex mastery">${TIER_MARK[t]}</span>` : '');

/** Codex mastery at a glance (culling.js), and the titles you've earned with
 *  a button each to wear one (shown over your head while you are Neutral). */
function masteryHeadHTML(game) {
  const [t1, t2, t3] = masterySummary(game);
  const titles = earnedTitles(game), worn = game?.culling?.title;
  const list = titles.map((t) => `<button type="button" class="cx-title-btn${worn === t.id ? ' worn' : ''}" data-title="${esc(t.id)}">${esc(t.title)}${worn === t.id ? ' (worn)' : ''}</button>`).join('');
  return `<div class="cx-mastery-sum">Mastery: ${tierBadge(1)} ${t1} · ${tierBadge(2)} ${t2} · ${tierBadge(3)} ${t3}` +
    (titles.length ? `<details class="cx-titles"><summary>Titles (${titles.length})</summary><div>${list}` +
      (worn ? '<button type="button" class="cx-title-btn" data-title="">Wear none</button>' : '') + '</div></details>' : '') + '</div>';
}

/** One row of the list. */
export function codexRowHTML(game, id, deferArt = false, filters) {
  const region = codexRegion(game, id, filters);
  const d = regionalMonster(game, id, region), seen = isDiscovered(game, id), k = killsOf(game, id);
  const zones = codexHabitats(game).get(id) || [];
  const where = esc(region) + (zones.length > 1 ? ` +${zones.length - 1} more` : '');
  const tags = (d.boss ? '<span class="cx-tag boss">Boss</span>' : '') +
    (seen && championCapable(d) ? '<span class="cx-tag champ" title="Can turn up as a champion">★</span>' : '') +
    (seen ? tierBadge(masteryProgress(game, id).tier) : '');
  return `<button type="button" class="cx-row${seen ? '' : ' unseen'}${d.boss ? ' is-boss' : ''}" data-id="${esc(id)}">` +
    (deferArt ? '<span class="cx-thumb" data-row-art aria-hidden="true"></span>' : artHTML(id, 'cx-thumb', seen)) +
    `<span class="cx-row-main"><span class="cx-row-top"><b>${seen ? rankBadgeHTML(rankOf(d)) + esc(d.name) : '???'}</b>${tags}</span>` +
    `<span class="cx-row-sub">Lvl ${formatNumber(d.level)} · ${where || 'Unknown'}</span></span>` +
    `<span class="cx-kc">${seen ? `${formatNumber(k)} kill${k === 1 ? '' : 's'}` : 'Undiscovered'}</span></button>`;
}

const resultCount = (n) => n === CODEX_IDS.length ? `All ${formatNumber(n)} creatures` : `${formatNumber(n)} of ${formatNumber(CODEX_IDS.length)} creatures`;
const moreLabel = n => n ? `Show ${Math.min(PAGE_SIZE, n)} more (${formatNumber(n)} left)` : '';

/** Build just the requested rows, including the label for the next page. */
export function codexListPage(game, ids, start = 0, size = PAGE_SIZE, deferArt = false, filters) {
  const page = ids.slice(start, start + size);
  const remaining = Math.max(0, ids.length - start - page.length);
  return {
    html: page.map((id) => codexRowHTML(game, id, deferArt, filters)).join(''),
    more: moreLabel(remaining),
  };
}

/** The list page: a count, the first `st.shown` matches, and Show more. */
export function codexListHTML(game, st, ids = codexList(game, st), deferArt = false) {
  // Seen only (how it opens) and nothing met yet: a friendly word and a way
  // to the silhouettes, not "0 of 814" over an empty page.
  if (!ids.length && st.disc === 'seen' && !st.search && activeFilterCount(st) === 0) {
    return `<div class="cx-empty">${playIconHTML('ui-monster-journal', 64)}<b>No creatures met yet.</b>`
      + '<span>Defeat a monster and it joins your Codex, with its picture, stats and drops.</span>'
      + '<button type="button" class="cx-reset cx-show-unseen">Show the ones still to find</button></div>';
  }
  let html = `<div class="cx-count">${resultCount(ids.length)}</div>`;
  if (!ids.length) return html + '<div class="modal-hint">No creatures match these filters.</div>';
  const page = codexListPage(game, ids, 0, Math.max(PAGE_SIZE, st.shown || PAGE_SIZE), deferArt, st);
  html += `<div class="cx-list">${page.html}</div>`;
  if (page.more) html += `<button type="button" class="cx-more">${page.more}</button>`;
  return html;
}

/** The browser starts the lazy sprite request near the scroll viewport.
 *  Keep its placeholder until the clean, transparent thumbnail is loaded. */
function loadListPortraits(root) {
  for (const img of root.querySelectorAll('.cx-lazy-thumb img')) {
    const prepare = () => {
      if (!img.naturalWidth || !img.isConnected) return;
      const show = () => img.parentElement?.classList.add('ready');
      const source = img.dataset.cutoutSrc;
      cutoutPortrait(source, (clean) => {
        if (!img.isConnected) return;
        if (clean === source) { show(); return; }
        img.addEventListener('load', show, { once: true });
        img.src = clean;
      });
    };
    if (img.complete) prepare();
    else img.addEventListener('load', prepare, { once: true });
  }
}

const stat = (label, value, hint = '') => `<div class="cx-stat"${hint ? ` title="${esc(hint)}"` : ''}><span>${label}</span><b>${value}</b></div>`;

// A rehearsal only. Never create a live part plan or change the player's aim
// from the Codex. Undiscovered bosses keep their anatomy and signature hidden.
function partPreviewHTML(e) {
  if (!e.boss) return '';
  const def = getNpc(e.id);
  const anatomy = e.discovered && bossAnatomy(e.id, def);
  const bonuses = e.discovered && bossPartBonuses(e.id, def);
  const names = anatomy ? [anatomy[0], anatomy[2], anatomy[4]] : ['Armour', 'Striking limb', 'Special source'];
  const guard = def.ability || def.mechanic ? e.ability?.name || 'the next special' : 'the next blow';
  const source = e.mechanic?.type === 'cast' ? `Interrupt a cast in range or block ${guard} once` : `Block ${guard} once`;
  const effects = [`+${PIERCE}% armour pierce`, `−${BLOW_REDUCTION}% damage from blows`,
    source];
  const parts = [ARMOUR, WEAPON, SOURCE];
  const choices = parts.map(i => `<label>
    <input type="radio" name="cx-first-break" value="${i}"${i === ARMOUR ? ' checked' : ''}>
    <span><b>${esc(names[i])}</b> · ${Math.round(PART_COSTS[i] * 100)}% HP<br>${esc(effects[i])}
      ${bonuses ? `<br><strong>On break · ${esc(bonuses[i].text)}</strong>` : ''}</span>
  </label>`).join('');
  const pairs = parts.map(first => {
    const rows = parts.filter(i => i !== first).map(second => {
      const pair = breakPair(first, second);
      return `<div><b>${esc(names[second])} · ${esc(pair.name)}</b><br>${esc(pair.effect)}</div>`;
    }).join('');
    return `<div data-first="${first}"${first === ARMOUR ? '' : ' hidden'}><strong>After ${esc(names[first])}, break one more</strong>${rows}</div>`;
  }).join('');
  return `<details class="cx-sec cx-parts">
    <summary>${playIconHTML('ui-target', 26)} Boss parts · Plan two breaks</summary>
    <div class="cx-note">Pick a part on the boss bar and land direct hits. Each percentage is the share of maximum HP needed to break that part.</div>
    <fieldset><legend>Preview your first break</legend>${choices}</fieldset>
    <div class="cx-pairs" aria-live="polite" aria-atomic="true">${pairs}</div>
    <div class="cx-note">The first break gives ${FOLLOW_BOOST}× progress for ${FOLLOW_MS / 1000}s. You can still earn the pair bonus later, in either order.
      ${bonuses ? 'Both break bonuses stack with the pair effect against this boss.' : ''}</div>
  </details>`;
}

/** The entry page for one creature. Undiscovered: a silhouette, its level and
 *  where it lives, a boss's drops, and a hint to defeat one. */
export function codexEntryHTML(game, id, region) {
  const e = codexEntry(game, id, region);
  const trainsHunter = e.discovered && isHarmless({ def: regionalMonster(game, id, e.region) });
  const choose = e.zones.length > 1 ? '<select class="cx-select" data-habitat aria-label="Region and monster level">'
    + e.zones.map(z => `<option value="${esc(z)}"${z === e.region ? ' selected' : ''}>Lvl ${formatNumber(e.homeLevels?.get(z) ?? regionalMonster(game, id, z).level)} · ${esc(z)}</option>`).join('')
    + '</select>' : '';
  const where = e.homeLevels ? `<span class="cx-zone">${esc(OVERSEAS_CREATURES[id].country)}${choose ? '' : ' · ' + esc(e.region)}</span>`
    : e.region ? `<span class="cx-zone" role="button" tabindex="0" data-ency="region:${esc(e.region)}">${choose ? 'View region' : esc(e.region)}</span>` : '<span class="cx-zone">Unknown</span>';
  const habitat = districtArtwork(e.region);
  const palette = habitat ? ` style="--district-ink:${habitat.ink};--district-paper:${habitat.paper}"` : '';
  const scene = habitat?.scenery ? `<img class="cx-habitat-scene" src="${esc(habitat.scenery)}" alt="" loading="lazy" decoding="async">` : '';
  const head = `<div class="cx-entry-top cx-creature-entry${e.boss ? ' is-boss' : ''}"${palette}>` +
    `<div class="cx-creature-stage">${scene}${artHTML(id, 'cx-art', e.discovered)}</div><div class="cx-entry-id">` +
    `<div class="cx-entry-name">${e.discovered ? rankBadgeHTML(rankOf(getNpc(id))) + esc(e.name) : '???'}${e.boss ? ' <span class="cx-tag boss">Boss</span>' : ''}</div>` +
    `<div class="cx-entry-lvl">Level ${formatNumber(e.level)}` +
    (e.discovered ? ` · <span title="${esc(e.race.desc)}">${e.race.icon} ${esc(e.race.name)}</span>` : '') + '</div>' +
    `<div class="cx-entry-kc">${e.discovered ? `You've defeated ${formatNumber(e.kills)}.` : 'Not yet discovered.'}</div>` +
    (trainsHunter ? `<div class="cx-entry-kc">+${formatNumber(cullHunterBase(e.level))} base Hunter XP per kill</div>` : '') +
    '</div></div>' +
    `<div class="cx-sec cx-description"><h4>Description</h4><p>${esc(e.description)}</p></div>`;
  const whereHTML = `<div class="cx-sec"><h4>Where it lives</h4><div class="cx-zones">${choose}${where}</div><div class="cx-go-row"></div></div>` + partPreviewHTML(e);
  // A boss's mechanic (bossMechanics.js): shown from the start, so you can learn it before the fight.
  const m = e.mechanic;
  const move = e.groundMove;
  const mechHTML = m ? `<div class="cx-sec cx-mech"><h4>Mechanic: ${playIconHTML(mechIcon(m.type), 20)} ${esc(m.kind)}</h4><div class="cx-ability"><b>${esc(m.name)}:</b> ${esc(m.how)}</div></div>`
    : move ? `<div class="cx-sec cx-mech"><h4>Ground attack</h4><div class="cx-ability"><b>${esc(move.name)}</b> · ${move.pattern === 'tracking'
      ? 'The red marker follows you once. Sidestep after it re-aims.' : 'Move out of the red marker before it lands.'}</div></div>` : '';
  const at = e.armourType;   // a boss's armour type and how to beat it
  const typeHTML = at ? `<div class="cx-sec cx-armour-type"><h4>Armour type: ${playIconHTML(ARMOUR_ART[at.id] || 'skill-defence', 20)} ${esc(at.name)}</h4><p>${esc(at.hint)}</p></div>` : '';
  // A real animal's "Did you know?" (flavour.js), shown from the start.
  const dyk = creatureFlavour(getNpc(id), id);
  const dykHTML = dyk ? `<div class="cx-sec ency-dyk"><h4>Did you know?</h4><p>${esc(dyk)}</p></div>` : '';
  if (!e.discovered) {
    // A boss lists its drops from the start (codexEntry): only its stats and matchups wait for a kill.
    const loot = e.drops ? lootSections(e) : null;
    return head + dykHTML + whereHTML + typeHTML + mechHTML + (loot ? signaturesHTML(game, e) + loot.classHTML + loot.dropsHTML + loot.championHTML : '') +
      `<div class="cx-sec cx-locked">${loot ? 'Defeat it to reveal its stats and matchups.' : 'Defeat one to reveal its stats, matchups and drops.'}</div>`;
  }
  const scaleNote = e.numberScale > 1 ? `<div class="cx-note">Numbers ×1/${e.numberScale} scale: its life, and every hit you land on it, are shown ${e.numberScale} times smaller.</div>` : '';
  const stats = '<div class="cx-sec"><h4>Stats</h4><div class="cx-stats">' +
    stat('Life', full(e.life)) +
    stat('Attack', full(e.attack)) +
    stat('Defence', full(e.defence)) +
    stat('Max hit', full(e.maxHit), 'The most one of its ordinary hits can take from you') +
    stat('Armour', `${esc(e.armour.tier)} (${e.armour.pct}%)`, 'The share of each hit its armour stops (half as much when you hit its weakness)') +
    stat('Aggressive', e.aggressive ? 'Yes' : 'No', e.aggressive ? 'Attacks you on sight' : 'Only fights back') +
    '</div>' + scaleNote +
    (e.championLife ? `<div class="cx-note">★ Can turn up as a champion: ${full(e.championLife)} life, harder hits and much better loot.</div>` : '') + '</div>';
  const els = (e.elements || []).filter((x) => x.list.length).map((x) => `<span class="cx-weapon cx-el-${x.m}" title="Spells of this element do ×${x.mult} damage">${x.m === 'strong' ? 'weak to' : 'resists'} ${x.list.map(esc).join(', ')}</span>`).join('');
  const strong = `<div class="cx-sec"><h4>Strong against it</h4><div class="cx-weapons">${e.strongWeapons.map((w) => `<span class="cx-weapon">${esc(w)}</span>`).join('') || '<i>No weapon type in particular.</i>'}</div>` +
    (els ? `<div class="cx-weapons cx-elements">${els}</div>` : '') + '</div>';
  let boss = signaturesHTML(game, e);
  if (e.ability) {
    boss += `<div class="cx-sec"><h4>Signature move</h4><div class="cx-ability"><b>${esc(e.ability.name)}:</b> ${esc(e.ability.desc)}</div>` +
      (e.ability.hazards.length ? `<div class="cx-hazards">Ground attacks: ${e.ability.hazards.map((h) => `<span class="cx-hazard" title="${esc(h.desc)}"><b>${esc(h.name)}</b> ${esc(h.desc)}</span>`).join('')}</div>` : '') +
      '</div>';
  }
  boss += typeHTML + mechHTML;
  const { classHTML, dropsHTML, championHTML } = lootSections(e);
  return head + dykHTML + whereHTML + masteryHTML(game, id, e) + stats + strong + boss + classHTML + dropsHTML + championHTML;
}

/** One signature weapon, with its actual chance and compare button. */
function signatureCardHTML(game, signature) {
  const it = getItem(signature.item);
  const mine = signature.classId === game?.jobClass, asc = gearSignature(it)?.ascended;
  const title = asc ? 'Ascended signature weapon' : 'Signature weapon';
  return `<div class="cx-sec cx-sig${mine ? ' mine' : ''}"><h4>${title}</h4>${itemIconSVG(it.id, 28)}` +
    `<span class="cx-sig-label"><b class="ency-link" role="button" tabindex="0" data-ency="item:${esc(it.id)}">${esc(it.name)}</b> for ${esc(signature.className)}${mine ? ' (your class!)' : ''}${asc ? ', stronger than eternal' : ''} · ${dropPercent(signature.chance)} per boss loot payout</span>` +
    gearCompareButtonHTML(it.id) + signatureAbilitiesHTML(it, { folded: true }) + '</div>';
}

function signaturesHTML(game, e) {
  const drops = e.signature ? [e.signature, ...(e.ascended || [])] : [];
  return drops.map((s) => signatureCardHTML(game, s)).join('');
}

/** One drop: its icon, amount and chance (and a compare button for gear). */
function dropRow(dr, canCompare) {
  const it = getItem(dr.id);
  const qty = dr.max > 1 ? (dr.min === dr.max ? `${formatNumber(dr.min)} × ` : `${formatNumber(dr.min)}–${formatNumber(dr.max)} × `) : '';
  const detail = CHAMPION_STYLE_NAME[dr.style] || (dr.bossTool || dr.classId ? dropPercent(dr.chance) : chanceText(dr.chance));
  const row = `<div class="cx-drop" title="${esc(it.name)}" role="button" tabindex="0" data-ency="item:${esc(dr.id)}">${itemIconSVG(dr.id, 24)}<span class="cx-drop-name">${qty}${esc(it.name)}</span><span class="cx-drop-chance${dr.always ? ' always' : ''}">${detail}</span></div>`;
  const compare = canCompare && gearCompareButtonHTML(dr.id);
  return compare ? `<div class="cx-reward-compare">${row}${compare}</div>` : row;
}

/** The entry's drop sections: your class equipment, the drop table and champion gear. */
function lootSections(e) {
  const regular = [], workshop = [];
  for (const dr of e.drops) {
    const item = getItem(dr.id);
    (item.equip && item.highTier ? workshop : regular).push(dr);
  }
  const drops = regular.map((dr) => dropRow(dr, e.boss)).join('');
  const rareGear = workshop.length ? `<details class="cx-sec"><summary>Rare workshop gear · Lv ${wearLevel(workshop[0].id)} (${workshop.length})</summary>` +
    `<div class="cx-drops">${workshop.map((dr) => dropRow(dr, e.boss)).join('')}</div></details>` : '';
  const limits = e.qualityLimit ? `<div class="cx-note">Gear up to tier ${formatNumber(e.gearLimit)} · Up to ${esc(e.qualityLimit)} quality</div>` : '';
  const rolls = e.boss ? `${e.rolls} table rolls per boss` : e.rolls > 1 ? `${e.rolls} table rolls on average` : '1 table roll';
  const champions = e.championRolls ? ` Champions get ${e.championRolls} table rolls instead.` : '';
  const tools = e.toolDrops?.length ? `<details class="cx-sec"><summary>World boss tools · ${dropPercent(e.toolDrops.reduce((sum, d) => sum + d.chance, 0))}</summary>` +
    '<div class="modal-hint">One tool at most per loot payout. Each tool’s chance is shown below.</div>' +
    `<div class="cx-drops">${e.toolDrops.map(dr => dropRow(dr, false)).join('')}</div></details>` : '';
  const dropsHTML = `<div class="cx-sec"><h4>Drops <small>(rough chances per kill)</small></h4>${limits}` +
    `<div class="modal-hint">${rolls}.${champions} Quantities are per successful pick. Odds include gear rarity, before class swaps and bonus rolls.</div>` +
    `<div class="cx-drops">${drops || '<i>No notable drops.</i>'}</div></div>` + rareGear + tools;
  const championHTML = e.championDrops.length ? '<div class="cx-sec"><h4>Champion gear</h4>' +
    `<div class="cx-note">Each world champion has a ${dropPercent(e.championDrops[0].chance)} chance to drop one piece for your current combat style.</div>` +
    `<div class="cx-drops">${e.championDrops.map((dr) => dropRow(dr, true)).join('')}</div></div>` : '';
  const classHTML = e.classDrops?.length ? `<div class="cx-sec"><h4>Your class equipment <small>(chance per ${e.classDrops[0].champion ? 'world champion defeat' : 'defeat'})</small></h4>` +
    `<div class="cx-drops">${e.classDrops.map((dr) => dropRow(dr, true)).join('')}</div></div>` : '';
  return { classHTML, dropsHTML, championHTML };
}

/** The entry's mastery section: its tier, progress to the next, and what each tier gives. */
function masteryHTML(game, id, e) {
  const m = masteryProgress(game, id);
  const race = raceMastery(game, e.race.id);
  const tiers = MASTERY_TIERS.map((t) => `<li class="${m.tier >= t.tier ? 'got' : ''}">${tierBadge(t.tier)} <b>${t.name}</b> at ${formatNumber(t.kills)}: ` +
    `+${Math.round(t.dmg * 100)}% damage, +${Math.round(t.loot * 100)}% loot` + (t.race ? `, +${Math.round(t.race * 100)}% vs all ${esc(e.race.name)}` : '') +
    (t.tier === 3 ? ', and a title' : '') + '</li>').join('');
  return `<div class="cx-sec cx-mastery"><h4>Codex mastery ${tierBadge(m.tier)}</h4>` +
    `<div class="cx-prog"><span class="cx-prog-label">${m.tier ? `<b>${m.name}</b>` : 'No tier yet'} · ` +
    (m.next ? `${formatNumber(m.count)} / ${formatNumber(m.next)} to the next tier` : `${formatNumber(m.count)} kills · mastered`) +
    `</span><span class="cx-bar"><i style="width:${m.pct}%"></i></span></div>` +
    `<ul class="cx-tiers">${tiers}</ul>` +
    (m.title ? `<div class="cx-note">Title earned: <b>${esc(m.title)}</b> (wear it from the list's Titles).</div>` : '') +
    (race ? `<div class="cx-note">All your ${esc(e.race.name)} mastery together: +${Math.round(race * 100)}% damage to every ${esc(e.race.name)} creature (at most +${Math.round(RACE_MASTERY_CAP * 100)}%).</div>` : '') +
    '</div>';
}

// The window's title for each section.
const VIEW_TITLE = { monsters: 'Monster Codex', compendium: 'Compendium', items: 'Item Encyclopedia', places: 'Places', foryou: 'For you', search: 'Search the Codex' };

/** Open the codex; with an id, straight to that creature's entry. The window
 *  has two sections, switched at its top: the Monsters list and the
 *  Compendium (compendiumui.js). `view: 'compendium'` opens on the latter, at
 *  `article` if one is named. */
export function openCodex(ui, id = null, { view, article, back, backLabel, activeDebuffs, returnTask, region } = {}) {
  const game = ui.game;
  const savedCodex = ui._codex || defaultCodexState(), savedCompendium = ui._compendium || defaultCompendiumState();
  const st = ui._codex = back ? { ...savedCodex } : savedCodex;
  const cst = ui._compendium = back ? { ...savedCompendium } : savedCompendium;
  st.id = id && CODEX_SET.has(id) ? id : null;
  // No section asked for: the one it was left on (remembered: windowease.js).
  st.view = st.id ? 'monsters' : view || st.view || 'monsters';
  if (article !== undefined) cst.id = article;
  let listEl = null, searchTimer = null, rendered = [];

  const watchPortraits = (start = 0) => watchListArt(listEl.parentElement, listEl, (row, art) => {
    const id = row.dataset.id;
    art.innerHTML = artHTML(id, 'cx-thumb', !row.classList.contains('unseen'));
    loadListPortraits(art);
  }, start);

  const drawList = (ids = codexList(game, st)) => {
    clearGameTimer(searchTimer);
    searchTimer = null;
    if (!listEl) return;
    const shown = ids.slice(0, Math.max(PAGE_SIZE, st.shown || PAGE_SIZE));
    const grid = listEl.querySelector('.cx-list');
    if (grid && shown.length && grid.children.length === rendered.length) {
      // A filter edit, sort change or a kill during paging should leave
      // unchanged rows (including their decoded portraits) intact.
      const kept = new Map();
      rendered.forEach(({ id, kills, home }, i) => {
        if (kills === killsOf(game, id) && home === codexRegion(game, id, st)) kept.set(id, grid.children[i]);
      });
      const missing = shown.filter(id => !kept.has(id));
      if (missing.length) {
        const added = document.createElement('template');
        added.innerHTML = missing.map(id => codexRowHTML(game, id, true, st)).join('');
        for (const row of added.content.children) kept.set(row.dataset.id, row);
      }
      placeSlots(grid, shown.map(id => kept.get(id)));
      const count = listEl.querySelector('.cx-count'), label = resultCount(ids.length);
      if (count.textContent !== label) count.textContent = label;
      let more = listEl.querySelector('.cx-more');
      if (shown.length === ids.length) more?.remove();
      else {
        if (!more) more = listEl.appendChild(control('button', 'cx-more', { type: 'button' }));
        const text = moreLabel(ids.length - shown.length);
        if (more.textContent !== text) more.textContent = text;
      }
    } else listEl.innerHTML = codexListHTML(game, st, ids, true);
    watchPortraits();
    rendered = shown.map(renderedRow);
  };
  const renderedRow = id => ({ id, kills: killsOf(game, id), home: codexRegion(game, id, st) });

  const queueList = () => {
    clearGameTimer(searchTimer);
    searchTimer = setGameTimeout(() => {
      searchTimer = null;
      if (ui.modal?.render === render && listEl?.isConnected) drawList();
    }, 80);
  };

  const showMore = (body, button, keepFocus = body.ownerDocument.activeElement === button) => {
    const ids = codexList(game, st);
    const start = rendered.length;
    const scroll = body.scrollTop;
    st.shown = start + PAGE_SIZE;
    // Kills can change discovery or sort order during auto battle.
    if (rendered.some(({ id, kills }, i) => id !== ids[i] || kills !== killsOf(game, id))) drawList(ids);
    else {
      const page = codexListPage(game, ids, start, PAGE_SIZE, true, st);
      const newRows = document.createElement('template');
      newRows.innerHTML = page.html;
      listEl.querySelector('.cx-list').appendChild(newRows.content);
      watchPortraits(start);
      rendered.push(...ids.slice(start, st.shown).map(renderedRow));
      const count = listEl.querySelector('.cx-count');
      const text = resultCount(ids.length);
      if (count.textContent !== text) count.textContent = text;
      if (page.more) button.textContent = page.more;
      else button.remove();
    }
    body.scrollTop = scroll;
    if (keepFocus) {
      const rows = listEl.querySelector('.cx-list')?.children;
      (rows?.[start] || rows?.[rows.length - 1] || body.querySelector('.cx-search'))?.focus({ preventScroll: true });
    }
  };

  const control = (tag, cls, attrs = {}) => {
    const el = document.createElement(tag);
    el.className = cls;
    Object.assign(el, attrs);
    return el;
  };
  const select = (key, options, label) => {
    const s = control('select', 'cx-select', { title: label });
    s.setAttribute('aria-label', label);
    s.innerHTML = options.map((o) => `<option value="${esc(o.id)}"${String(st[key]) === String(o.id) ? ' selected' : ''}>${esc(o.name)}</option>`).join('');
    s.addEventListener('change', () => { st[key] = s.value; st.shown = PAGE_SIZE; drawList(); });
    return s;
  };

  const renderList = (body) => {
    body.innerHTML = codexProgressHTML(game);
    body.querySelectorAll('.cx-title-btn').forEach((b) => b.addEventListener('click', () => { setTitle(game, b.dataset.title || null); render(body); }));
    // The two guides are rows that open another window: a painted tile, a
    // name and a chevron (styles/codexwindows.css), not action buttons.
    const guides = control('div', 'cx-guide-links');
    if (ui.openBossFinder) {
      const finder = control('button', 'wm-go cx-guide', { type: 'button', innerHTML: `${playIconHTML('ui-target', 32)}<span>Boss Finder</span>` });
      finder.addEventListener('click', () => {
        if (searchTimer !== null) drawList();
        ui.openBossFinder({ back: ui.rememberModal?.(finder), backLabel: 'Monster Codex' });
      });
      guides.appendChild(finder);
    }
    const debuffs = control('button', 'wm-go cx-guide', { type: 'button', innerHTML: `${playIconHTML('debuff-hex', 32)}<span>Combat Debuffs</span>` });
    debuffs.addEventListener('click', () => {
      if (searchTimer !== null) drawList();
      openCompendium(ui, 'combat-debuffs', { back: ui.rememberModal?.(debuffs), backLabel: 'Monster Codex' });
    });
    guides.appendChild(debuffs);
    body.appendChild(guides);
    // The search on a row of its own; under it a Filters chip (with how many
    // are set) and the sort. The chip unfolds the rest (st.filtersOpen).
    const bar = control('div', 'cx-filters');
    const search = control('input', 'bank-search cx-search', { placeholder: 'Search creatures…', value: st.search || '', type: 'search' });
    search.setAttribute('aria-label', 'Search creatures');
    search.addEventListener('input', () => { st.search = search.value; st.shown = PAGE_SIZE; queueList(); });
    body.appendChild(search);
    const n = activeFilterCount(st);
    const chip = control('button', `cx-filter-chip${st.filtersOpen ? ' open' : ''}${n ? ' set' : ''}`, { type: 'button', innerHTML: `Filters${n ? ` <b>${n}</b>` : ''} <i aria-hidden="true">&#9662;</i>` });
    chip.setAttribute('aria-expanded', st.filtersOpen ? 'true' : 'false');
    const showCount = () => { const k = activeFilterCount(st); chip.classList.toggle('set', k > 0); chip.innerHTML = `Filters${k ? ` <b>${k}</b>` : ''} <i aria-hidden="true">&#9662;</i>`; };
    bar.addEventListener('change', showCount);
    bar.addEventListener('input', showCount);
    chip.addEventListener('click', () => { st.filtersOpen = !st.filtersOpen; chip.classList.toggle('open', st.filtersOpen); chip.setAttribute('aria-expanded', st.filtersOpen ? 'true' : 'false'); bar.hidden = !st.filtersOpen; });
    const tools = control('div', 'cx-tools');
    tools.appendChild(chip);
    tools.appendChild(select('sort', SORTS.map((s) => ({ id: s.id, name: `Sort: ${s.name}` })), 'Sort'));
    body.appendChild(tools);
    bar.hidden = !st.filtersOpen;
    bar.appendChild(select('region', [{ id: 'all', name: 'All regions' }, ...codexRegions(game).map((n) => ({ id: n, name: n }))], 'Region'));
    bar.appendChild(select('race', [{ id: 'all', name: 'All races' }, ...Object.entries(RACES).map(([rid, r]) => ({ id: rid, name: `${r.icon} ${r.name}` }))], 'Race'));
    bar.appendChild(select('type', TYPE_FILTERS, 'Type'));
    bar.appendChild(select('disc', [{ id: 'seen', name: 'Discovered' }, { id: 'all', name: 'Seen and unseen' }, { id: 'unseen', name: 'Undiscovered' }], 'Discovered'));
    const lv = control('span', 'cx-levels');
    lv.innerHTML = '<span>Lvl</span>';
    for (const key of ['minLevel', 'maxLevel']) {
      const inp = control('input', 'bank-search cx-lvl', { type: 'number', min: 1, inputMode: 'numeric', placeholder: key === 'minLevel' ? 'min' : 'max', value: st[key] ?? '' });
      inp.setAttribute('aria-label', key === 'minLevel' ? 'Lowest level' : 'Highest level');
      inp.addEventListener('input', () => { const v = parseInt(inp.value, 10); st[key] = Number.isFinite(v) ? v : null; st.shown = PAGE_SIZE; queueList(); });
      lv.appendChild(inp);
      if (key === 'minLevel') lv.insertAdjacentHTML('beforeend', '<span>–</span>');
    }
    bar.appendChild(lv);
    const reset = control('button', 'cx-reset', { type: 'button', textContent: 'Clear' });
    reset.addEventListener('click', () => { const keep = st.sort; Object.assign(st, defaultCodexState(), { sort: keep, filtersOpen: true }); render(body); });
    bar.appendChild(reset);
    body.appendChild(bar);
    listEl = control('div', 'cx-results');
    // One listener for every row, including the pages added later.
    listEl.addEventListener('click', (ev) => {
      const row = ev.target.closest?.('.cx-row'), id = row?.dataset.id;
      const more = ev.target.closest?.('.cx-more');
      if (searchTimer !== null) {
        const hadFocus = listEl.contains(body.ownerDocument.activeElement);
        drawList();
        const next = more && listEl.querySelector('.cx-more');
        if (next) { showMore(body, next, hadFocus); return; }
        if (!id || !rendered.some((result) => result.id === id)) {
          if (hadFocus) search.focus({ preventScroll: true });
          return;
        }
      }
      if (more) { showMore(body, more); return; }
      if (ev.target.closest?.('.cx-show-unseen')) { st.disc = 'all'; st.shown = PAGE_SIZE; render(body); return; }
      if (id) { st.id = id; region = codexRegion(game, id, st); st.listScroll = body.scrollTop; render(body); body.scrollTop = 0; }
    });
    body.appendChild(listEl);
    drawList();
  };

  const renderEntry = (body) => {
    const id = st.id;
    body.innerHTML = '';
    const allCreatures = () => {
      st.id = null;
      render(body);
      body.scrollTop = st.listScroll || 0;
      (body.querySelector(`.cx-row[data-id="${id}"]`) || body.querySelector('.cx-search'))?.focus({ preventScroll: true });
    };
    if (back) {
      const browse = control('button', 'cx-back', { type: 'button', textContent: 'All creatures' });
      browse.addEventListener('click', allCreatures);
      body.appendChild(browse);
    } else ui.setModalBack?.(allCreatures, 'All creatures');
    const page = control('div', 'cx-entry');
    const home = codexRegion(game, id, { region }) || codexRegion(game, id);
    page.innerHTML = codexEntryHTML(game, id, home);
    page.querySelector('.cx-parts fieldset')?.addEventListener('change', event => {
      for (const pair of page.querySelectorAll('.cx-pairs [data-first]')) pair.hidden = pair.dataset.first !== event.target.value;
    });
    page.querySelector('[data-habitat]')?.addEventListener('change', (event) => {
      region = event.target.value;
      const scroll = body.scrollTop;
      render(body);
      body.scrollTop = scroll;
      body.querySelector('[data-habitat]')?.focus({ preventScroll: true });
    });
    page.addEventListener('click', (event) => {
      const trigger = event.target.closest?.('[data-gear-compare]');
      if (trigger) openGearComparison(ui, trigger.dataset.gearCompare, { source: 'boss', trigger });
    });
    body.appendChild(page);
    loadCutoutPortraits(page);
    if (game.camera?.view3d && isDiscovered(game, id)) {
      const d = getNpc(id);
      const anatomy = d.boss && bossAnatomy(id, d);
      menuModel(page.querySelector('.cx-creature-entry'), game, {
        type:'animal', id, name:d.name, mode:'idle', phase:0,
        modes:[['idle','Rest'], ['walk','Walk'], ['attack','Attack']],
        parts:anatomy && [anatomy[0],anatomy[2],anatomy[4]],rules:anatomy&&partInfo(id,d),
        phases:SUMMIT_PHASES[id],
      }, {animate:true, label:d.boss?'Study boss in 3D':'Inspect in 3D', bonuses:bossPartBonuses(id, d)});
    }
    if (isDiscovered(game, id) && knownBossMove(id)?.hazards?.length) {
      const practice = control('button', 'wm-go', { type: 'button', textContent: 'Practise attacks' });
      practice.addEventListener('click', () => openBossPractice(ui, id));
      page.prepend(practice);
    }
    // Never send the player to a stronger population across the border.
    const row = page.querySelector('.cx-go-row');
    const spot = nearestSpawn(game, id, { region: home });
    if (row && spot) {
      const label = isDiscovered(game, id) ? getNpc(id).name : 'An undiscovered creature';
      row.insertAdjacentHTML('beforeend', `<span class="cx-dist">Nearest: ${formatNumber(spot.dist)} tiles away</span>`);
      const go = control('button', 'wm-go', { type: 'button', textContent: 'Go', title: 'Travel to the nearest one (by MRT and on foot)' });
      go.addEventListener('click', () => {
        const modal = ui.modal, task = modal?.returnTask;
        if (!codexGo(game, id, spot)) return;
        if (ui.modal === modal) ui.closeModal();
        if (task) ui.setSourceReturn?.(task);
      });
      const map = control('button', 'wm-go cx-map', { type: 'button', textContent: 'Show on map' });
      map.addEventListener('click', () => ui.openWorldMap({ x: spot.x, y: spot.y, label }, {
        back: ui.rememberModal?.(map), returnTask: ui.modal?.returnTask,
      }));
      row.appendChild(map);
      row.appendChild(go);
    }
  };

  // The Monsters | Compendium switch over the list (an entry has its Back button instead).
  const flip = (body, v) => { st.view = v; render(body); body.scrollTop = 0; };
  const render = (body) => {
    clearGameTimer(searchTimer);
    searchTimer = null;
    const title = VIEW_TITLE[st.view] || 'Monster Codex';
    ui.setModalBack?.(back, backLabel);
    if (ui.modal) ui.modal.title = title;
    if (ui.el?.modalTitle) ui.el.modalTitle.textContent = title;
    if (st.view === 'compendium') { renderCompendium(body, cst, (v) => flip(body, v), activeDebuffs, game); return; }
    if (ENCY_VIEWS.includes(st.view)) { renderEncyclopedia(ui, body, st.view, (v) => flip(body, v), { back }); return; }
    if (st.id) { renderEntry(body); return; }
    renderList(body);
    body.insertAdjacentHTML('afterbegin', codexSwitchHTML('monsters'));
    body.querySelector('.cx-switch')?.addEventListener('click', (ev) => {
      const v = ev.target.closest?.('[data-view]')?.dataset.view;
      if (v && v !== 'monsters') flip(body, v);
    });
  };
  ui.openModal(VIEW_TITLE[st.view] || 'Monster Codex', render, { back, backLabel, returnTask });
  if (back && ui.el?.modalBody) ui.el.modalBody.scrollTop = 0;
  if (ui.modal) {
    ui.modal.kind = 'codex';
    ui.modal.resume = () => { ui._codex = st; ui._compendium = cst; };
  }
}

/** Open the Codex window on the Compendium: its contents, or one article. */
export function openCompendium(ui, article = null, { back, backLabel, activeDebuffs, returnTask } = {}) {
  openCodex(ui, null, { view: 'compendium', article, back, backLabel, activeDebuffs, returnTask });
}

/** The Codex's Go. A boss is tracked the Boss Finder's way (bossfinder.js
 *  goToBoss): the tracker row and minimap point at it, and the trip carries on
 *  after a fight. Anything else is a plain trip to the nearest one (`spot`). */
export function codexGo(game, id, spot) {
  if (getNpc(id).boss && goToBoss(game, id)) return true;
  return spot ? !!game.travelToTile({ x: spot.x, y: spot.y }) : false;
}

/** The monster drawn under a point on the game screen (CSS pixels), if any:
 *  its sticker stands on its tile and reaches up about a tile, more for big ones. */
export function monsterAtScreen(game, sx, sy, tile = 32) {
  const cam = game?.camera;
  if (!cam?.screenToWorld) return null;
  // Use the same upright hit area as a tap, including a tall boss viewed
  // across a slope. Keep the forgiving radius for small targets.
  const nearby = game.nearbyNpcs?.();
  const projected = nearby && game._projectedWorldTarget && cam.screenToTile;
  if (projected) {
    const t = cam.screenToTile(sx, sy, game.world.relief);
    const hit = game._projectedWorldTarget(sx, sy, t.x, t.y, nearby);
    if (hit?.kind === 'npc' && hit.ref.def.attackable && CODEX_SET.has(hit.ref.npcId)) return hit.ref;
  }
  const w = cam.screenToWorld(sx, sy);
  let best = null, bd = Infinity;
  for (const n of nearby || game.npcs) {
    if (!n.alive || !n.def?.attackable || !CODEX_SET.has(n.npcId)) continue;
    const k = n.moving ? n.progress || 0 : 0;
    const fx = n.x + ((n.tx ?? n.x) - n.x) * k, fy = n.y + ((n.ty ?? n.y) - n.y) * k;
    if (projected && n.def.boss) continue;
    const size = Math.max(1, worldCreatureScale(n.def));
    const cx = (fx + 0.5) * tile, cy = (fy + 0.5) * tile + (n.def.boss ? 11.5 - 17 * size : -tile * .35 * size);
    const d = Math.hypot(w.x - cx, (w.y - cy) * 0.8);
    if (d < tile * 0.75 * size && d < bd) { bd = d; best = n; }
  }
  return best;
}
