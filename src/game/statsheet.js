import { selectedPath } from './awakenings.js';
import { brokenPierce, directBonus } from './bossParts.js';
import { signatureCondition, signatureRewards } from './awakeningSignatures.js';
// The Stats tab: every stat's final value, with everything combined (levels,
// gear with its mastery, refines and enchants, life skill perks, shrine
// blessings, alignment, class passives, prayers, potions, meals, class buffs,
// Agility, Slayer...). It only READS the game: wherever the game already has a
// function for a number (maxHp, attackInterval, perkMods, equipment.bonuses,
// karmaCombat, slayerBonus...) it asks that, so the sheet shows what combat
// really uses. The few numbers combat only works out inline, inside an attack
// (the damage multiplier, crit chance, final max hit), are worked out here the
// same way, step for step; tests/statsheet.test.mjs checks them against real
// attacks so the two can't drift apart unnoticed.
import { gunShotStr } from './rounds.js';
import { classDamageFactor } from './classDamage.js';
import { AUTO_RECOVERY_BEATS, autoAttackPower, pacedAttackBeats } from './attackPace.js';
import { TICK_MS, COMBAT_BEAT_MS } from '../config.js';
import { shortNumber } from '../core/utils.js';
import {
  playerAttackVsNpc, playerRangedVsNpc, arrowShot, playerMagicVsNpc, playerDanceVsNpc, levelBonuses,
  critChance, critChanceFactor, critMultiplier, expectedCritMultiplier, danceEvade, weaknessOf, armourOf, armourMult, bossTypeDmgMult, bossBreakMult, WEAKNESS_BONUS, RANGED_TYPE_DMG,
  CRIT_MULT, MEGA_CRIT_MULT, MEGA_CRIT_CHANCE, RHYTHM_MAX, RHYTHM_DMG, OFFHAND_SHARE, CLASS_POWER, openWoundStacks, OPEN_WOUNDS, shatterPierce } from './combat.js';
import { attrForMode, ATTR_NAMES, DMG_PER_POINT, LIFE_PER_STR, CRIT_PER_INT, SPEED_PER_DEX } from './attributes.js';
import { HASTE_PER_INT, MAX_SP, SP_REGEN } from './skillTiming.js';
import { getItem } from '../data/items.js';
import { classSpell, ELEMENTS, elementMatchup, elementMult } from '../data/magic.js';
import { raceOf, matchup, RACE_BONUS, RACE_PENALTY } from '../data/races.js';
import { POTIONS } from '../data/trades.js';
import { PRAYER_BY_ID, burstPower, STACK_SHARE } from '../data/prayers.js';
import { rivals } from './blessings.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { classPassiveMods, CLASS_SKILL } from '../data/classPassives.js';
import { extraStrikeBonus, extraStrikeText } from '../data/perks.js';
import { masteryDamage, stewardship, masterySummary, titleText, MASTERY_TIERS } from './culling.js';
import * as Monk from './monk.js';
import * as Priest from './priest.js';
import * as Zealot from './zealot.js';
import { castMult } from './classelements.js';
import { GLYPH_KINDS, POWER_CAP } from '../data/enchanting.js';
import { glyphMod } from './enchanting.js';
import { warmthBonus, warmthChip } from './bonfire.js';
import { regionPerks } from './regionquests.js';
import { merchantPower } from './mercenary.js';
import { SHORTBOW_ARROWS, SHORTBOW_ARROW_DMG } from './volleys.js';

// The same set as game.js (not exported there): the Holy path smites these races.
const UNHOLY_RACES = new Set(['undead', 'spirit', 'demon']);
const MODE_NAMES = { melee: 'Melee', ranged: 'Ranged', magic: 'Magic', dance: 'Dance' };

