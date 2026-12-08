import { getItem } from '../data/items.js';
import { EQUIP_SLOTS, canDualPair, canDualWield } from './equipment.js';
import { MAX_ENCHANTS, ENCHANT_STEP, enchantPool, enchantLabel } from './mastery.js';
import { refineTag } from './refine.js';
import { compareGear, gearRating, weaponStyle } from './gear.js';
import { stowsOffhand } from './gearscore.js';
import { glyphLabel, planGlyphCarry } from './enchanting.js';
import { aOrAn } from '../core/utils.js';

// Carrying upgrades over. When you put a better piece into a slot that already
// holds one, the old piece's refine level, enchantments and glyphs can move across.
//
// The rules (kept simple, and moved rather than copied so swapping back and
// forth can never make more of anything):
//   better     a higher tier (a bigger base rating, the measure the gear guide
//              ranks a slot by) or an upgrade by compareGear, the same verdict
//              the tooltip and the chat give, or a swap that wins Equip best's
//              comparison. A weapon must keep its style
//              (a staff never takes a sword's upgrades), and an off-hand
//              weapon only takes over from an off-hand weapon, not a shield.
//   refine     the two pieces swap their full refine levels when the old
//              piece has more stars. A ★15 sword upgraded to one at ★3 leaves
//              the new sword at ★15 and the old at ★3.
//   enchants   compatible lines fill free slots and replace weaker lines.
//              Displaced lines go to the old piece if it can roll them.
//              Both pieces keep at most three lines.
//   glyphs     the stronger glyphs fill unlocked sockets. A twin pair shares
//              one glyph record, which stays in use if either copy is worn.
//   not moved  mastery belongs to the gear type (every sword shares Sword
//              mastery, see mastery.js), so a new piece of the same type
//              already has it and there is nothing to move; quality belongs to
//              the copy that dropped with it and stays with that copy.
// Refine and enchant lines belong to an item id (every copy shares them), so nothing moves
// while the old type's record is still in use in another slot, such as a dual
// wielder's other hand. The one exception is a twin pair (the same weapon in
// both hands): its off-hand copy has a record of its own (Equipment.offRefines),
// so replacing that copy carries from the off-hand record, and a twin of the
// main weapon going into the off-hand takes the carry into its off-hand record.
// When the main copy of a twin pair is upgraded (any dual wielder's daggers,
// scimitars, pistols, parangs and so on), the new weapon takes the main record
// and the remaining copy takes its own off-hand upgrades into the main record
// it now reads.

/** Is `newId` (a copy of quality `q`) a better piece than `oldId` worn in `slot`, so it should take its upgrades? */
export function isBetterPiece(newId, oldId, equipment, slot, q = null, upgrade = false) {
  if (!newId || !oldId || newId === oldId) return false;
  const a = getItem(newId).equip, b = getItem(oldId).equip;
  if (!a?.bonuses || !b?.bonuses) return false;
  if ((a.slot === 'weapon' || b.slot === 'weapon') && (a.slot !== b.slot || weaponStyle(newId) !== weaponStyle(oldId))) return false;
  if (a.slot !== 'weapon' && a.slot !== b.slot) return false;
  if (upgrade || gearRating(newId) > gearRating(oldId)) return true;
  return compareGear(newId, equipment, slot, q)?.verdict === 'upgrade';
}

// Compare each line in units of its stat's base step. Equal lines on the new
// piece get priority, so a tie never moves an enchant for no gain.
function planEnchantCarry(oldId, newId, oldLines, newLines) {
  if (!oldLines.length) return null;
  const oldPool = new Set(enchantPool(oldId)), newPool = new Set(enchantPool(newId));
  const ranked = [];
  let locked = 0;
  newLines.forEach((line, index) => {
    if (oldPool.has(line.stat)) ranked.push({ line, index, worn: false });
    else locked++;
  });
  oldLines.forEach((line, index) => {
    if (newPool.has(line.stat)) ranked.push({ line, index, worn: true });
  });
  const worth = ({ line }) => line.value / (ENCHANT_STEP[line.stat] || 1);
  ranked.sort((a, b) => worth(b) - worth(a));
  const slots = MAX_ENCHANTS - locked;
  const moving = new Set(ranked.slice(0, slots).filter((pick) => pick.worn).map(({ index }) => index));
  if (!moving.size) return null;
  const returning = new Set(ranked.slice(slots).filter((pick) => !pick.worn).map(({ index }) => index));
  const skipped = oldLines.filter((line) => !newPool.has(line.stat));
  return {
    moved: oldLines.filter((_, index) => moving.has(index)),
    kept: newLines.filter((_, index) => !returning.has(index)),
    skipped,
    oldLeft: [...skipped, ...oldLines.filter((line, index) => newPool.has(line.stat) && !moving.has(index)),
      ...newLines.filter((_, index) => returning.has(index))],
  };
}

