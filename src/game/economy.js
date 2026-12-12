// The coin purse: what coins are for (the data, prices and the reasoning behind
// them: src/data/economy.js). Game.economy holds one; the Coin purse window
// (src/ui/economyui.js) and the For you suggestions read it.
//
//  - The Pasar malam: the day's goods (a seeded pick, the same all day), each
//    with a day's limit, Thieving's back lane and collector's piece.
//  - Restore the kampong: donate coins towards the next landmark; a restored
//    one gives its title and its perk for good.
//  - The fortune teller: an enchant offer rerolled for coins.
//  - Thieving's Silver tongue and Back-lane contacts, and the landmarks' price
//    perks, which Game.priceFactor folds into every shop's prices.
// Coins are paid from the pack first, then the bank: a stack worth saving is
// usually banked. Saved as `economy` (every field optional on load).
import { getItem } from '../data/items.js';
import {
  MARKET_GOODS, COLLECTOR_PIECES, MARKET_SLOTS, BACK_LANE_LEVEL, COLLECTOR_LEVEL, SILVER_STEP, SILVER_MAX,
  MARKET_OFF_STEP, MARKET_OFF_MAX, LANDMARKS, LANDMARK_BY_ID, REROLL_BASE, REROLL_VALUE, REROLL_STEP, REPAIR_VALUE, REPAIR_MIN,
} from '../data/economy.js';
import { rollEnchantOffers } from './mastery.js';
import { seeded } from './bounty.js';
import { thiefCoinsPerXp } from './thieving.js';

const fmt = (n) => Math.round(n).toLocaleString('en-GB');
const thieving = (g) => g.skills?.level?.('thieving') || 1;

/** Silver tongue: percent more for what you sell, at Thieving `lvl`. */
export const silverTongue = (lvl) => Math.min(SILVER_MAX, Math.floor(lvl / SILVER_STEP));
/** Back-lane contacts: percent off the Pasar malam's prices, at Thieving `lvl`. */
export const marketDiscount = (lvl) => Math.min(MARKET_OFF_MAX, Math.floor(lvl / MARKET_OFF_STEP));
/** How many of the day's goods Thieving `lvl` shows (before the landmarks' extra stalls). */
export const marketSlotsAt = (lvl) => MARKET_SLOTS.reduce((n, [l, s]) => (lvl >= l ? s : n), MARKET_SLOTS[0][1]);

/** The day's goods: every good shuffled by the day (so the same all day, a
 *  new order tomorrow), and the collector's piece of the day. */
export function marketDay(day) {
  const rnd = seeded(`pasar:${day}`);
  const order = MARKET_GOODS.map((g) => ({ g, k: rnd() })).sort((a, b) => a.k - b.k).map((x) => x.g);
  const piece = COLLECTOR_PIECES[Math.floor(rnd() * COLLECTOR_PIECES.length)];
  return { order, piece };
}

export class Economy {
  constructor(game) {
    this.game = game;
    this.donated = {};      // landmark id -> coins given (restored once it reaches the cost)
    this.day = null;        // the market day the counts below are for
    this.bought = {};       // good id -> how many bought that day
    this.rerolls = {};      // enchant key -> coin rerolls that day
    this.title = null;      // the landmark whose title you wear
    this.spent = 0;         // coins spent here, ever (market, landmarks, fortune teller)
  }

  // ---------------- Paying ----------------
  /** Coins you hold: pack and bank. */
  coins() { const g = this.game; return g.inventory.count('coins') + (g.bank?.count('coins') || 0); }
  /** Take `n` coins, pack first then bank. False (nothing taken) if you hold fewer. */
  pay(n) {
    n = Math.round(n);
    if (!(n >= 0) || this.coins() < n) return false;
    const g = this.game, fromPack = Math.min(n, g.inventory.count('coins'));
    if (fromPack) g.inventory.remove('coins', fromPack);
    if (n > fromPack) g.bank.take('coins', n - fromPack);
    this.spent += n;
    g.saveSoon = true;
    return true;
  }
  _today() {
    const day = this.game.todayKey ? this.game.todayKey() : new Date().toISOString().slice(0, 10);
    if (this.day !== day) { this.day = day; this.bought = {}; this.rerolls = {}; }
    return day;
  }

