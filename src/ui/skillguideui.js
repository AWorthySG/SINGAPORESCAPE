import { previewXpRate } from '../game/playbalance.js';
import { TOWN_RAIDS, VILLAGE_RAIDS } from '../data/townRaids.js';
import { RAID_TREASURE_COST } from '../data/raidTreasures.js';
import { EXPEDITION_TIERS } from '../data/expeditions.js';
import { treasureChance } from '../game/raidTreasury.js';
import { resourceCountries, resourceCountry, resourceCountryTabs, resourcePlaces } from './resourceCountries.js';
import { originBadges } from './skillGallery.js';
import { openCombatTool } from './combatWorkshop.js';
import { GATHER_RANGES } from '../game/gatherarea.js';
import { gatherAccess } from '../game/gatheraccess.js';
import { gatheringTravel, specialNode } from '../game/whatnext.js';
import { agilityMarkChance, stallRestockTicks } from '../game/lifespecialties.js';
import { thiefPurseHTML } from './economyui.js';
import { openIslandSkill } from './islandlifeui.js';
import { LANDINGS, VOYAGES } from '../data/islandlife.js';
import { islandSiteTile } from '../game/islandlife.js';
import { islandRunXp } from '../game/islandxp.js';
import { openTrails, trailLink } from './hiddenTrails.js';
import { mountParenting, parentingHTML } from './parenting.js';
import { activeLifeAuto, lifeAutoPlan } from '../game/quickbar.js';
import { bindLifeAuto, lifeAutoHTML, runAutoControl } from './lifeautoui.js';
// The skill guides and the Resources index, drawn from src/game/skillguide.js.
//
//  - A gathering skill's guide lists every node (level, XP, what it gives and
//    how often, tool, respawn, the regions that hold one) with Go, Map and the
//    auto-gather tick boxes.
//  - A making skill's guide lists every recipe (level, XP, inputs with what
//    you hold in the bag and bank, the station and where to find one) and
//    whether you can make it now.
//  - A fighting skill's guide lists its perks, the gear its levels unlock and
//    where to train.
//  - Resources: a searchable index of every material and product. An item's
//    page says where it comes from and what it goes into, one step further
//    too; tapping any item opens its own page, so the whole production tree
//    can be walked. Back steps out again.
//
// Long lists are drawn a page at a time ("Show more"), so the guides stay quick
// on phones. Every tappable thing is a <button>, so a phone sheet's drag never
// swallows the tap (see PRESSABLE in ui.js).
import { getItem, ITEMS } from '../data/items.js';
import { getNpc } from '../data/npcs.js';
import { SKILLS } from '../data/skills.js';
import { OBJECTS } from '../data/objects.js';
import { formatNumber, shortNumber, AOrAn } from '../core/utils.js';
import { itemIconSVG, skillIconSVG, playIconHTML, lazyIcon } from '../render/icons.js';
import { portraitFor } from '../render/sprites.js';
import { fishNavigation, fishPortrait, mountFishGallery, speciesXp } from './fishCatalogue.js';
import { hasResourceCatalogue, nodeReward } from '../game/resourceCatalogue.js';
import { showModel } from './modelViewer.js';
import { menuItemModel } from './itemModel.js';
import { mountResourceGallery, resourceNavigation, resourcePortrait, showResourceModel } from './resourceCatalogue.js';
import { nodeOddsHTML, oddsToolKey, recipeOddsHTML, skillOddsHTML, sourceOdds } from './skillOdds.js';
import { activityLink } from './lifePlay.js';
import { glyphAdviceHTML, glyphEffectHTML, glyphUsageHTML } from './glyphguide.js';
import { signatureAbilitiesHTML } from './signatureui.js';
import { boundGlyphsHTML, gearLevelText } from './gearcompareui.js';
import { meetsReq } from '../game/gear.js';
import { CHAMPION_STYLE_NAME, chanceText, codexHabitats, dropPercent, nearestSpawn } from '../game/codex.js';
import { goToSource, nearestShopkeeper } from '../game/encyclopedia.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { growTicks, unlockLadder, unlockGrowth, unlockGrowthText, unlockTopText, UNLOCK_LEVELS, skillTeleportOf, skillTeleportWait, skillTeleport } from '../game/skillunlocks.js';
import { STATION_BY_ID } from '../data/transport.js';
import { STALL_RENT } from '../data/hawkering.js';
import { SHARING_REQUESTS } from '../data/freeganism.js';
import { shareRescue, sharingReward } from '../game/sharing.js';
import { TACKLE, tackleReason } from '../data/fishingWaters.js';
import { fishingPace } from '../game/fishingConditions.js';
import { lureCondition } from '../game/lureWear.js';
import { toolLadder } from '../game/tools.js';
import { levelHaulPct, LEVEL_HAUL_PER, LEVEL_HAUL_CAP, LEVEL_HAUL_CAP_LEVEL, LEVEL_HAUL_TOP, LEVEL_HAUL_SURE } from '../game/levelhaul.js';
import { MAX_LEVEL, skillProgress, maxLevelFor, skillXpToNext } from '../data/xp.js';
import { xpRate, actionXp, miningOdds } from '../game/xprate.js';
import { xpText } from '../game/skillset.js';
import { rememberViewportRows } from './slotgrid.js';
import { requestGameFrame } from '../core/loop-controller.js';
import {
  SKILL_GUIDES, GATHER_SKILLS, PICK_SKILLS, CHECKIN_SKILLS, COMBAT_SKILLS, TOOL_NAMES, gatherSources, fishCatalogue, fishRequirement, fishingSource, tackleGuide, guideEntries, patchToTend, recipesFor, recipeLabel, recipeKindTitle, recipeActionXp, canMake,
  gatherXpUnit, recipeXpUnit, regionsOf, nearestObject, groveList, fishSpotList, diveSpotList, digSiteList, itemEntry, searchResources, RESOURCE_CATS, resourceIndex, perkLadder, gearTiers, trainingSpots, bestSpotsFor, combatExtras, recipeToolsFor,
} from '../game/skillguide.js';

export const PAGE = 30;

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const iname = (id) => (ITEMS[id] ? getItem(id).name : id);
const aOrAn = (w) => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
const skillName = (id) => SKILLS.find((s) => s.id === id)?.name || id;
const qtyText = (min, max) => (max > min ? `${formatNumber(min)}-${formatNumber(max)} × ` : min > 1 ? `${formatNumber(min)} × ` : '');
/** A tappable item: icon and name, opening its Resources page. */
const itemBtn = (id, extra = '', size = 20) => `<button type="button" class="sgx-item" data-item="${esc(id)}" title="${esc(iname(id))}">${itemIconSVG(id, size)}<span>${extra}${esc(iname(id))}</span></button>`;
const regionsText = (zs, n = 4) => (zs.length ? esc(zs.slice(0, n).join(', ')) + (zs.length > n ? ` and ${zs.length - n} more` : '') : 'nowhere on the map yet');
const pagedMore = (shown, total) => (total > shown ? `<button type="button" class="cx-more sgx-more" data-more="1">Show more (${formatNumber(total - shown)} left)</button>` : '');

/** Picks are saved across maps. Only the local selection can run. */
export function gatherPicksHTML(game) {
  const all = [...(game.gatherPicks || [])];
  if (!all.length) return '';
  const ids = game._gatherPicksFor?.() || all;
  const away = all.length - ids.length;
  const names = ids.map((id) => OBJECTS[id]?.name || id);
  const picks = names.length ? ` (${esc(names.slice(0, 6).join(', '))}${names.length > 6 ? ` and ${names.length - 6} more` : ''})` : '';
  const elsewhere = away ? ` · ${away} saved for other countries` : '';
  return `<div class="sgx-picked"><span><b>Auto Gather · ${resourceCountry(game)}</b> · ${ids.length} picked${picks}${elsewhere}</span>`
    + `<button type="button" class="wm-go" data-untick="1">Untick all${away ? ' countries' : ''} (${all.length})</button></div>`;
}

function gatherRangeHTML(game, skill) {
  const radius = game.gatherRange(skill);
  const selected = game.gatherRanges?.[skill] ?? 'auto';
  const help = !radius ? 'Auto Gather can travel across the map to find your picks.'
    : selected === 'auto'
      ? `On start, travel if needed and then stay within ${radius} tiles. Choose a distance to stay near your current spot.`
      : `Stay within ${radius} tiles of your starting spot and wait for respawns. Use Start here on a ticked resource to move the search area.`;
  const choices = ['auto', ...GATHER_RANGES].map((r) => `<button type="button" class="sgx-chip${r === selected ? ' on' : ''}" data-gather-range="${r}" aria-pressed="${r === selected}">${r === 'auto' ? 'Automatic start' : r ? r + ' tiles' : 'Anywhere'}</button>`);
  return `<div class="sg-gather-range" role="group" aria-labelledby="sg-range-title" aria-describedby="sg-range-help">`
    + `<b id="sg-range-title">Gather range</b><div class="sg-range-choices">${choices.join('')}</div>`
    + `<div id="sg-range-help">${help}</div></div>`;
}

function startAutoGatherHTML(game, skill) {
  const beds = skill === 'farming';
  const count = game._gatherPicksFor(skill).length;
  const job = game._autoLife;
  const current = game.player.action?.obj?.def;
  const currentSkill = current?.skill
    || (job?.kind === 'gather' && OBJECTS[job.objId]?.skill) || game.autoGatherBest;
  const active = game.autoGather && !game.autoBattle && !game.autoQuest && currentSkill === skill
    && (!beds || (current?.type !== 'farm' && job?.kind !== 'farm'));
  const usingPicks = active && job?.picks === skill;
  const total = `${formatNumber(count)} saved ${count === 1 ? 'type' : 'types'}`;
  const pause = usingPicks && game.autoGatherPause?.();
  const mode = pause ? esc(pause.message) : usingPicks ? 'Auto Gather active with your picks.'
    : !active ? '' : game.autoGatherBest === skill ? 'Auto Gather active at the best source.' : 'Auto Gather active on one type.';
  const help = !count ? 'Starts at the best source you can reach. Tick types below to choose your own.'
    : usingPicks ? `Uses ${total}. Choose Start here to switch spots.` : `Press Start Auto Gather to use ${total}.`;
  const plan = lifeAutoPlan(game, skill);
  const running = plan.active;
  const requirement = plan.blocked ? ` <b>${esc(plan.detail || plan.hint)}</b>` : '';
  const stop = running ? '<button type="button" class="wm-go" data-stop-gather="1">Stop Auto</button>' : '';
  const start = !running || !active || (count && !usingPicks) || pause?.code === 'route' || pause?.code === 'area' ? `<button type="button" class="wm-go" data-start="1" aria-describedby="sg-gather-plan${count ? ' sg-range-help' : ''}">Start Auto Gather</button>` : '';
  return `<div class="sgx-howto sg-picks">${stop}${start}`
    + `<span id="sg-gather-plan">${beds ? '<b>Shared beds.</b> ' : ''}${mode ? `<b>${mode}</b> ` : ''}${help}${requirement}</span>`
    + (count ? gatherRangeHTML(game, skill) : '') + '</div>';
}

// A crop visit is a separate choice even when all the shared beds are available.
function cropCheckInHTML(game) {
  const { obj, ready, seeds, growing } = patchToTend(game);
  const next = growing ? `${esc(iname(growing.crop))} ready in about ${Math.ceil(growing.growLeft * 0.6)}s.` : '';
  const action = ready ? 'Harvest crop' : obj ? 'Plant seeds' : growing ? 'Check crop' : 'Find seeds';
  const detail = ready ? `${esc(iname(obj.crop))} is ready to pick.` : obj ? `${formatNumber(seeds)} usable ${seeds === 1 ? 'seed' : 'seeds'} in your bag.`
    : growing ? '' : 'Buy seeds at the farm shop to plant your own crops.';
  return `<div class="sgx-howto sg-fire"><button type="button" class="wm-go" ${obj || growing ? 'data-tend="1"' : 'data-shopgo="farming"'}>${action}</button>`
    + `<span><b>Farm patches.</b> ${detail} ${next}</span><button type="button" class="wm-go cx-map" data-map="farm_patch" data-tend-map="1" data-label="Farm patch">Map</button></div>`;
}

// ---------------- Rows ----------------

/** The XP you really get for one log, fish, ore or make: the listed amount
 *  times the game's XP rate and the life-skill boost for your level, as
 *  Skills.addXp adds it (golden hours, worn as a bonus on top, left out), and
 *  a make's multiple at your level (makeXp, skilling.js) as the make pays it. */
export function realXp(game, skill, xp, result) {
  return recipeActionXp(game, { skill, xp, output: { id: result } });
}
/** That XP as a badge beside a row's name. */
export const xpBadge = (n, each = true) => unitXpBadge(n, each ? 'each' : '');
/** Long-run XP per minute. Leave it out if this activity has no reliable pace. */
export function xpMinuteBadge(game, s) {
  const r = xpRate(game, s);
  if (!r) return '';
  const rate = previewXpRate(game, s.skill, r.perMinute);
  return `<span class="sgx-xp sgx-xph" title="${esc(r.why)} · ${xpText(rate)} XP/min">≈ ${shortNumber(Math.round(rate))} XP/min</span>`;
}
// What the badge counts, said once above a list that shows it: phones have no
// hover, so its title alone left them guessing.
const RATE_COUNTS = {
  woodcutting: 'whole trees, bonus hauls, lucky finds and streaks, and the walk between trees and waiting for them to regrow',
  hunter: 'whole flocks, bonus hauls, lucky finds and streaks, and the walk between traps and waiting for them to reset',
  foraging: 'whole patches, lucky finds and streaks, and the walk between patches and waiting for them to regrow',
  freeganism: 'clearing a whole site, lucky finds and streaks, walking between sites and waiting for them to restock',
  farming: 'whole garden beds, lucky finds, streaks, walking between beds and waiting for plants to regrow',
  diving: 'whole reef beds, bonus hauls, lucky finds and streaks, and the pauses to come up for air',
  archaeology: 'rich layers, bonus hauls, lucky finds and streaks (restoring the relics you find pays on top)',
  thieving: 'how often you get away with it, the stalls restocking and the stuns (pockets: one a tick)',
  agility: 'a lone obstacle crossed every tick (a course shows none: a lap is mostly running between obstacles)',
};
export function xpMinuteNote(skill) {
  const tooled = ['woodcutting', 'mining', 'fishing', 'hunter', 'diving', 'archaeology'].includes(skill);
  const guide = (text) => `<div class="modal-hint sgx-xph-note">${text} XP/min includes current golden hours, rested XP and Focus. Per-action XP excludes those effects.</div>`;
  if (skill === 'fishing') return guide('The <b>XP per fish</b> beside a water averages ordinary catches using the odds for your tackle. Each picture shows that species’ own XP. <b>Cast speed</b> accounts for current conditions. <b>≈ XP/min</b> estimates steady fishing with enough tackle and no visiting school, including trophies and big catches, bonus hauls, lucky finds and streaks.');
  if (skill === 'mining') return guide('<b>XP per swing</b> is the regular reward. <b>≈ XP/min</b> assumes a cluster of one rock type and your best usable pickaxe. It includes whole seams, gems, hauls, streaks, lucky finds, walking and respawns. Easier rocks can pay more per minute because whole seams are more likely. Seam odds apply when ore remains after the swing. Only the first bonus gem adds XP.');
  if (skill === 'farming') return guide(`<b>≈ XP/min</b> covers shared beds with Auto Gather. It counts ${RATE_COUNTS[skill]}. Seeded crops show XP for planting and each crop harvested.`);
  const conditions = ['woodcutting', 'hunter', 'diving'].includes(skill) ? ' Night bonuses apply when active.' : '';
  const bait = skill === 'hunter' ? ' If you carry bait, the estimate assumes you keep using it.' : '';
  return guide(`<b>≈ XP/min</b> estimates a long-run average at your current level${tooled ? ' with Auto Gather and the best tool you carry' : ''}.`
    + `${RATE_COUNTS[skill] ? ` It counts ${RATE_COUNTS[skill]}.` : ''}${conditions}${bait}`);
}

