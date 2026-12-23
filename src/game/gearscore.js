// Equip best's measure of a piece: the damage you would really deal with it
// on. The owner found Equip best keeping a Mythic wand of a lower tier over a
// plain Eternal wand that the stats plainly favoured. Pieces used
// to be weighed by a hand-weighted sum of their stats (gear.js effectiveParts:
// Magic + Magic dmg × 8, Crit × 2, Attack speed × 3...), and that sum is a poor
// picture of what the combat code does with them: a mage's Magic bonus adds
// only a point of spell damage per 16 (combat.js playerMagicVsNpc), while the
// Magic bonus % and Attack speed % that a higher tier brings multiply every
// hit. Quality multiplies the flat stats only (mastery.js qualityBonuses), so
// the sum overrated a high-quality low piece against a plain higher one, and
// close pairs came out the wrong way round for every style.
//
// So a piece is now weighed by trying it on: it goes into the slot for a
// moment (nothing is announced, and the slot is put back straight after),
// and the expected damage per second is read from the Stats tab's own sums
// (statsheet.js maxHitNow and critNow, including auto-attack recovery), which
// tests/statsheet.test.mjs keeps in step with real attacks. Everything that
// changes a blow counts as it really does: your levels and spell, crit chance
// and crit damage, attack speed, the off-hand's blow, a shortbow's spread,
// armour pierce (against a typical boss your level, as the Stats tab weighs
// it), boss damage (half the weight: bosses and ordinary monsters count
// alike), sets, and the shield a two-handed weapon would put away.
// Defence, bonus life and lifesteal only break a tie, as before. No DOM, no
// Math.random.
import { gearSignature, getItem, ITEMS } from '../data/items.js';
import { CLEAVE_SHARE } from '../data/classes.js';
import { SECOND_SOCKET_LEVEL } from '../data/enchanting.js';
import { signaturePassiveBonus } from '../data/signaturePassives.js';
import {
  DANCE_RICOCHET, FISHER_SPLASH_FOES, FISHER_SPLASH_SHARE, LONGBOW_PIERCE_SHARE, RICOCHET, RICOCHET_SHARE,
  SHORTBOW_ARROW_DMG, SHORTBOW_ARROWS, SHORTBOW_FAN_FOES, SHORTBOW_FAN_SHARE, longbowPierceFoes,
} from './volleys.js';
import { Equipment, EQUIP_SLOTS, canDualPair, canDualWield, offhandBlocked } from './equipment.js';
import { maxHitNow, critNow, currentSpell } from './statsheet.js';
import { extraStrikeBonus } from '../data/perks.js';
import { glyphMod } from './enchanting.js';
import { chiStacks } from './monk.js';
import { ARMOUR_TIERS, armourMult, expectedCritMultiplier } from './combat.js';
import { refBossArmour } from './statworth.js';
import { effectiveParts } from './gear.js';
import { MAX_REFINE } from './refine.js';
import { enchantPool, enchantValue, MAX_ENCHANTS } from './mastery.js';
import { ALLY_SCATTER, ALLY_SCATTER_FOES, MERCHANT_ALLY_WEIGHT, allyWeaponScale } from './mercenary.js';

/** The same loadout in plain, fresh copies for a player-facing comparison.
 *  Keep the character, unlocked signature tiers and weapon behaviour.
 *  Leave out mastery, quality, stars, lines, glyphs and sets. */
export function baseGearGame(game) {
  const view = Object.create(game);
  const equipment = new Equipment();
  for (const slot of EQUIP_SLOTS) equipment.slots[slot] = game.equipment.get(slot);
  equipment.ammo = game.equipment.ammo;
  equipment.signatureTiers = { ...game.equipment.signatureTiers };
  equipment.weaponGrowth.forms = game.equipment.weaponGrowth?.forms || {};
  equipment.setBonus = () => ({});
  view.equipment = equipment;
  view.enchanting = null;
  if (game.equipment.game) Object.defineProperty(equipment, 'game', { value: view });
  return view;
}

