import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game/game.js';
import { TERRAIN } from '../src/data/world.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { readResumeTask } from '../src/game/resumetask.js';
import { regionsOf } from '../src/game/skillguide.js';
import { gatheringTrip } from '../src/game/whatnext.js';

test('river clay sits outside town on reachable reservoir banks in both layouts', () => {
  const former = {
    legacy: [[62, 65], [64, 66], [65, 63]],
    singapore: [[503, 336], [506, 336], [507, 334]],
  };
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const layout of ['legacy', 'singapore']) {
    const g = new Game({ layout }), w = g.world;
    g.start();
    g.chooseClass('swordsman');
    const banks = w.objects.filter((o) => o.def.gives === 'river_clay');
    assert.equal(banks.length, 3, layout);
    assert.deepEqual(regionsOf(g, ['river_clay_bank']), ['MacRitchie Reservoir']);
    for (const bank of banks) {
      const { x, y } = bank;
      assert.equal(w.zoneAt(x, y)?.name, 'MacRitchie Reservoir');
      assert.ok(!w.towns.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1));
      assert.notEqual(w.terrainAt(x, y), TERRAIN.WATER);
      assert.equal(w.objectAt(x, y), bank);
      assert.ok(sides.some(([dx, dy]) => w.terrainAt(x + dx, y + dy) === TERRAIN.WATER));
      assert.ok(sides.filter(([dx, dy]) => w.terrainAt(x + dx, y + dy) !== TERRAIN.WATER
        && !w.isBlocked(x + dx, y + dy) && w.stepOk(x, y, x + dx, y + dy)).length >= 2);
      assert.ok(gatheringTrip(g, bank), `${layout} bank at ${x}, ${y} has a safe route`);
    }
    const old = former[layout].map(([x, y]) => ({ x, y }));
    const upgraded = former.legacy.map(([x, y]) => w.authoredTile({ x, y }));
    const ids = (tiles) => tiles.map(({ x, y }) => {
      const task = readResumeTask(g, { kind: 'work', id: 'river_clay_bank', x, y });
      assert.ok(task, `saved clay work at ${x}, ${y} resolves`);
      return w.objectAt(task.x, task.y);
    });
    assert.deepEqual(ids(old), banks);
    assert.deepEqual(ids(upgraded), banks);

    g.skills.xp.mining = xpForLevel(resourceLevel(20));   // (river clay's tier)
    if (!g.hasTool('pickaxe')) g.inventory.add('bronze_pickaxe', 1);
    const first = banks[0];
    const stand = sides.map(([dx, dy]) => [first.x + dx, first.y + dy])
      .find(([x, y]) => !w.isBlocked(x, y) && w.stepOk(first.x, first.y, x, y));
    assert.ok(stand);
    g._placePlayer(...stand);
    g.defaultObjectAction(banks[0]);
    for (let ticks = 0; ticks < 30 && !g.inventory.has('river_clay'); ticks++) g.resolvePlayerAction();
    assert.ok(g.inventory.has('river_clay'), `river clay mined in ${layout}`);
  }
});
