import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game/world.js';
import { NPCS } from '../src/data/npcs.js';
import { OBJECTS } from '../src/data/objects.js';
import { TOWN_RAIDS } from '../src/data/townRaids.js';
import { OVERSEAS_BOARDS } from '../src/data/overseasQuests.js';
import { buildOverseasWorld } from '../src/data/overseasWorld.js';
import malaysia from '../src/data/travelMalaysia.js';
import indonesia from '../src/data/travelIndonesia.js';

// Use real landmark collision. Crossing an ocean on a UI route alone should
// not be sufficient for a town to pass this reachability test.
function walkingDistance(world) {
  const { x, y } = world.spawnPoint;
  assert.ok(!world.isBlocked(x, y));
  const distance = new Map([[world.idx(x, y), 0]]);
  const queue = [[x, y]];
  for (const [x, y] of queue) {
    for (const [tx, ty] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const key = world.idx(tx, ty);
      if (world.isBlocked(tx, ty) || distance.has(key)) continue;
      distance.set(key, distance.get(world.idx(x, y)) + 1);
      queue.push([tx, ty]);
    }
  }
  return (x, y) => distance.get(world.idx(x, y)) ?? Infinity;
}

for (const [country, chart] of [['Malaysia', malaysia], ['Indonesia', indonesia]]) {
  test(country + ' has walkable towns, open-world bosses and accessible quest objectives', () => {
    const data = buildOverseasWorld(country, chart);
    const world = new World();
    world.build(data);
    assert.equal(world.country, country);
    assert.equal(world.stations.length, 0);
    assert.deepEqual(world.towns.map(t => t.id), TOWN_RAIDS.filter(t => t.country === country).map(t => t.id));
    const distance = walkingDistance(world);
    for (const o of world.objects) {
      assert.ok(OBJECTS[o.objId], o.objId);
      if (o.def.type === 'fishing') {
        assert.ok(Object.prototype.propertyIsEnumerable.call(OBJECTS, o.objId), o.objId);
        assert.ok(o.def.water && o.def.catches.length > 1);
        assert.notEqual(o.def.name, OBJECTS[o.objId].name);
      }
    }
    for (const s of data.npcSpawns) {
      assert.ok(NPCS[s.npcId], s.npcId);
      assert.ok(Number.isFinite(distance(s.x, s.y)), s.npcId + ' at ' + s.x + ', ' + s.y);
    }
    for (const { id, x, y } of world.towns) {
      assert.ok(Number.isFinite(distance(x, y)), id);
      const near = at => Math.max(Math.abs(at.x - x), Math.abs(at.y - y)) <= 22;
      assert.ok(world.landmarks.some(o => near(o) && o.overseasTown === id));
      assert.ok(world.objects.some(o => near(o) && o.def.type === 'fishing' && o.def.level === 1));
      assert.ok(data.npcSpawns.some(s => near(s) && s.opts?.overseasTown === id && !s.wander));
      assert.ok(data.npcSpawns.some(s => near(s) && NPCS[s.npcId].boss));
      for (const { tasks } of OVERSEAS_BOARDS[id].quests) {
        for (const { kind, target } of tasks) {
          if (kind === 'hunt') assert.ok(data.npcSpawns.some(s => near(s) && s.npcId === target), target);
          else assert.ok(world.objects.some(o => near(o) && o.objId === target &&
            Math.min(distance(o.x + 1, o.y), distance(o.x - 1, o.y), distance(o.x, o.y + 1), distance(o.x, o.y - 1)) < Infinity), target);
        }
      }
    }
  });
}