/** What would move if `newId` (a copy of quality `q`) went into `slot` now (call it before the swap).
 *  Returns null when no upgrades move and the active records stay in place. Refine, enchants and glyphs
 *  are each null when that part doesn't move. `upgrade` allows Equip best to
 *  try carry on a compatible swap whose merit is decided by its own score.
 *  A save migration can convert the class of a piece in the same slot. */
export function planCarry(equipment, newId, slot, q = null, {
  upgrade = false, classConversion = false, hands = null, fromSlot = slot, sourceCopy = null,
} = {}) {
  const oldId = equipment.get(fromSlot);
  if (!isBetterPiece(newId, oldId, equipment, fromSlot, q, upgrade)) {
    if (!classConversion || !oldId || !newId || oldId === newId) return null;
    const old = getItem(oldId).equip, incoming = getItem(newId).equip;
    if (!old?.bonuses || !incoming?.bonuses || old.slot !== incoming.slot) return null;
  }
  // Which record each side reads: the old piece as worn now, the new one once worn there.
  const classId = equipment.game?.jobClass;
  const fromCopy = sourceCopy || equipment.copyIn?.(fromSlot) || 'main';
  const remaining = hands ? hands.shield?.id : equipment.get('shield');
  const newMain = hands ? hands.weapon?.id : slot === 'weapon' ? newId : equipment.get('weapon');
  // A lone off-hand copy reads the main record. When an upgrade forms a twin
  // around it, write to the spare record and then put both records in order.
  const formingTwin = canDualWield(newId, classId) && slot === 'weapon' && newId === remaining && equipment.get('shield') === newId;
  const toCopy = formingTwin ? 'off' : hands ? (slot === 'shield' && newMain === newId && canDualPair(newId, newId, classId) ? 'off' : 'main')
    : equipment.copyFor?.(newId, slot) || 'main';
  // Glyphs and the main refine/enchant record stay in use if the other hand wears a copy.
  const stillWorn = EQUIP_SLOTS.some((s) => s !== slot && (hands && (s === 'weapon' || s === 'shield')
    ? hands[s]?.id === oldId
    : equipment.get(s) === oldId && !(s === 'shield' && slot === 'weapon' && stowsOffhand(newId, oldId, classId))));
  const breakingTwin = stillWorn && fromSlot === 'weapon' && !!equipment.twinWorn?.(oldId);
  if (stillWorn && fromCopy === 'main' && !breakingTwin) return null;
  const from = equipment.refineLevel(oldId, fromCopy), own = equipment.refineLevel(newId, toCopy);
  const refine = from > own ? { carried: from, oldLeft: own } : null;
  const enchants = planEnchantCarry(oldId, newId, equipment.enchantLines(oldId, fromCopy), equipment.enchantLines(newId, toCopy));
  // A retired twin pair sends its shared glyphs with the main hand only.
  const glyphs = stillWorn || (hands && fromCopy === 'off') ? null : planGlyphCarry(equipment.game?.enchanting, oldId, newId);
  // Forming a twin swaps the records only when the new copy takes something
  // over: the copy already in the off-hand then keeps the upgrades it shows.
  // With nothing to take over, the pair just comes back together as it was.
  const swapRecords = [breakingTwin && oldId, formingTwin && (refine || enchants) && newId].filter(Boolean);
  if (!refine && !enchants && !glyphs && !swapRecords.length) return null;
  return { from: oldId, to: newId, slot, fromCopy, toCopy, refine, enchants, glyphs, swapRecords };
}