  // ---------------- Landmarks and their perks ----------------
  restored(id) { const l = LANDMARK_BY_ID[id]; return !!l && (this.donated[id] || 0) >= l.cost; }
  restoredList() { return LANDMARKS.filter((l) => this.restored(l.id)); }
  /** The landmark donations go to now (null when all ten stand restored). */
  nextLandmark() { return LANDMARKS.find((l) => !this.restored(l.id)) || null; }
  /** The restored landmarks' perks added up: { sell, buy, slots, stock }. */
  perks() {
    const p = { sell: 0, buy: 0, slots: 0, stock: 0 };
    for (const l of this.restoredList()) for (const k of Object.keys(p)) p[k] += l.perk[k] || 0;
    return p;
  }
  /** Give `amount` coins (all you hold, at most what is still needed, by
   *  default) towards the next landmark. Returns the coins given. */
  donate(amount = Infinity) {
    const l = this.nextLandmark(), g = this.game;
    if (!l) { g.msg?.('Every landmark stands restored. The kampong thanks you.', 'system'); return 0; }
    const need = l.cost - (this.donated[l.id] || 0);
    const n = Math.floor(Math.min(need, amount, this.coins()));
    if (n <= 0) { g.msg?.(`You have no coins to give towards ${l.name.toLowerCase()}.`, 'system'); return 0; }
    this.pay(n);
    this.donated[l.id] = (this.donated[l.id] || 0) + n;
    if (this.restored(l.id)) {
      if (!this.title && !g.collection?.title && !g.learning?.title) this.title = l.id;   // wear your first one straight away
      g.msg?.(`${l.name} is restored! You earn the title "${l.title}".${perkText(l.perk) ? ` ${perkText(l.perk)}.` : ''}`, 'level');
      g.banner?.(`<span class="big">Restored!</span>${l.name} · title "${l.title}"`);
      if (g.player) g.spawnSparkle?.(g.player, '#ffd24a', 18);
      g.bus?.emit('sfx', 'level');
    } else g.msg?.(`You give ${fmt(n)} coins towards ${l.name.toLowerCase()} (${fmt(this.donated[l.id])} of ${fmt(l.cost)}).`, 'system');
    g.bus?.emit('economy');
    return n;
  }
  /** Titles earned here: [{ id, title }]. */
  titles() { return this.restoredList().map((l) => ({ id: l.id, title: l.title })); }
  /** Wear a landmark's title (or none). Wearing one takes off a Collection or Codex title. */
  setTitle(id) {
    if (id && !this.restored(id)) return false;
    const g = this.game;
    this.title = id || null;
    if (id) { g.collection?.setTitle?.(null); if (g.learning) g.learning.title = null; }
    g.bus?.emit('economy'); g.bus?.emit('collection');
    return true;
  }
  titleText() { return this.title && this.restored(this.title) ? LANDMARK_BY_ID[this.title].title : null; }

  // ---------------- Prices (Game.priceFactor) ----------------
  /** What shops pay for what you sell: Silver tongue and the landmarks' perk. */
  sellMult() { return 1 + (silverTongue(thieving(this.game)) + this.perks().sell) / 100; }
  /** What shops charge: the landmarks' perk. */
  buyMult() { return 1 - this.perks().buy / 100; }

  // ---------------- The Pasar malam ----------------
  /** How many of the day's ordinary goods are on show. */
  slots() { return marketSlotsAt(thieving(this.game)) + this.perks().slots; }
  /** A good's price for you now (Back-lane contacts off). */
  price(good) { return Math.max(1, Math.round(good.price * (1 - marketDiscount(thieving(this.game)) / 100))); }
  /** A good's day limit for you now (the landmarks' extra stock on top). */
  limit(good) { return good.collector ? 1 : Math.round(good.qty * (1 + this.perks().stock / 100)); }
  /** Today's stall: [{ id, price, limit, left, lane, collector, open, need }]:
   *  the day's ordinary goods (as many as slots() shows), then the back lane's
   *  and the collector's piece, locked below their Thieving level. */
  stock() {
    const day = this._today(), lvl = thieving(this.game);
    const { order, piece } = marketDay(day);
    const out = [...order.filter((g) => !g.lane).slice(0, this.slots()).map((g) => ({ ...g, open: true, need: 0 })),
      ...order.filter((g) => g.lane).map((g) => ({ ...g, open: lvl >= BACK_LANE_LEVEL, need: BACK_LANE_LEVEL }))];
    out.push({ ...piece, qty: 1, collector: true, lane: true, open: lvl >= COLLECTOR_LEVEL, need: COLLECTOR_LEVEL, note: 'The collector\'s piece of the day' });
    return out.map((g) => ({ ...g, price: this.price(g), limit: this.limit(g), left: Math.max(0, this.limit(g) - (this.bought[g.id] || 0)) }));
  }
  marketAvailable(s) {
    if (!s?.open) return 0;
    const bag = this.game.inventory, room = Number.MAX_SAFE_INTEGER - bag.count(s.id);
    const n = Math.max(0, Math.min(s.left, room, Math.floor(this.coins() / s.price)));
    return Math.min(n, bag.canAdd(s.id, n));
  }
  /** A custom order stays tied to the displayed good and price. The day's
   *  offerings, discount, unlocked lanes or coins may change while typing. */
  marketLimit(id, price) {
    const s = this.stock().find((x) => x.id === id);
    return s?.price === price ? this.marketAvailable(s) : 0;
  }
  /** Quick buys take up to n. A confirmed custom order is all or nothing. */
  buy(id, n = 1, quotedPrice) {
    if (!Number.isSafeInteger(n) || n < 1) return 0;
    const g = this.game, s = this.stock().find((x) => x.id === id);
    if (!s) { g.msg?.('That isn\'t on the stall today.', 'system'); return 0; }
    if (!s.open) { g.msg?.(`The back lane only deals with thieves of level ${s.need} or more.`, 'system'); return 0; }
    const k = Math.min(n, this.marketAvailable(s));
    if (quotedPrice !== undefined && (quotedPrice !== s.price || k !== n)) return 0;
    if (!k && s.left && this.coins() >= s.price) { g.msg?.('Your inventory is full.', 'system'); return 0; }
    if (k <= 0) { g.msg?.(s.left ? `You need ${fmt(s.price)} coins for that.` : 'That has sold out for today. New stock tomorrow!', 'system'); return 0; }
    // Reserve the stock before paying, as both bag and bank changes can
    // notify listeners synchronously.
    this.bought[id] = (this.bought[id] || 0) + k;
    const held = g.inventory.hold();
    try {
      if (!this.pay(k * s.price)) { this.bought[id] -= k; return 0; }
      g.inventory.add(id, k);
    } finally { if (held) g.inventory.release(); }
    g.msg?.(`You buy ${k > 1 ? `${fmt(k)} x ` : ''}${getItem(id).name} at the Pasar malam for ${fmt(k * s.price)} coins.`, 'system');
    g.bus?.emit('sfx', 'interact:buy');
    g.bus?.emit('economy');
    return k;
  }

