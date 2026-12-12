import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Bank } from '../src/game/bank.js';
import { Inventory } from '../src/game/inventory.js';
import { Economy } from '../src/game/economy.js';
import { OrchidHouse } from '../src/game/orchids.js';
import { Songbirds } from '../src/game/songbirds.js';
import { openCoinPurse } from '../src/ui/economyui.js';
import { openOrchids } from '../src/ui/orchidui.js';
import { openSongbirds } from '../src/ui/songbirdui.js';

function vendors(level = 150) {
  const bus = { emit() {} };
  const g = {
    bus, inventory: new Inventory(bus), bank: new Bank(bus), msg() {},
    skills: { level: () => level }, todayKey: () => '2026-11-30',
  };
  g.economy = new Economy(g);
  g.orchids = new OrchidHouse(g);
  g.songbirds = new Songbirds(g);
  return g;
}

test('the keeper gives every fledgling its own cage and training record', () => {
  const g = vendors(60), b = g.songbirds;
  g.bank.deposit('coins', 90000);
  assert.equal(b.keeperLimit('zebra_dove'), 0, 'only coins in the pack count');
  g.inventory.add('coins', 20000);
  assert.equal(b.keeperLimit('white_rumped_shama'), 0);
  assert.equal(b.buy('white_rumped_shama', 1), false);
  assert.equal(b.keeperLimit('zebra_dove'), 4);
  assert.ok(b.buy('zebra_dove', 3));
  assert.equal(b.birds.length, 3);
  assert.equal(b.keeperLimit('zebra_dove'), 1);
  assert.equal(b.buy('zebra_dove', 2), false);
  const single = b.buy('zebra_dove');
  assert.equal(single, b.birds[3]);
  assert.equal(new Set(b.birds.map((bird) => bird.uid)).size, 4);
  assert.equal(g.inventory.count('coins'), 19200);
});

test('the nursery supplies registered hybrids in exact amounts from pack coins', () => {
  const g = vendors(), h = g.orchids, id = 'kopi_blush', price = h.nurseryPrice(id);
  g.inventory.add('coins', price * 18);
  g.bank.deposit('coins', price * 10);
  assert.equal(h.buySeedlings(id, 13), false);
  h.registry[id] = 1;
  assert.equal(h.nurseryLimit(id), 18);
  assert.equal(h.buySeedlings(id, 13), true);
  assert.equal(h.nurseryLimit(id), 5);
  assert.equal(h.buySeedlings(id, 6), false);
  assert.equal(g.inventory.count('kopi_blush_seedling'), 13);
  assert.equal(g.inventory.count('coins'), price * 5);
  assert.equal(g.bank.count('coins'), price * 10);
});

test('night market custom orders are exact, quick buys still fill up to the limit', () => {
  const g = vendors(), e = g.economy;
  const { id, price, limit } = e.stock().find((s) => !s.lane && s.limit >= 6);
  g.inventory.add('coins', price);
  g.bank.deposit('coins', price * 4);
  assert.equal(e.marketLimit(id, price), 5);
  assert.equal(e.buy(id, 6, price), 0);
  assert.equal(e.buy(id, 3, price), 3);
  assert.equal(g.inventory.count('coins'), 0);
  assert.equal(g.bank.count('coins'), price * 2);
  assert.equal(e.buy(id, 10), 2);
  g.inventory.add('coins', price * limit);
  assert.equal(e.marketLimit(id, price), limit - 5);
  assert.equal(e.buy(id, limit, price), 0);
  assert.equal(e.buy(id, limit), limit - 5);
  assert.equal(g.inventory.count(id), limit);
  assert.equal(e.spent, limit * price);
  assert.equal(e.marketLimit(id, price), 0);
});

test('the night market checks the current offer, price and unlock at confirmation', () => {
  const g = vendors(), e = g.economy;
  g.inventory.add('coins', 100000000);
  const ward = e.stock().find((s) => s.id === 'upgrade_ward');
  const last = e.stock().filter((s) => !s.lane).at(-1);
  assert.equal(e.marketLimit(ward.id, ward.price), 2);
  g.skills.level = () => 200;
  assert.equal(e.marketLimit(ward.id, ward.price), 0, 'discount changed');
  assert.equal(e.buy(ward.id, 2, ward.price), 0);
  g.skills.level = () => 1;
  const locked = e.stock().find((s) => s.id === ward.id);
  assert.equal(e.marketLimit(locked.id, locked.price), 0);
  assert.equal(e.buy(locked.id, 1, locked.price), 0);
  assert.equal(e.marketLimit(last.id, last.price), 0);
  assert.equal(e.buy(last.id, 1, last.price), 0, 'the extra stall is gone');
  assert.equal(e.coins(), 100000000);
  assert.deepEqual(e.bought, {});
});

test('invalid quantities and overflowing stacks leave goods and coins untouched', () => {
  const g = vendors(), h = g.orchids, e = g.economy;
  const s = e.stock().find((good) => !good.lane && good.limit > 1);
  g.inventory.add('coins', 50000000);
  h.registry.kopi_blush = 1;
  for (const n of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '2', null]) {
    assert.equal(h.buySeedlings('kopi_blush', n), false);
    assert.equal(g.songbirds.buy('zebra_dove', n), false);
    assert.equal(e.buy(s.id, n, s.price), 0);
  }
  g.inventory.add('kopi_blush_seedling', Number.MAX_SAFE_INTEGER - 1);
  assert.equal(h.nurseryLimit('kopi_blush'), 1);
  assert.equal(h.buySeedlings('kopi_blush', 2), false);
  g.inventory.add(s.id, Number.MAX_SAFE_INTEGER);
  assert.equal(e.marketLimit(s.id, s.price), 0);
  assert.equal(e.buy(s.id, 1, s.price), 0);
  assert.equal(g.songbirds.birds.length, 0);
  assert.equal(g.inventory.count('coins'), 50000000);
});

test('vendor cards retain quick buys and offer Custom only for repeatable stock', () => {
  const game = vendors(), body = {};
  const ui = { game, openModal(title, render) { this.modal = { title, render }; render(body); } };
  game.inventory.add('coins', 100000000);
  openSongbirds(ui, 'keeper');
  assert.match(body.innerHTML, /data-buy="zebra_dove">Buy</);
  assert.match(body.innerHTML, /data-custom="zebra_dove">Custom</);
  game.orchids.registry.kopi_blush = 1;
  openOrchids(ui, 'botanic', 'nursery');
  assert.match(body.innerHTML, /data-buy="kopi_blush" data-n="10">Buy 10</);
  assert.match(body.innerHTML, /data-custom="kopi_blush">Custom</);
  openCoinPurse(ui, 'market');
  assert.match(body.innerHTML, /data-buy="upgrade_ward" data-n="2">Buy 2</);
  assert.match(body.innerHTML, /data-custom="upgrade_ward" data-price="\d+">Custom</);
  for (const s of game.economy.stock().filter((s) => s.limit === 1)) {
    assert.ok(!body.innerHTML.includes(`data-custom="${s.id}"`));
  }
});
