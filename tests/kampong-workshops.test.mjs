import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KAMPONG_WORKSHOPS } from '../src/data/kampongWorkshops.js';
import { COMMUNITY_GARDENS, TRADE_WORKSHOPS } from '../src/data/islandTrades.js';
import { MRT_FARE } from '../src/data/transport.js';
import { xpForLevel } from '../src/data/xp.js';
import { TERRAIN } from '../src/data/world.js';
import { findPath } from '../src/engine/pathfinding.js';
import { YARD } from '../src/game/construction.js';
import { CIRCLE } from '../src/game/enchanting.js';
import { Game } from '../src/game/game.js';
import { readResumeTask } from '../src/game/resumetask.js';
import { safeRouteCfg } from '../src/game/whatnext.js';

const TOWN = 'Kampong Glam';
const SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const OLD_ESSENCE = {
  legacy: [[49, 50], [53, 50]],
  singapore: [[65, 66], [69, 66]],
};
const MENUS = {
  furnace: ['openSmeltMenu'], anvil: ['openSmithMenu'], crafting_table: ['openCraftMenu'], range: ['openCookMenu'],
  sawmill: ['openRecipeMenu', 'construction'], kiln: ['openRecipeMenu', 'construction'], workbench: ['openRecipeMenu', 'construction'],
  apothecary_table: ['openRecipeMenu', 'herblore'], fletching_bench: ['openRecipeMenu', 'fletching'],
  enchanting_table: ['openRecipeMenu', 'enchanting'], tinker_bench: ['openRecipeMenu', 'tinkering'],
  pottery_wheel: ['openRecipeMenu', 'pottery'], tea_counter: ['openRecipeMenu', 'tea_blending'], paper_press: ['openRecipeMenu', 'papermaking'],
  kopi_counter: ['openRecipeMenu', 'kopi_brewing'], kueh_steamer: ['openRecipeMenu', 'kueh_making'],
};