function sourceXpBadge(game, s) {
  if (s.skill === 'fishing' && !s.available) return '';
  return unitXpBadge(actionXp(game, s), s.tracking ? 'per find' : gatherXpUnit[s.skill] || 'each');
}

function castPaceText(game, def, tackle, showConditions = false) {
  const { seconds, pct, period, weather, tide } = fishingPace(game, def, tackle);
  const pace = `≈ ${seconds.toFixed(1)}s/cast · ${pct >= 0 ? '+' : ''}${pct}% cast speed`;
  return showConditions ? [pace, period, weather, tide].filter(Boolean).join(' · ') : pace;
}

function fishAvailability(game, s, g) {
  const parts = [];
  if (g.chance) parts.push(dropPercent(g.chance));
  else {
    const option = fishRequirement(game, s, g);
    if (option?.level > game.skills.level('fishing')) parts.push('Lv ' + formatNumber(option.level));
    if (option && option.key !== s.tackle) parts.push('Try ' + option.name);
  }
  if (g.night) parts.push(g.chance && game.isNight?.() ? 'Night bonus active' : 'Night bonus');
  return parts.join(' · ');
}

function departureLink(game, country) {
  if (country === resourceCountry(game)) return '';
  const label = game.world?.country ? 'Travel map' : 'Departures';
  return `<button type="button" class="wm-go" data-overseas="1" title="Travel to ${country}">${label}</button>`;
}

// Shared nodes keep the right destination in All, on a country tab and on
// the item's source page. Fishing waters use different names in each port.
function sourceLocation(game, s, selected) {
  const countries = resourceCountries(s.key), here = resourceCountry(game);
  const country = countries.includes(selected) ? selected : countries.includes(here) ? here : countries[0];
  const places = resourcePlaces(s.key, country);
  const scene = country === here ? game : country === 'Singapore' ? game._singapore : null;
  const regions = places.length ? places : scene && s.objIds ? regionsOf(scene, s.objIds)
    : scene && s.npcId ? npcRegions(scene, s.npcId) : [];
  const name = s.skill === 'fishing' && places.length ? places[0] : s.name;
  const badges = originBadges([country, ...countries.filter(c => c !== country)]);
  const label = badges + (regions.length && name !== regions[0] ? regionsText(regions) : '');
  return { name, label, departure: departureLink(game, country) };
}

function sourceRowHTML(game, s, st, bonusOdds) {
  const lvl = game.skills.level(s.skill);
  const fish = s.skill === 'fishing';
  const { name, label, departure } = sourceLocation(game, s, st.country);
  const ok = !departure && lvl >= s.level && (!fish || s.available);
  const picking = !departure && PICK_SKILLS.has(s.skill) && s.objIds && (ok || fish && s.objIds.some((id) => game.gatherPicks.has(id)));
  const ticked = picking && s.objIds.every((id) => game.gatherPicks.has(id));
  const def = s.objIds && OBJECTS[s.objIds[0]];
  const respawn = def?.type === 'stall' ? stallRestockTicks(game, def) : s.respawn;
  const reclaim = def?.type === 'reclaim';
  const odds = def?.type === 'rock' ? miningOdds(game, def) : null;
  const facts = [s.tracking && 'Wildlife tracks', fish && esc(s.water), fish && esc(s.reason || TACKLE[s.tackle].name),
    fish && ok && esc(castPaceText(game, def, s.tackle)), s.tool && `needs ${TOOL_NAMES[s.tool] || s.tool}`,
    respawn !== undefined && s.objIds && s.skill !== 'agility' && (respawn ? `${reclaim ? 'restocks' : 'respawns'} in ${Math.round(respawn * 0.6)}s` : 'never runs dry'),
    s.lasts > 1 && (reclaim ? `${s.lasts} searches per site` : `about ${s.lasts} a node`),
    ok && odds?.gem > 0 && `${dropPercent(odds.gem)} bonus gem`].filter(Boolean).join(' · ');
  const catchHTML = (g) => {
    const details = fishAvailability(game, s, g);
    if (g.fromFish) return `<span class="sgx-give sgx-fish rare">${itemBtn(g.id)}<i>${esc(details)}</i></span>`;
    const xp = speciesXp(game, def, g);
    return `<button type="button" class="sg-fish-bite" data-item="${g.id}">${lazyIcon(itemIconSVG(g.id, 72))}
      <span>${esc(iname(g.id).replace(/^Raw /, ''))}<strong>${xpText(xp)} XP</strong><small>${esc(details)}</small></span></button>`;
  };
  const other = fish ? s.gives.filter((g) => !g.chance) : [];
  const hidden = other.length && s.available && !st.search && st.filter !== 'next';
  const gives = (fish ? s.gives.filter((g) => !hidden || g.chance).sort((a, b) => b.chance - a.chance) : s.gives).map((g) => {
    if (fish) return catchHTML(g);
    const chance = odds ? odds.dropChance(g) : g.id === 'mark_of_grace' ? agilityMarkChance(game, g.chance) : g.chance;
    return `<span class="sgx-give${g.rare ? ' rare' : ''}">${itemBtn(g.id, qtyText(g.min || 1, g.max || 1), g.rare ? 32 : 44)}<i>${chance >= 0.999 ? '' : g.offer ? dropPercent(chance) : chanceText(chance)}</i></span>`;
  }).join('');
  const spot = s.spot && s.spot !== s.name ? ` <small>at ${esc(aOrAn(s.spot.toLowerCase()))}</small>` : '';
  return `<div class="sg-row sgx-row${ok ? '' : ' locked'}">`
    + (picking ? `<label class="sg-pick" title="Auto gather this"><input type="checkbox" aria-label="Auto gather ${esc(name)}" data-pick="${esc(s.objIds.join(','))}"${ticked ? ' checked' : ''}></label>` : '')
    + `<span class="sg-lvl">${formatNumber(s.level)}</span><span class="sg-text sgx-text"><b>${esc(name)}${spot} ${sourceXpBadge(game, s)}${xpMinuteBadge(game, s)}</b><span>${facts}${s.note && !s.spot && !fish ? ` · ${esc(s.note)}` : ''}</span>`
    + (ok ? nodeOddsHTML(s, bonusOdds) : '')
    + (gives ? `<span class="sgx-gives">${gives}</span>` : '')
    + (hidden ? `<details class="sgx-fish-more"><summary>Other catches (${other.length})</summary><span class="sgx-gives">${other.map(catchHTML).join('')}</span></details>` : '')
    + `<span class="sgx-where">${label}</span></span>`
    + `<span class="sgx-btns">${ticked && ok ? `<button type="button" class="wm-go" data-start-at="${esc(s.objIds[0])}" aria-label="Start Auto Gather at ${esc(name)}">Start here</button>` : ''}${departure || (s.objIds ? `<button type="button" class="wm-go" data-go="${esc(s.objIds.join(','))}"${ok ? '' : ' disabled'}>Go</button><button type="button" class="wm-go cx-map" data-map="${esc(s.objIds.join(','))}" data-label="${esc(name)}">Map</button>`
      : s.npcId ? `<button type="button" class="wm-go" data-npc="${esc(s.npcId)}">Go</button>` : '')}</span></div>`;
}

function sourceObjectButtons(ids, label, { unlocked = true, tool, preview = '' } = {}) {
  const objects = esc(ids.join(','));
  return `<span class="sgx-btns"><button type="button" class="wm-go" data-go="${objects}"${tool ? ` data-gather-tool="${esc(tool)}"` : ''}${unlocked ? '' : ' disabled'}>Go</button>`
    + `<button type="button" class="wm-go cx-map" data-map="${objects}" data-label="${esc(label)}">Map</button>${preview}</span>`;
}

function sourceNpcButtons(id, label, champion = false, region) {
  const kind = (champion ? ' data-champion="1"' : '') + (region ? ` data-region="${esc(region)}"` : '');
  return `<span class="sgx-btns"><button type="button" class="wm-go" data-npc="${esc(id)}" data-label="${esc(label)}"${kind}>Go</button>`
    + `<button type="button" class="wm-go cx-map" data-npcmap="${esc(id)}" data-label="${esc(label)}"${kind}>Map</button></span>`;
}

function recipeXpBadge(game, r) {
  const xp = recipeActionXp(game, r);
  if (r.harvestXp) {
    const [action, unit] = r.kind === 'hive' ? ['stock', 'jar'] : r.kind === 'pen' ? ['feed', 'collected'] : ['plant', 'picked'];
    const harvest = realXp(game, r.skill, r.harvestXp);
    return `<span class="sgx-xp" title="Experience for the first action and each item collected">+${xpText(xp)} xp to ${action} · +${xpText(harvest)} each ${unit}</span>`;
  }
  const badge = unitXpBadge(xp, recipeXpUnit(r));
  if (r.kind !== 'burn') return badge;
  const tending = recipeActionXp(game, r, { tending: true });
  return tending === xp ? badge : badge + unitXpBadge(tending, 'per added log');
}

function unitXpBadge(xp, unit) {
  return `<span class="sgx-xp" title="Experience at your current level before temporary bonuses and the XP cap">+${xpText(xp)} xp${unit ? ' ' + unit : ''}</span>`;
}

function recipeRowHTML(game, r, { showSkill = false, sourceActions = false, outputDescribed = false, patches } = {}) {
  const c = canMake(game, r);
  const ins = c.inputs.map((i) => {
    const enough = i.bag >= i.qty ? 'have' : i.bag + i.bank >= i.qty ? 'bank' : 'short';
    return `<span class="sgx-in ${enough}">${itemBtn(i.id, `${i.qty} × `)}<i title="In your bag · in the bank">${formatNumber(i.bag)}${i.bank ? ` · ${formatNumber(i.bank)} banked` : ''}</i></span>`;
  }).join('');
  const ripe = patches?.ripe.has(r.output.id);
  const status = ripe ? '<span class="sgx-st ok">Ready to pick</span>'
    : !c.levelOk ? `<span class="sgx-st lock">Needs ${esc(skillName(r.skill))} ${r.level}</span>`
    : !c.tool ? `<span class="sgx-st short">Bring ${esc(TOOL_NAMES[r.tool])}${r.kind === 'hive' ? ' to harvest' : ''}</span>`
    : r.kind === 'farm' ? c.ok ? (patches && !patches.empty ? '<span class="sgx-st bank">No empty patches</span>' : '<span class="sgx-st ok">Can plant</span>')
      : c.okWithBank ? '<span class="sgx-st bank">Seed in the bank</span>' : '<span class="sgx-st short">Need a seed</span>'
    : c.ok ? `<span class="sgx-st ok">Can ${r.kind === 'hive' ? 'stock' : r.kind === 'pen' ? 'feed' : 'make'}${c.times > 1 ? ` ×${formatNumber(c.times)}` : ''}</span>`
    : c.okWithBank ? '<span class="sgx-st bank">Inputs in the bank</span>' : '<span class="sgx-st short">Need inputs</span>';
  const out = r.output ? itemBtn(r.output.id, r.output.max ? qtyText(r.output.qty, r.output.max) : r.output.qty > 1 ? `${r.output.qty} × ` : '', 24) : `<b>${esc(recipeLabel(r))}</b>`;
  // Keep the effect visible even above the player's level. Only the item's
  // own Made row already has the same details in its header.
  const glyph = r.kind === 'glyphs' || r.kind === 'charms';
  const effect = glyph && !outputDescribed ? glyphEffectHTML(r.output.id) : '';
  const note = r.kind === 'farm' ? `grows in ${Math.ceil(growTicks(game, r.grow) * 0.6)}s` : !glyph && r.note;
  const facts = glyph && !showSkill ? '' : [showSkill && `${skillName(r.skill)} ${r.level}`, r.kind === 'farm' ? 'Seeded crop' : !glyph && recipeKindTitle(r.kind) !== skillName(r.skill) && recipeKindTitle(r.kind),
    r.stations.length ? `at ${r.stations.map((o) => aOrAn(OBJECTS[o]?.name.toLowerCase() || o)).join(' or ')}` : '', r.tool && `needs ${TOOL_NAMES[r.tool]}`, note].filter(Boolean).join(' · ');
  const stations = sourceActions && r.stations.filter((id) => nearestObject(game, [id]));
  const actions = ripe || (patches?.empty && c.ok)
    ? `<span class="sgx-btns"><button type="button" class="wm-go" ${ripe ? `data-harvest="${esc(r.output.id)}"` : `data-plant="${esc(r.inputs[0].id)}"`}>${ripe ? 'Harvest' : 'Plant'}</button></span>`
    : stations?.length ? sourceObjectButtons(stations, OBJECTS[stations[0]]?.name || 'Recipe station') : '';
  return `<div class="sg-row sgx-row${c.levelOk ? '' : ' locked'}${glyph ? ' sgx-glyph' : ''}"><span class="sg-lvl">${formatNumber(r.level)}</span>`
    + `<span class="sg-text sgx-text"><span class="sgx-out">${out}${recipeXpBadge(game, r)}${status}</span>${effect}`
    + recipeOddsHTML(game, r)
    + (facts ? `<span>${esc(facts)}</span>` : '')
    + `<span class="sgx-ins">${r.kind === 'farm' || r.kind === 'burn' || r.kind === 'bury' ? '' : '<small>From</small>'}${ins}</span></span>${actions}</div>`;
}

function npcRegions(game, npcId) {
  const zs = new Set();
  for (const n of game.npcs || []) if (n.npcId === npcId && !n.temporary) { const z = game.world.zoneAt?.(n.spawnX ?? n.x, n.spawnY ?? n.y)?.name; if (z) zs.add(z); }
  return [...zs];
}
// ---------------- Places: stations, groves, quarries and fishing spots ----------------

/** A section with a header that folds it away: '' when there's nothing in it.
 *  `fold` holds what the player chose ({ key: open }), else `open` decides. */
export function foldHTML(fold, key, title, summary, inner, open = true) {
  if (!inner) return '';
  const on = key in (fold || {}) ? !!fold[key] : open;
  return `<div class="sgx-fold${on ? ' open' : ''}"><button type="button" class="sgx-fold-head" data-fold="${esc(key)}" data-open="${on ? 1 : 0}" aria-expanded="${on}">`
    + `<b>${esc(title)}</b>${summary ? `<small>${esc(summary)}</small>` : ''}<i aria-hidden="true">&#9662;</i></button>`
    + (on ? `<div class="sgx-fold-body">${typeof inner === 'function' ? inner() : inner}</div>` : '') + '</div>';
}

/** The places a skill's guide points to, one card each: [{ icon, name, level,
 *  sub, go, map, label }]. Stations (a furnace, a range), Woodcutting's groves
 *  and Mining's quarries (groves.js), and Fishing's waters.
 *  `go`/`map` are the button data (data-go/data-map, or data-grove/data-gmap). */
