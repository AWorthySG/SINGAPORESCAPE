// At-a-glance gear markers: a green ▲ on a piece Equip best would wear in place
// of what you have on, a red ▼ on one it rates below, nothing when it would
// leave the slot as it is (the same strength, a piece you can't wear yet, a
// shield while you dual wield). The owner wanted comparing gear to be quicker on
// a phone: the bag only ever showed the ▲, and the bank and shops showed
// nothing at all, so every piece took a long press (or a trip to Compare) to judge.
//
// The marks use Equip best's own judgement (bestpick.js purposeGain), for the
// purpose its button is set to (General unless you picked Packs or Bosses):
// the damage a piece deals at full upgrades (★15 and its best legal lines),
// Defence and life breaking a tie, and a hand weighed by the pair it makes with
// your other hand. They used to compare base stats, so at a low level a piece
// showed ▲ while Equip best kept another, and the owner asked for the arrows to
// match. The marks of the copies in your bag are checked against Equip best's
// plan as well: ▲ only where pressing the button changes that slot, and always
// on the piece it would put on.
//
// Weighing a piece this way takes a fraction of a millisecond, but a late bag,
// bank or shop holds hundreds, each redrawn often (every pickup), so each copy's
// mark is kept until your gear, levels, class, style or the purpose change (the
// bank and shops only weigh the rows on screen; the bag's copies are weighed
// together, once). Equip best's plan is only made when a copy in the bag would
// show ▲, and its answer is kept until the bag's gear changes (a pickup only
// weighs the new piece against it: bestpick.js planStands). The levels in the
// key are only those a score reads (gearscore.js gearLevelsKey). No DOM, no Math.random.
import { getItem } from '../data/items.js';
import { EQUIP_SLOTS } from './equipment.js';
import { equipBestPurpose, gearPlan, planPutsOn, purposeGain } from './bestpick.js';
import { canAttack, gearLevelsKey } from './gearscore.js';
import { currentSpell } from './statsheet.js';

const pieceKey = (id, q) => `${id}|${q || ''}`;

/** Equip best's verdict on a copy before its plan is asked: { mark, slots } or null. */
function judge(game, id, q, purpose, worn) {
  const it = getItem(id);
  if (!it?.equip || it.tool) return null;
  const v = purposeGain(game, { id, q }, purpose, worn);
  if (!v) return null;
  return { mark: v.slots.length ? 'up' : v.gain < 0 ? 'down' : null, slots: v.slots };
}

const bagSnapshots = new WeakMap();

/** The bag's gear: each copy once ({ id, q, n }: n, how many, two at most),
 *  and a key that changes with them. */
function bagGear(game) {
  const down = game.player?.alive === false;   // (Equip best does nothing while you are down)
  const inv = game.inventory;
  const previous = bagSnapshots.get(inv);
  if (previous && previous.slots === inv.slots && previous.revision === inv.gearRevision &&
      previous.bag.down === down) return previous.bag;
  const copies = new Map();
  let key = down ? 'down#' : '';
  for (const s of game.inventory.slots) {
    const it = s && getItem(s.id);
    if (!it?.equip || it.tool) continue;
    const k = pieceKey(s.id, s.q), copy = copies.get(k);
    if (copy) copy.n = Math.min(2, copy.n + s.qty);
    else copies.set(k, { id: s.id, q: s.q || null, n: Math.min(2, s.qty) });
    key += `${k}:${Math.min(2, s.qty)},`;
  }
  const bag = { copies, key, down };
  if (Number.isFinite(inv.gearRevision)) bagSnapshots.set(inv, { slots: inv.slots, revision: inv.gearRevision, bag });
  return bag;
}

/** The marks of every copy in the bag, settled together against Equip best's
 *  plan (`judged(k, copy)`: a copy's own verdict). A ▲ in the bag is a promise
 *  about the button, so it shows only where the plan changes that slot, and
 *  the very copy the plan puts on shows ▲ even when it only wins after the
 *  plan's other swaps (a helm that completes a set with legs going on first).
 *  The plan is only asked for when some copy would show ▲. */
function settleBag(game, purpose, bag, judged) {
  const marks = new Map(), verdicts = new Map();
  for (const [k, copy] of bag.copies) verdicts.set(k, judged(k, copy));
  for (const [k, v] of verdicts) marks.set(k, v?.mark ?? null);
  if (![...verdicts.values()].some((v) => v?.mark === 'up')) return { marks, copies: bag.copies, down: bag.down };
  const plan = gearPlan(game, purpose);
  for (const [k, copy] of bag.copies) {
    const v = verdicts.get(k);
    if (planPutsOn(plan, copy)) marks.set(k, 'up');
    else if (v?.mark === 'up' && !v.slots.some((slot) => plan.slots.has(slot))) marks.set(k, null);
  }
  return { marks, copies: bag.copies, down: bag.down };
}

