import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exchangeStock, normaliseOffer, settleExchange, transferable } from '../src/game/characterExchange.js';
import { Inventory } from '../src/game/inventory.js';
import { Bank } from '../src/game/bank.js';

const stack = (id, qty, q) => q ? { id, qty, q } : { id, qty };
const bag = (...args) => ({ source: 'bag', ...stack(...args) });
const bank = (...args) => ({ source: 'bank', ...stack(...args) });
const character = (inventory = [], bank = []) => ({ inventory, bank });

test('both sources, exact copy quality, split stacks, large coin payments and independent destinations', () => {
  const a = {
    ...character([stack('logs', 2), null, stack('logs', 7), stack('bronze_sword', 1)],
      [stack('bronze_sword', 3, 'epic'), stack('bronze_sword', 1, 'mythic')]),
    equipment: { weapon: 'bronze_sword', _mastery: { sword: 1500 } }, enchanting: { level: 2 },
  };
  const b = character([stack('coins', 3), stack('bronze_sword', 1, 'epic')], [stack('coins', 5_000_000_000)]);
  const before = structuredClone([a, b]);
  const [left, right] = settleExchange(a, [bag('logs', 8), bank('bronze_sword', 1, 'epic')],
    b, [bag('coins', 1), bank('coins', 4_000_000_000)], 'bank', 'bag');
  assert.deepEqual([a, b], before);
  assert.deepEqual(left.equipment, a.equipment);
  assert.deepEqual(left.enchanting, a.enchanting);
  assert.deepEqual(exchangeStock(left), [
    bag('logs', 1), bag('bronze_sword', 1), bank('bronze_sword', 2, 'epic'),
    bank('bronze_sword', 1, 'mythic'), bank('coins', 4_000_000_001),
  ]);
  assert.deepEqual(exchangeStock(right), [
    bag('coins', 2), bag('bronze_sword', 2, 'epic'), bag('logs', 8), bank('coins', 1_000_000_000),
  ]);
});

test('a gift defaults to the bank and never draws from equipment, other sources or other qualities', () => {
  const a = { ...character([stack('bronze_sword', 1, 'fine')]), equipment: { weapon: 'bronze_sword' } };
  const b = character();
  for (const line of [bag('bronze_sword', 1), bank('bronze_sword', 1, 'fine'), bag('bronze_sword', 2, 'fine')]) {
    assert.throws(() => settleExchange(a, [line], b, []));
  }
  const [from, to] = settleExchange(a, [bag('bronze_sword', 1, 'fine')], b, []);
  assert.deepEqual(from.equipment, a.equipment);
  assert.deepEqual(exchangeStock(from), []);
  assert.deepEqual(to.bank, [stack('bronze_sword', 1, 'fine')]);
  assert.throws(() => settleExchange(a, [], b, []));
  assert.throws(() => settleExchange(a, [bag('bronze_sword', 1, 'fine')], b, [], 'equipment'));
});

test('invalid amounts, unknown items, extra metadata, duplicate or excessive lines cannot alter the offer', () => {
  assert.equal(transferable('coins'), true);
  for (const id of ['constructor', '__proto__', 'missing_item', 'toString', '../logs']) assert.equal(transferable(id), false);
  for (const n of [0, -1, NaN, Infinity, '8', 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => normaliseOffer([bank('coins', n)]));
  }
  for (const line of [bag('coins', 1, 'mythic'), bag('bronze_sword', 1, 'rare'),
    bag('bronze_sword', 1, 'constructor'), { ...bank('logs', 3), bonus: 5 }, { ...bag('logs', 1), source: 'equipment' }]) {
    assert.throws(() => normaliseOffer([line]));
  }
  assert.deepEqual(normaliseOffer([{ ...bag('coins', 3), q: null }]), [bag('coins', 3)]);
  assert.throws(() => normaliseOffer([bag('coins', 1), bag('coins', 1)]));
  const qualities = [undefined, 'fine', 'superior', 'epic', 'legendary', 'mythic'];
  const dozen = qualities.flatMap(q => [bag('bronze_sword', 1, q), bank('bronze_sword', 1, q)]);
  assert.deepEqual(normaliseOffer(dozen), dozen);
  assert.throws(() => normaliseOffer([...dozen, bag('logs', 1)]));
});

test('neither new incoming stock nor an overflowing destination can fund an exchange', () => {
  const a = character([stack('coins', 2)]), b = character([], [stack('coins', Number.MAX_SAFE_INTEGER)]);
  const before = structuredClone([a, b]);
  assert.throws(() => settleExchange(a, [bag('coins', 1)], b, []));
  assert.throws(() => settleExchange(a, [bag('coins', 3)], b, [bank('coins', 1)], 'bag'));
  assert.throws(() => settleExchange(a, [bag('coins', 1)], character([stack('logs', -1)]), []));
  assert.throws(() => settleExchange(a, [bag('coins', 1)], character([], [{ ...stack('logs', 1), bound: true }]), []));
  assert.deepEqual([a, b], before);
});

test('picker and settlement both keep the active scroll, damaged lure, used kite and spent gadget', () => {
  const game = {
    inventory: new Inventory(), bank: new Bank(), clue: { item: 'clue_scroll_easy' }, lureWear: { grub: 36 },
    wau: { wear: { wau_daun: 1 } }, tinkering: { wear: { basic_ore_sorter: 0 } },
  };
  game.inventory.add('clue_scroll_easy', 1);
  game.inventory.add('soft_grub_lure', 2);
  game.bank.deposit('soft_grub_lure', 1);
  game.bank.deposit('wau_daun', 1);
  game.bank.deposit('basic_ore_sorter', 1);
  const save = { ...game, inventory: game.inventory.serialize(), bank: game.bank.serialize() };
  const extras = [bag('soft_grub_lure', 1), bank('soft_grub_lure', 1)];
  assert.deepEqual(exchangeStock(game), extras);
  assert.deepEqual(exchangeStock(save), extras);
  assert.throws(() => settleExchange(save, [bag('soft_grub_lure', 2)], character(), []));
  const [sender, recipient] = settleExchange(save, extras, character(), []);
  assert.equal(sender.inventory.find(s => s?.id === 'soft_grub_lure').qty, 1);
  assert.deepEqual(sender.lureWear, { grub: 36 });
  assert.deepEqual(recipient.bank, [stack('soft_grub_lure', 2)]);
});