const HAND_SLOTS = ['weapon', 'shield'];

/** Match a retained weapon to its new hand before pairing upgrades with
 *  retired weapons. In particular, a weapon that moves to the other hand
 *  keeps its own upgrades, and the new weapon takes the retired one's. */
function handReplacements(equipment, hands) {
  const remaining = new Set(HAND_SLOTS.filter((slot) => equipment.get(slot)));
  const incoming = new Set(HAND_SLOTS.filter((slot) => hands[slot]));
  for (const sameHand of [true, false]) {
    for (const slot of incoming) {
      const from = [...remaining].find((s) => (s === slot) === sameHand && equipment.get(s) === hands[slot].id);
      if (from) { remaining.delete(from); incoming.delete(slot); }
    }
  }
  return [...incoming].flatMap((slot) => {
    const fromSlot = remaining.has(slot) ? slot : remaining.values().next().value;
    if (!fromSlot) return [];
    remaining.delete(fromSlot);
    return [{ slot, fromSlot }];
  });
}

/** Keep transfers attached to the two final hands, including their twin-copy
 *  records. The selector only projects glyphs because it supplies ★15 and
 *  projected enchantments itself. */
export function carryHandUpgrades(equipment, hands, { glyphsOnly = false } = {}) {
  const cls = equipment.game?.jobClass;
  const paired = HAND_SLOTS.some((slot) => canDualWield(equipment.get(slot), cls) || canDualWield(hands[slot]?.id, cls));
  const replacements = paired
    ? handReplacements(equipment, hands) : HAND_SLOTS.map((slot) => ({ slot, fromSlot: slot }));
  for (const { slot, fromSlot } of replacements) {
    const piece = hands[slot];
    const oldId = equipment.get(fromSlot);
    if (!piece || (glyphsOnly && !equipment.game?.enchanting?.has(oldId))) continue;
    const plan = planCarry(equipment, piece.id, slot, piece.q, { upgrade: true, hands, fromSlot });
    if (!plan || (glyphsOnly && !plan.glyphs)) continue;
    applyCarry(equipment, glyphsOnly ? { ...plan, refine: null, enchants: null, swapRecords: [] } : plan, { quiet: true });
  }
}

/** Equip best's outfits: each replaced armour or accessory piece hands its ★,
 *  enchant lines and glyphs to the piece that takes its slot, as a one-slot
 *  Equip best does (the hands carry in carryHandUpgrades). Call it before the swap. */
export function carrySlotUpgrades(equipment, gear, slots) {
  for (const slot of slots) {
    if (HAND_SLOTS.includes(slot)) continue;
    const piece = gear[slot];
    if (!piece || piece.id === equipment.get(slot)) continue;
    const plan = planCarry(equipment, piece.id, slot, piece.q, { upgrade: true });
    if (plan) applyCarry(equipment, plan, { quiet: true });
  }
}

/** How `score(newId)` would come out once the upgrades a swap into `slot`
 *  carries have moved across. Potential scoring sets its own stars and lines,
 *  so it only needs to see the transferred glyphs. Restore all trial changes. */
export function scoreAfterCarry(equipment, newId, slot, score, q = null, { potential = false } = {}) {
  const enchanting = equipment.game?.enchanting;
  if (potential && !enchanting?.has(equipment.get(slot))) return score(newId);
  const plan = planCarry(equipment, newId, slot, q, { upgrade: potential });
  if (!plan || (potential && !plan.glyphs)) return score(newId);
  const trial = potential ? { ...plan, refine: null, enchants: null, swapRecords: [] } : plan;
  const keep = trial.refine || trial.enchants || trial.swapRecords.length
    ? { r: { ...equipment.refines }, e: { ...equipment.enchants }, or: { ...equipment.offRefines }, oe: { ...equipment.offEnchants } }
    : null;
  const bindings = trial.glyphs ? enchanting.glyphs : null;
  const power = enchanting?._fx;
  try {
    if (bindings) enchanting.glyphs = { ...bindings };
    applyCarry(equipment, trial, { quiet: true });
    return score(newId);
  } finally {
    if (keep) {
      equipment.refines = keep.r; equipment.enchants = keep.e;
      if (equipment.offRefines) { equipment.offRefines = keep.or; equipment.offEnchants = keep.oe; }
    }
    if (bindings) { enchanting.glyphs = bindings; enchanting._fx = power; }
  }
}

