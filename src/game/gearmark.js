// At-a-glance gear markers: a green ▲ on a piece that beats what you wear in
// its slot, a red ▼ on one that is weaker, nothing for a sidegrade (another
// weapon style or type, a shield while you dual wield, a piece you can't wear
// yet). The owner wanted comparing gear to be quicker on a phone: the bag only
// ever showed the ▲, and the bank and shops showed nothing at all, so every
// piece took a long press (or a trip to Compare) to judge.
//
// Compare the base stats, with the same class, style and off-hand rules as
// Equip best. A dagger weaker than your main hand may beat your off-hand.
//
// Weighing a piece is cheap but a late pack, bank or shop holds hundreds, and
// each redraws often (every pickup), so each piece's mark is kept until your
// gear, levels, class or style change. No DOM, no Math.random.
import { getItem } from '../data/items.js';
import { EQUIP_SLOTS, canDualPair, canDualWield } from './equipment.js';
import { baseGearGame, gearScore } from './gearscore.js';
import { pickGain } from './bestpick.js';

/** How a dual wielder's spare weapon would do in the off-hand, as Equip best's
 *  off-hand pass weighs it (each strikes on the main hand's beat): > 0 better
 *  than the off-hand's, < 0 worse, null when it can't go there. An empty
 *  off-hand takes any matching weapon. */
export function offhandGain(game, id, q = null) {
  const eqp = game.equipment, main = eqp.get('weapon');
  if (!main || !canDualWield(main) || !canDualPair(id, main)) return null;
  const off = eqp.get('shield');
  if (!canDualPair(off, main)) return 1;
  // Each tried on in the off-hand, as Equip best's off-hand pass weighs it (gearscore.js).
  return gearScore(game, 'shield', id, q || null) - gearScore(game, 'shield', off, eqp.qualityIn('shield'));
}

function markBaseGear(game, id) {
  const it = getItem(id);
  if (!it?.equip || it.tool || !game._canEquipNow?.(id)) return null;
  const p = pickGain(game, { id });
  if (p && (!game.equipment.get(p.slot) || p.gain > 0)) return 'up';
  // A second weapon of the kind in hand: the off-hand pass may still want it.
  // (pickGain already weighed a different type against the off-hand.)
  const off = p?.slot === 'shield' ? null : offhandGain(game, id);
  if (off != null && off > 0) return 'up';
  if (!p || p.gain >= 0 || (off != null && off >= 0)) return null;
  return 'down';
}

/** 'up', 'down' or null for a piece's base stats, worked out afresh. */
export const gearMarkOf = (game, id) => markBaseGear(baseGearGame(game), id);

// What the marks were worked out from: class, style, levels and worn item ids.
function markKey(game) {
  const eqp = game.equipment, sk = game.skills;
  let key = `${game.jobClass}|${game.combatMode()}|${Object.keys(sk.xp || {}).map((k) => sk.level(k)).join(',')}|${sk.danceLevel?.() ?? ''}#`;
  for (const slot of EQUIP_SLOTS) key += `${eqp.get(slot) || ''},`;
  return key;
}

const caches = new WeakMap();

/** A function id -> 'up' | 'down' | null that remembers each piece's mark
 *  until your gear, levels, class or style change. Take one per list drawn. */
export function gearMarker(game) {
  const key = markKey(game);
  let c = caches.get(game);
  if (!c || c.key !== key) { c = { key, marks: new Map() }; caches.set(game, c); }
  const { marks } = c;
  let base;
  return (id) => {
    const it = getItem(id);
    if (!it?.equip || it.tool) return null;
    let m = marks.get(id);
    if (m === undefined) {
      m = markBaseGear(base ??= baseGearGame(game), id);
      marks.set(id, m);
    }
    return m;
  };
}

/** One piece's mark (a list should take one gearMarker and reuse it). */
export const gearMark = (game, id) => gearMarker(game)(id);
