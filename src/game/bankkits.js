import { ITEMS } from '../data/items.js';

export const BANK_KIT_LIMIT = 8;
export const KIT_ITEM_LIMIT = 12;

export function readBankKit(value) {
  const name = typeof value?.name === 'string' ? value.name.trim().slice(0, 40) : '';
  if (!name || !Array.isArray(value.items)) return null;
  const items = new Map();
  for (const item of value.items.slice(0, KIT_ITEM_LIMIT)) {
    const { id, qty } = item || {};
    if (typeof id !== 'string' || !Object.hasOwn(ITEMS, id) || !Number.isSafeInteger(qty) || qty < 1 || items.has(id)) continue;
    items.set(id, { id, qty });
  }
  return items.size ? { name, items: [...items.values()] } : null;
}

export function readBankKits(value) {
  const kits = Array.isArray(value) ? value.slice(0, BANK_KIT_LIMIT).map(readBankKit).filter(Boolean) : [];
  return kits.filter((kit, index) => kits.findIndex((other) => other.name.toLowerCase() === kit.name.toLowerCase()) === index);
}

/** Withdraw only the shortfall. Existing bag supplies, including quality
 *  variants, count towards the target and excess is left in the bag. */
export function restockKit(game, kit) {
  let moved = 0;
  const missing = [];
  const held = game.inventory.hold();
  try {
    for (const { id, qty } of kit.items) {
      const before = game.inventory.count(id);
      const take = Math.min(qty - before, game.bank.count(id));
      if (take > 0) game.withdraw(id, take);
      const after = game.inventory.count(id);
      moved += after - before;
      if (after < qty) missing.push({ id, qty: qty - after });
    }
  } finally {
    if (held) game.inventory.release();
  }
  if (moved) game.saveSoon = true;
  return { moved, missing };
}
