import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TERRAIN } from '../src/data/world.js';
import { World } from '../src/game/world.js';

function island(world = new World()) {
  world.build({
    width: 10, height: 10, terrain: new Uint8Array(100).fill(TERRAIN.GRASS),
    spawnPoint: { x: 1, y: 1 }, respawnPoint: { x: 1, y: 1 }, npcSpawns: [], objects: [],
  });
  return world;
}

test('only spent nodes tick, in either assignment order, including instant regrowth', () => {
  const w = island();
  const tree = w.addObject('tree', 2, 3);
  const rock = w.addObject('copper_rock', 4, 3);
  const ready = w.addObject('oak', 6, 3);
  Object.defineProperty(ready, 'depleted', { get() { assert.fail('idle tree visited'); } });
  Object.defineProperty(ready, 'def', { get() { assert.fail('idle object inspected for fires'); } });
  tree.depleted = true;
  tree.respawnTimer = 2;
  rock.respawnTimer = 2;
  rock.depleted = true;
  w.tick();
  assert.equal(tree.respawnTimer, 1);
  assert.equal(rock.respawnTimer, 1);
  tree.depleted = false;
  tree.respawnTimer = 0;
  w.tick();
  assert.equal(rock.depleted, false);
  assert.equal(rock.respawnTimer, 0);
  assert.equal(tree.respawnTimer, 0);
  tree.depleted = true;
  w.tick();
  assert.equal(tree.depleted, true, 'zero is a stopped timer');
  tree.respawnTimer = 1;
  w.tick();
  assert.equal(tree.depleted, false);
});

test('removed and merged nodes stop counting down and a rebuilt world has its own timers', () => {
  const w = island();
  const old = w.addObject('tree', 2, 3, { depleted: true, respawnTimer: 3 });
  const moved = w.addObject('tree', 3, 3, { depleted: true, respawnTimer: 3 });
  const kept = w.addObject('tree', 4, 3, { depleted: true, respawnTimer: 3 });
  w.removeObject(old);
  old.depleted = true;
  w.mergeGatheringNodes(new Map([[moved, kept]]));
  w.moveGatheringNode(kept, 5, 3);
  w.tick();
  assert.deepEqual([old, moved, kept].map(o => o.respawnTimer), [3, 3, 2]);
  assert.equal(w.gatheringNodeAtOrigin(3, 3), kept);
  island(w);
  w.tick();
  assert.equal(kept.respawnTimer, 2);
});

test('fires expire together, extensions and hearths survive and ground loot still expires', () => {
  const w = island();
  const a = w.lightFire(1, 3), b = w.lightFire(2, 3);
  const fed = w.lightFire(3, 3), hearth = w.lightFire(4, 3);
  a.lifetime = b.lifetime = fed.lifetime = 2;
  hearth.lifetime = Infinity;
  const item = w.addGroundItem('coins', 3, 5, 3);
  item.timer = 2;
  w.tick();
  fed.lifetime++;
  w.tick();
  assert.equal(w.groundItems.length, 0);
  assert.equal(w.objectAt(1, 3), null);
  assert.equal(w.objectAt(2, 3), null);
  assert.equal(fed.lifetime, 1);
  assert.deepEqual(w.objects, [fed, hearth]);
  w.tick();
  assert.deepEqual(w.objects, [hearth]);
  assert.equal(hearth.lifetime, Infinity);
});
