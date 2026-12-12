import { getItem } from '../data/items.js';
import { CLASS_BY_ID, canWear, canWield } from '../data/classes.js';
import { reqLevel, MASTERY_RANKS, STONE, WARD, masteryType, masteryTypeName, rankFor } from './mastery.js';
import { SCROLL } from './refine.js';
import { FEED_CAP, FEED_CAP_RANK } from './materials.js';
import { QUALITY } from './loot.js';
import { EQUIP_SLOTS } from './equipment.js';
import { tierOf, compareGear } from './gear.js';
import { wouldWear } from './bestpick.js';

// Spare gear as a road to progression. Two things to do with a piece you won't
// wear (any class's, any slot), both in the Gear Mastery window and on the
// pack's item menu:
//   sacrifice  feed it to the mastery of its own gear type (a sword to Sword
//              mastery, a plate body to Plate body mastery), as materials are fed;
//   dismantle  break it down into upgrade stones, sometimes a refine scroll,
//              and (from the best qualities and the boss uniques) a ward.
// (It can also be offered at the Offering Shrine for shrine points: see the
// end of this file.)
//
// What a piece is worth: its WORTH, the same for both.
//   level     its highest requirement, with diminishing returns: the square
//             root of 1 + level/10 (level 1: 1, level 40: 2.2, level 250: 5.1)
//   tier      where it ranks in its slot, x0.8 (the weakest) to x1.2 (the best)
//   quality   the quality it dropped with (see below): x1 plain, x1.25 Fine,
//             x1.6 Superior, x2.2 Epic, x3.5 Legendary, x6 Mythic
//   unique    boss uniques and signature weapons x25 (counted as level 60 or more)
//
// Measured with a headless hour of auto battle drops (tools/balance/salvage.mjs)
// at levels 50, 150 and 250: about 0.5 pieces of gear drop per kill (champions'
// thirty rolls are most of them), mostly well below your level, at an average
// worth of about 2-3. So:
//   sacrifice: worth x SACRIFICE_XP mastery XP (see sacrificeXp), at least 1.
//     Only gear of the same type can be sacrificed to a type (same weapon
//     type, or same slot and armour family: the gear type mastery belongs to).
//     Like materials, sacrifice stops at Master. (History: it began at worth
//     x1.5 points, about what an hour's kills gave each piece; it was doubled
//     at the owner's request, and on mastery becoming XP made four times that
//     again, with a bonus for the target's rank and the piece's refine stars:
//     see SACRIFICE_XP.)
//   dismantle: worth x0.06 upgrade stones and worth x0.008 refine scrolls,
//     each rounded up or down at random so a plain piece gives a stone now and
//     then and a good one every time. Dismantling every gear drop adds about
//     35-50% to the stones and 35-50% to the scrolls that kills already drop.
//     A Legendary piece has a 5% chance of an upgrade ward and a Mythic 25%
//     (about 40% more wards in all); a boss unique always gives at least one
//     scroll and has a 50% chance of a ward.
//
// Quality belongs to each copy (loot.js): the pack keeps it on the copy, so
// each copy is worth what its own quality says. When copies go, the plainest
// go first: the good ones are kept until the last.

export const QUALITY_KEYS = ['fine', 'superior', 'epic', 'legendary', 'mythic'];
export const QUALITY_MULT = { plain: 1, fine: 1.25, superior: 1.6, epic: 2.2, legendary: 3.5, mythic: 6 };
export const UNIQUE_MULT = 25;
export const UNIQUE_MIN_LEVEL = 60;
// Sacrifice, in mastery XP per point of a piece's worth. It was worth x3
// points (x1.5, doubled at the owner's request), 30 XP at 10 XP a point
// (OLD_SACRIFICE_XP); the owner asked for sacrifice to pay far more, so it is
// four times that, and grows further with:
//   the target type's rank   +10% a rank (so it keeps pace as ranks get longer)
//   the piece's refine stars +4% a star (a refined piece took scrolls to make)
// So a plain rune sword (level 40) sacrificed to Sword mastery takes about 11
// copies to Adept, 27 more to Skilled, 67 to Expert and 156 to Master: 261 in
// all, where it took 1,334 before. An eternal sword (level 300) takes 87 (422
// before). Measured with tools/balance/salvage.mjs (an hour of auto battle
// drops at levels 50, 150 and 250): a Swordsman's spare swords take a fresh
// Sword mastery to Master in about 25 minutes' worth of drops (~2 hours before).
export const OLD_SACRIFICE_XP = 30;
export const SACRIFICE_XP = 4 * OLD_SACRIFICE_XP;
export const SACRIFICE_RANK_BONUS = 0.1;
export const SACRIFICE_REFINE_BONUS = 0.04;
export const STONE_RATE = 0.09;   // (up from 0.06: dismantling pays half as much again)
export const SCROLL_RATE = 0.012;   // (up from 0.008)
export const WARD_CHANCE = { legendary: 0.05, mythic: 0.25, unique: 0.5 };