export function placeCards(game, skill) {
  const cards = [];
  for (const o of SKILL_GUIDES[skill]?.where || []) {
    const zs = regionsOf(game, [o]);
    cards.push({ icon: null, name: OBJECTS[o]?.name || o, level: 0, sub: zs.length ? regionsText(zs, 3) : 'light one anywhere',
      go: zs.length ? `data-go="${esc(o)}"` : '', map: zs.length ? `data-map="${esc(o)}" data-label="${esc(OBJECTS[o]?.name || o)}"` : '' });
  }
  if (skill === 'woodcutting' || skill === 'mining') {
    for (const g of groveList(game, skill === 'mining' ? 'quarry' : 'grove')) {
      cards.push({ icon: OBJECTS[g.objId]?.gives || null, name: g.name, level: g.level, sub: `${esc(g.region)} · ${g.count} ${esc(g.tree.toLowerCase())}${g.count === 1 ? '' : 's'}`,
        go: `data-grove="${esc(g.id)}"`, map: `data-gmap="${esc(g.id)}"` });
    }
  }
  if (skill === 'archaeology') {
    for (const f of digSiteList(game)) {
      cards.push({ icon: OBJECTS[f.objId]?.catches?.[0]?.id || null, name: f.name, level: f.level, sub: `${esc(f.set)} set · ${regionsText(f.regions, 2)}`,
        go: `data-go="${esc(f.objId)}"`, map: `data-map="${esc(f.objId)}" data-label="${esc(f.name)}"` });
    }
  }
  if (skill === 'diving') {
    for (const f of diveSpotList(game)) {
      cards.push({ icon: OBJECTS[f.objId]?.catches?.[0]?.id || null, name: f.name, level: f.level, sub: `${esc(f.catch)} · ${regionsText(f.regions, 2)}`,
        go: `data-go="${esc(f.objId)}"`, map: `data-map="${esc(f.objId)}" data-label="${esc(f.name)}"` });
    }
  }
  if (skill === 'fishing') {
    for (const f of fishSpotList(game)) {
      const name = resourcePlaces(f.objId, resourceCountry(game))[0] || f.name;
      const mix = f.reason || f.pool.map((c) => iname(c.id).replace(/^Raw /, '')).join(', ');
      const pace = f.pool.length ? esc(castPaceText(game, OBJECTS[f.objId], game.fishingTackle)) + ' · ' : '';
      cards.push({ icon: f.pool[0]?.id || OBJECTS[f.objId].catches[0].id, name, level: f.level, sub: `${esc(f.water)} · ${pace}${esc(mix)} · ${regionsText(f.regions, 2)}`,
        go: `data-go="${esc(f.objId)}"`, map: `data-map="${esc(f.objId)}" data-label="${esc(name)}"` });
    }
  }
  return cards;
}

/** A card each, in a grid that is two wide on a big screen and one on a phone,
 *  with Go and Map side by side (they used to stack under each other on long,
 *  mostly empty lines). Above your level a card greys and says what it needs. */
export function placesHTML(game, skill, fold = {}) {
  const cards = placeCards(game, skill);
  if (!cards.length) return '';
  const lvl = game.skills.level(skill);
  const title = skill === 'fishing' ? 'Fishing waters' : skill === 'diving' ? 'Reefs' : skill === 'archaeology' ? 'Dig sites and the museum' : skill === 'woodcutting' ? 'Groves' : skill === 'mining' ? 'Quarries' : 'Where to go';
  const html = '<div class="sgx-spots">' + cards.map((c) => {
    const locked = c.level > lvl;
    return `<div class="sgx-spot${locked ? ' locked' : ''}">`
      + `<span class="sgx-spot-ic${skill === 'fishing' ? ' sg-fish-spot' : ''}">${c.icon && ITEMS[c.icon] ? itemIconSVG(c.icon, skill === 'fishing' ? 68 : 30) : '&#128205;'}`
      + (c.level ? `<span class="sgx-spot-lv" title="${locked ? `Needs level ${c.level}` : `Level ${c.level}`}">${locked ? '&#128274;' : ''}${formatNumber(c.level)}</span>` : '') + '</span>'
      + `<span class="sgx-spot-txt"><b>${esc(c.name)}</b><small title="${c.sub.replace(/"/g, '&quot;')}">${c.sub}</small></span>`
      + (c.go ? `<span class="sgx-spot-btns"><button type="button" class="wm-go" ${c.go}>Go</button><button type="button" class="wm-go cx-map" ${c.map}>Map</button></span>` : '')
      + '</div>';
  }).join('') + '</div>';
  const open = cards.filter((c) => c.level <= lvl).length;
  return foldHTML(fold, 'places', title, cards.some((c) => c.level) ? `${open} of ${cards.length} at your level` : `${cards.length}`, html, true);
}

// ---------------- Views ----------------

/** The guide's banner (styles/mapguides.css): the skill's painting, its name
 *  and level (in a pill), how far into the level you are (the Skills tab's
 *  bar) and, under them across the full width, what the skill is for. */
function headHTML(game, skill, compact = false) {
  const lvl = game.skills.level(skill);
  const id = skill === 'strength' ? 'attack' : skill;   // (Strength reads Melee's XP, as Skills.level does)
  const left = skillXpToNext(game.skills, id);
  const pct = Math.round(skillProgress(game.skills, id) * 100);
  const next = skill === 'fishing' ? fishCatalogue().find(f => f.level > lvl)
    : !COMBAT_SKILLS.includes(skill) && guideEntries(skill).find((entry) => entry.level > lvl);
  const goal = next ? `<small>Next at level ${formatNumber(next.level)} · ${esc(next.label || next.name)}</small>` : '';
  return `<div class="sg-head sgx-head"><span class="skill-icon">${skillIconSVG(skill, 64)}</span><div><b>${esc(skillName(skill))} <span class="sgx-lv">Level ${formatNumber(lvl)}</span></b>`
    + `<span class="sgx-head-xp"><span class="sgx-meter" aria-hidden="true"><i style="width: ${pct}%"></i></span>`
    + `<small>${left ? `${formatNumber(Math.ceil(left))} xp to level ${formatNumber(lvl + 1)}` : 'Top level'}</small>${goal}</span>`
    + (compact ? '' : `<span class="sgx-use">${esc(SKILL_GUIDES[skill].use)}</span>`) + '</div></div>';
}

// The board stays above either view. Refresh counts in place while gathering
// so the open request, keyboard focus and scroll position survive each search.
function mountSharingBoard(ui, body) {
  const { game } = ui;
  const panel = body.ownerDocument.createElement('details');
  panel.className = 'sg-sharing';
  panel.innerHTML = `<summary>Neighbourhood requests <span></span></summary>
    <p>Volunteers collect one of each item from your bag. Tap an item to find it. Share only what you can spare.</p>
    <p>Ask first. Collect fresh food directly from volunteers who check storage, packaging and dates.</p>
    <div class="sg-requests">${SHARING_REQUESTS.map(({ name, region, items }) => `<section>
      <b>${esc(name)}</b>
      <span>${esc(region)} · <strong></strong></span>
      ${items.map(id => `<div class="sg-donation">${itemBtn(id, '', 42)}<small></small></div>`).join('')}
      <button type="button" class="wm-go" aria-label="Share one pair for ${esc(name)}">Share pair</button>
      <span role="status"></span>
    </section>`).join('')}</div>`;
  body.querySelector('.sg-gallery-nav').after(panel);
  for (const item of panel.querySelectorAll('[data-item]')) item.dataset.catalogueSkill = 'freeganism';
  const badge = panel.querySelector('summary span');
  const setText = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const rows = [...panel.querySelectorAll('section')].map((row, index) => {
    const request = SHARING_REQUESTS[index];
    const reward = row.querySelector('strong'), button = row.querySelector('.wm-go');
    const status = row.querySelector('[role="status"]'), counts = row.querySelectorAll('small');
    let shared = 0, earned = 0;
    let shelf;
    const packed = () => request.items.map(id => game.inventory.count(id) > 0);
    if (game.camera?.view3d?.portrait) {
      const inspect = body.ownerDocument.createElement('button');
      inspect.type = 'button';
      inspect.textContent = 'See pair in 3D';
      inspect.className = 'model-button';
      inspect.setAttribute('aria-expanded', 'false');
      button.before(inspect);
      inspect.addEventListener('click', () => {
        if (shelf) {
          shelf.root.remove();
          shelf = undefined;
        } else {
          shelf = showModel(inspect, game, {
            type: 'sharing', name: request.name, items: request.items, packed: packed(),
          }, { angle: -.16, tilt: .299, caption: 'A tick means you have it in your bag.' });
        }
        inspect.textContent = shelf ? 'Hide pair' : 'See pair in 3D';
        inspect.setAttribute('aria-expanded', !!shelf);
      });
    }
    button.addEventListener('click', () => {
      const gain = shareRescue(game, index);
      if (gain) {
        shared++;
        earned = Math.round((earned + gain) * 100) / 100;
        status.textContent = `${shared} ${shared === 1 ? 'pair' : 'pairs'} shared · +${earned} reputation this visit`;
      }
      sync();
    });
    return () => {
      const gain = sharingReward(game, request);
      let ready = gain > 0;
      request.items.forEach((id, i) => {
        const count = game.inventory.count(id);
        setText(counts[i], `${formatNumber(count)} in bag`);
        counts[i].classList.toggle('missing', !count);
        if (!count) ready = false;
      });
      if (shelf) {
        const next = packed();
        if (next.some((v, i) => v !== shelf.subject.packed[i])) {
          shelf.subject.packed = next;
          shelf.draw();
        }
      }
      setText(reward, gain ? `+${gain} reputation` : 'Max reputation');
      if (button.disabled !== !ready) button.disabled = !ready;
      return ready;
    };
  });
  const sync = () => setText(badge, `${rows.filter(update => update()).length} of ${rows.length} ready`);
  sync();
  const syncView = ui.modal?.syncLifeAuto;
  if (ui.modal) ui.modal.syncLifeAuto = () => {
    syncView?.();
    if (body.contains(panel)) sync();
  };
}

export function hawkerArt(game, centre = false) {
  if (game.world?.country) {
    const key = game.hawker.obj?.art;
    return key ? `assets/${key}.webp` : 'assets/icons/skill-hawkering.webp';
  }
  return centre ? 'assets/world/obj-hawker_centre.webp' : 'assets/world/obj-hawker_counter.webp?v=2';
}

function hawkerGuideHTML(game) {
  const h = game.hawker;
  const title = game.world?.country ? h.location + ' hawker stall' : 'Marina Bay hawker centre';
  const intro = h.rented ? 'Stock dishes in your bag or bank. Serve quickly for bigger tips.'
    : `Rent once for ${formatNumber(STALL_RENT)} coins. Cook a dish and serve your first customer for coins and XP.`;
  return `<section class="hwk-guide">
    <div class="hwk-order"><img src="${esc(hawkerArt(game, true))}" alt="">
      <div><b>${esc(title)}</b><small>${intro}</small></div></div>
    <div class="hwk-controls">
      <button class="wm-go" type="button" data-hawker="stall">Your stall</button>
      <button class="hwk-pill" type="button" data-hawker="wok">${itemIconSVG('kaya_toast', 30)} Wok</button>
      <button class="hwk-pill" type="button" data-hawker="menu">${itemIconSVG('chicken_rice', 30)} Menu</button>
    </div>
  </section>`;
}

/** A life skill's perks and recipe milestones, each locked or unlocked,
 *  then past 99 a row saying how much more strongly their bonuses work now
 *  (they keep growing to level 30,000), with the skill's teleport button once
 *  it's open. '' for other skills. */
export function unlockLadderHTML(game, skill) {
  const lvl = game.skills.level(skill);
  const ladder = unlockLadder(skill, lvl);
  if (!ladder.length) return '';
  const tp = skillTeleportOf(game, skill), wait = skillTeleportWait(game), m = unlockGrowth(lvl), shown = unlockGrowthText(lvl);
  const growRow = m > 1 ? `<div class="sgx-unlock on"><span class="sg-lvl">${UNLOCK_LEVELS.at(-1)}+</span><span><b>&#10003; Still growing</b>`
    + `<small>Every bonus above ${shown ? `now works ${shown} as strongly` : 'grows a little with every level'}${unlockTopText(lvl, 'it')}</small></span></div>` : '';
  return `<div class="sgx-unlocks"><b>${playIconHTML('ui-skill_unlock', 18)} Unlocks</b>${ladder.map((u) => `<div class="sgx-unlock${u.unlocked ? ' on' : ''}">`
    + `<span class="sg-lvl">${formatNumber(u.level)}</span><span><b>${u.unlocked ? '&#10003; ' : '&#128274; '}${esc(u.name)}</b><small>${esc(u.desc)}</small></span></div>`).join('')}`
    + growRow
    + (tp ? `<button type="button" class="wm-go sgx-tp" data-skilltp="${esc(skill)}"${wait ? ' disabled' : ''}>Teleport to ${esc(STATION_BY_ID[tp]?.name || tp)}${wait ? ` (${Math.ceil(wait * 0.6)}s)` : ''}</button>` : '')
    + '</div>';
}

const carriesTool = (game, id) => game.inventory?.has?.(id) || game.equipment?.get('weapon') === id;

function toolSummary(game, rows, required) {
  const active = rows.filter((r) => r.inUse);
  if (active.length > 1) return `${active.length} tools ready`;
  if (active.length === 1) return `using ${iname(active[0].id)}`;
  const locked = rows.find((r) => carriesTool(game, r.id));
  if (locked) return `${iname(locked.id)} needs level ${locked.level}`;
  const ready = required.filter((t) => carriesTool(game, t.id));
  if (ready.length === 1) return `${iname(ready[0].id)} carried`;
  return ready.length ? `${ready.length} tools carried` : 'no tools carried';
}

/** Portable requirements and gathering tool tiers, with the selected gear marked. */
export function toolLadderHTML(game, skill, rows = toolLadder(game, skill), required = recipeToolsFor(skill)) {
  if (!rows.length && !required.length) return '';
  const requirements = required.length ? `<div class="sgx-unlock on"><span class="sg-text"><b>${skill === 'archaeology' ? 'Relic restoration' : skill === 'beekeeping' ? 'Honey harvest' : 'Required tools'}</b>`
    + required.map(({ id }) => `<span class="sgx-gives">${itemBtn(id, '', 18)} <small>${carriesTool(game, id) ? 'Carried' : 'Needed'}</small></span>`).join('') + '</span></div>' : '';
  if (!rows.length) return `<div class="sgx-unlocks sgx-tools">${requirements}</div>`;
  const tiers = [...new Set(rows.map((r) => r.tier))];
  // Your level's own steady bonus (levelhaul.js): a chance of one more of each haul.
  const lv = game.skills.level(skill), lp = levelHaulPct(lv);
  const lvLine = `<div class="sgx-unlock on"><span class="sg-lvl">${lv}</span><span><b>Your level</b> <small>${Math.round(lp * 10) / 10}% chance of a bonus one with each haul (+${LEVEL_HAUL_PER}% a level to ${LEVEL_HAUL_CAP}% at level ${LEVEL_HAUL_CAP_LEVEL}, then slowly on to ${LEVEL_HAUL_TOP}% at level ${formatNumber(MAX_LEVEL)} and 100% at ${formatNumber(LEVEL_HAUL_SURE)})</small></span></div>`;
  const useText = skill === 'archaeology' ? 'Trowels speed up digging. You can also dig by hand.'
    : skill === 'fishing' ? 'Carry a rod. Only the best tier among your usable rod, net, pot and harpoon gives bonuses.'
    : skill === 'diving' ? 'Dive gear gives you more breath. You can also dive without gear.'
    : 'The best tool you can use is selected from your gear and pack.';
  return `<div class="sgx-unlocks sgx-tools">${requirements}<div class="modal-hint">${useText}</div>${tiers.map((t) => {
    const rs = rows.filter((r) => r.tier === t), use = rs.some((r) => r.inUse);
    return `<div class="sgx-unlock${rs[0].usable ? ' on' : ''}"><span class="sg-lvl">${formatNumber(rs[0].level)}</span><span><span class="sgx-gives">${rs.map((r) => itemBtn(r.id, r.inUse ? '&#10003; ' : '', 18)).join('')}</span>`
      + `<small>${esc(rs[0].bonus)}${use ? ' (in use)' : ''}</small></span></div>`;
  }).join('')}${lvLine}</div>`;
}