  // ---------------- The fortune teller ----------------
  _rerollKey(id, copy) { return copy === 'off' ? `${id}#off` : id; }
  /** What the next coin reroll of this piece's enchant offer costs today. */
  rerollPrice(id, copy = 'main') {
    this._today();
    const base = Math.max(REROLL_BASE, (getItem(id).value || 0) * REROLL_VALUE);
    return Math.round(base * REROLL_STEP ** (this.rerolls[this._rerollKey(id, copy)] || 0));
  }
  /** Swap the piece's enchant offer for three new lines, for coins (as a ward does). */
  rerollEnchant(id, copy = 'main') {
    const g = this.game;
    if (!getItem(id).equip?.bonuses) return null;
    const cost = this.rerollPrice(id, copy);
    if (!this.pay(cost)) { g.msg?.(`The fortune teller wants ${fmt(cost)} coins to read this one again.`, 'system'); return null; }
    const key = this._rerollKey(id, copy);
    this.rerolls[key] = (this.rerolls[key] || 0) + 1;
    g._enchantOffers ||= {};
    g._enchantOffers[key] = rollEnchantOffers(id);
    g.msg?.(`The fortune teller shuffles her cards (${fmt(cost)} coins): three new enchantments on offer.`, 'system');
    g.bus?.emit('economy');
    return g._enchantOffers[key];
  }

  // ---------------- The tinker's service ----------------
  /** Gadgets in your pack that wear and aren't as good as new: [{ id, left, uses, price }]. */
  worn() {
    const t = this.game.tinkering;
    if (!t?.carried) return [];
    return t.carried().filter((g) => g.wears && g.left < g.grade.uses).map((g) => ({ id: g.id, left: g.left, uses: g.grade.uses, price: this.repairPrice(g.id) }));
  }
  /** What mending gadget `id` costs now: more the more worn it is. */
  repairPrice(id) {
    const t = this.game.tinkering, it = getItem(id);
    const uses = it.gadget ? t.usesLeft(id) : 0, full = t.carried?.().find((g) => g.id === id)?.grade.uses || uses || 1;
    const share = Math.max(0, 1 - uses / full);
    return Math.max(REPAIR_MIN, Math.round((it.value || 0) * REPAIR_VALUE * share));
  }
  /** Mend gadget `id` to as good as new, for coins. True when done. */
  repairGadget(id) {
    const g = this.game, w = this.worn().find((x) => x.id === id);
    if (!w) { g.msg?.('That gadget needs no mending.', 'system'); return false; }
    if (!this.pay(w.price)) { g.msg?.(`The tinker wants ${fmt(w.price)} coins to mend that.`, 'system'); return false; }
    delete g.tinkering.wear[id];
    g.msg?.(`The tinker mends your ${getItem(id).name.toLowerCase()} for ${fmt(w.price)} coins: good as new.`, 'system');
    g.bus?.emit('economy');
    return true;
  }