// Weighing a piece asks for your damage twice (with the piece on, and with the
// worn one), and a bag, bank or shop weighs hundreds of pieces
// against the same worn gear. So each answer is kept for the rest of the tick,
// under everything it is worked out from that can change between ticks
// without one passing: your gear with its ★, lines, quality, mastery and glyph
// power, your levels, class, attributes, combat style and usable ammunition.
const memo = new WeakMap();

// The skills a gear score reads (tests/gearcheck.test.mjs traced every read):
// the fighting skills and Agility for your hits, speed and requirements, and
// the combat level (bosses' armour, Combat requirements). Slayer only counts
// against a task monster, never here. Strength is Melee's mirror.
const SCORE_SKILLS = ['attack', 'hitpoints', 'defence', 'ranged', 'magic', 'prayer', 'agility'];
const perkText = new WeakMap();
const tierText = new WeakMap();

/** The levels behind gear scores, Equip best's plan and the ▲ / ▼ marks, as a
 *  key. Life skills count only by what they do in a fight: their perks
 *  (Game.lifePerks, in your bonuses) and Enchanting's second weapon socket
 *  (which glyphs a weapon takes over). Every level of every skill used to be
 *  in these keys, so a Woodcutting level while gathering threw them all away. */
export function gearLevelsKey(game) {
  const sk = game.skills;
  let key = '';
  for (const s of SCORE_SKILLS) key += `${sk.level(s)},`;
  const perks = game.lifePerks?.();
  let text = perks ? perkText.get(perks) : '';
  if (text === undefined) perkText.set(perks, text = JSON.stringify(perks));
  // A design unlock also changes unworn copies in the bag, bank and shops.
  // The unlock replaces the map, so scoring candidates only serialises it once.
  const tiers = game.equipment?.signatureTiers;
  let unlocked = tiers ? tierText.get(tiers) : '';
  if (unlocked === undefined) tierText.set(tiers, unlocked = JSON.stringify(tiers));
  const forms = game.equipment?.weaponGrowth?.forms;
  let evolved = forms ? tierText.get(forms) : '';
  if (evolved === undefined) tierText.set(forms, evolved = JSON.stringify(forms));
  return `${key}${sk.combatLevel()}|${sk.level('enchanting') >= SECOND_SOCKET_LEVEL}|${text}|${unlocked}|${evolved}`;
}

/** Live effects that may change the score without a gear or level change. */
export function gearEffectsKey(game) {
  const p = game.player, charm = game.enchanting?.charm;
  return JSON.stringify([
    game.buffMod('crit'), game.buffMod('critDmg'), game.buffMod('dmg'), game.buffMod('haste'), game.buffMod('pierce'),
    game.prayerMult(), game.prayerCrit(), Object.keys(game.potions), game.meal?.fx,
    game.equipment.extra?.(), game.learning.perks(), chiStacks(game),
    game.jobClass === 'zealot' ? [p.hp, p.wrath] : null, charm?.kind, charm?.tier,
  ]);
}

function stateKey(game) {
  const eq = game.equipment, j = JSON.stringify;
  const mode = game.combatMode(), p = game.player, glyphs = game.enchanting?.power();
  const rounds = eq.ammo?.qty > 0 ? eq.ammo.id : '';
  const arrow = mode === 'ranged' ? game._arrowInUse() || '' : '';
  const spell = mode === 'magic' ? currentSpell(game).id : '';
  return `${game.jobClass}|${j(eq.slots)}|${j(eq.slotQuality)}|${j(eq.refines)}|${j(eq.offRefines)}|${j(eq.enchants)}|${j(eq.offEnchants)}`
    + `|${j(eq.mastery)}|${rounds}|${arrow}|${spell}|${gearLevelsKey(game)}|${j(game.attrs || null)}`
    + `|${p.style}|${p.rangedStyle}|${p.danceStyle}|${j(glyphs || null)}|${gearEffectsKey(game)}`;
}