// How to start Hunter: the snare, where to get another, the first traps and bait.
const HUNTER_START = '<div class="sgx-howto"><b>How to start:</b> you begin with a hunting snare (a spare costs 10 coins at the Kampong General Store or Kranji Farm Supplies). '
  + 'The first traps are the bird snares just north of Kampong Glam. At wildlife habitats, follow the trail and collect shed materials without catching the animal. Use the same snare and gathering controls. Carry hunter bait for more XP and a chance of double catches.</div>'
  + '<div class="sgx-howto"><b>Train through combat</b> · Defeat creatures that never attack first, manually or with Auto Battle. Earn 10 base Hunter XP per creature level, minimum 50. Look in the Monster Codex for eligible targets. Bosses, guards, summons and wave enemies are excluded.</div>';

// How to start Diving: no gear needed, where the first reef is, and the breath meter.
const DIVING_START = '<div class="sgx-howto"><b>How to start:</b> walk to the shell shallows on Sentosa Beach and tap the reef: you can free-dive with no gear. '
  + 'Each dive lasts your breath (the blue bar over your head), then you come up for air. A snorkel, dive mask, fins and the rest (the Kampong General Store sells the first five) let you stay down longer.</div>';

// How to start Archaeology: where the first site is, the bench and the museum.
const ARCHAEOLOGY_START = '<div class="sgx-howto"><b>How to start:</b> the old kampong ruins in the west of Bukit Timah are the first dig site: tap one to dig (no tool needed; a trowel from the Kampong General Store is faster). '
  + 'Now and then you find an encrusted relic. Clean it at the restoration bench in Chinatown with a soft brush (the General Store sells those too), then give it to Curator Siti beside the bench for her museum.</div>';

/** Firemaking's own start button: light a fire right here, best logs first
 *  (game.startFiremaking), with what you'd burn and what you're missing. */
export function fireStartHTML(game) {
  const tinder = game.hasTool('tinderbox');
  const logs = game.burnableLogs();
  const n = logs.reduce((t, id) => t + game.inventory.count(id), 0);
  const ok = tinder && logs.length > 0;
  const why = !tinder ? 'You need a tinderbox (the Kampong Guide hands one out).'
    : logs.length ? `Burns your best logs first: ${esc(iname(logs[0]))}${logs.length > 1 ? ` then ${logs.length - 1} more kind${logs.length > 2 ? 's' : ''}` : ''} (${formatNumber(n)} in your bag).`
      : 'No logs you can burn in your bag: chop some trees first.';
  return `<div class="sgx-howto sg-fire"><button type="button" class="wm-go sg-fire-btn" data-fire="1"${ok ? '' : ' disabled'}>Light a fire here</button><span>${why}</span></div>`;
}

const hasSourceTabs = skill => PICK_SKILLS.has(skill) || skill === 'thieving' || skill === 'agility';

function toolbarHTML(st, chips, placeholder) {
  const sort = st.view === 'skill' && hasSourceTabs(st.skill) && st.filter !== 'restore'
    ? `<button type="button" class="sgx-chip${st.highXp ? ' on' : ''}" aria-pressed="${!!st.highXp}" data-high-xp="1">Highest XP first</button>` : '';
  return `<div class="cx-filters sgx-bar"><input class="bank-search cx-search sgx-search" type="search" placeholder="${esc(placeholder)}" value="${esc(st.search || '')}" aria-label="Search">`
    + `<button type="button" class="wm-go sgx-res" data-resources="1">Resources</button></div>`
    + (chips.length > 1 ? `<div class="sgx-chips">${chips.map((c) => `<button type="button" class="sgx-chip${st.filter === c.id ? ' on' : ''}" data-filter="${esc(c.id)}">${esc(c.name)}</button>`).join('')}${sort}</div>` : '');
}

/** The rows of a skill guide that match the search and filter: { html, total }. */
export function skillListHTML(game, skill, st) {
  const t = (st.search || '').trim().toLowerCase();
  const lvl = game.skills.level(skill);
  const bonusOdds = sourceOdds(game, skill);
  const counts = { all: 0 };
  const country = st.country || 'all';
  const matchCountry = (source, matchesText) => {
    const id = source?.key || 'farm_patch';
    let countries = resourceCountries(id);
    // A shared node can match the query in only one place. Count it once
    // in All and only in the countries with that location.
    if (t && !matchesText) countries = countries.filter(c => {
      const home = game.world?.country ? game._singapore : game;
      const places = c === 'Singapore' && home ? regionsOf(home, [id]) : resourcePlaces(id, c);
      return [c, ...places].some(z => z.toLowerCase().includes(t));
    });
    if (!countries.length) return false;
    counts.all++;
    for (const c of countries) counts[c] = (counts[c] || 0) + 1;
    return country === 'all' || countries.includes(country);
  };
  let rows;
  if (skill === 'farming') {
    // One ladder, one search, one page limit. A ripe crop can be picked
    // even if you've already planted your last seed.
    const patches = patchToTend(game);
    const list = guideEntries(skill).filter(({ level, source, recipe, label, detail }) => {
      if ((st.filter === 'beds' && !source) || (st.filter === 'crops' && !recipe)) return false;
      if ((st.filter === 'next' && level <= lvl) || (st.filter === 'level' && level > lvl)) return false;
      if (st.filter === 'now') {
        if (source && level > lvl) return false;
        if (recipe && !patches.ripe.has(recipe.output.id) && !(patches.empty && canMake(game, recipe).ok)) return false;
      }
      return matchCountry(source, !t || [label, detail, ...(source?.gives || []).map((g) => iname(g.id)),
        ...(recipe ? ['Seeded crops', iname(recipe.output.id)] : ['Shared beds'])].some((word) => word.toLowerCase().includes(t)));
    });
    const xp = e => e.source ? actionXp(game, e.source) : recipeActionXp(game, e.recipe);
    if (st.highXp) list.sort((a, b) => xp(b) - xp(a));
    rows = list.map(({ source, recipe }) => () => source ? sourceRowHTML(game, source, st, bonusOdds) : recipeRowHTML(game, recipe, { patches }));
  } else if (GATHER_SKILLS.includes(skill) && !CHECKIN_SKILLS.has(skill) && st.filter !== 'restore') {
    let list = gatherSources(skill === 'fishing' ? game : null).filter((s) => s.skill === skill);
    if (skill === 'fishing') list.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    if (st.filter === 'now') list = list.filter((s) => s.available !== false && s.level <= lvl && (!s.tool || game.hasTool(s.tool)));
    if (st.filter === 'level') list = list.filter(s => s.level <= lvl);
    if (st.filter === 'next') list = list.filter((s) => s.level > lvl || (skill === 'fishing' && s.gives.some((g) => g.level > lvl)));
    list = list.filter(s => matchCountry(s, !t || s.name.toLowerCase().includes(t) || s.water?.includes(t)
      || s.gives.some(g => (skill !== 'fishing' || st.filter !== 'now' || g.chance) && iname(g.id).toLowerCase().includes(t))));
    if (st.highXp) list.sort((a, b) => actionXp(game, b) - actionXp(game, a));
    rows = list.map((s) => () => sourceRowHTML(game, s, st, bonusOdds));
  } else {
    // Let players search for a find and see ready alternatives without
    // repeating a recipe dozens of times in the normal unlock list.
    const finds = st.filter === 'finds';
    let list = recipesFor(skill, finds || st.filter === 'now' || !!t);
    if (finds) list = list.filter((r) => r.fieldFind);
    else if (t && st.filter !== 'now') list = list.filter((r) => !r.fieldFind || iname(r.fieldFind).toLowerCase().includes(t));
    if (t) {
      const effect = t.replace(/^offen(?:se|sive)$/, 'offence').replace(/^defen(?:se|sive)$/, 'defence');
      list = list.filter((r) => recipeLabel(r).toLowerCase().includes(t) || r.inputs.some((i) => iname(i.id).toLowerCase().includes(t))
        || (skill === 'enchanting' && r.note.toLowerCase().includes(effect)));
    }
    if (st.filter === 'now') list = list.filter((r) => {
      const ready = canMake(game, r);
      return ready.ok && ready.tool;
    });
    else if (st.filter === 'level') list = list.filter((r) => r.level <= lvl);
    else if (st.filter === 'next') list = list.filter((r) => r.level > lvl);
    else if (st.filter && st.filter.startsWith('kind:')) list = list.filter((r) => r.kind === st.filter.slice(5));
    rows = list.map((r) => () => recipeRowHTML(game, r, { sourceActions: !!r.fieldFind }));
  }
  const shown = st.shown || PAGE;
  const cards = rows.slice(0, shown).map((f) => f()), html = cards.join('');
  const capNote = lvl >= maxLevelFor(skill) ? '<div class="modal-hint">XP is capped. The amounts below let you compare activities.</div>' : '';
  const head = `<div class="cx-count">${formatNumber(rows.length)} ${rows.length === 1 ? 'entry' : 'entries'}${rows.length > shown ? `, showing ${formatNumber(shown)}` : ''}</div>` + capNote
    + (html.includes('sgx-xph"') ? xpMinuteNote(skill) : ''), tail = pagedMore(shown, rows.length);
  // The pieces too (head, cards, tail), for a first opening that adds the cards a few at a time.
  const empty = st.filter !== 'restore' && hasSourceTabs(skill)
    ? `<div class="sg-gallery-empty">No matching sources${country === 'all' ? '' : ' in ' + esc(country)}. <button type="button" data-reset-sources="1">Show all countries and sources</button></div>`
    : '<div class="modal-hint">Nothing matches.</div>';
  return { total: rows.length, counts, html: head + (html || empty) + tail, head, cards, tail };
}

/** Pieces at one skill level can have different overall Combat requirements. */
function combatGearRows(game, tier, lvl) {
  const groups = new Map();
  for (const id of tier.ids) {
    const eq = ITEMS[id].equip;
    const needs = eq.combatLevel ? gearLevelText(eq) : '';
    if (!groups.has(needs)) groups.set(needs, []);
    groups.get(needs).push(id);
  }
  return [...groups].map(([needs, ids]) => {
    const ok = needs ? meetsReq(ids[0], game.skills).ok : lvl >= tier.level;
    const label = needs ? `<span>${ok ? '✓ ' : 'Needs '}${esc(needs)}</span>` : '';
    return `<div class="sg-row${ok ? ' sgx-got' : ' locked'}"><span class="sg-lvl">${tier.level}</span><span class="sg-text sgx-text">${label}<span class="sgx-gives">`
      + ids.slice(0, 6).map((id) => itemBtn(id)).join('') + (ids.length > 6 ? `<small>and ${ids.length - 6} more</small>` : '') + '</span></span></div>';
  }).join('');
}

/** Expand the recommended hunting ground so the player can see its attack warnings. */
function summitPacksHTML(game, spots, best) {
  const packs = spots.filter(s => s.ground);
  if (!packs.length) return '';
  const tells = { single: 'Step off the marked tile', blast: 'Leave the blast zone',
    nova: 'Back away from the creature', tracking: 'Keep moving until it lands' };
  const rows = packs.map(s => {
    const entries = s.ids.map(id => {
      const d = game.regionalMonsters.get(s.region).get(id);
      const art = portraitFor(id, d);
      const image = art ? `<img alt="" loading="lazy" width="44" height="44" src="${esc(art.src)}" style="filter:${esc(art.tint || 'none')}">` : '';
      return `<div class="sgx-drop">${image}<span><b>${esc(d.name)} · Lv ${formatNumber(d.level)}</b>`
        + `<small>${esc(d.groundMove.name)} · ${tells[d.groundMove.pattern]}</small></span>`
        + sourceNpcButtons(id, d.name, false, s.region) + '</div>';
    }).join('');
    return `<details class="sg-summit"${s.ground === best?.ground ? ' open' : ''}><summary><b>${esc(s.ground)}</b> · Lv ${s.label}`
      + `<small>${esc(s.region)}</small></summary>${entries}</details>`;
  }).join('');
  return '<div class="skill-group">Summit packs</div><div class="sgx-intro">Choose a hunting ground to see the monsters and how to dodge their attacks.</div>' + rows;
}

/** A fighting skill's guide: perks, gear by level, its extra list, and where to train. */
export function combatGuideHTML(game, skill) {
  const lvl = game.skills.level(skill);
  let html = '';
  const cl = game.fightLevel?.() || game.skills.combatLevel?.() || lvl;
  const spotRow = (s, ids, note) => {
    const defs = game.regionalMonsters.get(s.region);
    const gap = id => Math.abs(defs.get(id).level - cl);
    const pick = ids.reduce((a, b) => gap(b) < gap(a) ? b : a);
    const d = defs.get(pick);
    return `<div class="sg-row"><span class="sg-lvl">${s.ground ? '★' : s.lo}</span><span class="sg-text"><b>${esc(s.ground || s.region)} · Lv ${s.label}</b><span>${note}${esc(d.name)} (Lv ${formatNumber(d.level)})</span></span>`
      + `<span class="sgx-btns"><button type="button" class="wm-go" data-npc="${esc(pick)}" data-region="${esc(s.region)}">Go</button></span></div>`;
  };
  const [best] = bestSpotsFor(game, cl, 1);
  const spots = trainingSpots(game);
  if (best) {
    const next = spots.find(s => !s.optional && s.lo > cl);
    html += `<div class="skill-group">Train at fight level ${cl}</div>` + spotRow(best, best.near, 'Try ');
    if (next) html += spotRow(next, next.ids, 'Next up · ');
  }
  if (best?.ground) html += summitPacksHTML(game, spots, best);
  const perks = perkLadder(skill);
  if (perks.length) {
    html += `<div class="skill-group">Passive perks <small>(one every 20 levels; past 200 they rank up)</small></div>`
      + perks.map((p) => `<div class="sg-row${lvl >= p.level ? ' sgx-got' : ' locked'}"><span class="sg-lvl">${p.level}</span><span class="sg-text"><b>${esc(p.name)}</b><span>${esc(p.desc)}</span></span></div>`).join('');
  }
  const gearSkill = skill === 'hitpoints' ? null : skill;
  const tiers = gearSkill ? gearTiers(gearSkill) : [];
  if (tiers.length) {
    html += '<div class="skill-group">Gear your level unlocks</div>' + tiers.map((tier) => combatGearRows(game, tier, lvl)).join('');
  }
  const ex = combatExtras(skill, game.jobClass);   // a Priest or a Zealot sees only its own spells
  if (ex) {
    html += `<div class="skill-group">${esc(ex.title)}</div>` + ex.rows.map((r) => `<div class="sg-row${!r.level || lvl >= r.level ? '' : ' locked'}">${r.level ? `<span class="sg-lvl">${formatNumber(r.level)}</span>` : ''}<span class="sg-text sgx-text"><b>${r.items?.length === 1 && r.items[0] && ITEMS[r.items[0]] && !r.level ? itemBtn(r.items[0]) : esc(r.name)}</b><span>${esc(r.text)}</span>`
      + (r.items && r.level ? `<span class="sgx-gives">${r.items.map((id) => itemBtn(id)).join('')}</span>` : '') + '</span></div>').join('');
    if (ex.rewards) html += `<div class="skill-group">Slayer point rewards</div>` + ex.rewards.map((r) => `<div class="sg-row"><span class="sg-text sgx-text"><span class="sgx-out">${itemBtn(r.id, r.qty > 1 ? `${formatNumber(r.qty)} × ` : '')}</span><span>${r.cost} Slayer points</span></span></div>`).join('');
  }
  if (skill === 'prayer') html += `<div class="skill-group">Bones</div>` + recipesFor('prayer').map((r) => recipeRowHTML(game, r)).join('');
  if (spots.length) html += '<div class="skill-group">Every region <small>Boss levels vary</small></div>'
    + spots.filter(s => !s.ground).map(s => spotRow(s, s.ids, s.wild ? 'Wilderness · ' : s.optional ? 'Via the Wilderness · ' : '')).join('');
  if (!best?.ground) html += summitPacksHTML(game, spots, best);
  return html;
}

