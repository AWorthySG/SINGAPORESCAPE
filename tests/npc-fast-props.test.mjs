import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setFlagsFromString } from 'node:v8';
import { NPC } from '../src/game/npc.js';
import { NpcIndex } from '../src/game/npcindex.js';

// V8 can say whether an object still has fast (shape-based) properties. This
// test file runs in its own process, so turning the flag on here is local.
let hasFastProperties = null;
try {
  setFlagsFromString('--allow-natives-syntax');
  hasFastProperties = new Function('o', 'return %HasFastProperties(o)');
  hasFastProperties({});
} catch { hasFastProperties = null; }

const foe = (x, y = 40) => new NPC('goblin', x, y, 0, { aggressive: false });

test('watched NPCs keep one fast shape through moves, deaths, targets, allies and summons', () => {
  const p = {}, npcs = Array.from({ length: 60 }, (_, i) => foe(20 + i, 30 + (i % 7)));
  // The index compacts the list it is given, so keep this one for reference.
  const index = new NpcIndex([...npcs]).sync();
  for (let round = 0; round < 40; round++) {
    for (const [i, n] of npcs.entries()) {
      n.x += round & 1 ? -1 : 1;
      n.y += i % 3 === 0 ? 1 : 0;
      n.target = (round + i) % 4 ? null : p;
    }
    npcs[round % npcs.length].alive = round % 2 === 0;
  }
  npcs[3].ally = true; npcs[4].temporary = true; npcs[4].die();
  index.removeDeadTemporaries();
  npcs[5].die(); npcs[5].respawn();
  const live = index.sync().roster;
  assert.equal(live.length, npcs.length - 1, 'the dead summon left the roster');
  for (const n of live) {
    // The index points at a record; it never puts accessors on the NPC itself.
    assert.equal(Object.getOwnPropertyDescriptor(n, 'x'), undefined);
    assert.equal(Object.getOwnPropertyDescriptor(n, 'alive'), undefined);
    assert.equal(n._indexRecord, index.records.get(n));
    if (hasFastProperties) assert.ok(hasFastProperties(n), `${n.npcId} at ${n.x},${n.y} stays in fast mode`);
  }
  assert.equal(npcs[4]._indexRecord, null, 'a removed summon is no longer watched');
  assert.deepEqual(index.alliedNpcs(), [npcs[3]]);
});

test('an NPC whose own field hides an accessor is read live instead of watched', () => {
  const a = foe(40), odd = foe(41);
  Object.defineProperty(odd, 'x', { value: 41, writable: true, enumerable: true, configurable: true });
  const index = new NpcIndex([a, odd]).sync();
  assert.equal(odd._indexRecord, null);
  assert.ok(index.foreign.some((record) => record.npc === odd));
  odd.x = 200;
  assert.equal(index.nearest(200, 40, (n) => n.alive), odd);
  assert.deepEqual(index.around(40, 40, 5), [a, odd], 'stand-ins are always candidates; callers check live coordinates');
});