// Boss-only uniques (plus every boss's signature weapon, marked on the item).
const BOSS_UNIQUES = new Set(['tiger_kris', 'merlion_blade', 'cursed_cutlass', 'seraph_blade', 'megalodon_jaw', 'granite_maul',
  'void_blade', 'leviathan_trident', 'tiger_fang', 'merlion_amulet', 'warlord_cape', 'boar_tusk', 'garuda_wings', 'hydra_leather',
  'treant_shield', 'phantom_robe', 'djinn_lamp', 'revenant_cape']);

/** Is this a boss unique or a boss's signature weapon? */
export function isUniqueGear(id) {
  return BOSS_UNIQUES.has(id) || !!getItem(id).signature;
}

/** Can this be sacrificed or dismantled at all? (Gear with stats; not tools.) */
export function isSalvageable(id) {
  let it;
  try { it = getItem(id); } catch { return false; }
  return !!it.equip?.bonuses && !it.tool;
}

/** What a copy of `id` at quality `q` ('plain', 'fine' .. 'mythic') is worth (see above). */
export function gearWorth(id, q = 'plain') {
  if (!isSalvageable(id)) return 0;
  const uniq = isUniqueGear(id);
  const lvl = uniq ? Math.max(UNIQUE_MIN_LEVEL, reqLevel(id)) : reqLevel(id);
  const t = tierOf(id);
  const tier = 0.8 + 0.4 * (t.of > 1 ? 1 - (t.rank - 1) / (t.of - 1) : 1);
  return Math.sqrt(1 + lvl / 10) * tier * (QUALITY_MULT[q] || 1) * (uniq ? UNIQUE_MULT : 1);
}

/** Same kind of gear: the same gear type, the one mastery belongs to (the
 *  same weapon type, or the same slot and armour family). */
export function sameKind(a, b) {
  if (!getItem(a).equip || !getItem(b).equip) return false;
  return masteryType(a) === masteryType(b);
}

/** Mastery XP one copy of `srcId` at quality `q` gives the gear type of
 *  `targetId` (0 when it is another type: only the same type can be
 *  sacrificed), with that type at mastery rank `rank` and `srcId` refined to
 *  `refine` stars. Its level, tier and quality are in its worth. */
export function sacrificeXp(targetId, srcId, q = 'plain', rank = 0, refine = 0) {
  const w = gearWorth(srcId, q);
  if (!w || !isSalvageable(targetId) || !sameKind(targetId, srcId)) return 0;
  return Math.max(1, Math.round(SACRIFICE_XP * w * (1 + SACRIFICE_RANK_BONUS * rank) * (1 + SACRIFICE_REFINE_BONUS * refine)));
}

/** sacrificeXp for one copy in this game: the target's mastery (`xp`, by
 *  default what it has now) and the piece's refine stars. */
export function sacrificeXpIn(game, targetId, srcId, q = 'plain', xp = game.equipment.masteryXp(targetId)) {
  return sacrificeXp(targetId, srcId, q, rankFor(xp), game.equipment.refineLevel(srcId));
}

/** What dismantling one copy is expected to give: { stones, scrolls, ward } (averages; ward is a chance). */
export function dismantleYield(id, q = 'plain') {
  const w = gearWorth(id, q);
  if (!w) return { stones: 0, scrolls: 0, ward: 0 };
  const uniq = isUniqueGear(id);
  return {
    stones: STONE_RATE * w,
    scrolls: Math.max(uniq ? 1 : 0, SCROLL_RATE * w),
    ward: uniq ? WARD_CHANCE.unique : WARD_CHANCE[q] || 0,
  };
}

