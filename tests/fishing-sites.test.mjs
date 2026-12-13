import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY } from '../src/config.js';
import { OBJECTS, legacyWaterId } from '../src/data/objects.js';
import { TACKLE, WATER_SITES } from '../src/data/fishingWaters.js';
import { fishingWaterAt } from '../src/data/fishspots.js';
import { TERRAIN } from '../src/data/world.js';
import { Game } from '../src/game/game.js';
import { readResumeTask } from '../src/game/resumetask.js';
import { loadGame, snapshot } from '../src/game/save.js';

const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const taskAt = (world, id, x, y) => ({ kind: 'work', id, ...world.authoredTile({ x, y }) });

for (const layout of ['legacy', 'singapore']) {
  test(`${layout} assigns fishing by the final bank and keeps old work bookmarks`, () => {
    const game = new Game({ layout }), w = game.world;
    const spots = w.objects.filter((o) => o.def.type === 'fishing');
    assert.deepEqual(new Set(spots.map((o) => o.objId)), new Set(Object.keys(WATER_SITES)));
    for (const spot of spots) {
      assert.equal(spot.def, OBJECTS[spot.objId]);
      assert.equal(spot.objId, fishingWaterAt(w, spot.x, spot.y));
      assert.equal(spot.def.tool, 'rod');
      assert.equal(w.terrainAt(spot.x, spot.y), TERRAIN.WATER);
      assert.ok(SIDES.some(([dx, dy]) => !w.isBlocked(spot.x + dx, spot.y + dy)), `a bank at ${spot.objId}`);
    }
    for (const [x, y, id] of [
      [62, 70, 'kampong_pond'], [35, 45, 'macritchie_reservoir'],
      [178, 72, 'ubin_quarry'], [204, 84, 'ubin_coast'],
      [194, 178, 'marina_reservoir'], [185, 196, 'marina_coast'],
      [344, 160, 'coney_pond'], [393, 161, 'coney_coast'],
    ]) {
      const at = w.authoredTile({ x, y });
      assert.equal(fishingWaterAt(w, at.x, at.y), id);
    }
    // Both historical species share a pond after compaction. Resolve the
    // saved tile even if the old species now lives elsewhere.
    for (const [id, x, y] of [['fishing_spot', 62, 70], ['rod_spot', 65, 69]]) {
      const task = readResumeTask(game, taskAt(w, id, x, y));
      assert.equal(task?.id, 'kampong_pond');
      assert.equal(w.objectAt(task.x, task.y)?.objId, task.id);
      assert.deepEqual(readResumeTask(game, task), task);
      assert.equal(readResumeTask(game, taskAt(w, 'copper_rock', x, y)), null);
    }
  });
}

test('old picks, contract progress and resume coordinates survive fishing migration together', (t) => {
  const records = new Map();
  const previous = globalThis.localStorage;
  globalThis.localStorage = {
    setItem: (k, v) => records.set(k, String(v)),
    getItem: (k) => records.get(k) ?? null,
    removeItem: (k) => records.delete(k),
  };
  t.after(() => { globalThis.localStorage = previous; });
  const game = new Game({ layout: 'legacy' });
  game.start();
  game.chooseStartingStyle('melee');
  const old = snapshot(game);
  old.resumeTask = taskAt(game.world, 'fishing_spot', 62, 70);
  const favourite = { x: 62, y: 70, label: 'Anchovy shoal (Fishing 1)' };
  old.destinations = { favourites: [favourite], recents: [{ ...favourite, x: 61 }] };
  old.tripStops = [{ ...favourite, done: true }];
  old.personalLandmarks = [{ x: 61, y: 70, label: 'Anchovy shoal' }];
  old.settings.gatherPicks = ['copper_rock', 'fishing_spot', 'fishing_spot', 'rod_spot'];
  old.settings.lastGatherObjId = 'fishing_spot';
  old.fishingTackle = 'missing-tackle';
  old.gathering.contracts.list = [{ skill: 'fishing', objId: 'fishing_spot', need: 30, have: 11, xp: 80, coins: 90, done: false }];
  records.set(SAVE_KEY, JSON.stringify(old));
  const loaded = new Game({ layout: 'singapore' });
  assert.ok(loadGame(loaded));
  assert.equal(loaded.fishingTackle, 'grub');
  assert.equal(loaded.resumeTask?.id, 'kampong_pond');
  const { x, y } = loaded.resumeTask;
  const destination = { x, y, label: OBJECTS.kampong_pond.name };
  assert.deepEqual(loaded.destinations.favourites, [destination]);
  assert.deepEqual(loaded.destinations.recents, [destination]);
  assert.deepEqual(loaded.tripStops, [{ ...destination, done: true }]);
  assert.equal(loaded.personalLandmarks[0].label, 'Anchovy shoal');
  assert.equal(loaded.lastGatherObjId, 'kampong_pond');
  assert.deepEqual(loaded.gatherPicks, new Set(['copper_rock', 'kampong_pond', legacyWaterId('rod_spot')]));
  const [job] = loaded.gathering.contracts.list;
  assert.equal(job.objId, 'kampong_pond');
  assert.deepEqual([job.have, job.need, job.xp, job.coins], [11, 30, 80, 90]);
  loaded.fishingTackle = Object.keys(TACKLE).find((id) => id !== 'grub');
  const saved = snapshot(loaded);
  assert.equal(saved.fishingTackle, loaded.fishingTackle);
  records.set(SAVE_KEY, JSON.stringify(saved));
  assert.ok(loadGame(loaded));
  assert.equal(loaded.fishingTackle, saved.fishingTackle);
  assert.deepEqual(loaded.gatherPicks, new Set(saved.settings.gatherPicks));
});