  // ---------------- For you ----------------
  /** The next thing worth saving for, for the For you list: { text, cost, have } or null. */
  goal() {
    const l = this.nextLandmark();
    if (!l) return null;
    const have = this.coins(), left = l.cost - (this.donated[l.id] || 0);
    return { id: l.id, name: l.name, left, have, ready: have >= left,
      text: have >= left ? `You can restore ${l.name.toLowerCase()} now (${fmt(left)} coins).` : `Saving for ${l.name.toLowerCase()}: ${fmt(left - have)} more coins.` };
  }

  serialize() {
    return { donated: this.donated, day: this.day, bought: this.bought, rerolls: this.rerolls, title: this.title, spent: this.spent };
  }
  /** Restore from a save; older saves have none, and anything odd is dropped. */
  load(d) {
    this.donated = {}; this.day = null; this.bought = {}; this.rerolls = {}; this.title = null; this.spent = 0;
    if (!d || typeof d !== 'object') return;
    const counts = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {})
      .filter(([k, v]) => ok(k) && typeof v === 'number' && v > 0 && Number.isFinite(v)).map(([k, v]) => [k, Math.floor(v)]));
    this.donated = counts(d.donated, (k) => !!LANDMARK_BY_ID[k]);
    if (typeof d.day === 'string') { this.day = d.day; this.bought = counts(d.bought, () => true); this.rerolls = counts(d.rerolls, () => true); }
    if (typeof d.title === 'string' && this.restored(d.title)) this.title = d.title;
    if (typeof d.spent === 'number' && d.spent > 0 && Number.isFinite(d.spent)) this.spent = Math.floor(d.spent);
  }
}

/** "Shops pay 2% more for what you sell" (empty for a title-only landmark). */
export function perkText(p = {}) {
  return [p.sell && `Shops pay ${p.sell}% more for what you sell`, p.buy && `Shops charge ${p.buy}% less`,
    p.slots && `${p.slots === 1 ? 'One more good' : `${p.slots} more goods`} at the Pasar malam each day`,
    p.stock && `${p.stock}% more of each good at the Pasar malam`].filter(Boolean).join('; ');
}

/** Thieving's coin perks at `lvl`, for the skill guide and the window: [{ name, text, next }]. */
export function thievingPerks(lvl) {
  const nextSilver = silverTongue(lvl) < SILVER_MAX ? (Math.floor(lvl / SILVER_STEP) + 1) * SILVER_STEP : null;
  const nextOff = marketDiscount(lvl) < MARKET_OFF_MAX ? (Math.floor(lvl / MARKET_OFF_STEP) + 1) * MARKET_OFF_STEP : null;
  const nextSlot = MARKET_SLOTS.find(([l]) => l > lvl);
  const per = thiefCoinsPerXp(lvl);
  return [
    { id: 'light', name: 'Light fingers', text: per > 0 ? `Every theft turns up about ${fmt(per * 1000)} coins for every 1,000 XP it pays (as well as its loot), so the best Thieving pays the best coins on the island.` : 'Every theft turns up coins as well as its loot.' },
    { id: 'silver', name: 'Silver tongue', text: `Shops pay ${silverTongue(lvl)}% more for what you sell.`, next: nextSilver && `${silverTongue(lvl) + 1}% at Thieving ${nextSilver}` },
    { id: 'lane', name: 'Back-lane contacts', text: `${marketDiscount(lvl)}% off at the Pasar malam, ${marketSlotsAt(lvl)} of its goods on show each day${lvl >= BACK_LANE_LEVEL ? ', and the back lane' : ''}${lvl >= COLLECTOR_LEVEL ? ' and its collector\'s piece' : ''}.`,
      next: [lvl < BACK_LANE_LEVEL && `the back lane at Thieving ${BACK_LANE_LEVEL}`, nextOff && `${marketDiscount(lvl) + 1}% off at ${nextOff}`,
        nextSlot && `${nextSlot[1]} goods at ${nextSlot[0]}`, lvl < COLLECTOR_LEVEL && `the collector's piece at ${COLLECTOR_LEVEL}`].filter(Boolean).join(', ') || null },
  ];
}

/** For you's "Coins worth saving": [{ text, tab (the purse's), go }]. */
export function coinNotes(game) {
  const e = game?.economy;
  if (!e) return [];
  const out = [];
  const goal = e.goal();
  if (goal) out.push({ text: goal.text, tab: 'kampong', go: goal.ready ? 'Restore' : 'See' });
  const can = e.stock().filter((s) => s.open && s.left > 0 && e.coins() >= s.price).length;
  out.push({ text: can ? `The Pasar malam has ${can} good${can === 1 ? '' : 's'} you can buy today.` : 'The Pasar malam\'s stock changes every day.', tab: 'market', go: 'Shop' });
  return out;
}