/** The bag's marks after it changed, kept from `prev` (settleBag's) when the
 *  change can't give a ▲ to anything: only pieces that wouldn't show one came,
 *  and none that showed one went. Making Equip best's plan is the costly part
 *  (a tenth of a second on a phone for a late bag), and every gear pickup
 *  changes the bag. null when the plan must be asked again. */
function settleAgain(prev, bag, judged) {
  if (prev.down !== bag.down) return null;
  for (const [k, m] of prev.marks) if (m === 'up' && (bag.copies.get(k)?.n || 0) < prev.copies.get(k).n) return null;
  const marks = new Map();
  for (const [k, copy] of bag.copies) {
    if (prev.marks.has(k)) { marks.set(k, prev.marks.get(k)); continue; }
    const v = judged(k, copy);
    if (v?.mark === 'up') return null;
    marks.set(k, v?.mark ?? null);
  }
  return { marks, copies: bag.copies, down: bag.down };
}

/** 'up', 'down' or null for one copy, worked out afresh. */
export function gearMarkOf(game, id, q = null) {
  const purpose = equipBestPurpose(game), worn = {}, k = pieceKey(id, q), bag = bagGear(game);
  const judged = (_, copy) => judge(game, copy.id, copy.q, purpose, worn);
  if (!bag.copies.has(k)) return judged(k, { id, q })?.mark ?? null;
  return settleBag(game, purpose, bag, judged).marks.get(k);
}

// What the marks were worked out from: the purpose, class, style, the levels
// that count (gearscore.js gearLevelsKey: a Woodcutting level leaves the marks
// be), attributes, whether (and with which arrow or spell) you can attack, and
// what you wear with its quality, ★, mastery and lines.
function markKey(game, purpose) {
  const eqp = game.equipment, p = game.player, mode = game.combatMode();
  const shot = mode === 'ranged' ? game._arrowInUse?.() || '' : mode === 'magic' ? currentSpell(game).id : '';
  let key = `${purpose}|${game.jobClass}|${mode}|${shot}|${canAttack(game, mode)}|${p?.style}|${p?.rangedStyle}|${p?.danceStyle}`
    + `|${JSON.stringify(game.attrs || null)}|${gearLevelsKey(game)}#`;
  for (const slot of EQUIP_SLOTS) {
    const w = eqp.get(slot), c = eqp.copyIn(slot);
    key += w ? `${w}:${eqp.qualityIn(slot) || ''}:${eqp.refineLevel(w, c)}:${eqp.masteryRank(w)}:${eqp.enchantLines(w, c).map((l) => l.stat + l.value).join('+')},` : ',';
  }
  return key;
}

const caches = new WeakMap();

/** A function (id, q) -> 'up' | 'down' | null that remembers each copy's mark
 *  until your gear, levels, class, style or Equip best's purpose change (a ▲
 *  on a copy in the bag, until the bag's gear changes). Take one per list drawn. */
export function gearMarker(game) {
  const purpose = equipBestPurpose(game), key = markKey(game, purpose);
  let c = caches.get(game);
  if (!c || c.key !== key) { c = { key, marks: new Map(), bagKey: null, inBag: null }; caches.set(game, c); }
  const worn = {};   // the pair in hand, weighed once a tick (purposeGain)
  const judged = (k, copy) => {
    let v = c.marks.get(k);
    if (v === undefined) c.marks.set(k, v = judge(game, copy.id, copy.q, purpose, worn));
    return v;
  };
  let bag = null;
  return (id, q = null) => {
    const it = getItem(id);
    if (!it?.equip || it.tool) return null;
    const k = pieceKey(id, q);
    bag ??= bagGear(game);
    if (!bag.copies.has(k)) return judged(k, { id, q })?.mark ?? null;
    if (c.bagKey !== bag.key) {
      c.bagKey = bag.key;
      c.inBag = c.inBag && settleAgain(c.inBag, bag, judged);
    }
    c.inBag ||= settleBag(game, purpose, bag, judged);
    return c.inBag.marks.get(k);
  };
}

/** One copy's mark (a list should take one gearMarker and reuse it). */
export const gearMark = (game, id, q = null) => gearMarker(game)(id, q);