// Equip best's plan is made on a private copy of your gear and bag (bestpick.js
// previewBestGear), a new one each time. Its scores are kept with yours, so the
// next plan (after a pickup, say) finds the pieces it weighed already weighed:
// the key holds the whole state a score is worked out from.
const memoOwner = new WeakMap();
/** Keep `view`'s full-upgrade scores with `game`'s (a copy of its gear). */
export function shareGearScores(view, game) { memoOwner.set(view, memoOwner.get(game) || game); }

const potentialMemo = new WeakMap();
const POTENTIAL_MEMO_MAX = 4096;
/** The full-upgrade score kept under `key`, else `score()`, kept. */
function potential(game, key, score) {
  const owner = memoOwner.get(game) || game;
  let scores = potentialMemo.get(owner);
  if (!scores || scores.size >= POTENTIAL_MEMO_MAX) potentialMemo.set(owner, scores = new Map());
  let v = scores.get(key);
  if (v === undefined) scores.set(key, v = score());
  return v;
}

/** Expected damage per attack beat with what you wear now (relative: an
 *  average hit is the same share of the max hit for every piece, so it is
 *  left out). Normal monsters and bosses count alike. (`slot`: the slot
 *  being weighed, see outOfAttacks.) */
export function currentDps(game, purpose = 'legacy', slot = null) {
  if (outOfAttacks(game, purpose, slot)) return 0;
  let m = memo.get(game);
  if (!m || m.tick !== game.tickCount || m.vals.size > 2000) memo.set(game, m = { tick: game.tickCount, vals: new Map() });
  const key = `${purpose}|${stateKey(game)}`;
  let v = m.vals.get(key);
  if (v === undefined) m.vals.set(key, v = measureDps(game, purpose));
  return v;
}

function damageContext(game, mode, purpose) {
  const armour = purpose === 'packs' ? ARMOUR_TIERS.medium : refBossArmour(game.fightLevel());
  const pierce = (game.buffMod('pierce') || 0) + glyphMod(game, 'sunder');
  const perk = game.perkMods(mode), dmg = 1 + (perk.dmg || 0) + game.learning.perks().dmg;
  const extra = extraStrikeBonus(perk.extra, game.equipment.bonuses('main').extra).average;
  return { purpose, armour, pierce, dmg, boss: perk.boss || 0, extra, critBuff: game.buffMod('critDmg') || 0 };
}

// maxHitNow has already applied the appropriate damage term. Both balanced
// scores start from monster damage, then average it with elite damage.
function weightedBlow(max, hand, context, lines) {
  const { b, crit, normalPassive, elitePassive } = hand, { purpose, armour, pierce, dmg, boss } = context;
  const elite = dmg + boss + (b.bossDmg || 0) / 100;
  const eliteLines = (lines?.bossDmg || 0) / 100;
  const armourPierce = (b.pierce || 0) + (lines?.pierce || 0) + pierce;
  // Each projected hand and target can cross 100% at a different point.
  const critDmg = (b.critDmg || 0) + (lines?.critDmg || 0) + context.critBuff;
  const c = crit.total + (lines?.crit || 0) / 100;
  const mob = dmg + (b.mobDmg || 0) / 100;
  if (purpose === 'legacy') {
    const foes = (1 + (elite + eliteLines) / mob) / 2;
    return max * foes * expectedCritMultiplier(c, critDmg) * armourMult(armour, armourPierce);
  }
  const strike = (defence, passive) => {
    const chance = c + (passive?.crit || 0);
    return expectedCritMultiplier(chance, critDmg) * (1 + (passive?.damage || 0))
      * armourMult(defence, armourPierce + (passive?.pierce || 0));
  };
  if (purpose === 'packs') return max * strike(armour, normalPassive);
  if (purpose === 'bosses') return max * strike(armour, elitePassive) * (1 + eliteLines / elite);
  return max * (strike(ARMOUR_TIERS.medium, normalPassive) + strike(armour, elitePassive) * (elite + eliteLines) / mob) / 2;
}

