import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { reachableFrom } from '../src/data/gatheringLayout.js';
import { TERRAIN } from '../src/data/world.js';
import { compactGatheringNodes } from '../src/game/resourceSpacing.js';
import { readResumeTask } from '../src/game/resumetask.js';
import { World } from '../src/game/world.js';

const width = 40, height = 20;
function fixture(water, extras = {}) {
  const terrain = new Uint8Array(width * height).fill(TERRAIN.GRASS);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (water(x, y)) terrain[y * width + x] = TERRAIN.WATER;
  }
  const world = new World(new EventBus());
  world.build({ width, height, terrain, npcSpawns: [], objects: [], ...extras });
  return world;
}
function compact(world, danger = new Uint8Array(width * height)) {
  const starts = [{ x: 1, y: 1 }, { x: 1, y: 18 }, { x: 38, y: 18 }];
  const walk = (i) => !world.baseBlocked[i];
  const reach = reachableFrom(width, height, starts, walk);
  const safeReach = reachableFrom(width, height, starts, (i) => walk(i) && !danger[i]);
  compactGatheringNodes(world, { reach, safeReach, danger });
}

test('permanent gathering clusters share one usable spot while tiers, special nodes and finite sources remain', () => {
  const world = fixture((x, y) => y === 2, {
    zones: [{ x0: 0, x1: 16, y0: 0, y1: 19 }, { x0: 17, x1: 39, y0: 0, y1: 19 }],
    groves: [{ objId: 'essence_crystal', x0: 11, x1: 14, y0: 6, y1: 6, cx: 14, cy: 6, count: 2 }],
  });
  const fish = [4, 5, 6, 15, 18].map((x) => world.addObject('fishing_spot', x, 2));
  world.rememberGatheringOrigin(fish[0], { x: 3, y: 2 });
  const otherFish = world.addObject('rod_spot', 7, 2);
  const shoal = world.addObject('fishing_spot', 8, 2, { worldEvent: true });
  for (const x of [11, 12, 13]) world.addObject('shell_shallows', x, 2);
  for (const x of [5, 6]) world.addObject('kampong_ruins', x, 6);
  const lesson = world.addObject('kampong_ruins', 7, 6, { def: { ...world.objectAt(5, 6).def, name: 'Teaching trench' } });
  const crystal = world.addObject('essence_crystal', 11, 6);
  const retired = world.addObject('essence_crystal', 14, 6);
  world.rememberGatheringOrigin(retired, { x: 2, y: 10 });
  const finite = ['oak', 'iron_rock', 'bird_snare', 'coffee_garden', 'mint_verge', 'farm_patch'];
  for (const [i, id] of finite.entries()) for (const y of [12, 14]) world.addObject(id, 3 + i * 2, y);
  assert.equal(world.objectsIn(4, 2, 6, 2).length, 3); // populate the spatial index first
  compact(world);
  assert.deepEqual(world.objectsIn(4, 2, 6, 2), [fish[1]]);
  assert.equal(world.objectAt(4, 2), null);
  assert.equal(world.isBlocked(4, 2), true, 'water remains blocked');
  for (const o of [fish[3], fish[4], otherFish, shoal, lesson, crystal]) assert.equal(world.objectAt(o.x, o.y), o);
  const count = (id) => world.objects.filter((o) => o.objId === id).length;
  assert.equal(count('shell_shallows'), 1);
  assert.equal(count('kampong_ruins'), 2); // field site and teaching trench
  for (const id of finite) assert.equal(count(id), 2, id);
  for (const x of [3, 4, 5, 6]) {
    assert.deepEqual(readResumeTask({ world }, { kind: 'work', id: 'fishing_spot', x, y: 2 }),
      { kind: 'work', id: 'fishing_spot', x: 5, y: 2 });
  }
  assert.equal(world.isBlocked(14, 6), false, 'a retired crystal leaves open ground');
  assert.equal(world.gatheringNodeAtOrigin(2, 10), crystal);
  assert.equal(world.groves[0].cx, crystal.x);
  assert.equal(world.groves[0].count, 1);
});

test('nearby shores retain independent access on both sides of a strait and at a signed fishery', () => {
  const world = fixture((x) => x >= 9 && x <= 11, {
    resourceZones: [{ skill: 'fishing', x0: 8, x1: 9, y0: 9, y1: 12, cx: 8, cy: 9, count: 2 }],
  });
  const east = world.addObject('fishing_spot', 11, 10);
  const exposed = world.addObject('fishing_spot', 9, 10);
  const protectedSpot = world.addObject('fishing_spot', 9, 12);
  const danger = new Uint8Array(width * height);
  danger[world.idx(exposed.x, exposed.y)] = 1;
  compact(world, danger);
  assert.deepEqual(world.objects, [east, protectedSpot]);
  assert.equal(world.resourceZones[0].count, 1);
  assert.equal(world.gatheringNodeAtOrigin(9, 10), protectedSpot);
});