/** Round an average up or down at random, so the average is what you get. */
const rollAmount = (avg, rand) => Math.floor(avg) + (rand() < avg - Math.floor(avg) ? 1 : 0);

/** Roll one dismantle: { stones, scrolls, wards }. */
export function rollDismantle(id, q = 'plain', rand = Math.random) {
  const y = dismantleYield(id, q);
  return { stones: rollAmount(y.stones, rand), scrolls: rollAmount(y.scrolls, rand), wards: rand() < y.ward ? 1 : 0 };
}

// ---------------- Copies and their quality ----------------

/** The qualities of the copies of `id` in your pack, plainest first, e.g.
 *  ['plain', 'plain', 'fine', 'epic'] (each copy keeps its own, see Inventory). */
export function packQualities(game, id) {
  return game.inventory.qualities(id).map((q) => q || 'plain');
}

const isGearUpgrade = (game, copy) => wouldWear(game, copy, 'current') || wouldWear(game, copy);

/** Why `id` should be thought about twice before it goes ('' if not):
 *  it is better than what you wear, a boss unique, or of high quality. */
export function salvageWarning(game, id, q = 'plain') {
  const out = [];
  const cmp = compareGear(id, game.equipment, null, q === 'plain' ? null : q);
  // Protect the better copy both today and at maximum upgrades.
  if ((cmp && (cmp.verdict === 'upgrade' || cmp.verdict === 'empty') && game._canEquipNow?.(id))
    || isGearUpgrade(game, { id, q: q === 'plain' ? null : q })) out.push('it is better than what you wear');
  if (isUniqueGear(id)) out.push(getItem(id).signature ? 'it is a boss\'s signature weapon' : 'it is a boss unique');
  if (getItem(id).championGear) out.push('it is Champion equipment');
  if (getItem(id).classEquipment) out.push('it is class equipment');
  if (getItem(id).aworthy) out.push('it is A-Worthy equipment');
  if (getItem(id).highTier) out.push('it is crafted workshop equipment');
  if (QUALITY_KEYS.indexOf(q) >= QUALITY_KEYS.indexOf('epic')) out.push(`it is ${QUALITY[q].label} quality`);
  return out.join(', ');
}

// ---------------- Sacrifice ----------------

/** Can `id`'s gear type take sacrifices right now? '' if so, else why not. */
function targetProblem(game, id) {
  if (!isSalvageable(id)) return 'That has no stats to master.';
  if (!EQUIP_SLOTS.some((s) => game.equipment.get(s) === id) && !game.inventory.count(id)) return 'Wear or carry the gear you want to strengthen.';
  if (game.equipment.masteryXp(id) >= FEED_CAP) return `Sacrifices can take gear only to ${MASTERY_RANKS[FEED_CAP_RANK].name} mastery. Fight with it to go further.`;
  return '';
}

/** The gear in your pack that could be sacrificed to `targetId`'s gear type
 *  (gear of that same type only), best first:
 *  [{ id, count, qualities, points (the next copy), total (all copies), warn }]. */
export function sacrificeOptions(game, targetId) {
  const out = [];
  for (const s of game.inventory.slots) {
    if (!s || !isSalvageable(s.id) || !sameKind(targetId, s.id) || out.some((o) => o.id === s.id)) continue;
    const qs = packQualities(game, s.id);
    out.push({ id: s.id, count: qs.length, qualities: qs, points: sacrificeXpIn(game, targetId, s.id, qs[0]),
      total: qs.reduce((t, q) => t + sacrificeXpIn(game, targetId, s.id, q), 0), warn: salvageWarning(game, s.id, qs[qs.length - 1]) });
  }
  return out.sort((a, b) => b.points - a.points || b.total - a.total);
}

/** What sacrificing up to `qty` copies of `srcId` to `targetId` would give,
 *  without doing it: { n, points (mastery XP), copies (their qualities) }.
 *  Stops at Master. Each copy counts at the rank the ones before it reached. */