function handStats(game, mode, hand, context) {
  const stats = { b: game.equipment.bonuses(hand), crit: critNow(game, mode, hand) };
  if (context.purpose === 'legacy') return stats;
  const signature = gearSignature(ITEMS[game.equipment.get(hand === 'off' ? 'shield' : 'weapon')]);
  if (!signature?.passive || signature.classId !== game.jobClass) return stats;
  // The profile supplies armour and whether this is an elite. Conditions
  // requiring health, range or a particular species stay situational.
  return { ...stats,
    normalPassive: signaturePassiveBonus(signature.passive, { armour: ARMOUR_TIERS.medium }),
    elitePassive: signaturePassiveBonus(signature.passive, { armour: context.armour, boss: true }),
  };
}

// A purpose counts a weapon you can't attack with (no runes, arrows or coins
// for it) as dealing nothing, so Equip best leaves it in the bag. Your other
// gear is still weighed by the damage it adds once you restock: with every hit
// counted as 0, the sturdiest amulet and ring replaced a Wizard's magic ones
// whenever the runes ran out. (No `slot`: the loadout as a whole, as for a hand.)
const outOfAttacks = (game, purpose, slot = null) => purpose !== 'legacy'
  && (!slot || slot === 'weapon' || slot === 'shield') && !canAttack(game, game.combatMode());

/** Can this loadout take a normal attack? Guns can always fire plain shot. */
export function canAttack(game, mode) {
  const id = game.equipment.get('weapon');
  if (!id) return false;
  const weapon = getItem(id);
  if (!weapon.equip?.weaponType || weapon.tool) return false;
  if (weapon.equip.coins && game.inventory.count('coins') < game.coinThrowCost()) return false;
  if (mode === 'ranged') return weapon.equip.noAmmo || !!game._arrowInUse();
  if (mode === 'magic') {
    const spell = currentSpell(game);
    return game.skills.magic >= spell.level && game._hasRunes(spell);
  }
  return true;
}

// Packs assume a cluster of three monsters. Directional attacks are credited
// for half the extra targets they could hit in that cluster.
function packBlows(game, mode) {
  const others = 2, type = game.equipment.weaponType();
  const area = 1 + (game.equipment.bonuses().aoe || 0) / 100;
  if (mode === 'melee') return [1 + area * others * (CLEAVE_SHARE[type] || 0), 1];
  if (mode === 'magic') return [1 + area * others, 1];
  if (mode === 'dance') return [1 + area * Math.min(others, DANCE_RICOCHET) * RICOCHET_SHARE, 1];
  if (type === 'casting_rod' && game.jobClass === 'fisher') return [1 + area * Math.min(others, FISHER_SPLASH_FOES) * FISHER_SPLASH_SHARE, 1];
  if (type === 'shortbow') return [1 + area * Math.min(others, SHORTBOW_FAN_FOES) * SHORTBOW_FAN_SHARE / (SHORTBOW_ARROWS * SHORTBOW_ARROW_DMG), 1];
  if (type === 'longbow') return [1 + area * Math.min(others, longbowPierceFoes(game.skills.ranged)) * LONGBOW_PIERCE_SHARE / 2, 1];
  if (type === 'rifle') return [1 + area * others / 2, 1];
  if (getItem(game.equipment.get('weapon')).equip?.coins) return [1 + Math.min(others, ALLY_SCATTER_FOES) * ALLY_SCATTER, 1];
  const bounce = RICOCHET[type];
  if (bounce) {
    const share = 1 + area * Math.min(others, bounce.hits) * bounce.share;
    return [share, share];
  }
  return [1, 1];
}

