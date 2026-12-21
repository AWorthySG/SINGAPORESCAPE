// Both the posting form and the account API quote the same recipes.
// Only straightforward single-output workshop jobs can enter escrow.
import { ITEMS } from '../data/items.js';
import { SMELT, SMITH } from '../data/smithing.js';
import { COOKING } from '../data/cooking.js';
import { CRAFT } from '../data/crafting.js';
import { exchangeStock, normaliseOffer, transferable } from './characterExchange.js';

export const PASAR_DISTRICTS = ['Chinatown', 'Kampong Glam', 'Marina Bay', 'Ang Mo Kio', 'Jurong East', 'Tampines'];
export const DISTRICT_SPECIALTIES = {
  Chinatown: 'Jewellery and charms',
  'Kampong Glam': 'Clothing and armour',
  'Marina Bay': 'Fishing and seafood',
  'Ang Mo Kio': 'Food and potions',
  'Jurong East': 'Metalwork and tools',
  Tampines: 'Gathering supplies',
};
export function featuredBoard(id) {
  const item = ITEMS[id], slot = item.equip?.slot;
  if (['ring', 'neck', 'amulet'].includes(slot) || /_charm$/.test(id)) return 'Chinatown';
  if (/^raw_|_rod$|lure|bait/.test(id) || item.tags?.includes('raw')) return 'Marina Bay';
  if (item.heal || item.potion) return 'Ang Mo Kio';
  if (item.tool || slot === 'weapon' || /_bar$|_ore$/.test(id)) return 'Jurong East';
  return slot ? 'Kampong Glam' : 'Tampines';
}
export const LOT_LIMIT = 1000000;
export const JOB_LIMIT = 500;
export const PRICE_LIMIT = 1000000000;
export const POST_LIMIT = 20;
export const jobDuration = qty => 6000 + qty * 600;
export const marketItem = id => id !== 'coins' && transferable(id);

let jobs;
export function jobRecipes() {
  if (jobs) return jobs;
  jobs = new Map();
  const add = (skill, recipe, inputs) => {
    const { result, level } = recipe;
    if (!marketItem(result) || jobs.has(result) || !Number.isInteger(level) || level < 1 ||
        recipe.upgrade || recipe.successChance || (recipe.qty ?? 1) !== 1 ||
        !Array.isArray(inputs) || !inputs.length || inputs.length > 4 ||
        !inputs.every(({ id, qty }) => id !== result && marketItem(id) && !ITEMS[id].equip &&
          Number.isSafeInteger(qty) && qty > 0 && qty < 100000) ||
        new Set(inputs.map(i => i.id)).size !== inputs.length) return;
    jobs.set(result, { skill, level, inputs: inputs.map(({ id, qty }) => ({ id, qty })) });
  };
  for (const recipe of SMELT) add('smithing', recipe, recipe.inputs);
  for (const r of SMITH) add('smithing', r, [{ id: r.bar, qty: r.barCount }]);
  for (const [id, r] of Object.entries(COOKING)) {
    if (id.startsWith('raw_')) add('cooking', r, [{ id, qty: 1 }]);
  }
  for (const r of CRAFT) {
    // Restrict the public workshop to basic pottery and jewellery.
    if (/^(pot|jug|bowl|pie_dish|molten_glass|(?:gold|sapphire|emerald|ruby|diamond)_(?:ring|amulet))$/.test(r.result))
      add('crafting', r, r.inputs);
  }
  return jobs;
}

export const coins = qty => ({ id: 'coins', qty });
export const goods = (item, qty) => ({ id: item.item, qty, ...(item.q ? { q: item.q } : {}) });
export function deposit(order) {
  if (order.kind === 'job') return [
    ...order.recipe.inputs.map(({ id, qty }) => ({ id, qty: qty * order.qty })), coins(order.price),
  ];
  return [order.kind === 'sell' ? goods(order, order.qty) : coins(order.qty * order.price)];
}

// Prefer loose copies in the Bag and use bank stock to cover the rest.
// The preview shows the precise debits the player authorises.
export function debitRows(character, required) {
  const stock = exchangeStock(character), rows = [];
  for (const { id, qty, q } of required) {
    let left = qty;
    for (const row of stock) {
      if (row.id !== id || row.q !== q) continue;
      const take = Math.min(row.qty, left);
      rows.push({ ...row, qty: take });
      left -= take;
      if (!left) break;
    }
    if (left) throw new Error('Short of ' + left.toLocaleString('en-SG') + ' × ' + ITEMS[id].name + '. Check your Bag and bank.');
  }
  return normaliseOffer(rows);
}

const DAY = 86400000;
// Seven Singapore calendar days, including the current day. No recorded
// trades means no price, never an artificial drop to zero.
export function priceDays(sales, item, q, now) {
  const day = t => Math.floor((t + 8 * 3600000) / DAY);
  const start = day(now) - 6;
  const days = Array.from({ length: 7 }, (_, i) => ({ at: (start + i) * DAY, qty: 0, avg: null }));
  for (const [at, id, grade, qty, price] of sales) {
    const entry = days[day(at) - start];
    if (!entry || item !== id || (q || '') !== grade) continue;
    entry.avg = (entry.avg || 0) + (price - (entry.avg || 0)) * qty / (entry.qty + qty);
    entry.qty += qty;
  }
  return days;
}
