import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { planTravel } from '../src/game/travel.js';
import { spawnDanger } from '../src/data/gatheringLayout.js';
import { TERRAIN } from '../src/data/world.js';
import { findPath } from '../src/engine/pathfinding.js';

const streets = {
  tiong_bahru: ['Tiong Bahru', ['tb_flats', 'tb_market', 'tb_bakery'], ['range', 'kopi_counter']],
  joo_chiat: ['Joo Chiat', ['jc_terrace', 'jc_corner', 'jc_kim_choo'], ['pottery_wheel', 'kueh_steamer']],
  toa_payoh: ['Toa Payoh', ['tp_hub', 'tp_dragon', 'tp_library'], ['paper_press', 'tea_counter']],
};

for (const layout of ['legacy', 'singapore']) {
  test(layout + ' heritage towns have safe, connected shopping streets', () => {
    const game = new Game({ layout, recordPlacements: true });
    const { world } = game;
    const danger = spawnDanger(world.width, world.mapHeight, world.npcSpawns);
    assert.deepEqual(world.heritageTowns.map(t => t.id), Object.keys(streets));
    assert.equal(game.worldPlacements.steps.heritageTowns.values[0].length, 3);
    for (const town of world.heritageTowns) {
      const { id, x, y, x0, x1, y0, y1 } = town;
      const [name, row, workshops] = streets[id];
      assert.equal(town.name, name);
      assert.equal(world.terrainAt(x, y), TERRAIN.PATH);
      assert.ok(!world.isBlocked(x, y) && !world.objectAt(x, y), name);
      assert.ok(!game.npcs.some(n => n.spawnX === x && n.spawnY === y), name);
      assert.ok(planTravel(game, [town], { range: 0, fare: false }), name);
      assert.ok(game._worldBossInTown(x, y), name);
      for (let b = y0; b <= y1; b++) for (let a = x0; a <= x1; a++) {
        assert.equal(danger[world.idx(a, b)], 0, name);
      }
      const local = world.objectsIn(x0, y0, x1, y1);
      assert.ok(local.some(o => o.objId === 'sign' && o.sign === name), name);
      const buildings = row.map(objId => local.find(o => o.objId === objId));
      assert.ok(buildings.every(o => o && !o.def.blocking), name);
      for (let k = 1; k < buildings.length; k++) assert.ok(buildings[k].x - buildings[k - 1].x >= 4);
      const visit = (target, label) => {
        assert.ok(target, name + ' ' + label);
        const path = findPath(game.pathCfg(), town, target, { range: 1, maxNodes: 1000 });
        const end = path.at(-1) || town;
        assert.ok(Math.max(Math.abs(target.x - end.x), Math.abs(target.y - end.y)) <= 1, name + ' ' + label);
      };
      for (const objId of ['bank_booth', ...workshops]) visit(local.find(o => o.objId === objId), objId);
      for (const shop of ['general', 'hawker']) {
        visit(game.npcs.find(n => n.def.shop === shop && n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1), shop);
      }
    }
  });
}
