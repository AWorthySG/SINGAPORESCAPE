import { getItem } from '../data/items.js';
import { EQUIP_SLOTS } from './equipment.js';
import { MAX_ENCHANTS, ENCHANT_STEP, enchantPool, enchantLabel } from './mastery.js';
import { refineTag } from './refine.js';
import { compareGear, gearRating, weaponStyle } from './gear.js';

// Carrying upgrades over. When you put a better piece into a slot that already
import { aOrAn } from '../core/utils.js';
// holds one, the old piece's refine level and enchantments move across to it,
// so outgrowing a piece doesn't throw away the scrolls and stones spent on it.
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
// Replacing the main copy of a twin carries nothing, since the copy left in the
// off-hand goes on reading the main record (see Equipment.copyIn).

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
 *  Returns null when nothing would, or { from, to, slot, refine, enchants }:
 *  refine { carried, oldLeft } and enchants { moved, kept, skipped, oldLeft }, each
 *  null when that part doesn't move. `upgrade` is a swap that won Equip best's comparison. */
export function planCarry(equipment, newId, slot, q = null, { upgrade = false } = {}) {
  const oldId = equipment.get(slot);
  if (!isBetterPiece(newId, oldId, equipment, slot, q, upgrade)) return null;
  // Which record each side reads: the old piece as worn now, the new one once worn there.
  const fromCopy = equipment.copyIn?.(slot) || 'main', toCopy = equipment.copyFor?.(newId, slot) || 'main';
  // The main record stays in use while the type is worn in the other hand.
  if (fromCopy === 'main' && EQUIP_SLOTS.some((s) => s !== slot && equipment.get(s) === oldId)) return null;
  const from = equipment.refineLevel(oldId, fromCopy), own = equipment.refineLevel(newId, toCopy);
  const refine = from > own ? { carried: from, oldLeft: own } : null;
  const enchants = planEnchantCarry(oldId, newId, equipment.enchantLines(oldId, fromCopy), equipment.enchantLines(newId, toCopy));
  if (!refine && !enchants) return null;
  return { from: oldId, to: newId, slot, fromCopy, toCopy, refine, enchants };
}

/** How `score(newId)` would come out once the upgrades a swap into `slot`
 *  carries have moved across (Equip best weighs a piece as it will be worn).
 *  The move is tried and undone on the spot; nothing is announced or saved. */
export function scoreAfterCarry(equipment, newId, slot, score, q = null) {
  const plan = planCarry(equipment, newId, slot, q);
  if (!plan) return score(newId);
  const keep = { r: { ...equipment.refines }, e: { ...equipment.enchants }, or: { ...equipment.offRefines }, oe: { ...equipment.offEnchants } };
  applyCarry(equipment, plan, { quiet: true });
  try { return score(newId); } finally {
    equipment.refines = keep.r; equipment.enchants = keep.e;
    if (equipment.offRefines) { equipment.offRefines = keep.or; equipment.offEnchants = keep.oe; }
  }
}

/** Move the upgrades a plan describes. */
export function applyCarry(equipment, plan, { quiet = false } = {}) {
  if (!plan) return;
  const { from, to, refine, enchants } = plan;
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
  if (!quiet) equipment._changed();
}

/** "★8 refine and +6% crit chance enchant" (what moves, for the chat and the tooltip). */
export function carrySummary(plan) {
  if (!plan) return '';
  const parts = [];
  if (plan.refine) parts.push(`${refineTag(plan.refine.carried)} refine`);
  if (plan.enchants) parts.push(...plan.enchants.moved.map((l) => `${enchantLabel(l)} enchant`));
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
}

/** The chat lines for a carry that has just happened. */
export function carryMessages(plan) {
  if (!plan) return [];
  const to = getItem(plan.to).name.toLowerCase(), from = getItem(plan.from).name.toLowerCase();
  const n = (plan.refine ? 1 : 0) + (plan.enchants?.moved.length || 0);
  const out = [`Your ${carrySummary(plan)} ${n > 1 ? 'carry' : 'carries'} over to your ${to}.`];
  const left = [];
  if (plan.refine?.oldLeft) left.push(refineTag(plan.refine.oldLeft));
  // Incompatible lines are listed separately below.
  const remaining = plan.enchants ? plan.enchants.oldLeft.slice(plan.enchants.skipped.length) : [];
  if (remaining.length) left.push(remaining.map(enchantLabel).join(', '));
  if (left.length) out.push(`Your ${from} keeps ${left.join(' and ')}.`);
  if (plan.enchants?.skipped.length) {
    out.push(`${plan.enchants.skipped.map(enchantLabel).join(', ')} can't go on ${aOrAn(to)}, so ${plan.enchants.skipped.length > 1 ? 'they stay' : 'it stays'} on your ${from}.`);
  }
  return out;
}
