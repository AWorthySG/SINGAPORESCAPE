// "For you": what suits your character right now, for the Codex window's For
// you section (src/ui/foryouui.js). Kept free of the DOM for the tests.
//
//  - Training: for each life skill, the best node or recipe at your level and
//    its XP per minute, best first. A node's is the skill guide's (xprate.js:
//    steady auto gather there, with timed casts, trees, seams, walking
//    and regrowth counted), so the two windows agree. Instant recipes use
//    an explicit comparison volume. Courses quote a crossing, not a pace.
//  - Hunting: monsters near your fight level whose race your weapon is strong
//    against (races.js), and the regions with the most monsters at your level.
//  - Gear: for each slot, the best piece you could wear now that beats what you
//    have on by base stats, and where to get it.
import { getItem } from '../data/items.js';
import { getNpc } from '../data/npcs.js';
import { weaponsFor, raceOf, RACES, weaponTypeName } from '../data/races.js';
import { CLASS_BY_ID, classGatheringRate } from '../data/classes.js';
import { fishingCastRate } from '../data/fishingWaters.js';
import { toolBonus } from './tools.js';
import { XP_RATE, LIFE_XP_BOOST, GATHER_SPEED, GATHER_RATE_MULT, MAKE_SPEED } from '../config.js';
import { GATHER_SKILL } from './gathering.js';
import { resourceXpMult } from './skillset.js';
import { CODEX_IDS, codexHabitats } from './codex.js';
import { gatherSources, recipesFor, recipeActionXp, recipeLabel, regionsOf, itemSources } from './skillguide.js';
import { EQUIP_SLOTS } from './equipment.js';
import { gearBySlot, compareGear } from './gear.js';
import { baseGearGame } from './gearscore.js';
import { isObtainable } from './discovery.js';
import { nearestSource } from './encyclopedia.js';
import { actionXp, TICKS_AN_HOUR, TICKS_PER_MINUTE, xpRate } from './xprate.js';
import { ISLAND_LIFE } from '../data/islandlife.js';
import { ISLAND_TRADES } from '../data/islandTrades.js';
import { islandMethods } from './islandxp.js';

// Community Gardening's shared beds have a repeatable gathering rate. Seeded
// plots grow on their own clock, so the rates cover the beds only.
const ISLAND_SKILLS = ISLAND_LIFE.map((s) => s.id);
export const TRAIN_SKILLS = ['woodcutting', 'mining', 'fishing', 'hunter', 'diving', 'archaeology', 'farming', 'thieving', 'agility', 'smithing', 'cooking', 'crafting', 'fletching', 'herblore', 'firemaking', 'construction', 'wau', 'enchanting', 'tinkering', ...ISLAND_SKILLS, ...ISLAND_TRADES.map(({ id }) => id)];
// Instant batches have no fixed pace. Keep the familiar volume as a
// comparison across recipes, labelled with its assumption wherever shown.
export const ACTIONS_PER_MINUTE = Math.round(TICKS_PER_MINUTE * MAKE_SPEED);
export const ACTIONS_PER_HOUR = Math.round(TICKS_AN_HOUR * MAKE_SPEED);
const nodeSkills = new Set(Object.values(GATHER_SKILL));

/** Rough XP an hour from `xp` an action in `skill` at your level. */
export function xpPerHour(game, skill, xp) {
  const each = game?.skills?.xpAtLevel ? game.skills.xpAtLevel(skill, xp, 'resource') : xp * XP_RATE * LIFE_XP_BOOST * resourceXpMult(skill);
  const handPicked = skill === 'foraging' || skill === 'farming' || skill === 'freeganism';
  const pace = skill === 'fishing' ? fishingCastRate(toolBonus(game, 'rod').speed, classGatheringRate(game?.jobClass, skill))
    : handPicked ? GATHER_RATE_MULT : nodeSkills.has(skill) ? GATHER_SPEED : MAKE_SPEED;
  return Math.round(each * TICKS_AN_HOUR * pace);
}

/** Rank gathering spots by estimated XP/min and Agility by XP per crossing.
 *  `each` is the current reward, `xp` keeps the original catalogue amount.
 *  A course has no continuous pace. A recipe's xpm assumes ACTIONS_PER_MINUTE. */
