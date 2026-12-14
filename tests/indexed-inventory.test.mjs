import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { Inventory } from '../src/game/inventory.js';

test('stack lookups, production and gathering ignore unrelated slots after indexing', () => {
  const bag = new Inventory();
  const rows = Array.from({ length: 2000 }, () => ({ id: 'bones', qty: 1 }));
  rows.push({ id: 'logs', qty: 100 }, { id: 'iron_ore', qty: 3 }, null, null, null, null);
  let reads = 0;
  bag.slots = new Proxy(rows, {
    get(target, key) {
      if (typeof key === 'string' && Number(key) < 2000) reads++;
      return target[key];
    },
  });
  assert.equal(bag.firstEmpty(), 2002);
  reads = 0;
  bag.hold();
  for (let i = 0; i < 50; i++) {
    bag.journal();
    bag.remove('logs');
    bag.add('iron_ore');
    assert.equal(bag.endJournal().get('logs').at, 2000);
  }
  bag.release();
  const before = bag.trackCounts();
  bag.add('gold_ore', 2);
  assert.deepEqual([...bag.counts(before)], [['gold_ore', 2]]);
  bag.endTracking();
  assert.equal(bag.has('logs', 50), true);
  assert.equal(bag.countQ('iron_ore', null), 53);
  assert.equal(bag.count('coins'), 0);
  assert.equal(reads, 0);
});

test('quality order and the first affected slot survive split stacks and hole reuse', () => {
  const bag = new Inventory(null, 4), id = 'bronze_sword';
  bag.maxStackOf = () => 3;
  bag.add(id, 2, 'epic');
  bag.add(id, 5);
  bag.add(id, 2, 'fine');
  assert.equal(bag.size, 8);
  bag.journal();
  assert.deepEqual(bag.take(id, 4), [{ q: null, n: 4 }]);
  assert.deepEqual(bag.endJournal().get(id), { n: -4, at: 0 });
  assert.equal(bag.firstEmpty(), 1);
  bag.add(id, 4);
  assert.deepEqual(bag.slots.slice(1, 3), [{ id, qty: 2 }, { id, qty: 3 }]);
  assert.equal(bag.removeAt(1), 1);
  assert.equal(bag.countQ(id, null), 4);
  assert.deepEqual(bag.take(id, 5), [{ q: null, n: 4 }, { q: 'fine', n: 1 }]);
  assert.deepEqual(bag.qualities(id), ['fine', 'epic', 'epic']);
  assert.equal(bag.remove(id, 2, 'epic'), 2);
  assert.equal(bag.firstEmpty(), 0);
  bag.removeAt(3);
  assert.equal(bag.size, 4);
});

test('direct edits, reordering and detached saves preserve live counts and positions', () => {
  const bag = new Inventory();
  bag.add('logs', 4);
  const held = bag.slotAt(0);
  const save = structuredClone(bag.serialize());
  held.qty++;
  held.q = 'fine';
  assert.equal(bag.countQ('logs', 'fine'), 5);
  held.id = 'bronze_sword';
  assert.equal(bag.count('logs'), 0);
  assert.equal(bag.countQ('bronze_sword', 'fine'), 5);
  bag.slots[1] = { id: 'bones', qty: 3 };
  assert.equal(bag.count('bones'), 3);
  bag.slots.reverse();
  assert.equal(bag.firstEmpty(), 0);
  bag.swap(0, bag.size - 1);
  assert.equal(bag.slotAt(0), held);
  bag.slots.splice(0, 1);
  assert.equal(bag.has('bronze_sword'), false);
  bag.slots = [{ id: 'logs', qty: 8 }, null, { id: 'logs', qty: 3 }];
  assert.equal(bag.count('logs'), 11);
  bag.sort();
  assert.equal(bag.firstEmpty(), 1);
  bag.clear();
  assert.equal(bag.count('logs'), 0);
  bag.load(save);
  assert.deepEqual(bag.serialize(), save);
  assert.equal(bag.countQ('logs', null), 4);
});

test('nested gathers keep original quantities, bag tie order and rollback semantics', () => {
  const bus = new EventBus(), bag = new Inventory(bus);
  bag.add('bones', 2);
  bag.add('logs', 8);
  bag.add('iron_ore', 3);
  const calls = [];
  bus.on('inventory', (_, added) => calls.push([added, bag.count('logs')]));
  assert.ok(bag.hold());
  const tick = bag.trackCounts();
  bag.add('iron_ore');
  const cast = bag.trackCounts();
  bag.add('iron_ore');
  bag.add('logs');
  assert.deepEqual([...bag.counts(cast)], [['logs', 9], ['iron_ore', 5]]);
  assert.equal(cast.get('iron_ore'), 4);
  bag.endTracking();
  bag.add('gold_ore');
  bag.remove('gold_ore');
  bag.add('logs');
  assert.equal(tick.get('iron_ore'), 3);
  assert.equal(tick.get('logs'), 8);
  assert.deepEqual([...bag.counts(tick)], [['logs', 10], ['iron_ore', 5]]);
  bag.endTracking();
  bag.release();
  assert.deepEqual(calls, [[undefined, 10]]);
  assert.deepEqual([...bag.counts()], [['bones', 2], ['logs', 10], ['iron_ore', 5]]);
});
