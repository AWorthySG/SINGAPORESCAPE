import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gatheringFits, keepsLane, reachableFrom, spawnDanger } from '../src/data/gatheringLayout.js';
import { ISLAND_GATHERING } from '../src/data/islandGathering.js';
import { TERRAIN } from '../src/data/terrain.js';
import { Game } from '../src/game/game.js';
import { installIslandGathering } from '../src/game/islandGatheringSites.js';
import { groveAt, resourceZoneAt } from '../src/game/resourcezones.js';
import { groveList } from '../src/game/skillguide.js';
import { gatheringTrip } from '../src/game/whatnext.js';

const SIDES = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const sources = ISLAND_GATHERING.flatMap(({ tree, rock }) => [[tree, 'grove'], [rock, 'quarry']]);

for (const layout of ['legacy', 'singapore']) {
  test(`${layout} has a reachable, named worksite for each island wood and mineral`, () => {
    const game = new Game({ layout }), { world } = game;
    game.start();
    game.chooseClass('ranger');
    const { width, mapHeight, baseBlocked } = world;
    const danger = spawnDanger(width, mapHeight, world.npcSpawns);
    const landings = [world.spawnPoint, ...world.stations, ...world.ferryLinks.flatMap(link => [link.from, link.to])];
    const direct = layout === 'legacy';
    const open = i => !baseBlocked[i];
    const reach = reachableFrom(width, mapHeight, direct ? [world.spawnPoint] : landings,
      i => open(i) && (direct || (!danger[i] && !world.zoneAt(i % width, Math.floor(i / width))?.wilderness)),
      (a, b) => world.stepOk(a % width, Math.floor(a / width), b % width, Math.floor(b / width)));
    const occupied = new Set([...landings, ...world.npcSpawns].map(p => world.idx(p.x, p.y)));
    for (const n of game.npcs) occupied.add(world.idx(n.spawnX, n.spawnY));

    assert.equal(new Set(sources.map(([id]) => id)).size, 20);
    for (const [objId, kind] of sources) {
      const areas = world.groves.filter(s => s.objId === objId);
      assert.equal(areas.length, 1, objId);
      const [area] = areas;
      assert.equal(area.kind, kind);
      assert.equal(groveList(game, kind).find(row => row.objId === objId)?.name, area.name);
      const nodes = world.objects.filter(o => o.objId === objId);
      assert.equal(nodes.length, area.count);
      assert.ok(nodes.length >= 6 && nodes.length <= 9, objId);
      for (const o of nodes) {
        const { x, y } = o, i = world.idx(x, y), zone = world.zoneAt(x, y);
        assert.equal(zone.name, area.region);
        assert.ok(gatheringFits(o.def, zone));
        assert.equal(groveAt(world, x, y), area);
        assert.equal(resourceZoneAt(world, x, y), null);
        assert.equal(world.objectAt(x, y), o);
        assert.ok(o.wasWalkable && !world.gatheringNodeAtOrigin(x, y));
        assert.ok(!occupied.has(i) && !danger[i] && !world.boardwalkAt(x, y));
        assert.ok([TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.SAND].includes(world.terrainAt(x, y)));
        assert.ok(nodes.every(p => p === o || Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) >= 2));
        assert.ok(keepsLane(x, y, width, open), objId);
        const steps = SIDES.filter(([dx, dy]) => {
          const j = world.idx(x + dx, y + dy);
          return reach[j] && !danger[j] && world.stepOk(x, y, x + dx, y + dy);
        });
        assert.ok(steps.length >= 2, `${objId} at ${x},${y} has two reachable working tiles`);
      }
      if (!direct) assert.equal(gatheringTrip(game, nodes[0])?.goal, nodes[0], objId);
    }
    const before = [world.objects.length, world.groves.length];
    installIslandGathering(game);
    assert.deepEqual([world.objects.length, world.groves.length], before);
  });
}