export function previewSacrifice(game, targetId, srcId, qty = 1) {
  const qs = packQualities(game, srcId);
  let pts = game.equipment.masteryXp(targetId), points = 0;
  const copies = [];
  for (const q of qs) {
    if (copies.length >= qty || pts >= FEED_CAP) break;
    const p = sacrificeXpIn(game, targetId, srcId, q, pts);
    copies.push(q); points += p; pts += p;
  }
  return { n: copies.length, points, copies };
}

/** Sacrifice up to `qty` copies of `srcId` (from your pack) to the mastery of
 *  `targetId`'s gear type, which must be `srcId`'s type too. Plainest copies go
 *  first; only what it takes to reach Master is used. Returns the mastery
 *  XP added (0 when refused). */
export function sacrificeGear(game, targetId, srcId, qty = 1, { quiet = false } = {}) {
  const why = targetProblem(game, targetId);
  if (why) { if (!quiet) game.msg(why); return 0; }
  if (!isSalvageable(srcId)) { if (!quiet) game.msg(`${getItem(srcId).name} can't be sacrificed.`); return 0; }
  if (!sameKind(targetId, srcId)) {
    if (!quiet) game.msg(`Only ${masteryTypeName(targetId).toLowerCase()} gear can be sacrificed to ${masteryTypeName(targetId)} mastery.`);
    return 0;
  }
  if (!game.inventory.count(srcId)) {
    if (!quiet) game.msg(EQUIP_SLOTS.some((s) => game.equipment.get(s) === srcId) ? 'You can\'t sacrifice gear you are wearing: take it off first.' : `You have no ${getItem(srcId).name.toLowerCase()} in your pack.`);
    return 0;
  }
  // The target itself, when it's the only copy and not worn, can't be fed to itself.
  const worn = EQUIP_SLOTS.some((s) => game.equipment.get(s) === targetId);
  let limit = qty;
  if (srcId === targetId && !worn) limit = Math.min(qty, game.inventory.count(srcId) - 1);
  if (limit <= 0) { if (!quiet) game.msg('Keep at least one to strengthen.'); return 0; }
  const pv = previewSacrifice(game, targetId, srcId, limit);
  if (!pv.n) return 0;
  game.inventory.remove(srcId, pv.n);   // the plainest first, the copies previewed
  game._addMastery(targetId, pv.points);
  game.equipment._changed();
  if (!quiet) {
    game.spawnSparkle?.(game.player, '#ffd24a', 10);
    game.msg(`You sacrifice ${pv.n} x ${getItem(srcId).name} to your ${masteryTypeName(targetId)} mastery: +${pv.points} mastery XP.`, 'system');
  }
  return pv.points;
}

// ---------------- Dismantle ----------------

/** Dismantle up to `qty` copies of `id` from your pack (plainest first) into
 *  stones, scrolls and wards. Returns { n, stones, scrolls, wards } (n 0 when refused). */
export function dismantleGear(game, id, qty = 1, { quiet = false, rand = Math.random } = {}) {
  const none = { n: 0, stones: 0, scrolls: 0, wards: 0 };
  if (!isSalvageable(id)) { if (!quiet) game.msg(`${getItem(id).name} can't be dismantled.`); return none; }
  const qs = packQualities(game, id).slice(0, Math.max(0, Math.floor(qty)));
  if (!qs.length) {
    if (!quiet) game.msg(EQUIP_SLOTS.some((s) => game.equipment.get(s) === id) ? 'You can\'t dismantle gear you are wearing: take it off first.' : `You have no ${getItem(id).name.toLowerCase()} in your pack.`);
    return none;
  }
  const got = { n: qs.length, stones: 0, scrolls: 0, wards: 0 };
  for (const q of qs) {
    const r = rollDismantle(id, q, rand);
    got.stones += r.stones; got.scrolls += r.scrolls; got.wards += r.wards;
  }
  game.inventory.remove(id, qs.length);   // the plainest first, the copies rolled
  if (got.stones) game.inventory.add(STONE, got.stones);
  if (got.scrolls) game.inventory.add(SCROLL, got.scrolls);
  if (got.wards) game.inventory.add(WARD, got.wards);
  if (!quiet) {
    game.spawnSparkle?.(game.player, '#5FAEE3', 8);
    game.msg(`You dismantle ${qs.length} x ${getItem(id).name}: ${yieldText(got)}.`, 'system');
  }
  return got;
}

