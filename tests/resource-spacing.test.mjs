import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EventBus } from '../src/core/events.js';
import { reachableFrom, spawnDanger } from '../src/data/gatheringLayout.js';
import { buildWorld, TERRAIN } from '../src/data/world.js';
import { geographicWorld } from '../src/data/worldlayout.js';
import { Game } from '../src/game/game.js';
import { readResumeTask } from '../src/game/resumetask.js';
import { spaceGatheringNodes } from '../src/game/resourceSpacing.js';
import { World } from '../src/game/world.js';

const coords = ({ x, y }) => ({ x, y });
const distance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const sides = [[0, -1], [-1, 0], [1, 0], [0, 1]];

test('generated land nodes get wider gaps while named sites and old work bookmarks keep their locations', () => {
  const width = 18, height = 18;
  const terrain = new Uint8Array(width * height).fill(TERRAIN.GRASS);
  terrain[2 * width + 2] = TERRAIN.WATER;
  const world = new World(new EventBus());
  world.build({ width, height, terrain, spawnPoint: { x: 1, y: 5 }, respawnPoint: { x: 1, y: 5 },
    towns: [], zones: [], npcSpawns: [],
    groves: [{ x0: 12, y0: 3, x1: 15, y1: 6 }],
    objects: [
      { objId: 'tree', x: 8, y: 5, canSpace: true }, { objId: 'copper_rock', x: 8, y: 6 },
      { objId: 'tree', x: 14, y: 4, canSpace: true }, { objId: 'tree', x: 14, y: 5 },
      { objId: 'oak', x: 11, y: 9, gatheringOrigin: { x: 8, y: 3 }, canSpace: true },
      { objId: 'farm_patch', x: 4, y: 8 }, { objId: 'fishing_spot', x: 2, y: 2 },
    ],
  });
  const before = world.objects.slice();
  const [tree, rock] = before;
  const origin = coords(tree);
  assert.ok(distance(tree, rock) < 3);
  assert.equal(world.objectsIn(8, 5, 8, 5)[0], tree);
  spaceGatheringNodes(world, []);
  assert.equal(world.objects.length, before.length);
  assert.ok(distance(tree, rock) >= 3);
  assert.equal(world.objectAt(tree.x, tree.y), tree);
  assert.equal(world.objectAt(origin.x, origin.y), null);
  assert.equal(world.isBlocked(origin.x, origin.y), false);
  assert.deepEqual(world.objectsIn(8, 5, 8, 5), []);
  assert.deepEqual(readResumeTask({ world }, { kind: 'work', ...origin, id: 'tree' }), { kind: 'work', ...coords(tree), id: 'tree' });
  assert.equal(world.gatheringNodeAtOrigin(8, 3), before[4]);
  assert.equal(world.objectAt(14, 4), before[2]);
  assert.equal(world.objectAt(4, 8), before[5]);
  assert.equal(world.objectAt(2, 2), before[6]);
});

test('both playable layouts space existing woods without losing their region, bookmarks or safe standing tiles', () => {
  for (const layout of ['legacy', 'singapore']) {
    const game = new Game({ layout });
    const { world } = game;
    const original = layout === 'singapore' ? geographicWorld(buildWorld()) : buildWorld();
    const origins = [world.spawnPoint, ...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
    const w = world.width;
    const danger = spawnDanger(w, world.mapHeight, world.npcSpawns);
    const route = reachableFrom(w, world.mapHeight, origins,
      (i) => !world.baseBlocked[i] && !danger[i] && !world.zoneAt(i % w, Math.floor(i / w))?.wilderness,
      (a, b) => world.stepOk(a % w, Math.floor(a / w), b % w, Math.floor(b / w)));
    let spaced = 0;
    for (const from of original.objects.filter((o) => o.canSpace && !o.miningOrigin && !o.gatheringOrigin && !world.objectAt(o.x, o.y))) {
      const node = world.gatheringNodeAtOrigin(from.x, from.y);
      if (node?.def.type !== 'tree') continue;
      assert.equal(node.objId, from.objId);
      assert.equal(world.zoneAt(node.x, node.y), world.zoneAt(from.x, from.y));
      assert.equal(world.objectAt(node.x, node.y), node);
      assert.ok(distance(from, node) <= 3);
      assert.ok(sides.some(([dx, dy]) => route[world.idx(node.x + dx, node.y + dy)]), `${layout} ${node.objId} at ${node.x},${node.y}`);
      spaced++;
    }
    assert.ok(spaced >= 10, `${layout} spaces at least ten generated trees`);
  }
});
