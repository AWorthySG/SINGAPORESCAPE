// Equip best's rule, shared with the Gear bar's count and salvage protection.
// Equip best weighs the potential of each copy at maximum upgrades.
// Base comparisons and salvage's current-stat check use the same slot rules.
import { getItem } from '../data/items.js';
import { EventBus } from '../core/events.js';
import { Equipment, EQUIP_SLOTS, canDualWield, canDualPair, offhandBlocked, takesMainHand } from './equipment.js';
import { Inventory } from './inventory.js';
import { gearRating, weaponStyle } from './gear.js';
import { fullyUpgradedScore, gearEffectsKey, gearScore } from './gearscore.js';
import { scoreAfterCarry } from './carry.js';
import { currentSpell } from './statsheet.js';
import { isGunId, loadBestRounds } from './rounds.js';

function slotGain(game, s, slot, basis) {
  const eqp = game.equipment, worn = eqp.get(slot), q = s.q || null;
  // Glyphs stay bound to a piece when its refine and lines carry over.
  if (worn && game.enchanting?.has(worn) && !game.enchanting.has(s.id)) return null;
  const score = basis === 'potential' ? fullyUpgradedScore : gearScore;
  const candidate = basis === 'current'
    ? scoreAfterCarry(eqp, s.id, slot, (id) => score(game, slot, id, q), q)
    : score(game, slot, s.id, q);
  return candidate - score(game, slot, worn, eqp.qualityIn(slot));
}

/** Equip best's test of one copy (a pack slot `s`, { id, q }): null when it
 *  would never go on, else { slot, gain, rank }. Equip best puts on the copy
 *  with the highest rank > 0, one at a time (Game.equipBest). */
export function pickGain(game, s, basis = 'potential') {
  if (!s || !game._canEquipNow?.(s.id)) return null;
  const eqp = game.equipment, eq = getItem(s.id).equip;
  // Dual wielders keep their off-hand for a second weapon, not a shield.
  if (eq.slot === 'shield' && canDualWield(eqp.get('weapon'))) return null;
  // ...and a two-handed weapon leaves no hand for a shield at all (a bow still takes a quiver).
  if (eq.slot === 'shield' && offhandBlocked(eqp.get('weapon'), s.id)) return null;
  const main = eqp.get('weapon');
  const worn = eqp.get(eq.slot);
  const wornType = worn && getItem(worn).equip.weaponType;
  const pair = eq.slot === 'weapon' && canDualPair(s.id, main);
  const first = pair && takesMainHand(game.jobClass, s.id, main);
  // Keep the active weapon type (a tool has none). Monk knuckles can take
  // back the main hand from gloves, and other mixed pairs go in the off-hand.
  const sameType = eq.weaponType === wornType;
  const fits = first || eq.slot !== 'weapon' || !wornType
    || (weaponStyle(s.id) === weaponStyle(worn) && (sameType || (!pair && !game.jobClass)));
  let primary = null;
  if (fits) {
    const gain = slotGain(game, s, eq.slot, basis);
    if (gain != null) {
      const sameLine = !!worn && (eq.slot === 'weapon' ? !!wornType : !!eq.family && eq.family === getItem(worn).equip.family);
      // A higher tier in the same line breaks a tie in the projected score.
      const tierUp = sameLine && gain >= 0 && gearRating(s.id) > gearRating(worn);
      const rank = first ? 1e15 + gain : Math.max(tierUp ? 1 : 0, gain);
      primary = { slot: eq.slot, gain, rank };
      if (rank > 0) return primary;
    }
  }
  if (pair && !first) {
    const gain = slotGain(game, s, 'shield', basis);
    if (gain != null && (gain > 0 || !primary)) return { slot: 'shield', gain, rank: Math.max(0, gain), offhand: true };
  }
  return primary;
}

/** Does this copy win in a compatible slot? */
export const wouldWear = (game, s, basis) => (pickGain(game, s, basis)?.rank || 0) > 0;

/** Put on one improvement at a time, with both hands scored as worn.
 *  Main-hand and armour picks go first so their swaps can free up a new off-hand choice. */
export function applyBestGear(game) {
  if (isGunId(game.equipment.get('weapon'))) loadBestRounds(game);
  for (let guard = 0; guard < 30; guard++) {
    let best = null, off = null;
    game.inventory.slots.forEach((s, index) => {
      const p = pickGain(game, s);
      if (!p || p.rank <= 0) return;
      if (p.offhand) {
        if (!off || p.rank > off.rank) off = { ...p, index };
      } else if (!best || p.rank > best.rank) best = { ...p, index };
    });
    const pick = best || off;
    if (!pick) break;
    game.equipItem(pick.index, { offhand: !!pick.offhand, quiet: true });
    if (pick.slot === 'weapon' && isGunId(game.equipment.get('weapon'))) loadBestRounds(game);
  }
}