/** "3 upgrade stones, 1 refine scroll" (or "nothing useful"). */
export function yieldText(y) {
  const parts = [];
  if (y.stones) parts.push(`${y.stones} upgrade stone${y.stones > 1 ? 's' : ''}`);
  if (y.scrolls) parts.push(`${y.scrolls} refine scroll${y.scrolls > 1 ? 's' : ''}`);
  if (y.wards) parts.push(`${y.wards} upgrade ward${y.wards > 1 ? 's' : ''}`);
  return parts.length ? parts.join(', ') : 'nothing useful this time';
}

// ---------------- In bulk ----------------
// Filters for "Dismantle all" and "Sacrifice all":
//   offClass   gear your class can't wear or wield
//   belowTier  gear below the level of what you wear in its slot
//   (neither ticked: any spare gear)
//   below      only copies of a quality below this ('fine' .. 'mythic';
//              'any' for no limit; 'fine' means plain copies only)
// Never included, whatever the filters: gear better than what you wear (or
// for an empty slot), boss uniques and signature weapons, and the target piece.

/** Is `id` gear your class can't use? */
export function offClass(game, id) {
  const cls = game.jobClass && CLASS_BY_ID[game.jobClass];
  if (!cls) return false;
  const eq = getItem(id).equip;
  return (eq.weaponType && !canWield(cls.id, eq.weaponType)) || !canWear(cls.id, id);
}

/** Is `id` below the level of what you wear in its slot? */
export function belowWornTier(game, id) {
  const worn = game.equipment.get(getItem(id).equip.slot);
  return !!worn && worn !== id && reqLevel(id) < reqLevel(worn);
}

/** The copies a bulk action would take: [{ id, qualities }]. With `exclude`
 *  (a sacrifice's target) only gear of the target's own type is picked. */
export function bulkPicks(game, filters = {}, exclude = null) {
  const { offClass: oc = false, belowTier: bt = false, below = 'any' } = filters;
  const cut = below === 'any' ? Infinity : QUALITY_KEYS.indexOf(below);
  const out = [];
  for (const s of game.inventory.slots) {
    if (!s || s.id === exclude || !isSalvageable(s.id) || out.some((o) => o.id === s.id)) continue;
    if (exclude && !sameKind(exclude, s.id)) continue;
    const item = getItem(s.id);
    if (isUniqueGear(s.id) || item.championGear || item.classEquipment || item.aworthy || item.highTier) continue;
    if ((oc || bt) && !((oc && offClass(game, s.id)) || (bt && belowWornTier(game, s.id)))) continue;
    // Never a copy better than what you wear: each copy is weighed with its
    // own quality, and only the plainest copies up to the first such one are
    // picked (copies always go plainest first). This includes potential
    // upgrades Equip best would wear and gains from carried stars and lines.
    // (Copies of one quality weigh the same, so each quality is weighed once.)
    const qs = [];
    let seenQ = null;
    for (const q of packQualities(game, s.id)) {
      if (QUALITY_KEYS.indexOf(q) >= cut) break;
      if (q !== seenQ) {
        seenQ = q;
        const cmp = game._canEquipNow?.(s.id) && compareGear(s.id, game.equipment, null, q === 'plain' ? null : q);
        if (cmp && (cmp.verdict === 'upgrade' || cmp.verdict === 'empty')) break;
        if (isGearUpgrade(game, { id: s.id, q: q === 'plain' ? null : q })) break;
      }
      qs.push(q);
    }
    if (qs.length) out.push({ id: s.id, qualities: qs });
  }
  return out;
}

