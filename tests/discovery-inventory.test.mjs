import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { Inventory } from '../src/game/inventory.js';
import { Discovery } from '../src/game/discovery.js';

test('pickups and removals update discoveries without rescanning the bag', () => {
  const bus = new EventBus(), inventory = new Inventory(bus);
  const discovery = new Discovery({ bus, inventory });
  const refresh = discovery.noteSlots.bind(discovery);
  let scans = 0;
  discovery.noteSlots = (slots) => { scans++; refresh(slots); };
  const events = [];
  bus.on('inventory', (payload) => events.push(payload));

  inventory.add('iron_ore', 2);
  inventory.remove('iron_ore');
  inventory.removeAt(0);
  assert.equal(discovery.hasItem('iron_ore'), true);
  assert.equal(inventory.hold(), true);
  inventory.add('gold_ore');
  inventory.add('gold_ore');
  inventory.add('runite_ore');
  inventory.add('coins');
  assert.equal(discovery.hasItem('gold_ore'), false);
  inventory.release();

  assert.deepEqual([...discovery.items].sort(), ['gold_ore', 'iron_ore', 'runite_ore']);
  assert.equal(scans, 0);
  // Taking one ore off the existing stack names its slot, so the bag can
  // patch that one count (#1093); the rest ask for a full redraw.
  assert.deepEqual(events, [undefined, 0, undefined, undefined]);
});

test('a rolled back pickup, bag load and manual refresh use the final slots', () => {
  const bus = new EventBus(), inventory = new Inventory(bus);
  const discovery = new Discovery({ bus, inventory });
  inventory.hold();
  inventory.add('gold_ore');
  inventory.remove('gold_ore');
  inventory.add('iron_ore');
  inventory.release();
  assert.deepEqual([...discovery.items], ['iron_ore']);

  inventory.load([{ id: 'runite_ore', qty: 1 }]);
  assert.equal(discovery.hasItem('runite_ore'), true);
  inventory.slots[1] = { id: 'gold_ore', qty: 1 };
  bus.emit('inventory');
  assert.equal(discovery.hasItem('gold_ore'), true);
});