export function trainingFor(game, skill, n = 2) {
  const lvl = game?.skills?.level?.(skill) || 1;
  // Manual island practice at the paced length shown in its panel.
  if (ISLAND_SKILLS.includes(skill)) {
    return islandMethods(game, skill).filter((m) => m.level <= lvl).sort((a, b) => b.perMinute - a.perMinute || b.level - a.level).slice(0, n)
      .map((m) => ({ skill, name: m.name, level: m.level, xp: m.xp, each: m.xp, xpm: m.perMinute, xph: Math.round(m.perHour), rough: false, island: true, regions: [] }));
  }
  const out = [];
  const gather = gatherSources(skill === 'fishing' ? game : null).filter((s) => s.skill === skill && s.level <= lvl && s.xp > 0);
  for (const s of gather) {
    // Use the same estimate and active tackle as the guide.
    const r = xpRate(game, s);
    // A course obstacle cannot be repeated until the lap is done. Sources
    // such as raincaps after a shower shouldn't displace repeatable brews.
    if (!r && skill !== 'agility') continue;
    out.push({ skill, name: s.spot && s.spot !== s.name ? `${s.name} (${s.spot})` : s.name, level: s.level, xp: s.xp,
      each: actionXp(game, s), xpm: r?.perMinute ?? null, xph: r ? Math.round(r.perHour) : null, rough: !r, objIds: s.objIds, npcId: s.npcId, regions: s.objIds ? regionsOf(game, s.objIds) : [] });
  }
  if (!out.length && skill !== 'farming') {
    for (const r of recipesFor(skill)) {
      if (r.level > lvl || !(r.xp > 0)) continue;
      const each = recipeActionXp(game, r);
      // A bonfire lights once. Every further log feeds the same fire.
      const repeat = r.kind === 'burn' ? recipeActionXp(game, r, { tending: true }) : each;
      const first = r.kind === 'burn' || r.kind === 'cook' ? recipeActionXp(game, r, { average: true }) : each;
      const next = r.kind === 'burn' ? recipeActionXp(game, r, { average: true, tending: true }) : first;
      const batch = (count) => first === next ? first * count : first + next * (count - 1);
      out.push({ skill, name: recipeLabel(r), level: r.level, xp: r.xp, each, repeat,
        xpm: batch(ACTIONS_PER_MINUTE), xph: Math.round(batch(ACTIONS_PER_HOUR)), rough: true, objIds: r.stations.length ? r.stations : null,
        regions: r.stations.length ? regionsOf(game, r.stations) : [], recipe: r, inputs: r.inputs });
    }
  }
  const rank = skill === 'agility' ? 'each' : 'xpm';
  out.sort((a, b) => b[rank] - a[rank] || b.level - a.level);
  // One spot per node kind.
  const seen = new Set(), pick = [];
  for (const e of out) {
    const k = e.objIds ? e.objIds.join(',') + (e.recipe ? e.name : '') : e.npcId || e.name;
    if (seen.has(k)) continue;
    seen.add(k); pick.push(e);
    if (pick.length >= n) break;
  }
  return pick;
}

/** Your weapon type: the one you hold, else your class's. */
export function myWeaponType(game) {
  const w = game?.equipment?.get?.('weapon');
  return (w && getItem(w).equip?.weaponType) || CLASS_BY_ID[game?.jobClass]?.weapon || null;
}

/** Monsters near your fight level that your weapon is strong against, closest
 *  in level first: [{ id, name, level, race, regions }]. Bosses left out. */
export function preyFor(game, n = 8) {
  const type = myWeaponType(game);
  if (!type) return [];
  const fight = game.fightLevel?.() || 1;
  const hab = codexHabitats(game);
  const out = [];
  for (const id of CODEX_IDS) {
    const d = getNpc(id);
    if (d.boss || d.level < fight - 12 || d.level > fight + 6) continue;
    const race = raceOf(d, id);
    if (!weaponsFor(race).strong.includes(type)) continue;
    const regions = hab.get(id) || [];
    if (!regions.length) continue;
    out.push({ id, name: d.name, level: d.level, race: RACES[race], regions });
  }
  // A little under your level first (quick, safe kills), then a little over.
  const score = (e) => Math.abs(e.level - (fight - 2));
  return out.sort((a, b) => score(a) - score(b) || a.name.localeCompare(b.name)).slice(0, n);
}

/** The races your weapon is strong against, by name. */
export const strongRaces = (game) => {
  const type = myWeaponType(game);
  return type ? Object.entries(RACES).filter(([rid]) => weaponsFor(rid).strong.includes(type)).map(([, r]) => r) : [];
};
export const weaponName = (game) => { const t = myWeaponType(game); return t ? weaponTypeName(t) : ''; };

/** For each slot, the best piece you could wear now that beats what you have
 *  on: [{ slot, id, worn, gain, source }], biggest gain first. */
export function gearUpgrades(game) {
  if (!game?.equipment || !game._canEquipNow) return [];
  const out = [];
  const bySlot = gearBySlot();
  const base = baseGearGame(game), mode = game.combatMode?.();
  for (const slot of EQUIP_SLOTS) {
    for (const id of bySlot[slot] || []) {
      if (!isObtainable(id) || !game._canEquipNow(id)) continue;
      const c = compareGear(id, base.equipment, null, null, mode);
      if (!c || !(c.verdict === 'upgrade' || c.verdict === 'empty') || !(c.ratingDelta > 0)) continue;
      // Only what you could actually get now: a node, shop or monster near your
      // level (nearestSource), or a recipe you have the level for.
      const source = nearestSource(game, id);
      const make = source ? null : itemSources(id).find((x) => x.kind === 'recipe' && (game.skills?.level?.(x.recipe.skill) || 1) >= x.recipe.level)?.recipe;
      if (!source && !make) continue;
      out.push({ slot, id, worn: c.worn, gain: Math.round(c.ratingDelta), source, make: make ? { skill: make.skill, level: make.level } : null });
      break;   // the list is best first: the first that fits is the one
    }
  }
  return out.sort((a, b) => b.gain - a.gain);
}