/** Dismantle everything the filters pick. Returns { pieces, stones, scrolls, wards }. */
export function dismantleAll(game, filters = {}, { rand = Math.random } = {}) {
  const sum = { pieces: 0, stones: 0, scrolls: 0, wards: 0 };
  for (const p of bulkPicks(game, filters)) {
    const r = dismantleGear(game, p.id, p.qualities.length, { quiet: true, rand });
    sum.pieces += r.n; sum.stones += r.stones; sum.scrolls += r.scrolls; sum.wards += r.wards;
  }
  if (sum.pieces) game.msg(`You dismantle ${sum.pieces} piece${sum.pieces > 1 ? 's' : ''} of gear: ${yieldText(sum)}.`, 'level');
  else game.msg('No spare gear matches.');
  return sum;
}

/** What "Sacrifice all" would give `targetId`: { pieces, points (mastery XP),
 *  kinds: [{ id, n }] (the copies counted, so the confirm can name them) } (stops at Master). */
export function previewSacrificeAll(game, targetId, filters = {}) {
  let pts = game.equipment.masteryXp(targetId), pieces = 0, points = 0;
  const kinds = [];
  for (const p of bulkPicks(game, filters, targetId)) {
    for (const q of p.qualities) {
      if (pts >= FEED_CAP) return { pieces, points, kinds };
      const v = sacrificeXpIn(game, targetId, p.id, q, pts);
      pieces++; points += v; pts += v;
      const k = kinds[kinds.length - 1];
      if (k && k.id === p.id) k.n++; else kinds.push({ id: p.id, n: 1 });
    }
  }
  return { pieces, points, kinds };
}

/** Sacrifice everything the filters pick to `targetId`, until it reaches
 *  Master. Returns { pieces, points }. */
export function sacrificeAll(game, targetId, filters = {}) {
  const sum = { pieces: 0, points: 0 };
  const why = targetProblem(game, targetId);
  if (why) { game.msg(why); return sum; }
  for (const p of bulkPicks(game, filters, targetId)) {
    if (game.equipment.masteryXp(targetId) >= FEED_CAP) break;
    const before = game.inventory.count(p.id);
    const pts = sacrificeGear(game, targetId, p.id, p.qualities.length, { quiet: true });
    sum.points += pts; sum.pieces += before - game.inventory.count(p.id);
  }
  if (sum.pieces) {
    game.spawnSparkle?.(game.player, '#ffd24a', 14);
    game.msg(`You sacrifice ${sum.pieces} piece${sum.pieces > 1 ? 's' : ''} of gear to your ${masteryTypeName(targetId)} mastery: +${sum.points} mastery XP.`, 'level');
  } else game.msg('No spare gear matches.');
  return sum;
}

// ---------------- Offering at the shrine ----------------
// The Offering Shrine (shrine.js) takes spare gear as well as materials: any
// class, any slot, from your pack (never what you wear), plainest copies first.
// A piece's shrine points are its worth, scaled by your combat level:
//   points = worth x (1 + (combat level / 36)^2), at least 1
// Why your level and not the piece's: material values climb steeply with
// level (a magic log is 20 points, a moonwood log 280, an eternal ore 1,600),
// but the gear that drops stays mostly low (median level 5, 20 and 30 at
// combat 50, 150 and 250), so a piece-level scale would leave gear worthless
// late on. Gear drops with kills, so scaling by the level you fight at keeps an
// hour of drops in step with an hour of gathering at every stage.
// Measured with tools/balance/shrine.mjs: an hour of auto battle drops (1,800
// kills, all spare gear offered) against an hour at the best tree or rock the
// level can work, banking a full pack each trip:
//   level  50 (combat  63): gear ~5,700    woodcutting ~6,200    mining ~78,000
//   level 150 (combat 191): gear ~52,000   woodcutting ~106,000  mining ~408,000
//   level 250 (combat 318): gear ~174,000  woodcutting ~347,000  mining ~1,180,000
// so a fighter's spare gear comes to about half (early on, nearly all) of a
// woodcutting hour and a tenth of a mining hour: a useful complement to
// gathering, not a replacement.
export const SHRINE_GEAR_LEVEL = 36;

/** How much your combat level scales gear offered at the shrine. */
export function shrineLevelFactor(level) {
  return 1 + (Math.max(1, level) / SHRINE_GEAR_LEVEL) ** 2;
}