/** The Resources index list for a search and shelf: { html, total }. */
export function resourcesListHTML(game, st) {
  const list = searchResources(st.search || '', st.cat || 'all');
  const shown = st.shown || PAGE;
  const rows = list.slice(0, shown).map((e) => {
    const bag = game.inventory?.count?.(e.id) || 0, bank = game.bank?.count?.(e.id) || 0;
    const cat = RESOURCE_CATS.find((c) => c.id === e.cat)?.name || '';
    return `<button type="button" class="cx-row sgx-res-row" data-item="${esc(e.id)}">${itemIconSVG(e.id, 32)}<span class="cx-row-main"><span class="cx-row-top"><b>${esc(e.name)}</b></span>`
      + glyphEffectHTML(e.id)
      + `<span class="cx-row-sub">${esc(cat)}${bag || bank ? ` · you have ${formatNumber(bag)}${bank ? ` (+${formatNumber(bank)} banked)` : ''}` : ''}</span></span></button>`;
  }).join('');
  return { total: list.length, html: `<div class="cx-count">${formatNumber(list.length)} of ${formatNumber(resourceIndex().length)} resources</div><div class="cx-list">${rows || '<div class="modal-hint">Nothing matches.</div>'}</div>` + pagedMore(shown, list.length) };
}

/** Sources and uses. The Encyclopedia supplies its own header and glyph details. */
export function itemPageHTML(game, id, st = {}, { sourcesOnly = false, hideHeader = false } = {}) {
  const e = itemEntry(id, game);
  const it = getItem(id);
  const glyph = !!(it.glyph || it.charm);
  const species = !hideHeader && !sourcesOnly && id.startsWith('raw_') && fishCatalogue().find(f => f.id === id);
  let html = '';
  if (!hideHeader) {
    const bag = game.inventory?.count?.(id) || 0, bank = game.bank?.count?.(id) || 0;
    const showLevel = it.equip?.combatLevel || it.raidTreasure;
    const locked = showLevel && game.skills && !meetsReq(id, game.skills).ok;
    const portrait = !sourcesOnly && st.catalogueSkill ? resourcePortrait(game, st.catalogueSkill, id, st.method, st.country)
      : species && fishPortrait(species, game, st.country);
    html = (portrait ? portrait + '<div class="sgx-item-head"><div>'
      : `<div class="sgx-item-head">${itemIconSVG(id, 56)}<div><b>${esc(e.name)}</b>`)
      + (glyph ? '' : `<span class="cx-examine">${esc(it.examine || '')}</span>`)
      + (showLevel ? `<span class="${locked ? 'gear-tag lock' : 'cx-note'}">Needs ${esc(gearLevelText(it.equip, game.skills))}</span>` : '')
      + `<span class="cx-note">${esc(RESOURCE_CATS.find((c) => c.id === e.cat)?.name || '')} · you have ${formatNumber(bag)}${bank ? `, ${formatNumber(bank)} in the bank` : ''}${it.value ? ` · worth ${formatNumber(it.value)} coins` : ''}</span></div></div>`;
    if (glyph) html += glyphUsageHTML(id);
    if (it.equip) html += boundGlyphsHTML(game.enchanting?.on(id));
  }
  html += signatureAbilitiesHTML(it);
  // ---- Where it comes from ----
  const by = (k) => e.sources.filter((s) => s.kind === k);
  let from = '';
  const nodes = by('node').sort((a, b) => a.source.level - b.source.level);
  if (nodes.length) {
    const hasRate = nodes.some((n) => xpRate(game, n.source));
    if (nodes.some((n) => n.source.skill === 'fishing')) from += fishingTackleHTML(game);
    from += `<h4>Gathered</h4>` + (hasRate ? '<div class="modal-hint sgx-xph-note"><b>≈ XP/min</b> covers everything you gather at that source, including other catches. Rates include current golden hours, rested XP and Focus. Travel and luck can vary.</div>' : '') + nodes.map((n) => {
      const s = n.source, ok = game.skills.level(s.skill) >= s.level;
      const { name, departure, label } = sourceLocation(game, s, st.country);
      if (s.skill === 'fishing') {
        const water = fishingSource(game, s), g = water.gives.find((give) => give.id === id);
        const def = OBJECTS[s.key], fish = def.catches.find((c) => c.id === (g.fromFish || id));
        const xp = speciesXp(game, def, fish);
        const rig = species && fishRequirement(game, water, g);
        const preview = rig ? `<button type="button" class="wm-go" data-fishing-tackle="${rig.key}" data-water-preview="${s.key}" data-target-fish="${id}" aria-label="Preview ${esc(species.name)} at ${esc(name)}">Preview</button>` : '';
        const status = [fishAvailability(game, water, g), water.reason, g.chance && castPaceText(game, def, water.tackle)].filter(Boolean).join(' · ');
        const tackle = g.tackles.map((key) => TACKLE[key].name).join(', ');
        const level = species ? species.waters.find(w => w.key === s.key)?.level ?? g.level : g.level;
        return `<div class="sg-row sgx-row${g.chance ? '' : ' locked'}"><span class="sg-lvl">${formatNumber(level)}</span><span class="sg-text sgx-text"><b>${esc(name)}`
          + ` <small>${esc(s.water)} · ${xpText(xp)} xp per fish · ${esc(status)}</small>${g.chance ? xpMinuteBadge(game, water) : ''}</b>`
          + `<span>Rod · ${esc(tackle)}</span><span class="sgx-where">${label}</span></span>`
          + (departure || sourceObjectButtons(s.objIds, name, { unlocked: g.chance > 0, tool: s.tool, preview })) + '</div>';
      }
      const give = s.gives.find(g => g.id === id);
      const chance = s.skill === 'mining' ? miningOdds(game, OBJECTS[s.key]).dropChance(give) : n.chance;
      const reward = nodeReward(game, s, give);
      const xp = `${reward.extra ? '+' : ''}${xpText(reward.xp)} xp ${reward.unit}` + (reward.bonus && !reward.extra ? ' · No extra XP' : '');
      return `<div class="sg-row sgx-row${ok ? '' : ' locked'}"><span class="sg-lvl">${formatNumber(s.level)}</span><span class="sg-text sgx-text"><b>${esc(name)}${s.spot && s.spot !== s.name ? ` <small>(${esc(s.spot)})</small>` : ''} <small>${esc(skillName(s.skill))} · ${xp}${chance < 0.999 ? ` · ${give.offer ? dropPercent(chance) : chanceText(chance)}` : ''}${n.max > 1 ? ` · ${n.min}-${n.max} at a time` : ''}</small>${xpMinuteBadge(game, s)}</b>`
        + (reward.bonus ? '' : nodeOddsHTML(s, sourceOdds(game, s.skill)))
        + `<span class="sgx-where">${s.tool ? `Needs ${esc(TOOL_NAMES[s.tool] || s.tool)}` : ''}${label}</span></span>`
        + `${departure || (s.objIds ? sourceObjectButtons(s.objIds, name, { unlocked: ok, tool: s.tool }) : s.npcId ? sourceNpcButtons(s.npcId, s.name) : '')}</div>`;
    }).join('');
  }
  for (const { crossing } of by('voyage')) {
    const first = crossing.voyages[0];
    const prerequisite = VOYAGES.find(v => v.id === first.requires);
    const xp = base => xpText(islandRunXp(game, 'sailing', base));
    from += `<h4>Sailing · Level ${formatNumber(crossing.level)}</h4>`
      + `<p class="modal-hint">Pilot either direction for one item. Earn ${xp(first.xp)} XP on the first crossing${first.freight ? ' or with freight' : ''} and ${xp(crossing.xp)} XP per repeat at full pace. Direct passage and Auto practice give no items.</p>`
      + (prerequisite ? `<p class="modal-hint">Chart ${esc(LANDINGS[prerequisite.to].name)} first.</p>` : '')
      + crossing.voyages.map(({ from, to }) => `<div class="sg-row sgx-row"><span class="sg-text sgx-text"><b>${esc(LANDINGS[from].name)}</b><span>To ${esc(LANDINGS[to].name)}</span></span>`
        + `<span class="sgx-btns"><button type="button" class="wm-go" data-dock-go="${from}">Go</button>`
        + `<button type="button" class="wm-go cx-map" data-dock-map="${from}">Map</button></span></div>`).join('');
  }
  for (const s of by('expedition')) {
    const town = TOWN_RAIDS.find(p => p.name === s.place);
    from += `<h4>${town ? 'Town raid · ' + esc(town.country) : 'Expeditions'} · ${esc(s.place)}</h4><p class="modal-hint">Earn one on your first clear of each difficulty. Normal awards Superior gear, Hard awards Epic, Nightmare awards Legendary and Mythic awards Mythic.</p>`;
    if (town) from += `<button type="button" class="wm-go" data-overseas="1">Open overseas departures</button>`;
  }
  for (const s of by('raidTreasure')) {
    const town = TOWN_RAIDS.find(p => p.id === s.port);
    const village = VILLAGE_RAIDS.find(p => p.port === s.port);
    const odds = pillage => treasureChance(0, pillage) + '–' + treasureChance(EXPEDITION_TIERS.length - 1, pillage) + '%';
    from += `<h4>Mythic raid treasure · ${esc(town.country)}</h4>`
      + `<p class="modal-hint">Win a town raid at ${esc(town.name)} for a ${odds(false)} chance to find this relic. A successful Pillage there or at ${esc(village.name)} gives a ${odds(true)} chance. Higher difficulties improve the odds. After winning at either settlement, you can also choose it for ${RAID_TREASURE_COST} raid seals in the campaign treasury.</p>`
      + '<button type="button" class="wm-go" data-overseas="1">Open overseas travel</button>';
  }
  for (const s of by('christmasGift')) {
    from += `<h4>Christmas on Orchard</h4><div class="sgx-drop"><span>Unwrap ${itemBtn(s.from, '', 22)} in your backpack.</span></div>`;
  }
  for (const s of by('paradeTrade')) {
    from += `<h4>Orchard Night Parade</h4><div class="sgx-drop"><span>Trade ${s.qty} × ${itemBtn(s.from, '', 22)} in your backpack.</span></div>`;
  }
  for (const { trail } of by('trail')) {
    from += `<h4>Hidden Trails</h4><div class="sgx-drop"><span>Help a visitor at ${trail.place}. Look for the ${trail.find.toLowerCase()} while training ${skillName(trail.skill)}.</span></div>`;
  }
  for (const s of by('fieldFind')) {
    from += `<h4>Field find</h4><div class="sgx-drop"><span>Collected while gathering ${itemBtn(s.from, '', 20)}.</span></div>`;
  }
  for (const s of by('fieldwork')) {
    const material = it.fieldMaterial;
    const pair = material ? itemBtn(material, '2 × ', 20) : 'two matching field finds';
    from += `<h4>Fieldwork</h4><div class="sgx-drop"><span>In Gear → Fieldwork, choose ${itemBtn(s.from, '', 20)} and ${pair}. Review the stats before selecting Rework gear.</span></div>`;
  }
  const made = by('recipe').filter((s) => !s.recipe.fieldFind);
  if (made.length) from += `<h4>Made</h4>` + made.map((s) => recipeRowHTML(game, s.recipe, { showSkill: true, sourceActions: true, outputDescribed: glyph })).join('');
  const variants = by('recipe').map((s) => s.recipe).filter((r) => r.fieldFind);
  if (variants.length) {
    const carried = variants.filter((r) => game.inventory?.count?.(r.fieldFind));
    from += '<details><summary>Field finds · ' + carried.length + ' of ' + variants.length + ' in your bag</summary>'
      + '<p class="modal-hint">Select a find to see its recipe. Bring it to the station and open Field finds.</p>'
      + '<div class="sgx-then">' + [...carried, ...variants.filter((r) => !carried.includes(r))]
        .map((r) => itemBtn(r.fieldFind, '', 18)).join('') + '</div></details>';
  }
  const shops = by('shop');
  if (shops.length) from += '<h4>Bought</h4><div class="sgx-drops">' + shops.map((s) => {
    const location = nearestShopkeeper(game, s.shopId);
    const buttons = location ? `<span class="sgx-btns"><button type="button" class="wm-go" data-shopgo="${esc(s.shopId)}" data-label="${esc(s.name)}">Go</button>`
      + `<button type="button" class="wm-go cx-map" data-shopmap="${esc(s.shopId)}" data-label="${esc(s.name)}">Map</button></span>` : '';
    return `<div class="sgx-drop"><span><b>${esc(s.name)}</b> <small>${formatNumber(s.price)} coins</small></span>${buttons}</div>`;
  }).join('') + '</div>';
  // Monsters and bosses apart: a boss's ten rolls a kill would otherwise bury
  // the everyday creatures you can farm.
  const hab = codexHabitats(game);
  const dropList = (title, list, key, n, condition = 'rough chance a kill') => {
    if (!list.length) return '';
    const shownN = st[key] ? list.length : n;
    const describeChance = list[0].classId || list[0].bossTool || list[0].championStyle ? dropPercent : chanceText;
    return `<h4>${title} <small>(${formatNumber(list.length)} · ${esc(condition)})</small></h4><div class="sgx-drops">`
      + list.slice(0, shownN).map((d) => {
        const who = d.classIds?.includes(game.jobClass) ? 'your class' : d.classIds?.map((id) => CLASS_BY_ID[id].name).join(', ');
        const conversion = d.convertedFrom ? ` · converts from ${iname(d.convertedFrom)}` : '';
        const destination = d.country || (d.boss && 'Singapore');
        const area = d.region || (hab.get(d.npcId) || []).slice(0, 2).join(', ') || (d.boss ? getNpc(d.npcId).zone : '');
        const where = [area, destination].filter(Boolean).join(', ');
        const travel = destination && destination !== (game.world?.country || 'Singapore')
          ? '<button type="button" class="wm-go" data-overseas="1">Travel map</button>'
          : sourceNpcButtons(d.npcId, d.name, !!(d.championStyle || d.champion), d.region);
        const amount = d.max > 1 ? (d.min === d.max ? formatNumber(d.min) : `${formatNumber(d.min)}–${formatNumber(d.max)}`) : '';
        const chance = who ? '' : `<i>${amount ? `${amount} per pick · ` : ''}${describeChance(d.chance)}</i>`;
        return `<div class="sgx-drop"><span><b>${esc(d.name)}</b> <small>lvl ${formatNumber(d.level)}${where ? ` · ${esc(where)}` : ''}${who ? ` · for ${esc(who + conversion)}` : ''}</small></span>${chance}`
          + travel + '</div>';
      }).join('')
      + '</div>' + (list.length > shownN ? `<button type="button" class="cx-more" data-all="${key}">Show all ${formatNumber(list.length)}</button>` : '');
  };
  const drops = by('drop');
  from += dropList('Monster drops', drops.filter((d) => !d.boss && !d.championStyle && !d.champion && !d.gunClass), 'allDrops', 8);
  from += dropList('Boss drops', drops.filter((d) => d.boss && !d.signature && !d.classId && !d.bossTool && !d.gunClass), 'allBoss', 4);
  from += dropList('Converted arrow drops', drops.filter(d => d.gunClass), 'allGunDrops', 8,
    it.roundKind === 'pistol' ? 'per kill for Pistolers' : 'per kill for Snipers and NS Regulars');
  from += dropList('World boss tools', drops.filter((d) => d.bossTool), 'allBoss', 4, 'per world boss loot payout');
  const signatures = drops.filter((d) => d.signature);
  const signatureClass = CLASS_BY_ID[signatures[0]?.classId]?.name;
  from += dropList('Boss signature drops', signatures, 'allSignatures', 4, `per boss loot payout${signatureClass ? ` · for ${signatureClass}` : ''}`);
  const classDrops = drops.filter((d) => d.classId && !d.signature && d.boss);
  if (classDrops.length) {
    from += dropList('Class equipment drops', classDrops, 'allClassDrops', 4, `per defeat for the ${CLASS_BY_ID[classDrops[0].classId].name} class`);
  }
  const championClassDrops = drops.filter((d) => d.champion);
  if (championClassDrops.length) {
    from += dropList('Champion class equipment', championClassDrops, 'allChampionClassDrops', 4,
      `per world champion kill for the ${CLASS_BY_ID[championClassDrops[0].classId].name} class`);
  }
  const champions = drops.filter((d) => d.championStyle);
  if (champions.length) {
    from += dropList('Champion drops', champions, 'allChampions', 8, `per world champion kill using ${CHAMPION_STYLE_NAME[champions[0].championStyle]}`);
  }
  const matched = by('matchedGear'), forMyClass = matched.filter((d) => d.classIds.includes(game.jobClass));
  from += dropList('Class-matched combat drops', forMyClass.length ? forMyClass : matched, 'allMatchedGear', 4, 'class-dependent loot');
  const quests = by('quest');
  if (quests.length) from += '<h4>Quest rewards</h4><div class="sgx-drops">' + quests.map((q) =>
    `<div class="sgx-drop"><span><b>${esc(q.name)}</b> <small>${esc(q.detail)}</small></span>${game.quests?.[q.questId]?.state === 'done'
      ? '<small>Completed</small>' : `<button type="button" class="wm-go" data-questgo="${esc(q.questId)}">Go</button>`}</div>`).join('') + '</div>';
  const misc = [];
  for (const s of by('raredrop')) {
    const from = s.minLevel > 1 ? `monsters of level ${s.minLevel} or higher` : 'any monster';
    misc.push(s.minLevel === s.bossMinLevel && s.chance === s.bossChance
      ? `Rare drops from ${from} (${chanceText(s.chance)} of rare table rolls)`
      : `Per rare table roll · Monsters Lv ${formatNumber(s.minLevel)}+ ${chanceText(s.chance)} · Bosses Lv ${formatNumber(s.bossMinLevel)}+ ${chanceText(s.bossChance)}`);
  }
  for (const s of by('hive')) misc.push(`Harvesting any bee hive with Beekeeping (${s.chance >= 1 ? 'every harvest' : `${chanceText(s.chance)} of harvests`})`);
  for (const s of by('nest')) misc.push(`A bird's nest from Woodcutting (${chanceText(s.chance)} of nests)`);
  for (const s of by('casket')) {
    const restriction = it.roundKind === 'pistol' ? ' for Pistolers' : it.roundKind === 'rifle' ? ' for all classes except Pistoler' : '';
    misc.push(`${AOrAn(esc(s.tier))} clue's reward casket (${chanceText(s.chance)} per roll${restriction})`);
  }
  for (const s of by('cull')) misc.push(`Now and then from culling harmless ${esc(s.from.join(', ').replace(/_/g, ' '))}${s.minLevel > 1 ? ' at Lv ' + formatNumber(s.minLevel) + '+' : ''}`);
  for (const s of by('token')) misc.push(`Pest Control token shop: ${s.qty} for ${s.cost} tokens`);
  for (const s of by('textileOrder')) misc.push(`Textile Arts ${s.level}: fill the ${esc(s.name)} order at the Chinatown textile workshop`);
  for (const s of by('slayer')) misc.push(`Slayer rewards: ${formatNumber(s.qty)} for ${s.cost} points`);
  if (misc.length) from += `<h4>Other ways</h4><ul class="sgx-ul">${misc.map((m) => `<li>${m}</li>`).join('')}</ul>`;
  html += `<div class="cx-sec"><h3 class="sgx-h3">Where it comes from</h3>${from || '<div class="modal-hint">No acquisition source is listed for this item.</div>'}</div>`;
  if (sourcesOnly) return html;
  // ---- What it's used in ----
  let used = '';
  if (e.recipes.length) {
    used += e.recipes.map((r) => {
      const then = r.output && e.then.find((t) => t.via === r.output.id);
      return recipeRowHTML(game, r, { showSkill: true, sourceActions: !!r.fieldFind })
        + (then?.makes.length ? `<div class="sgx-then"><small>${esc(iname(r.output.id))} then makes</small> ${then.makes.slice(0, st.allThen ? 999 : 10).map((x) => itemBtn(x, '', 18)).join('')}${then.makes.length > 10 && !st.allThen ? `<button type="button" class="sgx-chip" data-allthen="1">+${then.makes.length - 10} more</button>` : ''}</div>` : '');
    }).join('');
  }
  const other = glyph ? e.other.filter((o) => o.kind !== 'enchant' && o.kind !== 'drink') : e.other;
  if (other.length) used += `<h4>Other uses</h4><ul class="sgx-ul">${other.map((o) => `<li>${esc(o.text)}</li>`).join('')}</ul>`;
  if (e.noUse) used = '<div class="sgx-nouse">Sell it or offer it at the A-Worthy Monument.</div>' + used;
  if (used) html += `<div class="cx-sec"><h3 class="sgx-h3">Used in${e.recipes.length ? ` <small>(${e.recipes.length} recipe${e.recipes.length === 1 ? '' : 's'})</small>` : ''}</h3>${used}</div>`;
  return html;
}

