import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game/world.js';
import { townPortrait } from '../src/render/sprites.js';
import { NPCS } from '../src/data/npcs.js';
import { OBJECTS } from '../src/data/objects.js';
import { TOWN_RAIDS } from '../src/data/townRaids.js';
import { OVERSEAS_BOARDS } from '../src/data/overseasQuests.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { PORT_EXTRAS, PORT_RESOURCES } from '../src/data/portResources.js';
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
    const local = PORT_RESOURCES.filter(r => r.country === country);
    assert.equal(local.length, 10);
    assert.deepEqual(local.filter(r => !PORT_EXTRAS.includes(r)).map(r => r.node.skill).sort(), ['foraging', 'hunter', 'mining', 'woodcutting']);
    for (const { id, country: origin, drop, node } of PORT_RESOURCES) {
      const nodes = world.objects.filter(o => o.objId === id);
      if (country !== origin) {
        assert.equal(nodes.length, 0, id + ' belongs to ' + origin);
        continue;
      }
      assert.ok(nodes.length >= 3, id + ' has several gathering sites');
      const def = nodes[0].def;
      if (PORT_EXTRAS.some(r => r.id === id)) assert.equal(nodes.length, 8, id);
      assert.equal(def.catches?.[0].level ?? def.level, resourceLevel(node.level ?? 1));
      assert.equal(def.catches?.[0].id ?? (def.type === 'hunt' ? def.gives[0].id : def.gives), drop);
      assert.ok(nodes.some(o => Math.min(distance(o.x + 1, o.y), distance(o.x - 1, o.y),
        distance(o.x, o.y + 1), distance(o.x, o.y - 1)) < Infinity), id + ' can be reached');
    }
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
      const giver = data.npcSpawns.find(s => near(s) && s.opts?.overseasTown === id && !s.wander);
      assert.equal(giver.npcId, id + '_guide');
      assert.equal(NPCS[giver.npcId].name, OVERSEAS_BOARDS[id].giver);
      for (const role of ['guide', 'shop', 'hawker']) {
        const resident = id + '_' + role;
        assert.ok(data.npcSpawns.some(s => near(s) && s.npcId === resident));
        assert.equal(NPCS[resident].shop, { shop: 'general', hawker: 'hawker' }[role]);
        assert.equal(townPortrait(resident).src, 'assets/creatures/townsfolk/' + resident + '.webp');
      }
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