/** Shrine points one copy of `id` at quality `q` gives, offered at combat level `level`. */
export function shrineGearPoints(id, q = 'plain', level = 1) {
  const w = gearWorth(id, q);
  return w ? Math.max(1, Math.round(w * shrineLevelFactor(level))) : 0;
}

const offerLevel = (game) => game.skills.combatLevel();

/** Is the Offering Shrine within reach (for the pack's "Offer at shrine")? */
export function nearOfferingShrine(game, range = 3) {
  const p = game.player;
  return game.world.objects.some((o) => o.def.type === 'offering' && Math.max(Math.abs(p.x - o.x), Math.abs(p.y - o.y)) <= range);
}

/** The gear in your pack the shrine would take, best first:
 *  [{ id, count, qualities, points (the next copy), total (all copies), warn }]. */
export function shrineGearOptions(game) {
  const lvl = offerLevel(game), out = [];
  for (const s of game.inventory.slots) {
    if (!s || !isSalvageable(s.id) || out.some((o) => o.id === s.id)) continue;
    const qs = packQualities(game, s.id);
    out.push({ id: s.id, count: qs.length, qualities: qs, points: shrineGearPoints(s.id, qs[0], lvl),
      total: qs.reduce((t, q) => t + shrineGearPoints(s.id, q, lvl), 0), warn: salvageWarning(game, s.id, qs[qs.length - 1]) });
  }
  return out.sort((a, b) => b.points - a.points || b.total - a.total);
}

/** What offering up to `qty` copies of `id` would give: { n, points, copies }. */
export function previewOffer(game, id, qty = 1) {
  const lvl = offerLevel(game);
  const copies = isSalvageable(id) ? packQualities(game, id).slice(0, Math.max(0, Math.floor(qty))) : [];
  return { n: copies.length, points: copies.reduce((t, q) => t + shrineGearPoints(id, q, lvl), 0), copies };
}

/** Offer up to `qty` copies of `id` from your pack (plainest first) for shrine
 *  points. Returns the points gained (0 when refused). */
export function offerGear(game, id, qty = 1, { quiet = false } = {}) {
  if (!isSalvageable(id)) { if (!quiet) game.msg(`The shrine won't take ${getItem(id).name.toLowerCase()} as gear.`); return 0; }
  const pv = previewOffer(game, id, qty);
  if (!pv.n) {
    if (!quiet) game.msg(EQUIP_SLOTS.some((s) => game.equipment.get(s) === id) ? 'You can\'t offer gear you are wearing: take it off first.' : `You have no ${getItem(id).name.toLowerCase()} in your pack.`);
    return 0;
  }
  game.inventory.remove(id, pv.n);   // the plainest first, the copies previewed
  game.shrine.points += pv.points;
  game.equipment._changed();
  game.saveSoon = true;
  game.bus.emit('shrine');
  if (!quiet) {
    game.spawnSparkle?.(game.player, '#ffe08a', 10);
    game.msg(`You offer ${pv.n} x ${getItem(id).name} at the shrine: +${pv.points} shrine points.`, 'system');
  }
  return pv.points;
}

/** What "Offer all spare gear" would give: { pieces, points }. */
export function previewOfferAll(game, filters = {}) {
  const lvl = offerLevel(game);
  let pieces = 0, points = 0;
  for (const p of bulkPicks(game, filters)) for (const q of p.qualities) { pieces++; points += shrineGearPoints(p.id, q, lvl); }
  return { pieces, points };
}

/** Offer everything the filters pick (the same picks as "Dismantle all"). Returns { pieces, points }. */
export function offerAll(game, filters = {}) {
  const sum = { pieces: 0, points: 0 };
  for (const p of bulkPicks(game, filters)) {
    const before = game.inventory.count(p.id);
    sum.points += offerGear(game, p.id, p.qualities.length, { quiet: true });
    sum.pieces += before - game.inventory.count(p.id);
  }
  if (sum.pieces) {
    game.spawnSparkle?.(game.player, '#ffe08a', 14);
    game.msg(`You offer ${sum.pieces} piece${sum.pieces > 1 ? 's' : ''} of gear at the shrine: +${sum.points} shrine points.`, 'level');
  } else game.msg('No spare gear matches.');
  return sum;
}
