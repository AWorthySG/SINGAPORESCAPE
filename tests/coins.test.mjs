// The coin purse (src/game/economy.js, src/data/economy.js): the Pasar malam,
// restoring the kampong's landmarks, the fortune teller and the tinker,
// Thieving's coin perks, and the save. Thieving's parity and its lead in coins
// an hour are in tests/thieving-parity.test.mjs.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { saveGame, loadGame, clearSave } from '../src/game/save.js';
import { SAVE_KEY } from '../src/config.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { ITEMS } from '../src/data/items.js';
import { SHOPS } from '../src/data/shops.js';
import {
  MARKET_GOODS, COLLECTOR_PIECES, BACK_LANE_LEVEL, COLLECTOR_LEVEL, LANDMARKS, SILVER_MAX, MARKET_OFF_MAX, REROLL_BASE, REROLL_STEP, REPAIR_MIN,
} from '../src/data/economy.js';
import { marketDay, silverTongue, marketDiscount, marketSlotsAt, coinNotes, thievingPerks } from '../src/game/economy.js';
import { thievingXpMult, thiefCoinsPerXp } from '../src/game/thieving.js';
import { SKILL_GUIDES, recipesFor } from '../src/game/skillguide.js';
import { QB_ACTIONS } from '../src/game/quickbar.js';
import { searchCommands } from '../src/game/cmdindex.js';
import { whatNext } from '../src/game/whatnext.js';
import { hasIcon } from '../src/render/icons.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame(day = '2026-11-30') {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseClass('rogue');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];
  g.todayKey = () => day;
  g.checkAchievements = () => {};   // (achievement coins would muddle the sums)
  return g;
}
const setLevel = (g, skill, lvl) => { g.skills.xp[skill] = xpForLevel(lvl); };
const emptyPurse = (g) => { g.inventory.remove('coins', g.inventory.count('coins')); g.bank.take('coins', g.bank.count('coins')); };

test('coins are paid from the pack first, then the bank, and never more than you hold', () => {
  const g = newGame(), e = g.economy;
  emptyPurse(g);
  g.inventory.add('coins', 300); g.bank.deposit('coins', 1000);
  assert.equal(e.coins(), 1300);
  assert.ok(e.pay(500));
  assert.equal(g.inventory.count('coins'), 0);
  assert.equal(g.bank.count('coins'), 800);
  assert.equal(e.pay(801), false);
  assert.equal(e.coins(), 800, 'a payment you can\'t cover takes nothing');
  assert.equal(e.spent, 500);
});

test('the Pasar malam: the same goods all day, new ones tomorrow, the back lane and the collector by Thieving level', () => {
  const g = newGame(), e = g.economy;
  setLevel(g, 'thieving', 1);
  const a = e.stock().map((s) => s.id), b = e.stock().map((s) => s.id);
  assert.deepEqual(a, b, 'the same all day');
  const days = new Set(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map((d) => marketDay(d).order.map((x) => x.id).join()));
  assert.ok(days.size > 1, 'the order turns over day by day');
  const plain = e.stock().filter((s) => !s.lane);
  assert.equal(plain.length, marketSlotsAt(1));
  assert.ok(plain.every((s) => s.open));
  assert.ok(e.stock().filter((s) => s.lane).every((s) => !s.open), 'the back lane and the collector are shut to a new thief');
  setLevel(g, 'thieving', BACK_LANE_LEVEL);
  assert.ok(e.stock().filter((s) => s.lane && !s.collector).every((s) => s.open), 'the back lane opens');
  assert.ok(!e.stock().find((s) => s.collector).open);
  setLevel(g, 'thieving', COLLECTOR_LEVEL);
  const piece = e.stock().find((s) => s.collector);
  assert.ok(piece.open && COLLECTOR_PIECES.some((p) => p.id === piece.id));
  assert.ok(e.stock().filter((s) => !s.lane).length > plain.length, 'more stalls with Back-lane contacts');
  // Discount: Back-lane contacts.
  const good = e.stock().find((s) => !s.lane);
  assert.equal(good.price, Math.round(MARKET_GOODS.find((m) => m.id === good.id).price * (1 - marketDiscount(COLLECTOR_LEVEL) / 100)));
  // Every good is a real item with art; none is a skill's raw material (that would be XP bought with coins).
  const inputs = new Set(Object.keys(SKILL_GUIDES).flatMap((sk) => recipesFor(sk).flatMap((r) => r.inputs.map((i) => i.id))));
  for (const m of [...MARKET_GOODS, ...COLLECTOR_PIECES]) {
    assert.ok(ITEMS[m.id] && hasIcon(m.id), `${m.id} is an item with art`);
    assert.ok(!inputs.has(m.id), `${m.id} isn't a recipe's input`);
  }
});