for (const layout of ['legacy', 'singapore']) {
  test(`${layout} Kampong Glam has protected workshop streets, reachable stations and intact starter routes`, () => {
    const g = new Game({ layout }), { world } = g;
    g.start();
    g.chooseClass('swordsman');
    const at = (x, y) => world.authoredTile({ x, y });
    const spawn = world.spawnPoint;
    assert.deepEqual(spawn, at(58, 55));
    assert.deepEqual(world.respawnPoint, spawn);
    const safe = safeRouteCfg(g);
    const reachable = (p) => !safe.isBlocked(p.x, p.y) && ((p.x === spawn.x && p.y === spawn.y)
      || findPath(safe, spawn, p, { maxNodes: 5000 }).length > 0);
    const approaches = (obj) => SIDES.map(([dx, dy]) => ({ x: obj.x + dx, y: obj.y + dy }))
      .filter((p) => world.stepOk(obj.x, obj.y, p.x, p.y) && reachable(p));

    // The streets extend outside the old town and their open tiles belong to Kampong Glam.
    const oldTownSouth = at(44, 66).y;
    const yardTiles = new Set();
    for (const [x0, y0, x1, y1, floor] of KAMPONG_WORKSHOPS.lanes) {
      const ground = typeof floor === 'number' ? floor : TERRAIN[floor];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const p = at(x, y);
        if (p.y <= oldTownSouth || world.terrainAt(p.x, p.y) !== ground || world.isBlocked(p.x, p.y)) continue;
        assert.equal(world.zoneAt(p.x, p.y)?.name, TOWN);
        assert.ok(g._worldBossInTown(p.x, p.y), 'the workshop street is protected');
        if (reachable(p)) yardTiles.add(world.idx(p.x, p.y));
      }
    }
    assert.ok(yardTiles.size > KAMPONG_WORKSHOPS.lanes.length, 'open new streets connected to the plaza');

    const mapObject = (id, x, y) => {
      const p = at(x, y), obj = world.objectAt(p.x, p.y);
      assert.equal(obj?.objId, id, `${id} has its expected address`);
      assert.ok(world.objectsIn(p.x, p.y, p.x, p.y).includes(obj), `${id} is in the spatial index`);
      return obj;
    };
    for (const [id, x, y] of [
      ['bank_booth', 51, 48], ['mrt_station', 68, 52], ['shrine', 58, 50],
      ...[48, 50, 52, 54].map((x) => ['farm_patch', x, 67]),
    ]) {
      const obj = mapObject(id, x, y);
      assert.ok(approaches(obj).length, `${id} still has a safe starter route`);
    }
    for (const [id, x, y, label] of KAMPONG_WORKSHOPS.props) {
      const sign = mapObject(id, x, y);
      assert.equal(sign.sign, label);
      assert.ok(approaches(sign).length >= 2, `${label} is reachable from either side`);
    }
    for (const [x, y] of [[55, 69], [61, 70], [62, 68], [65, 68]]) {
      const bank = at(x, y);
      assert.equal(world.objectAt(bank.x, bank.y), null);
      assert.ok(reachable(bank), 'the pond and workshop have an open walk-up');
    }
    for (const hive of g.bees.apiaries.find(({ id }) => id === 'kampong').hives) {
      const { x, y } = world.legacyTile(hive);
      assert.ok(x >= 44 && x <= 49 && y >= 74 && y <= 76, 'hives stay in the glade west of the lumber court');
    }
    const relocatedShop = mapObject('shophouse_row_peach', 53, 82);
    const formerStandingTile = readResumeTask(g, { kind: 'walk', x: relocatedShop.x, y: relocatedShop.y });
    assert.ok(formerStandingTile && !world.isBlocked(formerStandingTile.x, formerStandingTile.y),
      'an old walk to an open tile underneath a relocated frontage resumes beside it');

    const [lx, ly] = KAMPONG_WORKSHOPS.lumberYard;
    const [ex, ey] = KAMPONG_WORKSHOPS.enchantCircle;
    const [tx, ty] = KAMPONG_WORKSHOPS.tinkerBench;
    const coords = (o) => o && { x: o.x, y: o.y };
    assert.deepEqual(coords(g.lumberYards.find((o) => o.name === TOWN)), at(lx, ly));
    assert.deepEqual(coords(g.enchanting.circles.find((o) => o.name === TOWN)), at(ex, ey));
    assert.deepEqual(coords(g.tinkering.benches.find((o) => o.name === TOWN)), at(tx, ty));

    // Both workshop travel paths should walk through town with money for the MRT.
    g.inventory.add('coins', MRT_FARE);
    const coins = g.inventory.count('coins');
    for (const [id, x, y] of [['sawmill', lx, ly + 1], ['anvil', ...KAMPONG_WORKSHOPS.stations.anvil]]) {
      assert.ok(g.goToNearest([id]));
      assert.equal(g.player.action?.obj, mapObject(id, x, y));
      assert.deepEqual(g.playerTile(), spawn);
      assert.ok(g.player.path.length && g.player.path.every((p) => !safe.isBlocked(p.x, p.y)));
      assert.equal(g.inventory.count('coins'), coins);
      g.player.clearAction();
    }

    const moved = [
      ...Object.entries(KAMPONG_WORKSHOPS.stations).map(([id, [x, y]]) => [id, x, y]),
      ...YARD.map(([id, dx]) => [id, lx + dx, ly + 1]),
      ...CIRCLE.map(([id, dx, dy]) => [id, ex + dx, ey + dy]),
      ['tinker_bench', tx, ty],
    ];
    const gate = world.objects.find(({ objId }) => objId === 'wave_gate');
    assert.ok(gate && approaches(gate).length, 'the Endless Gate remains accessible');
    const original = [['range', 62, 58], ...Object.values(TRADE_WORKSHOPS).map(({ objId, x, y }) => [objId, x, y])];
    const opened = [];
    g.ui = new Proxy({}, { get: (_ui, method) => (...args) => { if (String(method).startsWith('open')) opened.push([method, ...args]); } });
    for (const [id, x, y] of [...moved, ...original]) {
      const obj = mapObject(id, x, y), places = approaches(obj);
      assert.equal(world.zoneAt(obj.x, obj.y)?.name, TOWN);
      assert.ok(places.length >= 2, `${id} has room to work from two sides`);
      if (obj.def.type === 'islandworkshop') {
        assert.ok(Math.max(Math.abs(obj.x - gate.x), Math.abs(obj.y - gate.y)) >= 5, `${id} clears the gate`);
        assert.ok(places.filter((p) => !world.objectAt(p.x, p.y)).length >= 2, `${id} has two clear approaches`);
      }
      if (!MENUS[id]) continue;
      g._placePlayer(places[0].x, places[0].y);
      opened.length = 0;
      assert.equal(g.defaultObjectAction(obj), true);
      g.resolvePlayerAction();
      assert.deepEqual(opened, [[...MENUS[id], obj]], `${id} opens its own normal station window`);
    }

    for (const { objId, sites, level } of COMMUNITY_GARDENS) {
      const beds = world.objects.filter((o) => o.objId === objId);
      assert.equal(beds.length, sites.length, `all ${objId} beds are present`);
      for (const bed of beds) {
        assert.equal(world.objectAt(bed.x, bed.y), bed);
        assert.equal(bed.def.skill, 'farming');
        assert.equal(bed.def.level, level, `${objId} keeps its gardening requirement`);
        if (world.zoneAt(bed.x, bed.y)?.name !== TOWN) continue;
        const places = approaches(bed);
        assert.ok(places.length >= 2, `${objId} has safe approaches from spawn`);
        g._placePlayer(places[0].x, places[0].y);
        g.skills.xp.farming = xpForLevel(level);
        assert.ok(g.defaultObjectAction(bed));
        assert.equal(g.player.action?.type, 'garden');
        g.player.clearAction();
      }
    }

    const converted = layout === 'singapore' ? OLD_ESSENCE.singapore : [];
    const bookmarks = [...OLD_ESSENCE.legacy, ...converted, [ex, ey + 1], [ex + 4, ey + 1]];
    for (const [x, y] of bookmarks) {
      const task = readResumeTask(g, { kind: 'work', id: 'essence_crystal', ...at(x, y) });
      assert.equal(world.objectAt(task?.x, task?.y)?.objId, 'essence_crystal');
      assert.equal(world.zoneAt(task.x, task.y)?.name, 'MacRitchie Reservoir');
    }
    const bench = at(tx, ty), walk = readResumeTask(g, { kind: 'walk', ...bench });
    assert.ok(walk && !world.isBlocked(walk.x, walk.y), 'an old walk to the bench tile resumes on open ground');
  });
}
