// At-a-glance gear markers: a green ▲ on a piece that beats what you wear in
// its slot, a red ▼ on one that is weaker, nothing for a sidegrade (another
// weapon style or type, a shield while you dual wield, a piece you can't wear
// yet). The owner wanted comparing gear to be quicker on a phone: the bag only
// ever showed the ▲, and the bank and shops showed nothing at all, so every
// piece took a long press (or a trip to Compare) to judge.
//
// The verdict is Equip best's own rule (bestpick.js pickGain: your class and
// fighting style, the ★ and lines that would carry over), plus Equip best's
// off-hand pass for dual wielders (Game.equipBest): a dagger weaker than the
// one in your main hand can still beat the one in your off-hand, and Equip best
// puts it there. It used to show no arrow at all.
//
// Weighing a piece is cheap but a late pack, bank or shop holds hundreds, and
// each redraws often (every pickup), so each piece's mark is kept until your
// gear, levels, class or style change. No DOM, no Math.random.
import { getItem } from '../data/items.js';
import { EQUIP_SLOTS, canDualPair, canDualWield } from './equipment.js';
import { offenceFirstScore, swingBeats } from './gear.js';
import { pickGain } from './bestpick.js';

/** How a dual wielder's spare weapon would do in the off-hand, as Equip best's
 *  off-hand pass weighs it (each strikes on the main hand's beat): > 0 better
 *  than the off-hand's, < 0 worse, null when it can't go there. An empty
 *  off-hand takes any matching weapon. */
export function offhandGain(game, id, q = null, mode = game.combatMode()) {
  const eqp = game.equipment, main = eqp.get('weapon');
  if (!main || !canDualWield(main) || !canDualPair(id, main)) return null;
  const beats = swingBeats(main), off = eqp.get('shield');
  const score = (x, xq) => offenceFirstScore(x, eqp, mode, eqp.copyFor(x, 'shield'), xq, beats);
  if (!canDualPair(off, main)) return 1;
  return score(id, q || null) - score(off, eqp.qualityIn('shield'));
}

/** 'up', 'down' or null for one copy (`id`, quality `q`), worked out afresh. */
export function gearMarkOf(game, id, q = null, mode = game.combatMode()) {
  const it = getItem(id);
  if (!it?.equip || it.tool || !game._canEquipNow?.(id)) return null;
  const p = pickGain(game, { id, q: q || null }, mode);
  if (p && p.rank > 0) return 'up';
  // A second weapon of the kind in hand: the off-hand pass may still want it.
  // (pickGain already weighed a different type against the off-hand.)
  const off = p?.slot === 'shield' ? null : offhandGain(game, id, q, mode);
  if (off != null && off > 0) return 'up';
  if (!p || p.gain >= 0 || (off != null && off >= 0)) return null;
  return 'down';
}

// What the marks were worked out from: your class, style and levels, and
// every worn piece with its quality, ★, mastery rank, lines and glyphs.
function markKey(game) {
  const eqp = game.equipment, sk = game.skills;
  const lines = (id, copy) => (eqp.enchantLines?.(id, copy) || []).map((l) => l.stat + l.value).join('+');
  let key = `${game.jobClass}|${game.combatMode()}|${Object.keys(sk.xp || {}).map((k) => sk.level(k)).join(',')}|${sk.danceLevel?.() ?? ''}#`;
  for (const slot of EQUIP_SLOTS) {
    const w = eqp.get(slot), c = eqp.copyIn(slot);
    key += w ? `${w}:${eqp.qualityIn(slot) || ''}:${eqp.refineLevel(w, c)}:${eqp.masteryRank(w)}:${lines(w, c)}${game.enchanting?.has(w) ? ':g' : ''},` : ',';
  }
  return key;
}

const caches = new WeakMap();

/** A function (id, q) -> 'up' | 'down' | null that remembers each piece's mark
 *  until your gear, levels, class or style change. Take one per list drawn. */
export function gearMarker(game) {
  const key = markKey(game);
  let c = caches.get(game);
  if (!c || c.key !== key) { c = { key, marks: new Map() }; caches.set(game, c); }
  const { marks } = c, eqp = game.equipment;
  let mode = null;
  return (id, q = null) => {
    const it = getItem(id);
    if (!it?.equip || it.tool) return null;
    // The piece's own ★, mastery and lines belong to the item (every copy shares them).
    const ln = (eqp.enchantLines?.(id) || []).map((l) => l.stat + l.value).join('+');
    const k = `${id}|${q || ''}|${eqp.refineLevel(id)}|${eqp.masteryRank(id)}|${ln}${game.enchanting?.has(id) ? '|g' : ''}`;
    let m = marks.get(k);
    if (m === undefined) {
      m = gearMarkOf(game, id, q, mode ??= game.combatMode());
      marks.set(k, m);
    }
    return m;
  };
}

/** One piece's mark (a list should take one gearMarker and reuse it). */
export const gearMark = (game, id, q = null) => gearMarker(game)(id, q);