/** Source buttons may be rendered by the guide, Codex, or recipe panel. */
export function handleItemSourceAction(ui, d, { trigger, showStatus, returnTask = ui.modal?.returnTask } = {}) {
  const game = ui.game;
  const report = (message) => (showStatus ? showStatus(message) : game.msg?.(message, 'system'));
  const map = (spot, label) => {
    if (!spot) report('There is no marked location for this source.');
    else ui.openWorldMap?.({ x: spot.x, y: spot.y, label }, { back: ui.rememberModal?.(trigger), returnTask });
  };
  const travel = (go) => {
    const modal = ui.modal;
    if (go()) {
      if (ui.modal === modal) ui.closeModal?.();
      if (returnTask) ui.setSourceReturn?.(returnTask);
    } else showStatus?.('There is no route to this source right now. Check its location on the map.');
  };
  if (d.fishingTackle) ui.openFishingTackle?.(null, { back: ui.rememberModal?.(trigger) });
  else if (d.overseas) {
    const back = ui.rememberModal?.(trigger);
    if (game.world?.country) ui.openWorldMap(null, { back });
    else openCombatTool(ui, 'overseas', back);
  }
  else if (d.gosrc) travel(() => goToSource(game, d.gosrc));
  else if (d.questgo) travel(() => game.questTravel(d.questgo));
  else if (d.go) {
    const def = OBJECTS[d.go], fish = def?.type === 'fishing';
    const issue = fish && tackleReason(game, def);
    if (issue) report(issue);
    else if (fish && !game.hasTool('rod')) report('Bring a fishing rod you can use.');
    else if (d.gatherTool && !game.hasTool?.(d.gatherTool)) {
      report(`Bring ${TOOL_NAMES[d.gatherTool] || d.gatherTool} you can use to gather here.`);
    } else travel(() => game.goToNearest(d.go.split(',')));
  } else if (d.dockGo || d.dockMap) {
    const dock = LANDINGS[d.dockGo || d.dockMap];
    const tile = islandSiteTile(game.world, dock);
    if (d.dockMap) map(tile, dock.name);
    else travel(() => game.travelToTile(tile, { label: dock.name }));
  } else if (d.tendMap) {
    const { obj, growing, empty } = patchToTend(game);
    map(obj || growing || empty, d.label);
  } else if (d.map) map(nearestObject(game, d.map.split(',')), d.label || '');
  else if (d.npc || d.npcmap) {
    const id = d.npc || d.npcmap, championOnly = d.champion === '1';
    // The same species in another region may never drop this item.
    const spot = nearestSpawn(game, id, { region: d.region, championOnly });
    const label = d.label || getNpc(id).name;
    if (d.npcmap) map(spot, label);
    else if (spot) travel(() => game.travelToTile(spot, { label }));
    else report('There is no known habitat for this source.');
  } else if (d.shopgo || d.shopmap) {
    const id = d.shopgo || d.shopmap, spot = nearestShopkeeper(game, id);
    if (d.shopmap) map(spot, d.label || '');
    else if (spot?.obj) travel(() => game.goToObject(spot.obj));
    else if (spot) {
      const keeper = (game.npcs || []).find((n) => n.alive && n.def?.shop === id && n.npcId === spot.npcId
        && (n.spawnX ?? n.x) === spot.x && (n.spawnY ?? n.y) === spot.y);
      travel(() => keeper ? game.goToNpc(keeper) : game.travelToTile(spot, { label: d.label || '' }));
    } else report('There is no map location for this shop.');
  } else return false;
  return true;
}

export function itemSourceButtonHTML(id, label = 'Find sources') {
  return Object.hasOwn(ITEMS, id)
    ? `<button type="button" class="recipe-source" data-item-source="${esc(id)}" title="Find sources for ${esc(iname(id))}">${esc(label)}</button>` : '';
}

/** Replace the current modal contents while leaving its recipe state intact. */
export function mountItemSourcePanel(ui, body, itemId, { backLabel = 'Recipe', onBack, trigger, standalone = false, inspect = false, returnTask = ui.modal?.returnTask } = {}) {
  if (!body || !ui.modal || !Object.hasOwn(ITEMS, itemId)) return false;
  const previous = ui.modal, settings = { ...previous };
  const contents = [...body.childNodes], previousScroll = body.scrollTop;
  const restoreRows = rememberViewportRows(body);
  const opener = trigger || body.ownerDocument.activeElement;
  const stack = [{ id: itemId }];
  const top = () => stack[stack.length - 1];
  const title = () => iname(top().id);
  const root = body.ownerDocument.createElement('div');
  root.className = 'item-source-panel cx-entry sgx-page';
  const updateTitle = () => {
    const parent = stack[stack.length - 2];
    ui.setModalBack?.(parent || !standalone || onBack ? back : null, parent ? iname(parent.id) : backLabel);
    ui.modal.title = title();
    if (ui.el?.modalTitle) ui.el.modalTitle.textContent = title();
  };
  const draw = () => {
    ui.modal.kind = 'item-source';
    ui.modal.render = draw;
    ui.modal.returnTask = returnTask;
    updateTitle();
    root.innerHTML = '<div class="item-source-status" role="status"></div>' + itemPageHTML(ui.game, top().id, top(), { sourcesOnly: true });
    if (root.parentNode !== body) body.replaceChildren(root);
    if(ui.game.camera?.view3d?.portrait)menuItemModel(root.querySelector('.sgx-item-head'),ui.game,top().id,{open:inspect&&stack.length===1});
    inspect=false;
  };
  const restore = () => {
    if (standalone) { onBack?.(); return; }
    Object.assign(previous, settings);
    previous.returnTask = settings.returnTask;
    ui.modal = previous;
    if (ui.el?.modalTitle) ui.el.modalTitle.textContent = settings.title || '';
    ui.setModalBack?.(settings.back, settings.backLabel);
    body.replaceChildren(...contents);
    restoreRows?.();
    body.scrollTop = previousScroll;
    if (opener?.isConnected) opener.focus?.({ preventScroll: true });
    onBack?.();
  };
  const back = () => {
    if (stack.length === 1) { restore(); return; }
    stack.pop();
    const page = top();
    updateTitle();
    root.replaceChildren(...page.nodes);
    body.scrollTop = page.scroll;
    page.trigger.focus({ preventScroll: true });
  };
  root.addEventListener('click', (event) => {
    const button = event.target.closest?.('button');
    if (!button || button.disabled || !root.contains(button) || ui.modal?.kind !== 'item-source') return;
    event.stopPropagation();
    const d = button.dataset;
    if (d.item && Object.hasOwn(ITEMS, d.item)) {
      Object.assign(top(), { nodes: [...root.childNodes], scroll: body.scrollTop, trigger: button });
      stack.push({ id: d.item });
      draw();
      body.scrollTop = 0;
      ui.el?.modalBack?.focus({ preventScroll: true });
    } else if (d.all) {
      const scroll = body.scrollTop;
      top()[d.all] = true;
      draw();
      body.scrollTop = scroll;
    } else {
      const status = root.querySelector('.item-source-status');
      if (status) status.textContent = '';
      handleItemSourceAction(ui, d, {
        trigger: button,
        showStatus: (message) => { if (status) status.textContent = message; },
      });
    }
  });
  draw();
  body.scrollTop = 0;
  if (!standalone || onBack) ui.el?.modalBack?.focus({ preventScroll: true });
  return true;
}

export function openItemSourceFromButton(ui, body, button, backLabel) {
  return mountItemSourcePanel(ui, body, button?.dataset?.itemSource, { backLabel, trigger: button });
}

export function openItemSourcePanel(ui, itemId, { backLabel, onBack, inspect = false, returnTask = ui.modal?.returnTask } = {}) {
  if (!Object.hasOwn(ITEMS, itemId)) return false;
  ui.openModal(iname(itemId), (body) => mountItemSourcePanel(ui, body, itemId, {
    backLabel, onBack, inspect, standalone: true, returnTask,
  }), { returnTask });
  return true;
}

// ---------------- The window ----------------

function rigStatus(wear) {
  if (!wear) return '1 per cast';
  if (!wear.stock) return 'Reusable';
  const damage = wear.damage ? ` · ${wear.damage} (−${wear.penalty}% cast speed)` : '';
  return `Reusable · ${wear.pct}% durability${damage}`;
}

function tackleStockHTML(game, key) {
  const { itemId } = TACKLE[key], wear = lureCondition(game, key);
  const count = wear?.stock ?? game.inventory.count(itemId);
  return `<span data-rig-count="${itemId}">${formatNumber(count)}</span> in bag · <span data-rig-condition="${key}">${esc(rigStatus(wear))}</span>`;
}

const selectedRig = game => Object.hasOwn(TACKLE, game.fishingTackle) ? game.fishingTackle : 'grub';

// Only the selected rig wears while a guide is open. Leave the player's
// searches and selected waters intact while the remaining percentage ticks down.
function watchRig(game, body, refreshForecast) {
  const key = selectedRig(game), { itemId } = TACKLE[key];
  let wear = lureCondition(game, key), count = wear?.stock ?? game.inventory.count(itemId);
  return () => {
    if (key !== selectedRig(game)) return refreshForecast(true);
    const next = lureCondition(game, key);
    const stock = next?.stock ?? game.inventory.count(itemId);
    if (stock === count && next?.pct === wear?.pct && next?.damage === wear?.damage && next?.penalty === wear?.penalty) return;
    const forecastChanged = !!stock !== !!count || next?.penalty !== wear?.penalty;
    if (stock !== count) {
      for (const el of body.querySelectorAll(`[data-rig-count="${itemId}"]`)) el.textContent = formatNumber(stock);
    }
    if (next) {
      for (const el of body.querySelectorAll(`[data-rig-condition="${key}"]`)) el.textContent = rigStatus(next);
    }
    count = stock;
    wear = next;
    if (forecastChanged) refreshForecast(false);
  };
}

export function fishingTackleHTML(game) {
  const key = selectedRig(game), tackle = TACKLE[key];
  return `<div class="sgx-howto"><button type="button" class="wm-go" data-fishing-tackle="1">Change tackle</button> `
    + `${itemBtn(tackle.itemId)} · ${tackleStockHTML(game, key)} · ${esc(tackle.description)} `
    + 'The Bait &amp; lures picker shows live forecasts and your fastest available tackle.</div>';
}

