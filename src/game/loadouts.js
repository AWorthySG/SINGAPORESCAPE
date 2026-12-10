import { ITEMS } from '../data/items.js';
import { PRAYER_BY_ID } from '../data/prayers.js';
import { trimBlessings } from './blessings.js';
import { EQUIP_SLOTS, canDualPair } from './equipment.js';
import { carryHandUpgrades, carrySlotUpgrades } from './carry.js';
import { gearRequirements } from './gearcomparison.js';
import { validQuality } from './loot.js';

export const LOADOUT_LIMIT = 8;

export function readLoadout(value) {
  const name = typeof value?.name === 'string' ? value.name.trim().slice(0, 40) : '';
  if (!name || !value.gear || !Array.isArray(value.blessings)) return null;
  const gear = {};
  for (const slot of EQUIP_SLOTS) {
    if (!Object.hasOwn(value.gear, slot)) return null;
    const piece = value.gear[slot];
    if (piece === null) { gear[slot] = null; continue; }
    const id = piece?.id, q = validQuality(piece?.q);
    const eq = typeof id === 'string' && Object.hasOwn(ITEMS, id) && ITEMS[id].equip;
    if (!eq || (piece.q && !q) || (eq.slot !== slot && !(slot === 'shield' && eq.slot === 'weapon'))) return null;
    gear[slot] = { id, q: q || null };
  }
  const blessings = [...new Set(value.blessings.filter((id) => typeof id === 'string' && Object.hasOwn(PRAYER_BY_ID, id)))];
  return { name, gear, blessings };
}

export function readLoadouts(value) {
  const sets = Array.isArray(value) ? value.slice(0, LOADOUT_LIMIT).map(readLoadout).filter(Boolean) : [];
  return sets.filter((set, index) => sets.findIndex((other) => other.name.toLowerCase() === set.name.toLowerCase()) === index);
}

const worn = (game, slot) => {
  const id = game.equipment.get(slot);
  return id ? { id, q: game.equipment.qualityIn(slot) } : null;
};
const same = (a, b) => a?.id === b?.id && a?.q === b?.q;
const key = ({ id, q }) => `${id}|${q || ''}`;

export function captureLoadout(game, name) {
  const gear = Object.fromEntries(EQUIP_SLOTS.map((slot) => [slot, worn(game, slot)]));
  return readLoadout({ name, gear, blessings: [...game.activePrayers] });
}

function inspectGearOutfit(game, gear, includeBank = false) {
  const available = new Map(), banked = new Map();
  const current = Object.fromEntries(EQUIP_SLOTS.map((slot) => [slot, worn(game, slot)]));
  const changes = EQUIP_SLOTS.filter((slot) => !same(current[slot], gear[slot]));
  for (const [pieces, counts] of [[game.inventory.slots, available], [includeBank ? game.bank.items : [], banked]]) {
    for (const piece of pieces) if (piece) counts.set(key(piece), (counts.get(key(piece)) || 0) + piece.qty);
  }
  for (const slot of changes) {
    const piece = current[slot];
    if (piece) available.set(key(piece), (available.get(key(piece)) || 0) + 1);
  }
  const main = gear.weapon?.id;
  const entries = EQUIP_SLOTS.flatMap((slot) => {
    const piece = gear[slot];
    if (!piece) return [];
    const { id } = piece;
    const k = key(piece), item = ITEMS[id];
    // A piece that stays where it is (beside the same main hand) isn't being put
    // on, so its requirements mustn't block the rest of the change. A new
    // Archer's studded body is above its level, and Equip best (which swaps
    // whole outfits) could change nothing else until Ranged 20.
    const stays = same(piece, current[slot]) && (slot !== 'shield' || main === current.weapon?.id);
    const unmet = !stays && gearRequirements(game, item, slot, main).find((rule) => !rule.met);
    let state;
    if (unmet) state = `Requires ${unmet.label}`;
    else if (slot === 'shield' && item.equip.slot === 'weapon' && !canDualPair(main, id, game.jobClass)) state = 'Incompatible off-hand';
    else if (same(piece, current[slot])) state = 'Worn';
    else if (available.get(k) > 0) { state = 'Ready'; available.set(k, available.get(k) - 1); }
    else if (banked.get(k) > 0) { state = 'In bank'; banked.set(k, banked.get(k) - 1); }
    else state = 'Missing';
    return [{ slot, piece, state }];
  });
  return { current, changes, entries, ready: entries.every(({ state }) => state === 'Worn' || state === 'Ready') };
}

export function inspectLoadout(game, loadout) {
  const plan = inspectGearOutfit(game, loadout.gear, true);
  const blessings = trimBlessings(game.skills.prayer, loadout.blessings);
  const blessingsFit = blessings.length === loadout.blessings.length;
  return { ...plan, blessings, blessingsFit, ready: blessingsFit && plan.ready };
}

function changeOutfit(game, gear, plan, blessings, carry = false) {
  const held = game.inventory.hold();
  try {
    for (const slot of plan.changes) {
      const piece = plan.current[slot];
      if (piece) game.inventory.add(piece.id, 1, piece.q);
    }
    for (const slot of plan.changes) {
      const piece = gear[slot];
      if (piece) game.inventory.remove(piece.id, 1, piece.q);
    }
    if (blessings) game.activePrayers = new Set(blessings);
    if (plan.changes.length) {
      // Equip best: every replaced piece's ★, lines and glyphs go to its successor.
      if (carry) {
        carryHandUpgrades(game.equipment, gear);
        carrySlotUpgrades(game.equipment, gear, plan.changes);
      }
      game.equipment.setOutfit(gear);
    }
  } finally {
    if (held) game.inventory.release();
  }
  game.saveSoon = true;
}

/** Reserve exact quality copies before swapping gear. Equip Best carries each
 *  replaced piece's upgrades onto the piece that takes its place (`carry`);
 *  a saved loadout keeps every piece's own upgrades. */
export function applyGearOutfit(game, gear, { carry = false } = {}) {
  const plan = inspectGearOutfit(game, gear);
  if (!game.player.alive || !plan.ready || !plan.changes.length) return false;
  changeOutfit(game, gear, plan, null, carry);
  return true;
}

export function applyLoadout(game, loadout) {
  const plan = inspectLoadout(game, loadout);
  if (!game.player.alive || !plan.ready) return false;
  changeOutfit(game, loadout.gear, plan, plan.blessings);
  game.bus.emit('prayer');
  game.bus.emit('sfx', 'interact:equip');
  return true;
}
