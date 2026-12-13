// Life skill perks: every level in a life skill makes your fighter a little
// stronger, so time spent mining or fishing still counts in a fight. Each life
// skill feeds one offensive stat, merged with your gear's bonuses (see
// Game.lifePerks and Equipment.extra), so the Equipment panel shows the totals.
//
// Agility uses the same combat multiplier on its separate speed curve in Game.

import { LIFE_COMBAT_MULT } from '../config.js';
import { LIFE_MAX_LEVEL, towardTop } from '../data/xp.js';

// Perks grow from zero at level 1 to their reference value at 200, then
// 1.5x at 1000 and 2x at 9999. The last slope continues to level 30,000.
export const LIFE_PERK_FULL_LEVEL = 200;
export const LIFE_PERK_MAX_LEVEL = 1000;
export const LIFE_PERK_OVER = 0.5;
export const LIFE_PERK_TOP_LEVEL = LIFE_MAX_LEVEL;
export const LIFE_PERK_TOP_OVER = 0.5;

// skill -> { stat, max (the value at LIFE_PERK_FULL_LEVEL), label, unit }.
// stat 'dmgPct' is damage for every style: Physical and Magic damage bonus
// +max% (see lifePerkTotals).
// These values give most perks a similar impact on endgame damage (statworth.js).
// Smithing's armour pierce is especially useful against armoured bosses.
const BASE_LIFE_PERKS = {
  mining: { stat: 'critDmg', max: 63, label: 'crit damage', unit: '%' },
  smithing: { stat: 'pierce', max: 15.8, label: 'armour pierce', unit: '%' },
  crafting: { stat: 'crit', max: 15.8, label: 'crit chance', unit: '%' },
  fishing: { stat: 'dmgPct', max: 10.5, label: 'damage (every style)', unit: '%' },
  cooking: { stat: 'mobDmg', max: 21, label: 'damage vs normal monsters', unit: '%' },
  firemaking: { stat: 'magPct', max: 15.8, label: 'Magic bonus', unit: '%' },
  woodcutting: { stat: 'atkPct', max: 15.8, label: 'Physical damage bonus (melee and ranged)', unit: '%' },
  fletching: { stat: 'haste', max: 15.8, label: 'attack speed', unit: '%' },
  herblore: { stat: 'lifesteal', max: 8.4, label: 'lifesteal', unit: '%' },
  hunter: { stat: 'bossDmg', max: 21, label: 'boss and champion damage', unit: '%' },
  farming: { stat: 'aoe', max: 37.8, label: 'area damage', unit: '%' },
  // Kampong Keeping: a sturdy farmhand adds to Community Gardening's area damage.
  kampong_keeping: { stat: 'aoe', max: 15.8, label: 'area damage', unit: '%' },
  thieving: { stat: 'extra', max: 12.6, label: 'chance of an extra strike', unit: '%' },
  // Diving shares Fishing's stat (the sea's own perk): the two add up.
  diving: { stat: 'dmgPct', max: 10.5, label: 'damage (every style)', unit: '%' },
  // Shares Cooking's stat (it adds to it): a sturdy home and a steady hand.
  construction: { stat: 'mobDmg', max: 15.8, label: 'damage vs normal monsters', unit: '%' },
  // Shares Fletching's stat (it adds to it): quick hands at the wok.
  hawkering: { stat: 'haste', max: 12.6, label: 'attack speed', unit: '%' },
  // Archaeology: the patience of a dig, as a little more crit damage (Mining's stat: the two add up).
  archaeology: { stat: 'critDmg', max: 31.5, label: 'crit damage', unit: '%' },
  // Orchid Breeding adds to Community Gardening's area damage.
  orchids: { stat: 'aoe', max: 15.8, label: 'area damage', unit: '%' },
  // Enchanting: an eye for where a great foe's power runs thin (Hunter's stat: the two add up).
  enchanting: { stat: 'bossDmg', max: 10.5, label: 'boss and champion damage', unit: '%' },
  // Beekeeping: a bee's quick sting, as a little crit chance (Crafting's stat: the two add up).
  beekeeping: { stat: 'crit', max: 8.4, label: 'crit chance', unit: '%' },
  // Tinkering: a tinker's eye for the weak joint in armour (Smithing's stat: the two add up).
  tinkering: { stat: 'pierce', max: 8.4, label: 'armour pierce', unit: '%' },
  // Wau Kite-making: a quick hand on the string, as a little chance of an extra strike (Thieving's stat: the two add up).
  wau: { stat: 'extra', max: 6.3, label: 'chance of an extra strike', unit: '%' },
  // Songbird Keeping: an ear for the wild, as a little more damage against normal monsters (Cooking's stat: they add up).
  songbirds: { stat: 'mobDmg', max: 8.4, label: 'damage vs normal monsters', unit: '%' },
  sailing: { stat: 'pierce', max: 8.4, label: 'armour pierce', unit: '%' },
  photography: { stat: 'crit', max: 8.4, label: 'crit chance', unit: '%' },
  textile_arts: { stat: 'lifesteal', max: 4.2, label: 'lifesteal', unit: '%' },
  music: { stat: 'haste', max: 8.4, label: 'attack speed', unit: '%' },
  foraging: { stat: 'mobDmg', max: 6.3, label: 'damage vs normal monsters', unit: '%' },
  pottery: { stat: 'pierce', max: 4.2, label: 'armour pierce', unit: '%' },
  tea_blending: { stat: 'lifesteal', max: 3.2, label: 'lifesteal', unit: '%' },
  papermaking: { stat: 'crit', max: 4.2, label: 'crit chance', unit: '%' },
  kopi_brewing: { stat: 'haste', max: 4.2, label: 'attack speed', unit: '%' },
  kueh_making: { stat: 'mobDmg', max: 6.3, label: 'damage vs normal monsters', unit: '%' },
  freeganism: { stat: 'lifesteal', max: 3.2, label: 'lifesteal', unit: '%' },
  parenting: { stat: 'dmgPct', max: 3.2, label: 'damage (every style)', unit: '%' },
};
// Scale once, keeping full precision until lifePerkValue rounds the level bonus.
export const LIFE_PERKS = Object.fromEntries(Object.entries(BASE_LIFE_PERKS).map(
  ([skill, perk]) => [skill, { ...perk, max: perk.max * LIFE_COMBAT_MULT }],
));
export const LIFE_PERK_SKILLS = Object.keys(LIFE_PERKS);
// Life skill level-ups mention the perk on every multiple of this (of 50 past
// level 200, and of LIFE_PERK_TOP_NOTE_EVERY past 1000, where it grows slowly).
export const LIFE_PERK_NOTE_EVERY = 10;
export const LIFE_PERK_TOP_NOTE_EVERY = 500;