// Remember the preview while the pack's usable copies and the player's gear
// and combat inputs stay the same. The Gear view redraws with every pickup.
function upgradeKey(game) {
  const eqp = game.equipment, sk = game.skills, p = game.player, mode = game.combatMode();
  const lines = (id, copy) => eqp.enchantLines(id, copy).map((l) => l.stat + l.value).join('+');
  const arrow = mode === 'ranged' ? game.inventory.slotAt(game._bestAmmoIdx())?.id : '';
  const spell = mode === 'magic' ? currentSpell(game).id : '';
  let key = `${game.jobClass}|${mode}|${Object.keys(sk.xp || {}).map((k) => sk.level(k)).join(',')}|${sk.danceLevel?.() ?? ''}`
    + `|${eqp.ammo?.id || ''}|${arrow || ''}|${spell}|${p.style}|${p.rangedStyle}|${p.danceStyle}|${JSON.stringify(game.attrs)}|${gearEffectsKey(game)}#`;
  for (const slot of EQUIP_SLOTS) {
    const w = eqp.get(slot), c = eqp.copyIn(slot);
    key += w ? `${w}:${eqp.qualityIn(slot) || ''}:${eqp.refineLevel(w, c)}:${eqp.masteryRank(w)}:${lines(w, c)},` : ',';
  }
  key += '#';
  for (const s of game.inventory.slots) {
    if (!s) continue;
    const it = getItem(s.id);
    key += it.equip ? `${s.id}:${Math.min(2, s.qty)}:${s.q || ''}:${eqp.refineLevel(s.id)}:${eqp.masteryRank(s.id)}:${lines(s.id, 'main')}:${eqp.refineLevel(s.id, 'off')}:${lines(s.id, 'off')},`
      : it.roundStr != null ? `${s.id}*,` : '';
  }
  return key + JSON.stringify(game.enchanting?.glyphs || {});
}

// Run the real selection on a private copy of the worn gear and bag. A main
// hand swap can return the very weapon that fills the off-hand next.
function previewBestGear(game) {
  const view = Object.create(game), bus = new EventBus();
  view.bus = bus;
  view.msg = () => {};
  view.equipment = new Equipment(bus);
  view.equipment.load(game.equipment.serialize());
  view.equipment.extra = game.equipment.extra;
  Object.defineProperty(view.equipment, 'game', { value: view });
  view.inventory = new Inventory(bus, game.inventory.minSize);
  view.inventory.slots = game.inventory.serialize();
  if (game.enchanting) {
    view.enchanting = Object.assign(Object.create(game.enchanting), { game: view, _fx: null });
    bus.on('equipment', () => { view.enchanting._fx = null; });
  }
  applyBestGear(view);
  return view.equipment;
}

/** The slots Equip best would change: a Set of slot names ('ammo' for
 *  better rounds). Three better shields are one slot, one upgrade. */
export function upgradeSlots(game) {
  const key = upgradeKey(game), c = game._upSlots;
  if (c && c.key === key) return new Set(c.set);
  const changes = wornChanges(wornSnapshot(game.equipment), wornSnapshot(previewBestGear(game)));
  const out = new Set(changes.filter((c) => c.to).map((c) => c.slot));
  game._upSlots = { key, set: new Set(out) };
  return out;
}

/** What you wear, as Equip best's before-and-after picture (wornChanges). */
export function wornSnapshot(eq) {
  const q = {};
  for (const s of EQUIP_SLOTS) q[s] = eq.qualityIn(s);
  return { slots: { ...eq.slots }, q, r: { ...eq.refines }, or: { ...eq.offRefines }, e: { ...eq.enchants }, oe: { ...eq.offEnchants }, ammo: eq.ammo?.id || null };
}

/** What changed between two snapshots: [{ slot, from, to, q, carried }], one
 *  per slot whose piece or quality changed (`carried`: the new piece took
 *  over ★ or lines), and { slot: 'ammo', from, to } when the rounds changed. */
export function wornChanges(a, b) {
  const out = [];
  for (const slot of EQUIP_SLOTS) {
    const from = a.slots[slot] || null, to = b.slots[slot] || null;
    if (from === to && (a.q[slot] || null) === (b.q[slot] || null)) continue;
    const carried = !!to && ((b.r[to] || 0) > (a.r[to] || 0) || (b.or[to] || 0) > (a.or[to] || 0) || b.e[to] !== a.e[to] || b.oe[to] !== a.oe[to]);
    out.push({ slot, from, to, q: b.q[slot] || null, carried });
  }
  if (a.ammo !== b.ammo) out.push({ slot: 'ammo', from: a.ammo, to: b.ammo });
  return out;
}