// Each bonus strike adds a main-hand attack, including its physical area
// damage. Spell echoes repeat only the primary hit, never the splash.
function attackBlows(game, mode, { purpose, extra }) {
  const [main, off] = purpose === 'packs' ? packBlows(game, mode) : [1, 1];
  return [mode === 'magic' ? main + extra : main * (1 + extra), off];
}

// For one-pass comparisons (Fieldwork) there is no benefit to serialising
// and memoising every possible outfit. Score as if supplied for battle.
export function measureDps(game, purpose) {
  const mode = game.combatMode();
  const context = damageContext(game, mode, purpose), mh = maxHitNow(game, { boss: purpose === 'bosses' });
  const [packMain, packOff] = attackBlows(game, mode, context);
  const main = weightedBlow(mh.max * (mh.arrows || 1), handStats(game, mode, 'main', context), context);
  const off = mh.off ? weightedBlow(mh.off, handStats(game, mode, 'off', context), context) : 0;
  return mh.beats > 0 ? allyShare(game) * (main * packMain + off * packOff) / mh.beats : 0;
}

/** A Merchant's A-Worthlings and mercenaries hit for its blow scaled to the
 *  cane (mercenary.js merchantMax): a weapon that hits harder than a cane
 *  shrinks theirs by the square of the gap, so their share counts in its
 *  damage here (and in bestEnchantScore). 1 for everyone else. */
function allyShare(game) {
  return game.jobClass === 'merchant' ? 1 + MERCHANT_ALLY_WEIGHT * allyWeaponScale(game) ** 2 : 1;
}

/** Does putting `id` in hand put the off-hand piece `off` away (Game.equipItem):
 *  a two-handed weapon, or a dual wielder's weapon that doesn't pair with it? */
export const stowsOffhand = (id, off, classId) => !!off
  && (offhandBlocked(id, off, classId) || (canDualWield(off, classId) && !canDualPair(id, off, classId)));

/** Run `fn` with a copy of `id` (quality `q`; null for an empty slot) in
 *  `slot`, as it would be worn, then put everything back. Nothing is told
 *  to the UI: this is only a look. */
export function tryOn(game, slot, id, q, fn) {
  const eq = game.equipment, slots = eq.slots, qs = eq.slotQuality;
  if ((slots[slot] || null) === (id || null) && (eq.qualityIn(slot) || null) === (q || null)) return fn();
  const enchanting = game.enchanting;
  const keep = { w: slots[slot], wq: qs[slot], sh: slots.shield, shq: qs.shield, fx: enchanting?._fx };
  slots[slot] = id || null;
  if (id && q) qs[slot] = q; else delete qs[slot];
  if (slot === 'weapon' && id && stowsOffhand(id, keep.sh, game.jobClass)) { slots.shield = null; delete qs.shield; }
  // A real swap invalidates glyph power via the equipment event. Recalculate
  // it for this view without emitting the event or replacing the worn cache.
  if (enchanting) enchanting._fx = null;
  try { return fn(); } finally {
    slots[slot] = keep.w;
    if (keep.wq) qs[slot] = keep.wq; else delete qs[slot];
    if (slot === 'weapon') { slots.shield = keep.sh; if (keep.shq) qs.shield = keep.shq; else delete qs.shield; }
    if (enchanting) enchanting._fx = keep.fx;
  }
}

/** Expected damage per beat with a copy of `id` (quality `q`) in `slot`
 *  (null: the slot left empty). 0 when it leaves you with no weapon (bare
 *  hands or a tool): Equip best always puts a weapon in an empty hand. */
export function dpsWith(game, slot, id, q = null) {
  return tryOn(game, slot, id, q, () => {
    const w = game.equipment.slots.weapon;
    if (slot === 'weapon' && (!w || getItem(w).tool)) return 0;
    return currentDps(game);
  });
}

