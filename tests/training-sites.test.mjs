import test from 'node:test';
import assert from 'node:assert/strict';

import { reachableFrom } from '../src/data/gatheringLayout.js';
import { SKILLS } from '../src/data/skills.js';
import { buildWorld, TERRAIN } from '../src/data/world.js';
import { OBJECTS } from '../src/data/objects.js';
import { fishingWaterAt } from '../src/data/fishspots.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { jobKey, nextJob } from '../src/game/autoprocess.js';
import { Game } from '../src/game/game.js';
import { EDGE } from '../src/game/relief.js';
import { readResumeTask } from '../src/game/resumetask.js';
import { resolveRecipe } from '../src/game/skilling.js';

const SITES = {
  simpoh_tree: ['MacRitchie Reservoir'],
  nyatoh_tree: ['Jurong Forest'],
  shale_rock: ['Kranji Farmlands'],
  quartzite_rock: ['Gardens by the Bay'],
  changi_village_dig: ['Changi Coast'],
  mandai_kiln_dig: ['Mandai Rainforest'],
};
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const LIFE_SKILLS = new Set(SKILLS.filter((s) => s.group !== 'combat' && !s.hidden).map((s) => s.id));

function adjacent(world, { x, y }) {
  return SIDES.map(([dx, dy]) => ({ x: x + dx, y: y + dy })).filter((p) => world.inBounds(p.x, p.y));
}

function accessibleTiles(world) {
  const { width, mapHeight, cliffEdges, baseBlocked } = world;
  const origins = [world.spawnPoint, world.respawnPoint, ...world.stations,
    ...world.ferryLinks.flatMap(({ from, to }) => [from, to])].filter(Boolean);
  const starts = origins.flatMap((p) => world.isBlocked(p.x, p.y) ? adjacent(world, p) : [p]);
  return reachableFrom(width, mapHeight, starts, (i) => !baseBlocked[i], (from, to) => {
    const delta = to - from;
    const edge = delta === 1 ? EDGE.E : delta === -1 ? EDGE.W : delta === width ? EDGE.S : EDGE.N;
    return !(cliffEdges?.[from] & edge);
  });
}

for (const layout of ['legacy', 'singapore']) {
  test(`${layout} life-skill nodes have a walkable approach and new sites are spaced out`, () => {
    const game = new Game({ layout }), { world } = game;
    const reach = accessibleTiles(world);
    const counts = new Map();
    for (const obj of world.objects) {
      const { x, y, objId, def } = obj;
      if (y >= world.mapHeight || !LIFE_SKILLS.has(def.skill) || !def.verb || world.zoneAt(x, y)?.instance) continue;
      const onWater = world.terrainAt(x, y) === TERRAIN.WATER;
      const banks = adjacent(world, obj).filter((p) => reach[world.idx(p.x, p.y)]);
      assert.ok(banks.length || reach[world.idx(x, y)], `${objId} at ${x},${y} can be approached`);
      if (def.type === 'fishing') assert.ok(onWater && banks.length, `${objId} has water and a bank`);
      if (['tree', 'rock', 'dig', 'forage'].includes(def.type) && !def.waterRoots) assert.ok(!onWater, `${objId} sits on land`);

      if (!Object.hasOwn(SITES, objId)) continue;
      counts.set(objId, (counts.get(objId) || 0) + 1);
      assert.ok(SITES[objId].includes(world.zoneAt(x, y)?.name), `${objId} belongs in this region`);
      assert.ok(banks.length >= (onWater ? 1 : 2), `${objId} has room to work`);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const near = world.objectAt(x + dx, y + dy);
        if (!near || near === obj) continue;
        assert.ok(Math.max(Math.abs(dx), Math.abs(dy)) > 1, `${objId} has space around it`);
        assert.ok(!near.def.skill || near.def.skill === def.skill, `${objId} is separate from ${near.objId}`);
      }
    }
    for (const id of Object.keys(SITES)) {
      const count = counts.get(id);
      if (OBJECTS[id].depleteChance === 0) assert.ok(count >= 1 && count <= 5, id);
      else assert.ok(count >= 5, `${id} has at least five spots`);
    }

    if (layout === 'legacy') {
      const moved = buildWorld().objects.filter((o) => OBJECTS[o.objId].type === 'fishing'
        && !world.objectAt(o.x, o.y));
      assert.ok(moved.length >= 4);
      for (const o of moved) {
        const task = readResumeTask(game, { kind: 'work', id: o.objId, x: o.x, y: o.y });
        assert.equal(world.objectAt(task?.x, task?.y)?.def?.type, 'fishing');
        assert.equal(task.id, fishingWaterAt(world, task.x, task.y));
      }
    }
  });
}

test('Fletching uses each available wood for shafts and earns XP for both runs', () => {
  const game = new Game({ layout: 'legacy' });
  game.skills.xp.fletching = xpForLevel(resourceLevel(70));   // (tier 70 on the life skill scale)
  for (const id of ['knife', 'nyatoh_logs', 'simpoh_logs']) game.inventory.add(id, 1);
  const before = game.skills.xp.fletching;
  const first = nextJob(game, 'fletching');
  assert.deepEqual(first?.recipe.inputs, [['nyatoh_logs', 1]]);
  resolveRecipe(game, { ...first, tally: {} });
  assert.equal(game.inventory.count('arrow_shaft'), 58);
  assert.equal(game.inventory.count('nyatoh_logs'), 0);
  assert.ok(game.skills.xp.fletching > before);
  const after = game.skills.xp.fletching;

  const second = nextJob(game, 'fletching', new Set([jobKey(first)]));
  assert.deepEqual(second?.recipe.inputs, [['simpoh_logs', 1]]);
  resolveRecipe(game, { ...second, tally: {} });
  assert.equal(game.inventory.count('arrow_shaft'), 82);
  assert.equal(game.inventory.count('simpoh_logs'), 0);
  assert.ok(game.skills.xp.fletching > after);
});