test('buying: the day\'s limit, the coins, and a fresh limit tomorrow', () => {
  let g = newGame('2026-11-30'), e = g.economy;
  setLevel(g, 'thieving', 500);
  emptyPurse(g);
  const s = e.stock().find((x) => !x.lane && x.limit > 1);
  assert.equal(e.buy(s.id, 1), 0, 'no coins, no sale');
  g.bank.deposit('coins', s.price * (s.limit + 5));
  const have = g.inventory.count(s.id);
  assert.equal(e.buy(s.id, s.limit + 5), s.limit, 'no more than the day\'s limit');
  assert.equal(g.inventory.count(s.id), have + s.limit);
  assert.equal(e.coins(), s.price * 5);
  assert.equal(e.buy(s.id, 1), 0, 'sold out');
  g.todayKey = () => '2026-12-01';
  const t = e.stock().find((x) => x.id === s.id);
  if (t) assert.equal(t.left, t.limit, 'a new day, a new limit');
  assert.equal(Object.keys(e.bought).length, 0);
});

test('restoring the kampong: donations add up, a landmark restored gives its title and perk, then the next opens', () => {
  const g = newGame(), e = g.economy;
  emptyPurse(g);
  const [first, second] = LANDMARKS;
  g.inventory.add('coins', Math.floor(first.cost / 2));
  assert.equal(e.donate(), Math.floor(first.cost / 2));
  assert.equal(e.restored(first.id), false);
  assert.equal(e.nextLandmark(), first);
  g.bank.deposit('coins', first.cost * 10);
  const before = e.coins();
  e.donate();
  assert.equal(before - e.coins(), first.cost - Math.floor(first.cost / 2), 'never more than it still needs');
  assert.ok(e.restored(first.id));
  assert.equal(e.titleText(), first.title, 'the first title is worn straight away');
  assert.equal(e.nextLandmark(), second);
  assert.equal(e.perks().sell, first.perk.sell || 0);
  // Wearing: only a restored landmark's title.
  assert.equal(e.setTitle(second.id), false);
  assert.ok(e.setTitle(null));
  assert.equal(e.titleText(), null);
  assert.ok(e.setTitle(first.id));
  // All ten: every perk adds up, and a donation after that takes nothing.
  for (const l of LANDMARKS) e.donated[l.id] = l.cost;
  const p = e.perks();
  assert.equal(p.sell, LANDMARKS.reduce((t, l) => t + (l.perk.sell || 0), 0));
  assert.equal(e.nextLandmark(), null);
  const c = e.coins();
  assert.equal(e.donate(), 0);
  assert.equal(e.coins(), c);
});

test('better prices: Silver tongue and the landmarks, but a shop never pays more than it asks', () => {
  const g = newGame(), e = g.economy;
  setLevel(g, 'thieving', 1);
  const id = 'raw_shark', sell0 = g.shopUnitPrice('general', id, 'sell'), buy0 = g.shopUnitPrice('general', id, 'buy');
  setLevel(g, 'thieving', 500);
  assert.equal(silverTongue(500), SILVER_MAX);
  assert.ok(g.shopUnitPrice('general', id, 'sell') > sell0, 'Silver tongue pays more');
  for (const l of LANDMARKS) e.donated[l.id] = l.cost;
  assert.ok(g.shopUnitPrice('general', id, 'buy') < buy0, 'the landmarks bring prices down');
  for (const [sid, s] of Object.entries(SHOPS)) {
    for (const st of s.stock || []) {
      if (!ITEMS[st.id]) continue;
      assert.ok(g.shopUnitPrice(sid, st.id, 'sell') <= g.shopUnitPrice(sid, st.id, 'buy'), `${sid} ${st.id}: no coin loop`);
    }
  }
});

test('the fortune teller rerolls an enchant offer for coins, dearer each time that day', () => {
  const g = newGame(), e = g.economy;
  emptyPurse(g);
  const id = 'rune_scimitar';
  const first = e.rerollPrice(id);
  assert.equal(first, Math.max(REROLL_BASE, ITEMS[id].value * 5));
  assert.equal(e.rerollEnchant(id), null, 'no coins, no reroll');
  g.bank.deposit('coins', first * 10);
  g.enchantOffers(id);
  const offers = e.rerollEnchant(id);
  assert.equal(offers.length, 3);
  assert.equal(g.enchantOffers(id), offers, 'the new offer is the one on show');
  assert.equal(e.rerollPrice(id), Math.round(first * REROLL_STEP));
  assert.equal(e.rerollPrice(id, 'off'), first, 'the off-hand copy counts on its own');
  g.todayKey = () => '2026-12-01';
  assert.equal(e.rerollPrice(id), first, 'a new day, the first price again');
});