// ---- Small formatters (plain text; the panel escapes nothing it doesn't need to) ----
const r1 = (v) => Math.round(v * 10) / 10;
// (Big values shorten, "12.3K", so the column stays narrow on a phone.)
const num = (v) => (Math.abs(v) >= 1000 ? shortNumber(Math.round(v)) : String(r1(v)));
const pct = (v, sign = true) => `${sign && v > 0 ? '+' : ''}${r1(v)}%`;   // v already in percent
const fracPct = (f, sign = true) => pct(f * 100, sign);                  // f a fraction
const times = (m) => `×${Math.round(m * 1000) / 1000}`;
export const fmtTime = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`;
};

/** The spell an attack right now would cast: the chosen one, or the best one
 *  you can afford when it can't be cast (as _magicAttack falls back). */
export function currentSpell(game) {
  const chosen = classSpell(game.jobClass, game.player.spell);   // (a Priest or a Zealot casts only its own)
  if (game.skills.magic >= chosen.level && game._hasRunes(chosen)) return chosen;
  return game.bestSpell() || chosen;
}

/** Bonuses split by where they come from: the gear you wear (with set bonuses),
 *  and the outside bonuses Equipment.extra adds (life perks, shrine, Dark path,
 *  a fire's warmth, region quest perks, the trophy hall). */
function sources(game) {
  const eq = game.equipment, worn = eq.bonuses(), dual = eq.isDualWielding();
  const main = dual ? eq.bonuses('main') : worn, off = dual ? eq.bonuses('off') : main;
  const lp = game.lifePerks(), sh = game.shrine.bonuses(), kc = game.karmaCombat(), wb = warmthBonus(game) || {};
  const rq = regionPerks(game), trophy = game.home?.trophyBoss?.() || 0;   // as Game.outsideBonuses adds them
  const part = (k, hand = null) => {
    const life = lp[k] || 0, shrine = sh[k] || 0, warm = wb[k] || 0, quest = rq[k] || 0;
    const hall = k === 'bossDmg' ? trophy : 0;
    const dark = kc.side === 'dark' && (k === 'critDmg' || k === 'lifesteal') ? kc[k] || 0 : 0;
    const total = (hand === 'main' ? main : hand === 'off' ? off : worn)[k] || 0;
    return { total, gear: total - life - shrine - dark - warm - quest - hall, life, shrine, dark, warm, quest, hall };
  };
  return { dual, part, kc };
}

/** "gear 12 + life skills 6 ..." lines for a gear-style bonus (no zero parts). */
function bonusParts(p, unit = '%') {
  const f = unit === '%' ? (v) => pct(v) : (v) => `${v > 0 ? '+' : ''}${num(v)}`;
  return [['Gear', p.gear], ['Life skill perks', p.life], ['Shrine blessings', p.shrine], ['Dark path', p.dark], ['Fire\'s warmth', p.warm], ['Region quests', p.quest], ['Trophy hall', p.hall]]
    .filter(([, v]) => v).map(([l, v]) => [l, f(v)]);
}

/** Passive perks for a style split three ways: skill perks, class passives,
 *  and potions + meal (perkMods returns the sum of all three). */
function perkSplit(game, mode) {
  const all = game.perkMods(mode);
  const boosted = !!game.meal || Object.keys(game.potions || {}).length > 0;
  const pot = boosted ? game.potionMods(mode === 'defence' ? game.combatMode() : mode) : {};
  const cls = game.jobClass && CLASS_BY_ID[game.jobClass];
  const cm = cls ? classPassiveMods(cls.id, game.skills.level(CLASS_SKILL[cls.style] || 'attack')) : {};
  const get = (k) => {
    const total = all[k] || 0, potion = pot[k] || 0, base = total - potion;
    const klass = Math.min(base, cm[k] || 0);
    return { total, potion, klass, skill: base - klass };
  };
  return { all, get };
}
const perkLines = (s, f = fracPct) => [['Combat skill perks', s.skill], ['Class passives', s.klass], ['Potions & meal', s.potion]]
  .filter(([, v]) => v).map(([l, v]) => [l, f(v)]);

/** The damage multiplier an attack's hit gets, worked out as _offensiveMods
 *  does (without a special attack or ability, which are one-off). With `npc`,
 *  its weakness, race match-up, armour, alignment and Slayer task count too;
 *  without, it is the multiplier against a normal monster (or a boss, with
 *  `boss`) before its armour. `hand` ('main' / 'off'): a dual wielder's hand,
 *  whose own weapon's stats count (see Equipment.bonuses); the same as no hand
 *  when not dual wielding. Returns { m, parts, beats } for a basic attack. */
export function damageMult(game, mode = game.combatMode(), { npc = null, boss = false, spell = null, hand = 'main' } = {}) {
  if (mode === 'magic' && !spell) spell = currentSpell(game);
  const baseBeats = game.baseAttackInterval(spell, mode);
  const rawBeats = game.rawAttackInterval(spell, mode, baseBeats);
  const parts = [];
  let m = 1;
  const mul = (f, label) => { m *= f; if (label && f !== 1) parts.push([label, times(f)]); };
  const def = npc?.def;
  const weak = !!def && weaknessOf(def) === (mode === 'dance' ? 'melee' : mode);
  mul(weak ? WEAKNESS_BONUS.dmg : 1, 'Weakness');
  if (def) {
    const race = raceOf(def, npc.npcId);
    // (A dual wielder's off-hand blow takes its own weapon's match-up, as in Game._offensiveMods.)
    const wt = hand === 'off' && game.equipment.isDualWielding() ? getItem(game.equipment.get('shield')).equip.weaponType : game.weaponType();
    const mu = mode === 'magic' ? elementMatchup(spell.element, race) : matchup(wt, race);
    if (mode === 'magic') mul(elementMult(mu), mu === 'strong' ? 'Element effective vs race' : 'Element resisted by race');
    else if (mu === 'strong') mul(RACE_BONUS.dmg, 'Effective vs race');
    else if (mu === 'weak') mul(RACE_PENALTY.dmg, 'Resisted by race');
    const kc = game.karmaCombat();
    if (kc.side === 'holy' && UNHOLY_RACES.has(race)) mul(1 + kc.holyDmg, 'Holy path vs unholy');
  }
  const gb = game.equipment.bonuses(hand);
  const armour = def ? armourOf(def, { champion: npc.champion, fightLevel: game.fightLevel() }) : null;
  const signature = def && game.signatureBonus?.(npc, hand, armour, weak);
  if (def) {
    const cracks = shatterPierce(npc, game.tickCount) * bossBreakMult(def) + brokenPierce(npc);
    const spellPierce = mode === 'magic' ? ELEMENTS[spell.element]?.pierce || 0 : 0;
    const pierce = gb.pierce + cracks + game.buffMod('pierce') + glyphMod(game, 'sunder') + (signature?.pierce || 0) + spellPierce;
    mul(armourMult(armour, pierce, weak), 'Monster armour / pierce');
  }
  mul(1 + (signature?.damage || 0), 'Signature passive');
  // Armour responds to the weapon's speed before recovery, as in combat.
  if (def) mul(bossTypeDmgMult(def, { mode, weaponType: game.weaponType(), interval: rawBeats }), 'Boss armour type');
  mul(autoAttackPower(rawBeats, baseBeats), 'Auto-attack power');
  const attr = attrForMode(mode);
  mul(1 + (game.attrs?.[attr] || 0) * DMG_PER_POINT, ATTR_NAMES[attr]);
  const perk = game.perkMods(mode), learn = game.learning.perks().dmg;
  const isBoss = def ? !!(def.boss || npc.champion) : boss;
  mul(1 + (perk.dmg || 0) + learn + (isBoss ? (perk.boss || 0) + gb.bossDmg / 100 : (gb.mobDmg || 0) / 100),
    isBoss ? 'Perks, potions & boss damage' : 'Perks, potions & monster damage');
  mul(1 + (mode === 'magic' ? gb.magPct : gb.atkPct) / 100, mode === 'magic' ? 'Magic damage bonus' : 'Physical damage bonus');
  mul(1 + game.buffMod('dmg'), 'Class buff');
  mul(merchantPower(game), 'Merchant power');
  mul(CLASS_POWER, 'Class power');
  mul(classDamageFactor(game, mode, def), def ? 'Class bonus vs this foe' : 'Class bonus vs equal level');
  // A Priest's or Zealot's own element: its path's power, Verdict, stored Wrath, Sacrifice (classelements.js).
  if (mode === 'magic') mul(castMult(game, npc, spell.element), `${ELEMENTS[spell.element].name} (its own effect)`);
  if (npc && game.onSlayerTask(npc)) mul(1 + game.slayerBonus().dmg / 100, 'Slayer task');
  if (npc) { const cm = masteryDamage(game, npc); mul(1 + cm.species, 'Codex mastery (species)'); mul(1 + cm.race, 'Codex mastery (race)'); }
  if (npc) mul(1 + directBonus(npc) / 100, 'Boss parts');
  if (npc?.openWounds) mul(1 + openWoundStacks(npc, game.tickCount) * OPEN_WOUNDS.per, 'Open wounds (Brawler)');
  mul(Monk.chiPower(game), `Chi ${Monk.chiStacks(game)}/${Monk.CHI.max} (Monk)`);
  mul(Zealot.fervour(game), 'Fervour: life missing (Zealot)');
  mul(Priest.smite(game, npc), Priest.unholy(npc) ? 'Smiting the unholy (Priest)' : 'Priest');
  return { m, parts, beats: pacedAttackBeats(rawBeats, baseBeats) };
}

/** The max hit of the attack you'd make right now: { max, off, arrows, mode,
 *  spell, base, parts, beats }. `max` is one blow (one arrow of a shortbow's spread),
 *  `off` the off-hand's blow when dual wielding (else 0). Follows the attack
 *  code in game.js (doPlayerAttack, _rangedAttack, _magicAttack, _danceAttack). */
export function maxHitNow(game, { npc = null, boss = false, rhythm = 0 } = {}) {
  const mode = game.combatMode(), sk = game.skills, eq = game.equipment, pm = game.prayerMult();
  const def = npc?.def || {};
  const spell = mode === 'magic' ? currentSpell(game) : null;
  const { m, parts, beats } = damageMult(game, mode, { npc, boss, spell });
  const out = { mode, spell, arrows: 1, off: 0, parts, beats };
  if (mode === 'magic') {
    const base = playerMagicVsNpc(sk, eq, spell, def).max;
    if (pm.magic !== 1) parts.unshift(['Blessings', times(pm.magic)]);
    return { ...out, base, max: Math.max(1, Math.round(base * pm.magic * m)) };
  }
  if (mode === 'dance') {
    const base = playerDanceVsNpc(sk, eq, game.player.danceStyle, def, rhythm).max;
    if (pm.str !== 1) parts.unshift(['Blessings', times(pm.str)]);
    return { ...out, base, max: Math.max(1, Math.round(base * pm.str * m)) };
  }
  let baseMax, arrowDmg = 1;
  if (mode === 'ranged') {
    const wpn = getItem(eq.get('weapon')).equip;
    // The arrows a bow fires (the loaded ones) multiply the hit (combat.js
    // arrowShot); guns add their rounds.
    const arrowId = wpn.noAmmo ? null : game._arrowInUse();
    const arrow = arrowId ? getItem(arrowId) : null;
    const [bowStr, arrowM] = arrowShot(arrow);
    const arrowStr = wpn.noAmmo ? gunShotStr(eq, wpn) : bowStr;
    const typeMult = wpn.weaponType === 'longbow' || wpn.weaponType === 'rifle' ? RANGED_TYPE_DMG[wpn.weaponType] : 1;
    baseMax = Math.round(playerRangedVsNpc(sk, eq, game.player.rangedStyle, def, arrowStr, 'main', arrowM).max * pm.ranged * typeMult);
    if (pm.ranged !== 1) parts.unshift(['Blessings', times(pm.ranged)]);
    if (arrow) parts.unshift([`${arrow.name}s`, times(arrowM)]);
    if (wpn.weaponType === 'shortbow') { out.arrows = SHORTBOW_ARROWS; arrowDmg = SHORTBOW_ARROW_DMG; parts.push(['Each arrow of the spread', times(arrowDmg)]); }
  } else {
    baseMax = Math.round(playerAttackVsNpc(sk, eq, game.player.style, def, 'main').max * pm.str);
    if (pm.str !== 1) parts.unshift(['Blessings', times(pm.str)]);
  }
  out.base = baseMax;
  out.max = Math.max(1, Math.round(baseMax * m * arrowDmg));
  // The off-hand's blow comes from the off-hand weapon's own stats, at
  // OFFHAND_SHARE of its hit (as _offHandBlow in game.js).
  if (eq.isDualWielding()) {
    let offBase;
    if (mode === 'ranged') {
      const ow = getItem(eq.get('shield')).equip;   // pistols: the gun's own power plus its rounds
      offBase = playerRangedVsNpc(sk, eq, game.player.rangedStyle, def, gunShotStr(eq, ow), 'off').max * pm.ranged;
    } else offBase = playerAttackVsNpc(sk, eq, game.player.style, def, 'off').max * pm.str;
    out.offBase = Math.round(offBase);
    const other = damageMult(game, mode, { npc, boss, hand: 'off' });
    out.offParts = other.parts;
    out.off = Math.max(1, Math.round(offBase * OFFHAND_SHARE * other.m));
  }
  return out;
}

/** Raw crit chance by hand. Values above 1 multiply critical damage. */
export function critNow(game, mode = game.combatMode(), hand = 'main') {
  const sk = game.skills, b = game.equipment.bonuses(hand), perk = game.perkMods(mode);
  const lvl = mode === 'ranged' ? sk.ranged : mode === 'magic' ? sk.magic : mode === 'dance' ? sk.agility : sk.attack;
  const base = critChance(lvl, b.crit);
  const learn = game.learning.perks().crit, buff = game.buffMod('crit'), pray = game.prayerCrit();
  const int = mode === 'magic' ? (game.attrs.int || 0) * CRIT_PER_INT : 0;
  const gale = mode === 'magic' ? ELEMENTS[currentSpell(game).element]?.crit || 0 : 0;   // Wind's Gale
  const glyph = glyphMod(game, 'precision');   // Precision glyphs (enchanting.js)
  const total = base + (perk.crit || 0) + learn + buff + pray + int + gale + glyph;
  return { total, base, levelPart: critChance(lvl), perk: perk.crit || 0, learn, buff, pray, int, gale, glyph };
}

/** Attack speed: the time between attacks and every factor in it. */
export function speedNow(game) {
  const eq = game.equipment;
  const spell = game.combatMode() === 'magic' ? currentSpell(game) : null;
  const base = game.baseAttackInterval(spell);
  const rawBeats = game.rawAttackInterval(spell), beats = pacedAttackBeats(rawBeats, base);
  const secs = beats * COMBAT_BEAT_MS / 1000;
  const recovery = (beats - rawBeats) * COMBAT_BEAT_MS / 1000;
  const gearHaste = 100 / eq.hasteMult() - 100;   // gear + outside haste (Fletching, Swiftness)
  const factors = [
    ['Gear, Fletching & shrine', gearHaste],
    ['Class buff', game.buffMod('haste')],
    ['Agility', game.agilityAttackSpeed()],
    ['Dexterity', (game.attrs?.dex || 0) * SPEED_PER_DEX],
    ['Haste brew', (game.perkMods().haste || 0) * 100],
    ['Gale glyphs', glyphMod(game, 'gale')],
  ];
  const combined = (factors.reduce((t, [, v]) => t * (1 + v / 100), 1) - 1) * 100;
  const rateBonus = (pacedAttackBeats(base) / beats - 1) * 100;
  return { beats, secs, recovery, perSec: secs > 0 ? 1 / secs : 0, combined, rateBonus, factors, gearHaste };
}

/** Normal incoming hit reduction before rounding, on-hit glyphs or life wards. */
export function hitReductionNow(game, boss = false) {
  const mods = game.perkMods();
  const protect = game.protectFactor();
  const brace = game.braceTicks > 0 ? 0.5 : 0;
  const buff = Math.min(0.9, game.buffMod('reduce'));
  const perks = Math.min(0.6, (mods.reduce || 0) + (boss ? mods.bossReduce || 0 : 0));
  return { protect, brace, buff, perks, total: 1 - (1 - protect) * (1 - brace) * (1 - buff) * (1 - perks) };
}

/** Hits a second on your target. "Attacks per second" is the swing rate; each
 *  swing lands one blow (a shortbow's spread of arrows), more on average with
 *  an extra-strike or spell-echo chance, plus a dual wielder's off-hand blow.
 *  Recovery contributes to hit power and is already in the swing interval. */
export function hitRateNow(game) {
  const mode = game.combatMode(), sp = speedNow(game), mh = maxHitNow(game);
  const bonus = extraStrikeBonus(game.perkMods(mode).extra, game.equipment.bonuses('main').extra);
  const extra = bonus.average;
  const main = (1 + extra) * mh.arrows, off = mh.off && (mode === 'melee' || mode === 'ranged') ? 1 : 0;
  return { perSec: sp.perSec * (main + off), perSwing: main + off, main, off, extra, bonus, arrows: mh.arrows, sp, mh };
}

/** One blow's average roll, including normal crits, mega-crits and overflow. */
function avgBlow(max, ch, critDmg) {
  const roll = (Math.max(1, Math.floor(max / 4)) + Math.max(1, max)) / 2;
  return roll * expectedCritMultiplier(ch, critDmg);
}

/** Damage a second (an estimate) against a normal monster before its armour:
 *  hitRateNow's hits, each at avgBlow of the sheet's max hit and crit chance.
 *  Every attack lands (there are no misses), so accuracy is 100%. Burns,
 *  splash, cleaves and the elements' extras are left out. */
export function dpsNow(game) {
  const r = hitRateNow(game), mode = r.mh.mode, eq = game.equipment;
  const bonus = game.buffMod('critDmg');
  const main = avgBlow(r.mh.max, critNow(game, mode).total, (eq.bonuses('main').critDmg || 0) + bonus);
  const off = r.off ? avgBlow(r.mh.off, critNow(game, mode, 'off').total, (eq.bonuses('off').critDmg || 0) + bonus) : 0;
  return { perSec: r.sp.perSec * (main * r.main + off * r.off), main, off, rate: r };
}

const row = (id, label, text, parts = [], note = '') => ({ id, label, text, parts, note });

/** Keep paired values together, with the off-hand total in the breakdown. */
function handRow(id, label, main, off, parts, note = '', format = pct) {
  const mainText = format(main), offText = format(off);
  if (mainText === offText) return row(id, label, mainText, parts, note);
  return row(id, `${label} (main hand)`, mainText, [...parts, ['Off-hand total', offText]], note);
}

/** The whole sheet: { mode, modeName, sections: [{ id, title, rows }], effects }.
 *  Every row is { id, label, text, parts: [[source, value]], note }. */
export function statSheet(game) {
  const mode = game.combatMode();
  const { dual, part, kc } = sources(game);
  const perks = perkSplit(game, mode), defPerks = perkSplit(game, 'defence');
  const sk = game.skills;
  const offence = [], defence = [], utility = [];

  // ---- Offence ----
  const mh = maxHitNow(game), mhBoss = maxHitNow(game, { boss: true });
  const unit = mode === 'magic' ? ` (${mh.spell.name})` : mh.arrows > 1 ? ' per arrow' : '';
  offence.push(row('maxhit', `Max hit${unit}`, num(mh.max),
    [['Base hit (levels, gear, weapon)', num(mh.base)], ...mh.parts],
    `Against a normal monster, before its armour.${mh.arrows > 1 ? ` Each shot looses ${mh.arrows} arrows.` : ''} Weakness, race and Slayer tasks add more.`));
  if (mh.arrows > 1) offence.push(row('volley', 'Max damage per volley', num(mh.arrows * mh.max),
    [['Arrows per volley', num(mh.arrows)], ['Max hit per arrow', num(mh.max)]],
    'One basic shot costs one arrow from your quiver. This total is for the main target before armour, critical hits and extra attacks.'));
  if (mh.off) offence.push(row('offhand', 'Off-hand max hit', num(mh.off), [['Off-hand weapon base hit', num(mh.offBase)], ['Off-hand share', `${OFFHAND_SHARE * 100}%`], ...mh.offParts],
    'Dual wielding: the off-hand strikes again after every swing, with its own weapon\'s stats and its own crit roll.'));
  if (mhBoss.max !== mh.max) offence.push(row('maxhitboss', 'Max hit vs bosses & champions', num(mhBoss.max), mhBoss.parts));
  if (mode === 'dance') {
    const full = maxHitNow(game, { rhythm: RHYTHM_MAX });
    offence.push(row('rhythm', 'Max hit at full Rhythm', num(full.max), [['Rhythm stacks', `${game.danceRhythm || 0} / ${RHYTHM_MAX}`], ['Per stack', pct(RHYTHM_DMG * 100)]]));
  }
  const sp = speedNow(game);
  const recoveryMin = AUTO_RECOVERY_BEATS * COMBAT_BEAT_MS / 1000;
  offence.push(row('interval', 'Time between attacks', `${sp.secs.toFixed(2)}s`, [
    [mode === 'magic' ? 'Basic spell time' : 'Swing time', `${(sp.secs - sp.recovery).toFixed(3)}s`],
    ['Recovery', `${sp.recovery.toFixed(3)}s`],
    ['Attack rate increase', pct(sp.rateBonus)],
  ], `Attack speed shortens the swing and recovery. Recovery lasts at least ${recoveryMin.toFixed(2)}s. An instant skill during recovery keeps the time already spent.`));
  offence.push(row('aps', 'ASPD · Attacks per second', sp.perSec.toFixed(2), [], 'Counts basic swings, spells or shots with your current equipment and buffs. One attack can land several hits.'));
  offence.push(row('skillHaste', 'Skill Haste', `${game.skillHaste()}%`, [
    ['Intelligence', pct(game.attrs.int * HASTE_PER_INT)],
    ['Half the equipment speed bonus', `+${Number((Math.max(0, sp.gearHaste) / 2).toFixed(2))}%`],
    ['Maximum Haste', '100%'],
  ], 'Haste speeds up the variable part of skill casts and cooldowns. At 100% Haste that part takes half as long. The fixed part stays the same.'));
  offence.push(row('sp', 'Skill points (SP)', `${Math.floor(game.skillPoints)} / ${MAX_SP}`, [
    ['Recovery per second', `${SP_REGEN} SP`],
    ...game.currentAbilities().filter(ab => ab.kind !== 'passive').map(ab => [ab.name, `${game.abilityTiming(ab).sp} SP`]),
  ], 'Use SP to activate skills. Basic attacks give you time to recover SP between skills.'));
  const hr = hitRateNow(game), dps = dpsNow(game);
  const extraLabel = mode === 'magic' ? 'Spell echoes' : 'Extra strikes';
  offence.push(row('hps', 'Hits per second', num(hr.perSec), [
    ['Attacks per second', sp.perSec.toFixed(2)],
    ...(hr.arrows > 1 ? [['Arrows per shot', `×${hr.arrows}`]] : []),
    ...(hr.bonus.guaranteed ? [[`${extraLabel} guaranteed`, `+${hr.bonus.guaranteed}`]] : []),
    ...(hr.bonus.chance ? [[mode === 'magic' ? 'Chance of another echo' : 'Chance of another strike', fracPct(hr.bonus.chance, false)]] : []),
    ...(hr.off ? [['Off-hand blow', '+1 a swing']] : []),
  ], 'Numbers landing close together add up, with a ×N badge counting the hits.'));
  offence.push(row('dps', 'Damage per second (est.)', num(dps.perSec), [
    ['Average hit', num(dps.main)], ...(hr.off ? [['Average off-hand hit', num(dps.off)]] : []), ['Hits per second', num(hr.perSec)],
  ], 'Against a normal monster before its armour: each hit rolls from a quarter of your max hit up to it, crits at your crit chance, and every attack lands. Burns, splash and cleaves add more.'));
  if (Math.abs(sp.combined) > 0.05) offence.push(row('haste', 'ASPD bonus', pct(sp.combined), sp.factors.filter(([, v]) => Math.abs(v) >= 0.05).map(([l, v]) => [l, pct(v)]), 'These attack speed bonuses multiply together. Once recovery reaches its minimum, extra speed shortens attacks and adds damage per hit.'));

  // Accuracy / power: the style's gear bonus plus what your levels add (combat.js levelBonuses).
  const lb = levelBonuses(sk);
  const styleStat = mode === 'ranged' ? [['ranged', 'Ranged bonus']] : mode === 'magic' ? [['magic', 'Magic attack bonus'], ['magicStr', 'Magic power (flat)']]
    : mode === 'dance' ? [['dance', 'Dance bonus']] : [['attack', 'Melee attack bonus'], ['strength', 'Melee power bonus']];
  for (const [k, label] of styleStat) {
    const p = part(k, 'main'), lv = lb[k] || 0;
    offence.push(handRow(k, label, p.total + lv, part(k, 'off').total + lv,
      [...bonusParts(p, ''), ...(lv ? [['From your levels', `+${lv}`]] : [])], '', (v) => `+${num(v)}`));
  }

  const crit = critNow(game, mode), cp = part('crit', 'main');
  const critOff = dual ? critNow(game, mode, 'off') : crit;
  const factor = critChanceFactor(crit.total), offFactor = critChanceFactor(critOff.total);
  const conversion = 'At 100% every hit crits. At 150% both normal crits and mega-crits deal 1.5 times their usual damage.';
  offence.push(handRow('crit', 'Crit chance', crit.total * 100, critOff.total * 100, [
    ['Fighting level', fracPct(crit.levelPart)], ...bonusParts(cp),
    ...perkLines(perks.get('crit')), ['Maths mastery', fracPct(crit.learn)], ['Blessings', fracPct(crit.pray)],
    ['Class buff', fracPct(crit.buff)], ['Intelligence', fracPct(crit.int)], ['Wind: Gale', fracPct(crit.gale)],
    ['Precision glyphs', fracPct(crit.glyph)],
  ].filter(([, v]) => v !== '0%'), conversion, (v) => pct(v, false)));
  const cd = part('critDmg', 'main'), cdBuff = game.buffMod('critDmg');
  const mainCd = cd.total + cdBuff, offCd = part('critDmg', 'off').total + cdBuff;
  const critTimes = value => `×${+value.toFixed(4)}`;
  const multipliers = (chance, bonus) => [CRIT_MULT, MEGA_CRIT_MULT].map(tier => critTimes(critMultiplier(tier, chance, bonus))).join(' / ');
  const critValues = [
    [dual ? 'Main-hand crit / mega-crit' : 'Crit / mega-crit', multipliers(crit.total, mainCd)],
    ...(dual ? [['Off-hand crit / mega-crit', multipliers(critOff.total, offCd)]] : []),
  ];
  if (factor > 1 || offFactor > 1) {
    offence.push(handRow('critOverflow', 'Multiplier from crit chance', factor, offFactor, critValues,
      'Each hand applies its multiplier after adding crit damage from gear and buffs.', critTimes));
  }
  offence.push(handRow('critdmg', 'Crit damage bonus', mainCd, offCd,
    [...bonusParts(cd), ...(cdBuff ? [['Class buff', pct(cdBuff)]] : []), ...critValues],
    `One in ${Math.round(1 / MEGA_CRIT_CHANCE)} critical hits is a mega-crit. Both multipliers include your bonus.`));
  const gp = (k, id, label) => {
    const main = part(k, 'main'), off = part(k, 'off');
    if (main.total || off.total) offence.push(handRow(id, label, main.total, off.total, bonusParts(main)));
  };
  {
    const pierce = part('pierce', 'main'), glyph = glyphMod(game, 'sunder'), buff = game.buffMod('pierce');
    const main = pierce.total + glyph + buff, off = part('pierce', 'off').total + glyph + buff;
    if (main || off) offence.push(handRow('pierce', 'Armour pierce', main, off, [
      ...bonusParts(pierce), ...(glyph ? [['Sunder glyphs', pct(glyph)]] : []), ...(buff ? [['Class buff', pct(buff)]] : []),
    ], 'Cancels monster armour first, with any left over adding damage.'));
  }
  if (mode === 'magic') gp('magPct', 'magpct', 'Magic damage bonus');
  else gp('atkPct', 'atkpct', 'Physical damage bonus');
  // Damage % from passive perks, potions, meals, English mastery, your stat points and a class buff.
  {
    const d = perks.get('dmg'), learn = game.learning.perks().dmg, attr = attrForMode(mode), ap = (game.attrs?.[attr] || 0) * DMG_PER_POINT, buff = game.buffMod('dmg');
    const tot = ((1 + d.total + learn) * (1 + ap) * (1 + buff) - 1);
    if (Math.abs(tot) > 0.0005) offence.push(row('dmg', 'Damage bonus % (perks, potions, buffs)', fracPct(tot),
      [...perkLines(d), ['English mastery', fracPct(learn)], [ATTR_NAMES[attr], fracPct(ap)], ['Class buff', fracPct(buff)]].filter(([, v]) => v !== '0%')));
  }
  {
    const p = part('bossDmg', 'main'), pb = perks.get('boss');
    const main = p.total + pb.total * 100, off = part('bossDmg', 'off').total + pb.total * 100;
    if (main || off) offence.push(handRow('boss', 'Boss & champion damage', main, off, [...bonusParts(p), ...perkLines(pb)]));
  }
  gp('mobDmg', 'mob', 'Damage vs normal monsters');
  const aoe = part('aoe');
  if (aoe.total) offence.push(row('aoe', 'Area damage', pct(aoe.total), bonusParts(aoe), 'Cleaves, splashes and ricochets land this much harder.'));
  if (hr.extra) {
    const rule = mode === 'magic' ? 'Each 100% repeats the spell’s damage without spending more runes.'
      : hr.arrows > 1 ? `Each 100% adds another spread of ${hr.arrows} arrows.` : 'Each 100% adds one main-hand attack.';
    const label = hr.bonus.guaranteed ? extraStrikeText(hr.bonus, mode) : mode === 'magic' ? 'Spell echo chance' : 'Extra strike chance';
    offence.push(row('extra', label, fracPct(hr.extra, false),
      [...bonusParts(part('extra', 'main')), ...perkLines(perks.get('extra'))], `${rule} The remaining percentage gives one chance at another.`));
  }
  {
    const p = part('lifesteal', 'main'), pl = perks.get('lifesteal'), buff = game.buffMod('lifesteal') * 100, priest = Priest.spellLifesteal(game);
    const leech = glyphMod(game, 'leech') * 100;   // Leech glyphs (enchanting.js)
    const shared = pl.total * 100 + buff + priest + leech;
    const main = p.total + shared, off = part('lifesteal', 'off').total + shared;
    if (main || off) offence.push(handRow('lifesteal', 'Lifesteal', main, off, [...bonusParts(p), ...perkLines(pl), ...(buff ? [['Class buff', pct(buff)]] : []),
      ...(priest ? [['Healing spells (Priest)', pct(priest)]] : []), ...(leech ? [['Leech glyphs', pct(leech)]] : [])],
      'Heals this share of the damage you deal.', (v) => pct(v, false)));
  }
  const splash = perks.get('splash');
  if (splash.total) offence.push(row('splash', 'Chance to hit a second monster', fracPct(splash.total, false), perkLines(splash)));
  const stun = perks.get('stun');
  if (stun.total) offence.push(row('stun', 'Stun chance', fracPct(stun.total, false), perkLines(stun)));
  offence.push(row('range', 'Attack range', `${game.attackRange()} tiles`,
    mode === 'ranged' && perks.get('range').total ? [['Long Shot perks', `+${Math.floor(perks.get('range').total)}`]] : []));
  if (game.slayer?.task) {
    const s = game.slayerBonus();
    offence.push(row('slayer', 'Slayer task damage', pct(s.dmg), [['Slayer level', pct(s.dmg - s.helm)], ...(s.helm ? [['Slayer helmet', pct(s.helm)]] : [])],
      `Against ${game.slayer.task.name} (${game.slayer.task.remaining} left).`));
  }

  // ---- Defence ----
  {
    const hp = part('hp'), perkHp = defPerks.get('maxhp'), str = (game.attrs?.str || 0) * LIFE_PER_STR;
    defence.push(row('maxhp', 'Max life', num(game.maxHp()), [
      ['Hitpoints level', num(sk.hitpoints)], ...bonusParts(hp, ''), ...perkLines(perkHp), ['Strength', fracPct(str)],
    ].filter(([, v]) => v !== '0%' && v !== '0')));
  }
  {
    const p = part('defence'), pm = game.prayerMult().def;
    defence.push(row('defence', 'Defence bonus', `+${num(p.total)}`, [...bonusParts(p, ''), ['Defence level', num(sk.defence)], ...(pm !== 1 ? [['Blessings', times(pm)]] : [])],
      'Makes monsters miss more often.'));
  }
  {
    const { protect, brace, buff, total } = hitReductionNow(game), pr = perks.get('reduce');
    const parts = [...(protect ? [[game.burstWard > 0 ? 'Burst ward' : 'Protect blessing', fracPct(protect)]] : []),
      ...(brace ? [['Bracing now', fracPct(brace)]] : []), ...(buff ? [['Class buff', fracPct(buff)]] : []), ...perkLines(pr)];
    defence.push(row('reduce', 'Damage reduction', fracPct(total, false), parts, 'Each source reduces the damage that is left. Perks and potions stop at 60%.'));
    const br = perks.get('bossReduce');
    if (br.total) defence.push(row('bossreduce', 'Damage reduction vs bosses', fracPct(hitReductionNow(game, true).total, false),
      [...parts, ...perkLines(br).map(([label, value]) => [`${label} against bosses`, value])]));
  }
  {
    const dance = mode === 'dance' ? danceEvade(sk.agility, game.player.danceStyle) : 0;
    const pd = perks.get('dodge'), buff = game.buffMod('dodge'), monk = Monk.dodge(game);
    const tot = 1 - (1 - dance) * (1 - Math.min(1, pd.total + buff + monk));
    if (tot > 0) defence.push(row('dodge', 'Dodge chance', fracPct(tot, false),
      [...(dance ? [['Dance evasion (Agility)', fracPct(dance)]] : []), ...perkLines(pd), ...(buff ? [['Class buff', fracPct(buff)]] : []),
        ...(monk ? [['Light on your feet (Monk)', fracPct(monk)]] : [])],
      'Each dodge chance is halved against heavy, telegraphed blows.'));
  }
  {
    const rg = defPerks.get('regen');
    if (rg.total) defence.push(row('regen', 'Life regen', `${num(rg.total * 1000 / TICK_MS)} / s`, perkLines(rg, (v) => `${num(v * 1000 / TICK_MS)}/s`)));
  }
  const thorns = defPerks.get('thorns');
  if (thorns.total) defence.push(row('thorns', 'Thorns', fracPct(thorns.total, false), perkLines(thorns), 'Attackers take this share of the damage they deal.'));
  const dot = defPerks.get('dotReduce');
  if (dot.total) defence.push(row('dot', 'Poison, burn & bleed reduction', fracPct(dot.total, false), perkLines(dot)));
  // Glyphs bound onto your gear and a charm (Enchanting, enchanting.js): a row per kind at work.
  for (const g of game.enchanting?.summary() || []) {
    (g.side === 'offence' ? offence : defence).push(row(`glyph-${g.kind}`, `${g.name} glyphs`, `power ${Math.round(g.power * 10) / 10}${g.capped ? ' (max)' : ''}`,
      [['What it does', g.text]], `From the glyphs bound on what you wear${game.enchanting.charm?.kind === g.kind ? ' and your charm' : ''}. A kind's power stops at ${POWER_CAP}.`));
  }

  // ---- Utility ----
  const agi = game.agilitySpeed(), swift = glyphMod(game, 'swiftfoot');   // and Swiftfoot glyphs (enchanting.js)
  utility.push(row('move', 'Movement speed bonus', pct(agi + swift), [['Agility level', num(sk.agility)], ...(swift ? [['Swiftfoot glyphs', pct(swift)]] : [])],
    'Roads and bridges are a third quicker on top.'));
  utility.push(row('run', 'Run speed', `${r1(1000 / (TICK_MS * game.playerStepMul() * game.player.runMul))} tiles/s`));
  {
    const p = part('prayer');
    utility.push(row('prayer', 'Faith', `${Math.floor(game.prayerPoints)} / ${game.maxPrayer()}`,
      p.total ? [['Faith bonus', `+${num(p.total)}`], ['Faith fills faster by', pct(100 * p.total / 30, false)]] : []));
  }
  {
    const x = game.xpBreakdown();
    const parts = [['Night hunt', x.night], [`Wilderness (level ${x.wildLevel})`, x.wild], [`Kill streak (${x.streakKills})`, x.streak], ['Blessed', x.blessed]]
      .filter(([, v]) => v !== 1).map(([l, v]) => [l, times(v)]);
    utility.push(row('xp', 'Combat XP bonus', times(x.total), parts));
  }
  if (sk.level('slayer') > 1 || game.slayer?.task) utility.push(row('slayerloot', 'Slayer task loot bonus', pct(game.slayerBonus().loot)));
  // Culling (culling.js): codex mastery so far, and Stewardship's gentle perks.
  {
    const [t1, t2, t3] = masterySummary(game);
    if (t1 + t2 + t3) utility.push(row('mastery', 'Codex mastery', `${t1 + t2 + t3} species`,
      [[`${MASTERY_TIERS[0].name} (tier 1)`, String(t1)], [`${MASTERY_TIERS[1].name} (tier 2)`, String(t2)], [`${MASTERY_TIERS[2].name} (tier 3)`, String(t3)],
        ...(titleText(game) ? [['Title worn', titleText(game)]] : [])].filter(([, v]) => v !== '0'),
      'Each species you master is hit harder and drops more; tier 2 adds a little against its whole race (at most +10% a race).'));
    const st = stewardship(game);
    if (st.points > 0) utility.push(row('steward', 'Stewardship', st.rank ? `${st.name} (rank ${st.rank})` : `${num(st.points)} points`,
      [['Points', `${num(st.points)}${st.next ? ` / ${num(st.next)}` : ''}`], ['Gathering double yield', fracPct(st.perkYield)],
        ['Food healing', fracPct(st.perkFood)], ['Hunter XP', fracPct(st.perkHunter)]],
      st.active ? 'Active while you are Neutral.' : st.rank ? 'The perks rest outside Neutral alignment.' : 'Plant seeds, stock hives, release fish or help with conservation while Neutral.'));
  }
  if (kc.side !== 'neutral') utility.push(row('karma', 'Alignment', `${kc.side === 'holy' ? 'Holy' : 'Dark'} path, tier ${kc.tier}`,
    kc.side === 'holy' ? [['Damage vs undead, spirits & demons', fracPct(kc.holyDmg)]] : [['Crit damage', pct(kc.critDmg)], ['Lifesteal', pct(kc.lifesteal)]]));

  return {
    mode, modeName: MODE_NAMES[mode] || mode,
    sections: [
      { id: 'offence', title: 'Offence', rows: offence },
      { id: 'defence', title: 'Defence', rows: defence },
      { id: 'utility', title: 'Utility', rows: utility },
    ],
    effects: activeEffects(game),
  };
}

