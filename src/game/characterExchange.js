// Shared by the offer picker and the account API. Only inventory and bank
// stacks can change owners. Equipped gear, loaded rounds, mastery, refine
// records, enchant lines and glyphs live on the character and stay there.
import { ITEMS } from '../data/items.js';
import { TACKLE } from '../data/fishingWaters.js';
import { QUALITY_ORDER } from './loot.js';
import { Bank } from './bank.js';
import { Inventory } from './inventory.js';

export const EXCHANGE_LINES = 12;
const container = name => name === 'bank' || name === 'bag';
const key = ({ source, id, q }) => source + '/' + id + '/' + (q ?? '');
const amount = qty => Number.isSafeInteger(qty) && qty > 0;
const quality = (id, q) => q == null || (!!ITEMS[id]?.equip && QUALITY_ORDER.includes(q));

export function transferable(id) {
  if (typeof id !== 'string' || !/^[a-z0-9_]{1,96}$/.test(id) || !Object.hasOwn(ITEMS, id)) return false;
  const item = ITEMS[id];
  return !item.questBound && !item.bound && item.tradeable !== false && !item.tags?.includes('quest');
}

/** Keep the displayed order, reject ambiguous rows, and never coerce a
 *  missing or invalid quality into permission to take a better piece. */
export function normaliseOffer(rows) {
  if (!Array.isArray(rows) || rows.length > EXCHANGE_LINES) throw new Error('Offer up to 12 stacks at a time.');
  const seen = new Set(), result = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object' || Array.isArray(row) ||
        Object.keys(row).some(k => !['source', 'id', 'qty', 'q'].includes(k))) throw new Error('Review the items in this offer.');
    const { source, id, qty, q } = row;
    if (!container(source) || !transferable(id) || !quality(id, q)) throw new Error('Choose available Bag or bank items.');
    if (!amount(qty)) throw new Error('Enter a whole number greater than zero.');
    const k = key(row);
    if (seen.has(k)) throw new Error('Combine copies from the same stack into one line.');
    seen.add(k);
    result.push(q ? { source, id, qty, q } : { source, id, qty });
  }
  return result;
}

// Wear follows the first copy from the Bag into the bank. Spares are fresh.
// Reading a clue keeps its scroll in the Bag until the final dig.
function reservedCopies(character) {
  const ids = new Set();
  if (character.clue?.item) ids.add(character.clue.item);
  for (const [rig, left] of Object.entries(character.lureWear || {})) {
    if (left > 0 && Object.hasOwn(TACKLE, rig)) ids.add(TACKLE[rig].itemId);
  }
  for (const [id, flown] of Object.entries(character.wau?.wear || {})) if (flown > 0) ids.add(id);
  // Zero uses left is still a worn gadget that can be repaired.
  for (const id of Object.keys(character.tinkering?.wear || {})) ids.add(id);
  return ids;
}

/** Aggregate split stacks of the same quality within each source. Accept
 *  either a running game (picker) or the server's saved character. */
export function exchangeStock(character) {
  const bag = character.inventory?.slots ?? character.inventory;
  const bank = character.bank?.items ?? character.bank;
  const reserved = reservedCopies(character);
  const available = new Map();
  for (const [source, slots] of [['bag', bag], ['bank', bank]]) {
    if (!Array.isArray(slots)) continue;
    for (const s of slots) {
      if (!s || !transferable(s.id) || !amount(s.qty) || !quality(s.id, s.q)) continue;
      const { id, q } = s;
      const qty = s.qty - (reserved.delete(id) ? 1 : 0);
      if (!qty) continue;
      const k = key({ source, id, q });
      const prev = available.get(k);
      if (prev) prev.qty += qty;
      else available.set(k, q ? { source, id, qty, q } : { source, id, qty });
    }
  }
  return [...available.values()].filter(row => amount(row.qty));
}

function prepare(save, outgoing, destination) {
  if (!container(destination)) throw new Error('Choose Bag or bank for delivery.');
  if (!Array.isArray(save?.inventory) || !Array.isArray(save.bank)) throw new Error('Sync both characters before trading.');
  const totals = new Map();
  const count = (id, qty) => {
    const total = (totals.get(id) ?? 0) + qty;
    if (!Number.isSafeInteger(total)) throw new Error('This quantity is too large to trade safely.');
    totals.set(id, total);
  };
  // Validate before using the normal game loaders. They deliberately repair
  // old saves, but an exchange must never silently discard an invalid stack.
  for (const slots of [save.inventory, save.bank]) for (const s of slots) {
    if (s === null && slots === save.inventory) continue;
    if (typeof s?.id !== 'string' || !Object.hasOwn(ITEMS, s.id) || !amount(s.qty) || !quality(s.id, s.q) ||
        Object.keys(s).some(k => !['id', 'qty', 'q'].includes(k))) {
      throw new Error('Refresh and sync both characters before trading.');
    }
    count(s.id, s.qty);
  }
  const stock = new Map(exchangeStock(save).map(row => [key(row), row.qty]));
  const bag = new Inventory(), bank = new Bank();
  // Copies preserve slot order and gaps, even on older split stacks.
  bag.slots = save.inventory.map(s => s && { ...s });
  bank.items = save.bank.map(s => ({ ...s }));
  for (const row of outgoing) {
    const { source, id, qty, q = null } = row;
    const unavailable = 'An offered stack has changed. Review both offers again.';
    if ((stock.get(key(row)) ?? 0) < qty) throw new Error(unavailable);
    const removed = source === 'bag' ? bag.remove(id, qty, q) : bank.withdraw(id, qty, q);
    if (removed !== qty) throw new Error(unavailable);
    count(id, -qty);
  }
  return incoming => {
    for (const { id, qty, q = null } of incoming) {
      count(id, qty);
      if (destination === 'bank') bank.deposit(id, qty, q);
      else if (bag.add(id, qty, q) !== qty) throw new Error('The Bag could not hold this delivery.');
    }
    return { ...save, inventory: bag.serialize(), bank: bank.serialize() };
  };
}

/** Debit both snapshots independently before either side can use incoming
 *  stock. The caller writes the pair with a two-revision atomic commit. */
export function settleExchange(saveA, rowsA, saveB, rowsB, destA = 'bank', destB = 'bank') {
  const a = normaliseOffer(rowsA), b = normaliseOffer(rowsB);
  if (!a.length && !b.length) throw new Error('Add at least one item or some coins.');
  if (saveA === saveB) throw new Error('Choose a different player.');
  const receiveA = prepare(saveA, a, destA);
  const receiveB = prepare(saveB, b, destB);
  return [receiveA(b), receiveB(a)];
}