/** Move the upgrades a plan describes. */
export function applyCarry(equipment, plan, { quiet = false } = {}) {
  if (!plan) return;
  const { from, to, refine, enchants, glyphs } = plan;
  // Each side's own record (a twin pair's off-hand copy has one of its own).
  const map = (kind, copy) => (equipment[`${kind}Map`] ? equipment[`${kind}Map`](copy) : equipment[`${kind}s`]);
  if (refine) {
    const rt = map('refine', plan.toCopy), rf = map('refine', plan.fromCopy);
    rt[to] = refine.carried;
    if (refine.oldLeft) rf[from] = refine.oldLeft; else delete rf[from];
  }
  if (enchants) {
    const et = map('enchant', plan.toCopy), ef = map('enchant', plan.fromCopy);
    et[to] = [...enchants.kept, ...enchants.moved].map((l) => ({ ...l }));
    if (enchants.oldLeft.length) ef[from] = enchants.oldLeft.map((l) => ({ ...l })); else delete ef[from];
  }
  for (const id of plan.swapRecords || []) {
    for (const kind of ['refine', 'enchant']) {
      const main = map(kind, 'main'), off = map(kind, 'off'), saved = main[id];
      if (off[id] == null) delete main[id]; else main[id] = off[id];
      if (saved == null) delete off[id]; else off[id] = saved;
    }
  }
  if (glyphs) {
    const enchanting = equipment.game.enchanting;
    enchanting.glyphs[to] = glyphs.next.map((glyph) => ({ ...glyph }));
    if (glyphs.oldLeft.length) enchanting.glyphs[from] = glyphs.oldLeft.map((glyph) => ({ ...glyph })); else delete enchanting.glyphs[from];
    enchanting._fx = null;
    if (!quiet) enchanting._changed();
  } else if (!quiet) equipment._changed();
}

/** "★8 refine and +6% crit chance enchant" (what moves, for the chat and the tooltip). */
export function carrySummary(plan) {
  if (!plan) return '';
  const parts = [];
  if (plan.refine) parts.push(`${refineTag(plan.refine.carried)} refine`);
  if (plan.enchants) parts.push(...plan.enchants.moved.map((l) => `${enchantLabel(l)} enchant`));
  if (plan.glyphs) parts.push(...plan.glyphs.moved.map((g) => `${glyphLabel(g)} glyph`));
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0] || '';
}

/** The chat lines for a carry that has just happened. */
export function carryMessages(plan) {
  const summary = carrySummary(plan);
  if (!summary) return [];
  const to = getItem(plan.to).name.toLowerCase(), from = getItem(plan.from).name.toLowerCase();
  const n = Number(!!plan.refine) + (plan.enchants?.moved.length || 0) + (plan.glyphs?.moved.length || 0);
  const out = [`Your ${summary} ${n > 1 ? 'carry' : 'carries'} over to your ${to}.`];
  const left = [];
  if (plan.refine?.oldLeft) left.push(refineTag(plan.refine.oldLeft));
  // Incompatible lines are listed separately below.
  const remaining = plan.enchants ? plan.enchants.oldLeft.slice(plan.enchants.skipped.length) : [];
  if (remaining.length) left.push(remaining.map(enchantLabel).join(', '));
  if (plan.glyphs?.oldLeft.length) left.push(plan.glyphs.oldLeft.map((g) => `${glyphLabel(g)} glyph`).join(', '));
  if (left.length) out.push(`Your ${from} keeps ${left.join(' and ')}.`);
  if (plan.enchants?.skipped.length) {
    out.push(`${plan.enchants.skipped.map(enchantLabel).join(', ')} can't go on ${aOrAn(to)}, so ${plan.enchants.skipped.length > 1 ? 'they stay' : 'it stays'} on your ${from}.`);
  }
  return out;
}