// Plain words for the effect keys potions, meals and class buffs use.
const FX = {
  critDmg: v => `${pct(v)} crit damage`,
  crit: (v) => `${fracPct(v)} crit chance`, dmg: (v) => `${fracPct(v)} damage`, reduce: (v) => `${fracPct(v, false)} less damage taken`,
  haste: (v) => `${fracPct(v)} attack speed`, boss: (v) => `${fracPct(v)} boss damage`, lifesteal: (v) => `${fracPct(v, false)} lifesteal`,
  maxhp: (v) => `${fracPct(v)} max life`, regen: (v) => `${num(v * 1000 / TICK_MS)} life/s`, dodge: (v) => `${fracPct(v, false)} dodge`,
  mend: (v) => `Recover ${fracPct(v, false)} of maximum life every ${TICK_MS / 1000}s`,
  thorns: (v) => `${fracPct(v, false)} of blows struck back`,
};
export const fxText = (fx, skip = []) => Object.entries(fx || {}).filter(([k]) => !skip.includes(k) && k !== 'heal')
  .map(([k, v]) => (FX[k] ? FX[k](v) : `${k} ${v}`)).join(', ');

/** What's running right now, grouped by its source and with time left in ms. */
export function activeEffects(game) {
  const out = [], mode = game.combatMode();
  const covered = new Set(Object.keys(game.potions || {}).flatMap((id) => POTIONS[id]?.covers || []));
  for (const [id, ms] of Object.entries(game.potions || {})) {
    const pot = POTIONS[id];
    if (!pot) continue;
    const off = pot.style && pot.style !== mode ? `${MODE_NAMES[pot.style]} only` : covered.has(pot.group) ? 'covered by a stronger brew' : '';
    out.push({ kind: 'consumable', name: pot.name, detail: fxText(pot.fx), left: ms, off });
  }
  if (game.meal) out.push({ kind: 'consumable', name: getItem(game.meal.id).name, detail: fxText(game.meal.fx), left: game.meal.ms, off: '' });
  const ch = game.enchanting?.charm;   // an Enchanting charm (enchanting.js)
  if (ch) out.push({ kind: 'consumable', glyphKind: ch.kind, name: getItem(ch.id).name, detail: `${GLYPH_KINDS[ch.kind].name}: ${game.enchanting.effectText(ch.kind)}`, left: ch.ms, off: '' });
  const path = selectedPath(game);
  if (path) out.push({ kind: 'combat', name: path.name, detail: path.talent, left: null,
    off: path.style === mode ? '' : `${MODE_NAMES[path.style]} only` });
  for (const b of [game.buff, ...Object.values(game.stackBuffs || {})]) {
    if (!b || b.until <= game.tickCount) continue;
    if (path && b.id === 'awakening') {
      const extra = game.awakeningSignature?.spent ? 'Signature triggered' : signatureCondition(path);
      out.push({ kind: 'combat', name: b.name, detail: [b.enhanced ? path.enhancedEffect : path.effect, extra, signatureRewards(path)].join(' · '),
        left: (b.until - game.tickCount) * TICK_MS, off: '' });
      continue;
    }
    if (b.id === 'shadow_clone' || b.id === 'smoke_bomb') {
      const detail = b.id === 'shadow_clone' ? 'Repeats each attack and skill hit at full damage'
        : game.ninjaConcealed() ? 'Concealed · +60% dodge (+30% against heavy blows)' : 'Return to the smoke for concealment and extra dodge';
      out.push({ kind: 'combat', name: b.name, detail, left: (b.until - game.tickCount) * TICK_MS, off: '' });
      continue;
    }
    // A class buff's haste and armour pierce are already in percent (see attackInterval); its other keys are fractions.
    const { id: _i, name, until, haste, pierce, ...rest } = b;
    const detail = [haste ? `${pct(haste)} attack speed` : '', pierce ? `${pct(pierce)} armour pierce` : '', fxText(rest)].filter(Boolean).join(', ');
    out.push({ kind: 'combat', name, detail, left: (until - game.tickCount) * TICK_MS, off: '' });
  }
  for (const id of game.activePrayers || []) {
    const p = PRAYER_BY_ID[id];
    const bits = [['str', 'melee damage'], ['def', 'defence'], ['ranged', 'ranged damage'], ['magic', 'magic damage'], ['crit', 'crit chance'], ['protect', 'damage blocked']]
      .filter(([k]) => p[k]).map(([k, l]) => `${fracPct(p[k], k !== 'protect')} ${l}`);
    // Two of a type stack, the weaker ones at a share (blessings.js blessingBonus); say so.
    const stacked = [...rivals(id)].some((o) => game.activePrayers.has(o));
    out.push({ kind: 'blessing', name: p.name, detail: `${bits.join(', ')} (blessing${stacked ? `, stacked: the weaker of a type counts ${Math.round(STACK_SHARE * 100)}%` : ''})`, left: null, off: '' });
  }
  if (game.burstWard > 0) out.push({ kind: 'blessing', name: 'Burst ward', detail: 'every blow stopped', left: game.burstWard * TICK_MS, off: '' });
  if (game.burstZeal > 0) out.push({ kind: 'blessing', name: 'Burst zeal', detail: `${fracPct(burstPower(game.skills.prayer).zeal)} damage`, left: game.burstZeal * TICK_MS, off: '' });
  const warm = warmthChip(game);   // standing in a fire's warmth (bonfire.js)
  if (warm) {
    const f = game.warmthFire;
    out.push({ kind: 'combat', name: 'Fire\'s warmth', detail: `+${warm.pct}% damage while within ${warm.radius} tiles of the fire`,
      left: f.lifetime > 0 && f.lifetime !== Infinity ? f.lifetime * TICK_MS : null, off: '' });
  }
  if (game.braceTicks > 0) out.push({ kind: 'combat', name: 'Brace', detail: 'incoming damage halved', left: game.braceTicks * TICK_MS, off: '' });
  if (game.blessedMs > 0) out.push({ kind: 'blessing', name: 'Blessed', detail: `combat XP ${times(game.xpBreakdown().blessed)}`, left: game.blessedMs, off: '' });
  if (game.slayer?.task) out.push({ kind: 'slayer', name: 'Slayer task', detail: `${game.slayer.task.remaining} ${game.slayer.task.name} left, ${pct(game.slayerBonus().dmg)} damage to them`, left: null, off: '' });
  return out;
}