function tackleMatchesHTML(game, view) {
  const level = game.skills.level('fishing');
  const terms = (view.tackleSearch || '').trim().toLowerCase().split(/\s+/);
  const rows = tackleGuide().map(({ key, tackle, fish }) => {
    const rig = `${tackle.name} ${iname(tackle.itemId)} ${tackle.consumable ? (tackle.coastal ? 'consumable bait' : 'consumable lure') : 'reusable lure'}`;
    const matches = [];
    for (const f of fish) {
      const sites = f.sites.filter(s => {
        const text = `${rig} ${f.name} ${s.name} ${s.water}`.toLowerCase();
        return terms.every(t => text.includes(t));
      });
      if (sites.length) matches.push({ ...f, sites });
    }
    if (!matches.length) return '';
    const active = key === (game.fishingTackle || 'grub'), open = view.tackleOpen === key;
    const sample = matches.slice(0, 3).map(f => f.name).join(', ');
    const more = matches.length > 3 ? ` +${matches.length - 3} more` : '';
    const header = `<button type="button" class="sgx-rig-head" data-rig="${key}" aria-expanded="${open}">
      <span><b>${esc(tackle.name)}</b>${active ? ' · Selected' : ''} · ${tackleStockHTML(game, key)}
      <small>${open ? esc(tackle.description) : esc(sample) + more}</small></span>
      <span>${matches.length} species ${open ? '▴' : '▾'}</span></button>`;
    if (!open) return header;
    // Several fish share a water. Keep one forecast per water for this guide snapshot.
    const paces = new Map();
    const pace = (id) => {
      if (!paces.has(id)) paces.set(id, esc(castPaceText(game, OBJECTS[id], key, true)));
      return paces.get(id);
    };
    const fishRows = matches.map(f => {
      const token = key + '-' + f.id;
      const site = f.sites.find(s => view.tackleSites?.[token] === s.id) || f.sites[0];
      const options = f.sites.map(s => `<option value="${s.id}" data-pace="${pace(s.id)}"${s === site ? ' selected' : ''}>${esc(s.name)} · Lv ${formatNumber(s.level)}${s.level > level ? ' (locked)' : ''}</option>`).join('');
      const xp = speciesXp(game, OBJECTS[site.id], f.catch);
      return `<li><button type="button" class="sgx-rig-item" data-item="${f.id}">${lazyIcon(itemIconSVG(f.id, 80))}<span>${esc(f.name)} <small>from Lv ${formatNumber(f.sites[0].level)} · ${xpText(xp)} XP</small></span></button>
        <div class="sgx-btns"><select data-rig-water="${token}" aria-label="Waters for ${esc(f.name)}">${options}</select>
        <button type="button" class="wm-go" data-fishing-tackle="${key}" data-rig-preview="${token}" data-target-fish="${f.id}" aria-label="Preview ${esc(f.name)} with ${esc(tackle.name)}">Preview</button>
        <small data-rig-pace aria-live="polite">${pace(site.id)}</small></div></li>`;
    }).join('');
    const supplies = `<button type="button" class="sgx-rig-item" data-item="${tackle.itemId}">${itemIconSVG(tackle.itemId, 28)}Find ${esc(iname(tackle.itemId))} ›</button>`;
    return header + supplies + `<ul class="sgx-rig-list">${fishRows}</ul>`;
  }).join('');
  return rows || '<p>No matches. Try “squid”, “Sentosa” or “grub”.</p>';
}

function tackleGuideHTML(game, view, fold) {
  const section = () => `<div class="sgx-tackle">
    <input type="search" data-rig-search aria-label="Search by bait, lure, species or water" placeholder="Bait, lure, species or water…" value="${esc(view.tackleSearch)}">
    <p>Choose tackle and a water to see cast speed in current conditions. Preview the odds even before you own the item. Tap Find for shops, recipes and monster drops. Most combinations need two unlocked species. Egi catches only bigfin reef squid.</p>
    <div data-rig-list>${tackleMatchesHTML(game, view)}</div></div>`;
  return foldHTML(fold, 'tackle', 'Bait & lure guide', `${Object.keys(TACKLE).length} choices · Find a fish or water`, section, false);
}

