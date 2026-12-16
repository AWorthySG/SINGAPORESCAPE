import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildWorld } from '../src/data/world.js';
import { geographicTile, geographicWorld, PORT_SITES } from '../src/data/worldlayout.js';
import { arrangeMining } from '../src/data/miningLayout.js';
import { spawnReach } from '../src/data/gatheringLayout.js';
import { placeNewGroves } from '../src/data/woodcuttingGroves.js';
import { FLETCH } from '../src/data/trades.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { findPath } from '../src/engine/pathfinding.js';
import { Game } from '../src/game/game.js';
import { World } from '../src/game/world.js';
import { addArena } from '../src/game/waves.js';

const SPECIES = [
  { tree: 'gelam_tree', log: 'gelam_logs', level: 12, grove: 'kampong_gelam_grove' },
  { tree: 'sea_apple_tree', log: 'sea_apple_logs', level: 55, grove: 'buloh_sea_apple_grove' },
];
const SIDES = [[0, 1], [1, 0], [-1, 0], [0, -1]];
const beside = (p, [dx, dy]) => ({ x: p.x + dx, y: p.y + dy });

test('both completed layouts keep their existing world state and add safely reachable groves', () => {
  const authored = buildWorld();
  const geographic = addArena(geographicWorld(authored), geographicTile), legacy = addArena(authored);
  arrangeMining(legacy, { portSites: PORT_SITES });
  for (const map of [legacy, geographic]) {
    const oldObjects = structuredClone(map.objects), oldSpawns = structuredClone(map.npcSpawns);
    const oldGroves = structuredClone(map.groves), oldLinks = structuredClone(map.ferryLinks);
    const terrain = map.terrain.slice();
    placeNewGroves(map);

    assert.deepEqual(map.objects.slice(0, oldObjects.length), oldObjects);
    assert.deepEqual(map.npcSpawns, oldSpawns);
    assert.deepEqual(map.groves.slice(0, oldGroves.length), oldGroves);
    assert.deepEqual(map.ferryLinks, oldLinks);
    assert.deepEqual(map.terrain, terrain);
    assert.equal(map.objects.length - oldObjects.length, 18);

    const world = new World();
    world.build(map, map.layout === 'singapore' ? { forward: geographicTile } : undefined);
    const threats = map.npcSpawns.map(n => ({ x: n.x, y: n.y, r: spawnReach(n) })).filter(n => n.r);
    const isBlocked = (x, y) => world.isBlocked(x, y) || threats.some(n => Math.abs(n.x - x) <= n.r && Math.abs(n.y - y) <= n.r);
    const cfg = { width: map.width, height: map.height, isBlocked };
    for (const t of SPECIES) {
      const area = world.groves.find(g => g.id === t.grove);
      assert.equal(area.count, 9);
      const trees = world.objects.filter(o => o.objId === t.tree);
      assert.equal(trees.length, 9);
      const start = t.level < 20 ? world.spawnPoint
        : SIDES.map(dir => beside(world.station('sungei_buloh'), dir)).find(p => !isBlocked(p.x, p.y));
      for (const tree of trees) {
        assert.equal(world.zoneAt(tree.x, tree.y)?.name, area.region);
        assert.ok(findPath(cfg, start, tree, { reachAdjacent: true, maxNodes: 800 }).length, `safe route to ${t.tree}`);
      }
    }
  }
});

test('the usual axe, fletching knife and tinderbox work with both new log tiers', () => {
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.npcs = [];
  for (const tool of ['bronze_axe', 'knife', 'tinderbox']) if (!g.inventory.has(tool)) g.inventory.add(tool, 1);
  const step = (n) => { for (let i = 0; i < n; i++) g.update(600); };
  const standBy = (obj) => {
    const at = SIDES.map(dir => beside(obj, dir)).find(p => !g.world.isBlocked(p.x, p.y) && !g.world.objectAt(p.x, p.y));
    assert.ok(at, `free tile beside ${obj.objId}`);
    g._placePlayer(at.x, at.y);
  };
  const bench = g.world.objects.find(o => o.def.type === 'fletch');
  for (const { tree, log, level: tier } of SPECIES) {
    const level = resourceLevel(tier);   // (the tier on the 30,000-level life skill scale)
    const node = g.world.objects.find(o => o.objId === tree);
    node.logsLeft = 1;
    standBy(node);
    g.skills.xp.woodcutting = xpForLevel(level - 1);
    g.defaultObjectAction(node); step(5);
    assert.equal(g.inventory.count(log), 0);
    g.skills.xp.woodcutting = xpForLevel(level);
    g.defaultObjectAction(node); step(5);
    assert.equal(g.inventory.count(log), 1);
    assert.ok(node.depleted);
    step(node.def.respawn);
    assert.equal(node.depleted, false);

    const recipe = FLETCH.find(r => r.inputs[0][0] === log);
    const shafts = g.inventory.count('arrow_shaft');
    standBy(bench);
    g.skills.xp.fletching = xpForLevel(level);
    g.startRecipe('fletching', recipe, bench, 1); step(4);
    assert.equal(g.inventory.count('arrow_shaft') - shafts, recipe.qty);
    assert.equal(g.inventory.count(log), 0);

    g.inventory.add(log, 1);
    g.skills.xp.firemaking = xpForLevel(level);
    const xp = g.skills.xp.firemaking;
    g.startFiremaking(log, 1); step(4);
    assert.equal(g.inventory.count(log), 0);
    assert.ok(g.skills.xp.firemaking > xp, `burnt ${log} for XP`);
  }
});