/** Equip best's score for a copy of `id` (quality `q`) in `slot`: the damage
 *  you would deal decides, then your Defence, bonus life and lifesteal break a
 *  tie, and last the piece's own stats for your style (gear.js effectiveParts),
 *  so a higher tier that hits just as hard today (max hits are whole numbers)
 *  still goes on: it pulls ahead as you level. The damage counts by its
 *  logarithm, to a thousandth of a percent, so two scores differ by the share
 *  of damage gained and the number keeps its precision at any level.
 *  Comparable only with other scores for the same slot and moment. */
export function gearScore(game, slot, id, q = null, purpose = 'legacy') {
  return tryOn(game, slot, id, q, () => scoreWorn(game, slot, id, q, purpose));
}

const damageScore = (dps) => Math.round((dps > 0 ? Math.log(dps) : -100) * 1e5) * 1e8;
const supportScore = (b, leech = 0) => Math.round(Math.min(999999, (b.defence || 0) + (b.hp || 0) + (b.lifesteal || 0) + leech)) * 100;

function itemTieScore(game, slot, id, q) {
  const eq = game.equipment;
  const own = id ? Math.max(0, effectiveParts(id, eq, game.combatMode(), eq.copyIn(slot), q).offence) : 0;
  return Math.round(99 * own / (own + 100));
}

function scoreWorn(game, slot, id, q, purpose) {
  const eq = game.equipment;
  const w = eq.slots.weapon;
  const dps = slot === 'weapon' && (!w || getItem(w).tool) ? 0 : currentDps(game, purpose, slot);
  return damageScore(dps) + supportScore(eq.bonuses()) + itemTieScore(game, slot, id, q);
}

const enchantSets = new Map();
function legalEnchantSets(id) {
  const pool = enchantPool(id).map((stat) => ({ stat, value: enchantValue(id, stat) }));
  const key = pool.map(({ stat, value }) => `${stat}${value}`).join(',');
  if (enchantSets.has(key)) return enchantSets.get(key);
  const sets = [];
  function choose(start, lines, bonus, powerLines, bossLines) {
    if (lines.length === MAX_ENCHANTS) {
      const hasteLines = lines.filter(({ stat }) => stat === 'haste').length;
      sets.push({ lines, bonus, powerLines, bossLines, hasteLines });
      return;
    }
    for (let i = start; i < pool.length; i++) {
      const line = pool[i];
      const totals = { ...bonus, [line.stat]: (bonus[line.stat] || 0) + line.value };
      choose(i, [...lines, line], totals, powerLines + Number(line.stat === 'atkPct' || line.stat === 'magPct'), bossLines + Number(line.stat === 'bossDmg'));
    }
  }
  choose(0, [], {}, 0, 0);  // each multiset once, including repeats
  enchantSets.set(key, sets);
  return sets;
}

function bestEnchantScore(game, slot, id, q, enchants, purpose, keepBest = false) {
  const eq = game.equipment;
  const mode = game.combatMode();
  if (!eq.styleFits(id) || outOfAttacks(game, purpose, slot)) return scoreWorn(game, slot, id, q, purpose);
  const context = damageContext(game, mode, purpose);
  const main = handStats(game, mode, 'main', context), dual = eq.isDualWielding();
  const off = dual ? handStats(game, mode, 'off', context) : null;
  const total = eq.bonuses();
  const target = { boss: purpose === 'bosses' };
  const hits = [maxHitNow(game, target)];
  const [packMain, packOff] = attackBlows(game, mode, context);
  const allies = allyShare(game);
  // Against a boss, boss damage lines also go into the max hit before it is
  // rounded, as in a fight. Multiplied onto the rounded hit, they misjudged
  // close pieces at low levels: a level 70 Wizard wore its class pendant for
  // bosses, though the Occult necklace deals more with its own best lines.
  const bossHit = purpose === 'bosses';
  let best = -Infinity, bestLines;
  for (const { lines, bonus, powerLines, bossLines, hasteLines } of legalEnchantSets(id)) {
    // With minimum recovery, haste can change the rounded hit as well as
    // the time between swings. Keep those two numbers together for both hands.
    const stride = MAX_ENCHANTS + 1;
    const n = (powerLines * stride + (bossHit ? bossLines : 0)) * stride + hasteLines;
    if (!hits[n]) {
      enchants[id] = lines.filter(({ stat }) => stat === 'haste' || stat === 'atkPct' || stat === 'magPct' || (bossHit && stat === 'bossDmg'));
      hits[n] = maxHitNow(game, target);
    }
    const mh = hits[n];
    const blow = bossHit && bossLines ? { ...bonus, bossDmg: 0 } : bonus;   // (already in the hit)
    const mainHit = weightedBlow(mh.max * (mh.arrows || 1), main, context, !dual || slot !== 'shield' ? blow : null);
    const offHit = mh.off ? weightedBlow(mh.off, off, context, slot !== 'weapon' ? blow : null) : 0;
    const dps = mh.beats > 0 ? allies * (mainHit * packMain + offHit * packOff) / mh.beats : 0;
    const score = damageScore(dps) + supportScore(total, bonus.lifesteal);
    if (score + 99 <= best) continue;
    enchants[id] = lines;
    const full = score + itemTieScore(game, slot, id, q);
    if (full > best) { best = full; bestLines = lines; }
  }
  if (keepBest) enchants[id] = bestLines;
  return best;
}