/** Open a skill's guide (skill set) or the Resources index (skill null, maybe at an item). */
export function openSkillGuide(ui, skill, { itemId = null, back, returnTask } = {}) {
  if (openIslandSkill(ui, skill, { back })) return;
  const game = ui.game;
  // The views stack: Back pops one. Each view keeps its own search, filter and page.
  const stack = [];
  if (skill) stack.push({ view: 'skill', skill, filter: 'all', search: '', shown: PAGE });
  if (!skill || itemId) stack.push({ view: 'resources', cat: 'all', search: '', shown: PAGE });
  if (itemId) stack.push({ view: 'item', id: itemId });
  const top = () => stack[stack.length - 1];
  let listEl = null, opening = true, countryTabs = [];

  const titleFor = (v) => (v.view === 'skill' ? `${skillName(v.skill)} guide` : v.view === 'item' ? iname(v.id) : 'Resources');
  const foldsFor = (skill) => ((ui._sgxFold ||= {})[skill] ||= {});
  const drawList = (gradual = false) => {
    const v = top();
    if (!listEl) return;
    listEl._cards = null;   // a redraw replaces any cards still waiting to be added
    if (v.view !== 'skill') { listEl.innerHTML = resourcesListHTML(game, v).html; return; }
    const list = skillListHTML(game, v.skill, v);
    for (const button of countryTabs) {
      button.querySelector('span').textContent = list.counts[button.dataset.resourceCountry] || 0;
    }
    if (!gradual || !addCardsGradually(list)) listEl.innerHTML = list.html;
  };
  // A guide's cards are big (Mining's 30 hold about 1,800 elements), and
  // styling and laying them all out was most of a slow phone's or laptop's
  // first opening, though the list starts below the banner, unlocks and
  // places. So the first opening (always at the top) adds the cards that
  // could be on screen there and then, and the rest a few a frame straight
  // after. Every other redraw (search, filters, Show more, a scroll put back)
  // draws the whole list at once, as before.
  const addCardsGradually = (list) => {
    const body = ui.el?.modalBody, el = listEl;
    if (list.cards.length < 4 || typeof el?.getBoundingClientRect !== 'function' || typeof body?.getBoundingClientRect !== 'function'
      || typeof globalThis.innerHeight !== 'number') return false;
    el.innerHTML = list.head + list.tail;
    const more = list.tail ? el.lastElementChild : null;   // the cards go before "Show more"
    const add = (html) => (more ? more.insertAdjacentHTML('beforebegin', html) : el.insertAdjacentHTML('beforeend', html));
    // Two screens below the window's top: past that a card can't show at
    // once, even in a window as tall as the screen (and the cards before it
    // already fill the window, so its height can't change either).
    const reach = body.getBoundingClientRect().top + 2 * globalThis.innerHeight;
    let next = 0;
    while (next < list.cards.length) {
      add(list.cards[next++]);
      if (el.getBoundingClientRect().bottom > reach) break;
    }
    // Behind another page (an item's, Back returns here) they keep coming, so
    // the list is whole when it is put back.
    const job = el._cards = {};
    const step = () => {
      if (el._cards !== job) return;
      for (let n = 0; n < 3 && next < list.cards.length; n++) add(list.cards[next++]);
      if (next < list.cards.length) requestGameFrame(step);
    };
    if (next < list.cards.length) requestGameFrame(step);
    return true;
  };
  const push = (v, body, trigger) => {
    Object.assign(top(), { nodes: [...body.childNodes], scroll: body.scrollTop, trigger, sync: ui.modal?.syncLifeAuto });
    if (ui.modal) ui.modal.syncLifeAuto = null;
    stack.push(v);
    render(body);
    body.scrollTop = 0;
    ui.el?.modalBack?.focus({ preventScroll: true });
  };
  const pop = () => {
    const body = ui.el.modalBody;
    stack.pop();
    const v = top();
    if (!v.nodes) {
      render(body);
      body.scrollTop = v.scroll || 0;
      if (v.trigger?.dataset.item) body.querySelector(`[data-item="${v.trigger.dataset.item}"]`)?.focus({ preventScroll: true });
      return;
    }
    body.replaceChildren(...v.nodes);
    listEl = body.querySelector('.sgx-list');
    if (ui.modal) ui.modal.syncLifeAuto = v.sync;
    updateTitle();
    body.scrollTop = v.scroll;
    v.trigger.focus({ preventScroll: true });
  };
  const updateTitle = () => {
    const title = titleFor(top()), parent = stack[stack.length - 2];
    ui.setModalBack?.(parent ? pop : back, parent ? titleFor(parent) : '');
    if (ui.modal) ui.modal.title = title;
    if (ui.el?.modalTitle) ui.el.modalTitle.textContent = title;
  };

  const render = (body) => {
    const v = top();
    updateTitle();
    body.innerHTML = '';
    listEl = null;
    countryTabs = [];
    if (v.view === 'skill') {
      if (ui.modal) ui.modal.syncLifeAuto = null;
      renderSkill(body, v);
      if (v.skill === 'freeganism') mountSharingBoard(ui, body);
      const summary = body.querySelector('[data-skill-odds]');
      if (summary && ui.modal) {
        const syncView = ui.modal.syncLifeAuto;
        const stamp = () => [game.skills.level(v.skill), oddsToolKey(game, v.skill), game.jobClass].join('|');
        let previous = stamp();
        ui.modal.syncLifeAuto = () => {
          syncView?.();
          if (top() !== v || !body.contains(summary)) return;
          const current = stamp();
          if (current === previous) return;
          previous = current;
          summary.innerHTML = skillOddsHTML(game, v.skill);
          const banner = body.querySelector('.sgx-head');
          if (banner) banner.outerHTML = headHTML(game, v.skill, v.showCatalogue || v.skill === 'hawkering');
          // Galleries watch level and tool changes themselves. Keep the
          // search controls and scroll position when updating a source list.
          if (listEl) drawList();
        };
      }
    } else if (v.view === 'resources') {
      body.insertAdjacentHTML('beforeend', '<div class="modal-hint sgx-intro">Every material and product in the game. Tap one to see where it comes from and what it makes.</div>'
        + toolbarHTML(v, [], 'Search resources…').replace('<button type="button" class="wm-go sgx-res" data-resources="1">Resources</button>', '')
        + `<div class="sgx-chips">${[{ id: 'all', name: 'All' }, ...RESOURCE_CATS].map((c) => `<button type="button" class="sgx-chip${v.cat === c.id ? ' on' : ''}" data-cat="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div>`);
      listEl = document.createElement('div');
      listEl.className = 'sgx-list';
      body.appendChild(listEl);
      drawList();
    } else {
      const page = document.createElement('div');
      page.className = 'cx-entry sgx-page';
      page.innerHTML = itemPageHTML(game, v.id, v);
      body.appendChild(page);
      showResourceModel(page,game,v);
      if (ui.modal && page.querySelector('[data-rig-count]')) {
        ui.modal.syncLifeAuto = watchRig(game, page, () => render(body));
      }
    }
    wireSearch(body);
  };

  const renderSkill = (body, v) => {
    const sk = v.skill;
    const fold = foldsFor(sk);
    const navigation = sk === 'fishing' ? fishNavigation(v) : hasResourceCatalogue(sk) ? resourceNavigation(v) : '';
    body.insertAdjacentHTML('beforeend', headHTML(game, sk, v.showCatalogue || sk === 'hawkering') + navigation);
    if (!COMBAT_SKILLS.includes(sk)) body.insertAdjacentHTML('beforeend', `<div data-skill-odds>${skillOddsHTML(game, sk)}</div>`);
    if (sk === 'hawkering') body.insertAdjacentHTML('beforeend', hawkerGuideHTML(game));
    if (v.showCatalogue) {
      activityLink(ui, body, sk);
      mountResourceGallery(ui, body, v);
      return;
    }
    if (sk === 'enchanting') body.insertAdjacentHTML('beforeend', glyphAdviceHTML(game));
    activityLink(ui, body, sk);
    if (sk === 'fishing' && !v.waters) {
      mountFishGallery(ui, body, v);
      return;
    }
    const sources = hasSourceTabs(sk);
    if (sources && !v.country) {
      const here = resourceCountry(game);
      v.country = gatherSources().some(s => s.skill === sk && resourceCountries(s.key).includes(here)) ? here : 'all';
    }
    const away = sources && v.country !== 'all' && v.country !== resourceCountry(game);
    if (sources && v.filter !== 'restore') {
      body.insertAdjacentHTML('beforeend', resourceCountryTabs(v.country, {}));
      // The tabs stay mounted while a search redraws the cards. Keep their
      // own references instead of walking the entire guide on each keystroke.
      countryTabs = body.querySelectorAll?.('.sg-country-tabs [data-resource-country]') || [];
      if (away) {
        const via = game.world?.country && v.country !== 'Singapore' ? ' via Singapore' : '';
        const help = `You’re in ${resourceCountry(game)}. Travel to ${v.country}${via} to use these sources.`;
        body.insertAdjacentHTML('beforeend', `<div class="sg-country-help"><span>${help}</span>${departureLink(game, v.country)}</div>`);
      }
    }
    if (PICK_SKILLS.has(sk) && !away) {
      body.insertAdjacentHTML('beforeend', startAutoGatherHTML(game, sk));
      const gatherState = () => activeLifeAuto(game) === sk ? game.autoGatherPause?.()?.code || 'active' : 'off';
      let running = gatherState();
      const syncRig = sk === 'fishing' ? watchRig(game, body, changedRig => {
        if (changedRig) return render(body);
        drawList();
        const places = body.querySelector('[data-fold="places"]')?.parentElement;
        if (places) places.outerHTML = placesHTML(game, sk, fold);
        if (v.tackleOpen !== selectedRig(game)) return;
        const paces = new Map();
        for (const select of body.querySelectorAll('[data-rig-water]')) {
          for (const option of select.options) {
            const id = option.value;
            if (!paces.has(id)) paces.set(id, castPaceText(game, OBJECTS[id], v.tackleOpen, true));
            option.dataset.pace = paces.get(id);
          }
          select.parentElement.querySelector('[data-rig-pace]').textContent = select.selectedOptions[0].dataset.pace;
        }
      }) : null;
      if (ui.modal) ui.modal.syncLifeAuto = () => {
        if (top() !== v || !body.querySelector('.sg-picks')) return;
        syncRig?.();
        const state = gatherState();
        if (running === state) return;
        running = state;
        body.querySelector('.sg-picks').outerHTML = startAutoGatherHTML(game, sk);
      };
    } else if (!away && sk !== 'parenting' && !COMBAT_SKILLS.includes(sk)) {
      body.insertAdjacentHTML('beforeend', lifeAutoHTML(game, sk));
      bindLifeAuto(ui, body, sk);
    }
    if (sk === 'farming' && !game.world?.country && !away) body.insertAdjacentHTML('beforeend', cropCheckInHTML(game));
    if (!away && (sk === 'woodcutting' || sk === 'mining')) {
      body.insertAdjacentHTML('beforeend', trailLink(game, sk));
      ui.modal.syncTrails = () => {
        const link = body.querySelector('[data-trails]');
        if (link) link.outerHTML = trailLink(game, sk);
      };
    }
    if (sk === 'parenting') {
      const unlocks = () => {
        const ladder = unlockLadder(sk, game.skills.level(sk));
        return foldHTML(fold, 'unlocks', 'Unlocks', `${ladder.filter((u) => u.unlocked).length} of ${ladder.length} open`, unlockLadderHTML(game, sk), false);
      };
      body.insertAdjacentHTML('beforeend', parentingHTML(game) + unlocks());
      mountParenting(ui, body, (levelChanged) => {
        body.querySelector('.sgx-head').outerHTML = headHTML(game, sk);
        const ladder = body.querySelector('.sgx-fold');
        if (levelChanged && ladder) ladder.outerHTML = unlocks();
      });
      return;
    }
    if (sk === 'hunter') body.insertAdjacentHTML('beforeend', HUNTER_START);
    if (sk === 'diving') body.insertAdjacentHTML('beforeend', DIVING_START);
    if (sk === 'archaeology') body.insertAdjacentHTML('beforeend', ARCHAEOLOGY_START);
    if (!away && sk === 'fishing') body.insertAdjacentHTML('beforeend', fishingTackleHTML(game) + tackleGuideHTML(game, v, fold) +
      '<div class="modal-hint">Release one fish at a spot you can use. While Neutral, you earn Stewardship points as well as Fishing XP. <button type="button" class="wm-go" data-release-fish="1">Catch and release</button></div>');
    if (sk === 'thieving') body.insertAdjacentHTML('beforeend', thiefPurseHTML(game));   // its coin perks (economyui.js)
    if (sk === 'enchanting') body.insertAdjacentHTML('beforeend', foldHTML(fold, 'binding', 'Glyph sockets and materials', '',
      () => `<ul class="sgx-ul">${SKILL_GUIDES[sk].tips.map((tip) => `<li>${esc(tip)}</li>`).join('')}</ul>`, false));
    // The unlock and tool ladders fold away (closed at first): the owner found the
    // gathering guides a long wall to scroll past before the spots and nodes.
    const lv = game.skills.level(sk), ul = unlockLadder(sk, lv);
    const tiers = toolLadder(game, sk), required = recipeToolsFor(sk);
    body.insertAdjacentHTML('beforeend', foldHTML(fold, 'unlocks', 'Unlocks', `${ul.filter((u) => u.unlocked).length} of ${ul.length} open`, unlockLadderHTML(game, sk), false));
    body.insertAdjacentHTML('beforeend', foldHTML(fold, 'tools', 'Tools', toolSummary(game, tiers, required), toolLadderHTML(game, sk, tiers, required), false));
    if (sk === 'farming' && !game.world?.country && !away) {
      body.insertAdjacentHTML('beforeend', `<button type="button" class="sg-auto${game.autoGather ? ' on' : ''}" data-auto="1" aria-pressed="${!!game.autoGather}"><span class="ab-switch" aria-hidden="true"><i></i></span><span><b>Auto Gather setting</b> · ${game.autoGather ? 'On' : 'Off'}. At seeded patches, harvest and replant your best seeds nearby.</span></button>`);
    }
    if (!away && sk !== 'farming') body.insertAdjacentHTML('beforeend', placesHTML(game, sk, fold));
    if (COMBAT_SKILLS.includes(sk)) {
      body.insertAdjacentHTML('beforeend', `<div class="cx-filters sgx-bar"><button type="button" class="wm-go sgx-res" data-resources="1">Resources</button></div>`);
      const div = document.createElement('div');
      div.innerHTML = combatGuideHTML(game, sk);
      body.appendChild(div);
      return;
    }
    const chips = [{ id: 'all', name: 'All' }];
    const nodes = GATHER_SKILLS.includes(sk) && !CHECKIN_SKILLS.has(sk);
    if (nodes) chips.push({ id: 'now', name: 'Gear & level ready' }, { id: 'level', name: 'Have the level' }, { id: 'next', name: 'Coming up' });
    if (sk === 'farming') chips.push({ id: 'beds', name: 'Shared beds' }, { id: 'crops', name: 'Seeded crops' },
      { id: 'now', name: 'Ready' }, { id: 'level', name: 'Have the level' }, { id: 'next', name: 'Coming up' });
    else if (sk === 'archaeology') chips.push({ id: 'restore', name: 'Restoring' });
    // A list of recipes gets the making filters; a list of nodes had them too
    // ("Can make now", a second "Coming up"), where they filtered nothing.
    else if (!nodes) {
      chips.push({ id: 'now', name: 'Can make now' }, { id: 'level', name: 'Have the level' }, { id: 'next', name: 'Coming up' });
      const choices = recipesFor(sk, true);
      if (choices.some((r) => r.fieldFind)) chips.push({ id: 'finds', name: 'Field finds' });
      const kinds = [...new Set(choices.map((r) => r.kind))];
      if (kinds.length > 1) for (const k of kinds) chips.push({ id: `kind:${k}`, name: recipeKindTitle(k) });
    }
    body.insertAdjacentHTML('beforeend', toolbarHTML(v, chips, sk === 'enchanting' ? 'Search recipes or effects…' : sk === 'farming' ? 'Search beds, crops, seeds…' : nodes ? 'Search nodes, items…' : 'Search recipes…'));
    listEl = document.createElement('div');
    listEl.className = 'sgx-list';
    body.appendChild(listEl);
    drawList(opening);
  };

  // The search box redraws only the list, so it keeps focus (and the phone keyboard) while typing.
  const wireSearch = (body) => {
    const rigSearch = body.querySelector('[data-rig-search]');
    if (rigSearch) {
      const results = body.querySelector('[data-rig-list]');
      rigSearch.addEventListener('input', () => {
        top().tackleSearch = rigSearch.value;
        results.innerHTML = tackleMatchesHTML(game, top());
      });
      results.addEventListener('change', e => {
        const token = e.target.dataset.rigWater;
        if (!token) return;
        (top().tackleSites ||= {})[token] = e.target.value;
        e.target.parentElement.querySelector('[data-rig-pace]').textContent = e.target.selectedOptions[0].dataset.pace;
      });
    }
    const inp = body.querySelector('.sgx-search');
    if (!inp) return;
    inp.addEventListener('input', () => { const v = top(); v.search = inp.value; v.shown = PAGE; drawList(); });
  };

  // One listener for every button in the window (rows come and go as the filters change).
  const onClick = (ev) => {
    const body = ui.el?.modalBody;
    const t = ev.target.closest?.('button, input[type="checkbox"]');
    if (!t || !body || !body.contains(t) || ui.modal?.kind !== 'skillguide') return;
    const v = top(), d = t.dataset;
    const showIssue = message => {
      const parent = t.closest?.('.sgx-row, .sgx-spot, .sg-picks') || t.parentElement;
      if (!parent) return;
      body.querySelector('.sg-gather-issue')?.remove();
      const note = document.createElement('span');
      note.className = 'sg-gather-issue';
      note.setAttribute('role', 'status');
      note.textContent = message;
      (parent.querySelector('.sgx-text, .sgx-spot-txt') || parent).append(note);
    };
    if (d.hawker && v.skill === 'hawkering') ui.bus.emit('hawkeropen', d.hawker, ui.rememberModal(t));
    else if (d.trails) openTrails(ui, { skill: d.trails, back: ui.rememberModal(t) });
    else if (d.fishView && v.skill === 'fishing') {
      if (!!v.waters === (d.fishView === 'waters')) return;
      v.waters = d.fishView === 'waters';
      render(body);
      body.scrollTop = 0;
      body.querySelector(`[data-fish-view="${d.fishView}"]`).focus({ preventScroll: true });
    }
    else if (d.lifeView) {
      if (v.showCatalogue === (d.lifeView === 'catalogue')) return;
      v.showCatalogue = d.lifeView === 'catalogue';
      render(body);
      body.scrollTop = 0;
      body.querySelector(`[data-life-view="${d.lifeView}"]`).focus({ preventScroll: true });
    }
    else if (d.resourceCountry || d.resetSources) {
      if (t.closest('.sg-gallery') || v.view !== 'skill') return;
      if (d.resetSources) { v.search = ''; v.filter = 'all'; v.highXp = false; }
      v.country = d.resourceCountry || 'all';
      v.shown = PAGE;
      const scroll = body.scrollTop;
      render(body);
      body.scrollTop = d.resetSources ? 0 : scroll;
      body.querySelector(`[data-resource-country="${v.country}"]`)?.focus({ preventScroll: true });
    }
    else if (d.highXp) {
      v.highXp = !v.highXp;
      v.shown = PAGE;
      t.setAttribute('aria-pressed', String(v.highXp));
      t.classList.toggle('on', v.highXp);
      drawList();
    }
    else if (d.item) push({ view: 'item', id: d.item, catalogueSkill: d.catalogueSkill, method: d.method, country: v.country }, body, t);
    else if (d.resources) push({ view: 'resources', cat: 'all', search: '', shown: PAGE }, body, t);
    else if (d.more) { v.shown = (v.shown || PAGE) + PAGE; drawList(); }
    else if (d.all) { v[d.all] = true; const sc = body.scrollTop; render(body); body.scrollTop = sc; }
    else if (d.allthen) { v.allThen = true; render(body); }
    else if (d.filter) { v.filter = d.filter; v.shown = PAGE; render(body); }
    else if (d.cat) { v.cat = d.cat; v.shown = PAGE; render(body); }
    else if (d.fold) {
      const expanded = d.open !== '1', focused = body.ownerDocument.activeElement === t, scroll = body.scrollTop;
      foldsFor(v.skill)[d.fold] = expanded;
      render(body);
      body.scrollTop = scroll;
      const header = [...body.querySelectorAll('[data-fold]')].find((button) => button.dataset.fold === d.fold);
      if (focused) header?.focus({ preventScroll: true });
      // Revealing a section at the bottom of a phone's sheet should show its contents.
      if (expanded && header?.nextElementSibling) {
        const viewport = body.getBoundingClientRect(), content = header.nextElementSibling.getBoundingClientRect();
        if (content.top + Math.min(content.height, viewport.height / 3) > viewport.bottom) {
          body.scrollTop += header.getBoundingClientRect().top - viewport.top;
        }
      }
    }
    else if (d.auto) { game.toggleAutoGather(!game.autoGather); render(body); }
    else if (d.stopGather) {
      runAutoControl(ui, v.skill, 'stop');
      render(body);
      body.querySelector('[data-start]')?.focus({ preventScroll: true });
    }
    else if (d.untick) { game.clearGatherPicks(); const sc = body.scrollTop; render(body); body.scrollTop = sc; }
    else if (d.gatherRange !== undefined && PICK_SKILLS.has(v.skill)) {
      const radius = d.gatherRange === 'auto' ? null : Number(d.gatherRange);
      if (!game.setGatherRange(v.skill, radius)) return;
      const scroll = body.scrollTop;
      render(body);
      body.scrollTop = scroll;
      body.querySelector(`[data-gather-range="${d.gatherRange}"]`)?.focus({ preventScroll: true });
    }
    else if (d.start || d.startAt) {
      const modal = ui.modal;
      if (game.startGatheringFromGuide(v.skill, { startAt: d.startAt, onBlocked: showIssue })) {
        if (ui.modal === modal) ui.closeModal();
      } else if (ui.modal === modal && !body.querySelector('.sg-gather-issue')) {
        const plan = lifeAutoPlan(game, v.skill);
        showIssue(plan?.blocked && (plan.detail || plan.hint) || 'No safe route is available right now.');
      }
    }
    else if (d.tend || d.harvest || d.plant) {
      const patches = patchToTend(game);
      const obj = d.harvest ? patches.ripe.get(d.harvest) : d.plant ? patches.empty : patches.obj || patches.growing;
      if (!obj || (d.plant && !game.inventory.has(d.plant))) {
        game.msg('That patch or seed is no longer available. Choose another crop.', 'system');
        render(body);
        return;
      }
      // Keep the chosen seed through travel, even with Auto Gather on.
      const plant = d.plant ? () => game.beginAction({ type: 'farm', obj, target: obj, seed: d.plant }, obj, true) : null;
      const modal = ui.modal;
      if (game.goToObject(obj, plant) && ui.modal === modal) ui.closeModal();
    }
    else if (d.rig) {
      const results = body.querySelector('[data-rig-list]');
      v.tackleOpen = v.tackleOpen === d.rig ? null : d.rig;
      results.innerHTML = tackleMatchesHTML(game, v);
      const header = results.querySelector(`[data-rig="${d.rig}"]`);
      header?.focus({ preventScroll: true });
      header?.scrollIntoView?.({ block: 'nearest' });
    }
    else if (d.fishingTackle) {
      const scroll = body.scrollTop;
      // Returning after changing tackle needs fresh odds and buttons. Keep
      // the player's current filters and scroll position through the trip.
      const siteId = d.rigPreview ? body.querySelector(`[data-rig-water="${d.rigPreview}"]`).value : d.waterPreview;
      const focus = d.rigPreview ? `[data-rig-preview="${d.rigPreview}"]` : d.waterPreview ? `[data-water-preview="${d.waterPreview}"]` : '[data-fishing-tackle]';
      ui.openFishingTackle(null, { siteId, targetId: d.targetFish, tackleId: siteId ? d.fishingTackle : undefined, back: () => {
        for (const page of stack) delete page.nodes;
        ui.openModal(titleFor(top()), render, { returnTask });
        ui.modal.kind = 'skillguide';
        ui.modal.guideClick = onClick;
        body.scrollTop = scroll;
        body.querySelector(focus)?.focus({ preventScroll: true });
      } });
    }
    else if (d.releaseFish) {
      const ids = fishSpotList(game).filter(({ pool }) => pool.length && game.hasTool('rod')).map(({ objId }) => objId);
      if (ids.length) game.goToNearest(ids, (obj) => game.catchAndRelease(obj), { safe: true });
      else game.msg('Bring a rod and choose tackle that attracts fish at your level.', 'system');
    }
    else if (d.fire) { ui.closeModal(); ui.askFireLogs ? ui.askFireLogs(null) : game.startFiremaking(); }
    else if (d.purse) ui.openCoinPurse?.(d.purse);
    else if (d.pick) { game.toggleGatherPick(d.pick.split(',')); const sc = body.scrollTop; render(body); body.scrollTop = sc; }
    else if (d.skilltp) { if (skillTeleport(game, d.skilltp)) ui.closeModal(); }
    else if (d.grove || d.gmap) {
      // A straight-line nearest trunk might be a stump or across a cliff.
      const g = (game.world.groves || []).find((x) => x.id === (d.grove || d.gmap));
      if (g && d.gmap) ui.openWorldMap({ x: g.cx, y: g.cy, label: g.name }, { back: ui.rememberModal?.(t), returnTask: ui.modal?.returnTask });
      else if (g) {
        const access = gatherAccess(game);
        const reason = access(OBJECTS[g.objId]);
        if (reason) return showIssue(reason.message);
        const ready = game.world.objectsIn(g.x0, g.y0, g.x1, g.y1)
          .filter(o => o.objId === g.objId && !specialNode(o) && !access(o));
        if (!ready.length) return showIssue(`Waiting for ${g.name} to replenish. Try again shortly.`);
        const trip = gatheringTravel(game, ready, { preferFastTravel: true });
        if (!trip || !game.goToObject(trip.goal, null, trip, { safe: true })) showIssue(`No safe route to ${g.name} right now.`);
      }
    }
    else handleItemSourceAction(ui, d, { trigger: t });
  };

  ui.openModal(skill ? `${skillName(skill)} guide` : 'Resources', render, { returnTask });
  opening = false;
  ui.modal.kind = 'skillguide';
  ui.modal.guideClick = onClick;
  // The body is shared: don't open where the last window was scrolled to.
  // openModal starts it at the top; only a place the window memory put back
  // (WindowMemory.enter) needs undoing, as setting scrollTop lays the whole
  // guide out there and then.
  if (ui.el?.modalBody && (!ui.winMem || ui.winMem.scroll.get(ui.modal?.title))) ui.el.modalBody.scrollTop = 0;
  // The modal body outlives this window, so the listener is set once and checks which window is open.
  const body = ui.el?.modalBody;
  if (body && !body._sgxWired) { body._sgxWired = true; body.addEventListener('click', (ev) => ui.modal?.guideClick?.(ev)); }
}