/** Combat bonus at this level. Percentages keep one decimal place. */
export function lifePerkValue(skill, level) {
  const p = LIFE_PERKS[skill];
  if (!p) return 0;
  const L = level || 1;
  const t = Math.max(0, Math.min(1, (L - 1) / (LIFE_PERK_FULL_LEVEL - 1)));
  const over = Math.max(0, Math.min(1, (L - LIFE_PERK_FULL_LEVEL) / (LIFE_PERK_MAX_LEVEL - LIFE_PERK_FULL_LEVEL)));
  const v = p.max * (t + LIFE_PERK_OVER * over + LIFE_PERK_TOP_OVER * towardTop(L, LIFE_PERK_MAX_LEVEL));
  return p.unit ? Math.round(v * 10) / 10 : Math.floor(v);
}

/** Every life perk at once, as gear-style bonuses: { critDmg, pierce, crit,
 *  strength, ranged, dance, magicStr, mobDmg, magPct, atkPct, haste, lifesteal,
 *  bossDmg, aoe, extra }. `levelOf(skill)` gives a skill's level. */
export function lifePerkTotals(levelOf) {
  const t = {};
  for (const s of LIFE_PERK_SKILLS) {
    const v = lifePerkValue(s, levelOf(s));
    if (LIFE_PERKS[s].stat === 'dmgPct') {
      t.atkPct = (t.atkPct || 0) + v; t.magPct = (t.magPct || 0) + v;
    } else t[LIFE_PERKS[s].stat] = (t[LIFE_PERKS[s].stat] || 0) + v;
  }
  return t;
}

/** "+12.3% crit damage" for a skill at a level. */
export function lifePerkText(skill, level) {
  const p = LIFE_PERKS[skill];
  return p ? `+${lifePerkValue(skill, level)}${p.unit} ${p.label}` : '';
}

/** The next milestone above `level` (a multiple of LIFE_PERK_NOTE_EVERY, of
 *  LIFE_PERK_TOP_NOTE_EVERY from level 1000, or LIFE_PERK_TOP_LEVEL itself), and
 *  the perk there, or null at full strength. */
export function lifePerkNext(skill, level) {
  if (!LIFE_PERKS[skill] || level >= LIFE_PERK_TOP_LEVEL) return null;
  const step = level < LIFE_PERK_MAX_LEVEL ? LIFE_PERK_NOTE_EVERY : LIFE_PERK_TOP_NOTE_EVERY;
  const at = Math.min(LIFE_PERK_TOP_LEVEL, (Math.floor(level / step) + 1) * step);
  return { level: at, text: lifePerkText(skill, at) };
}

/** Whether reaching `level` in a life skill is worth a chat note about its
 *  perk: every LIFE_PERK_NOTE_EVERY levels to 200, every 50 to 1000, every
 *  LIFE_PERK_TOP_NOTE_EVERY after (where it grows slowly) and at LIFE_PERK_TOP_LEVEL itself. */
export const lifePerkNoteAt = (level) => level <= LIFE_PERK_TOP_LEVEL && (level === LIFE_PERK_TOP_LEVEL
  || level % (level > LIFE_PERK_MAX_LEVEL ? LIFE_PERK_TOP_NOTE_EVERY : level > LIFE_PERK_FULL_LEVEL ? 50 : LIFE_PERK_NOTE_EVERY) === 0);