test('the tinker mends a worn gadget for coins, more the more it is worn', () => {
  const g = newGame(), e = g.economy;
  emptyPurse(g);
  const id = Object.keys(ITEMS).find((k) => ITEMS[k].gadget && g.tinkering.wears(k));
  g.inventory.add(id, 1);
  assert.equal(e.worn().length, 0, 'as good as new');
  const uses = g.tinkering.usesLeft(id);
  g.tinkering.wear[id] = Math.floor(uses / 2);
  const half = e.repairPrice(id);
  g.tinkering.wear[id] = 0;
  const all = e.repairPrice(id);
  assert.ok(all >= half && all >= REPAIR_MIN);
  assert.equal(e.repairGadget(id), false);
  g.bank.deposit('coins', all);
  assert.ok(e.repairGadget(id));
  assert.equal(g.tinkering.usesLeft(id), uses);
  assert.equal(e.coins(), 0);
});

test('Light fingers: a theft turns up coins in proportion to its XP; a catch never knocks you out', () => {
  const g = newGame();
  const top = resourceLevel(99);   // tier 99 on the 30,000-level life skill scale
  setLevel(g, 'thieving', top);
  const stall = g.world.objects.find((o) => o.objId === 'stall_goldsmith');
  const c0 = g.inventory.count('coins'), x0 = g.skills.xp.thieving;
  const xp = g.skills.xpAtLevel('thieving', stall.def.xp * thievingXpMult(top));   // (at 99: the theft levels you up)
  const random = Math.random;
  const rolls = [0, 0.999];   // got away with it; the loot roll's last entry (a diamond), not coins
  Math.random = () => (rolls.length ? rolls.shift() : 0.5);
  try { g.stealFromStall(stall); } finally { Math.random = random; }
  const purse = g.inventory.count('coins') - c0;
  assert.equal(purse, Math.round(xp * thiefCoinsPerXp(top)));
  assert.ok(g.skills.xp.thieving - x0 >= xp * 0.999);
  // Caught at 1 HP: stunned, not knocked out.
  const g2 = newGame();
  const food = g2.world.objects.find((o) => o.objId === 'stall_food');
  g2.player.hp = 1;
  Math.random = () => 0.999;
  try { g2.stealFromStall(food); } finally { Math.random = random; }
  assert.ok(g2.player.alive && g2.player.hp === 1 && g2.playerStun > 0);
  // Its perks read as the skill guide shows them.
  const perks = thievingPerks(99);
  assert.deepEqual(perks.map((p) => p.id), ['light', 'silver', 'lane']);
  assert.ok(silverTongue(500) === SILVER_MAX && marketDiscount(500) === MARKET_OFF_MAX);
});

test('the purse is in the quick bar and search, For you and What next', () => {
  const g = newGame();
  assert.ok(QB_ACTIONS['win:purse']);
  assert.ok(searchCommands(g, 'pasar malam').some((r) => r.id === 'win:purse'));
  assert.ok(searchCommands(g, 'coin purse').some((r) => r.id === 'win:purse'));
  emptyPurse(g);
  assert.ok(coinNotes(g).some((n) => n.tab === 'kampong' && /Saving for/.test(n.text)));
  g.bank.deposit('coins', LANDMARKS[0].cost);
  assert.ok(coinNotes(g).some((n) => n.tab === 'kampong' && /restore/.test(n.text)));
  g.jobClass ||= 'rogue';
  const goals = whatNext(g);
  assert.ok(goals.length <= 3);
  assert.ok(g.economy.goal().ready);
});

test('saves keep the landmarks, the title and the day\'s purchases; older saves and odd values load safely', () => {
  const g = newGame(), e = g.economy;
  e.donated[LANDMARKS[0].id] = LANDMARKS[0].cost;
  e.donated[LANDMARKS[1].id] = 1234;
  e.title = LANDMARKS[0].id;
  e.day = '2026-11-30'; e.bought = { refine_scroll: 2 }; e.rerolls = { rune_scimitar: 1 }; e.spent = 999;
  assert.ok(saveGame(g));
  const raw = localStorage.getItem(SAVE_KEY);
  const g2 = new Game(); g2.ui = new Proxy({}, { get: () => () => {} });
  assert.ok(loadGame(g2).ok !== false);
  assert.deepEqual(g2.economy.serialize(), e.serialize());
  // An older save: no economy at all.
  const old = JSON.parse(raw); delete old.economy;
  localStorage.setItem(SAVE_KEY, JSON.stringify(old));
  const g3 = new Game(); g3.ui = new Proxy({}, { get: () => () => {} });
  loadGame(g3);
  assert.deepEqual(g3.economy.donated, {});
  assert.equal(g3.economy.title, null);
  // Odd values are dropped.
  g3.economy.load({ donated: { nowhere: 5, kampong_well: 'lots', surau_lamps: -3 }, title: 'surau_lamps', day: 7, bought: { x: 1 }, spent: Infinity });
  assert.deepEqual(g3.economy.donated, {});
  assert.equal(g3.economy.title, null);
  assert.deepEqual(g3.economy.bought, {});
  assert.equal(g3.economy.spent, 0);
});