function projectUpgrades(game, slot, id, fn) {
  if (!id || getItem(id).tool || !getItem(id).equip?.bonuses) return fn(null);
  const eq = game.equipment, copy = eq.copyIn(slot);
  const refs = eq.refineMap(copy), enchants = eq.enchantMap(copy);
  const ref = refs[id], lines = enchants[id];
  refs[id] = MAX_REFINE;
  enchants[id] = undefined;
  try { return fn(enchants); } finally {
    if (ref === undefined) delete refs[id]; else refs[id] = ref;
    if (lines === undefined) delete enchants[id]; else enchants[id] = lines;
  }
}

/** Score one copy at ★15 with its strongest legal three lines. Other gear
 *  supplies the combat context. The try-on uses the item's own mastery,
 *  quality and glyphs, then restores the real refinement and enchantments. */
export function fullyUpgradedScore(game, slot, id, q = null, purpose = 'legacy') {
  return tryOn(game, slot, id, q, () => projectUpgrades(game, slot, id, (enchants) => {
    if (!enchants || outOfAttacks(game, purpose, slot)) return scoreWorn(game, slot, id, q, purpose);
    return potential(game, `${purpose}|${slot}|${stateKey(game)}`, () => bestEnchantScore(game, slot, id, q, enchants, purpose));
  }));
}

/** Project both hands in the same outfit. Once each hand has chosen lines,
 *  let the main hand reconsider with the off-hand's chosen lines in place.
 *  (Kept like a single piece's score: Equip best weighs every pair in the
 *  bag, and did so afresh for each pickup.) */
export function fullyUpgradedHandsScore(game, main, off, purpose) {
  return tryOn(game, 'weapon', main.id, main.q, () => tryOn(game, 'shield', off?.id, off?.q, () => {
    if (outOfAttacks(game, purpose)) return -Infinity;
    if (!off) return fullyUpgradedScore(game, 'weapon', main.id, main.q, purpose);
    return potential(game, `${purpose}|hands|${stateKey(game)}`, () => projectUpgrades(game, 'weapon', main.id, (mainLines) => projectUpgrades(game, 'shield', off.id, (offLines) => {
      if (mainLines) bestEnchantScore(game, 'weapon', main.id, main.q, mainLines, purpose, true);
      if (offLines) bestEnchantScore(game, 'shield', off.id, off.q, offLines, purpose, true);
      if (!mainLines) return scoreWorn(game, 'weapon', main.id, main.q, purpose);
      mainLines[main.id] = undefined;
      return bestEnchantScore(game, 'weapon', main.id, main.q, mainLines, purpose);
    })));
  }));
}
