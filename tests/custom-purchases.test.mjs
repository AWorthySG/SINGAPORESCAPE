import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshGame } from '../tools/balance/common.mjs';
import { buyTokenReward } from '../src/game/culling.js';

function shopGame() {
  const g = freshGame('archer');
  g.inventory.clear();
  return g;
}

test('a custom gear order uses the discounted unit price and updates the pack once', () => {
  const g = shopGame(), bag = g.inventory;
  const regular = g.shopUnitPrice('general', 'bronze_dagger', 'buy');
  g.karma = { good: 100, evil: 0 };
  const price = g.shopUnitPrice('general', 'bronze_dagger', 'buy');
  assert.ok(price < regular);
  bag.add('coins', price * 137 + 3);
  bag.add('bronze_dagger', 1, 'fine');
  const snapshots = [], sounds = [];
  g.bus.on('inventory', () => snapshots.push([bag.count('coins'), bag.countQ('bronze_dagger', null)]));
  g.bus.on('sfx', (sound) => sounds.push(sound));
  assert.equal(g.buyItem('general', 'bronze_dagger', 137), 137);
  assert.deepEqual(snapshots, [[3, 137]]);
  assert.equal(bag.countQ('bronze_dagger', 'fine'), 1);
  assert.deepEqual(sounds, ['interact:buy']);
});

test('ordinary purchases still default to one and stop at the coins in the pack', () => {
  const g = shopGame(), bag = g.inventory;
  const price = g.shopUnitPrice('general', 'bronze_arrow', 'buy');
  bag.add('coins', price * 24);
  g.bank.deposit('coins', 10000);
  const banked = g.bank.count('coins');
  assert.equal(g.buyItem('general', 'bronze_arrow'), 1);
  assert.equal(g.buyItem('general', 'bronze_arrow', 1234), 23);
  assert.equal(g.buyItem('general', 'bronze_arrow', 7), 0);
  assert.equal(bag.count('bronze_arrow'), 24);
  assert.equal(bag.count('coins'), 0);
  assert.equal(g.bank.count('coins'), banked);
});

test('Slayer rewards charge for whole bundles and log every copy of redeemed gear', () => {
  const g = shopGame();
  g.slayer.points = 120;
  let updates = 0, sounds = 0;
  g.bus.on('slayer', () => updates++);
  g.bus.on('sfx', (sound) => { if (sound === 'interact:buy') sounds++; });
  assert.equal(g.buySlayerReward('slayer_ring', 3), true);
  assert.equal(g.inventory.count('slayer_ring'), 3);
  assert.equal(g.collection.log.slayer.slayer_ring, 3);
  assert.equal(g.buySlayerReward('coins', 4), false);
  assert.equal(g.inventory.count('coins'), 0);
  assert.equal(g.slayer.points, 30);
  assert.equal(g.buySlayerReward('coins', 3), true);
  assert.equal(g.inventory.count('coins'), 15000);
  assert.equal(g.slayer.points, 0);
  assert.equal(updates, 2);
  assert.equal(sounds, 2);
});

test('Pest Control exchanges whole bundles in a single inventory update', () => {
  const g = shopGame(), bag = g.inventory;
  bag.add('pest_token', 8);
  const snapshots = [];
  let updates = 0;
  g.bus.on('inventory', () => snapshots.push([bag.count('pest_token'), bag.count('hunter_bait')]));
  g.bus.on('culling', () => updates++);
  assert.equal(buyTokenReward(g, 'hunter_bait', 3), true);
  assert.equal(buyTokenReward(g, 'hunter_bait', 2), false);
  assert.equal(buyTokenReward(g, 'hunter_bait'), true);
  assert.deepEqual(snapshots, [[2, 30], [0, 40]]);
  assert.equal(updates, 2);
});

test('invalid quantities and unsafe totals leave goods, payment and notifications untouched', () => {
  const g = shopGame(), bag = g.inventory;
  g.slayer.points = Number.MAX_SAFE_INTEGER;
  bag.add('pest_token', Number.MAX_SAFE_INTEGER);
  bag.add('coins', 1000);
  bag.add('bronze_arrow', Number.MAX_SAFE_INTEGER);
  const before = bag.serialize(), events = [];
  for (const event of ['inventory', 'sfx', 'slayer', 'culling']) g.bus.on(event, () => events.push(event));
  for (const n of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '7', null]) {
    assert.equal(g.buyItem('general', 'bronze_dagger', n), 0);
    assert.equal(g.buySlayerReward('nasi_lemak', n), false);
    assert.equal(buyTokenReward(g, 'hunter_bait', n), false);
  }
  assert.equal(g.buyItem('general', 'bronze_arrow', 1), 0);
  assert.equal(g.buySlayerReward('coins', Math.floor(Number.MAX_SAFE_INTEGER / 10)), false);
  assert.equal(buyTokenReward(g, 'kaya_toast', Number.MAX_SAFE_INTEGER), false);
  assert.equal(g.slayer.points, Number.MAX_SAFE_INTEGER);
  assert.deepEqual(bag.serialize(), before);
  assert.deepEqual(events, []);
});
