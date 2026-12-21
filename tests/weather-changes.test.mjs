import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hazeAt, resetWeatherChanges, safeTimber, syncWeatherChanges } from '../src/game/weatherChanges.js';
import { TERRAIN } from '../src/data/world.js';
import { OBJECTS } from '../src/data/objects.js';
import { WEATHER_SLOT_MS, slotWeather } from '../src/render/weather.js';

function street() {
  const objects = [], world = {
    layout: 'singapore', stations: [{ x: 5, y: 5 }], objects,
    inBounds: (x, y) => x >= 0 && y >= 0 && x < 24 && y < 24,
    zoneAt: () => ({ name: 'Kampong Glam' }),
    rampAt: () => 0, stepOk: () => true, isBlocked: () => false, boardwalkAt: () => false,
    terrainAt: (x, y) => y >= 20 ? TERRAIN.WATER : TERRAIN.PATH,
    objectAt: (x, y) => objects.find(o => x === o.x && y === o.y),
    addObject(objId, x, y, extras) {
      const item = { objId, x, y, def: OBJECTS[objId], ...extras };
      objects.push(item);
      return item;
    },
    removeObject(o) { objects.splice(objects.indexOf(o), 1); },
  };
  return { world, jobClass: 'knight', playMs: 0, npcs: [], msg() {}, player: { x: 8, y: 12, path: [] } };
}

test('fallen timber only lands on a free road with a two-way detour', () => {
  const game = street();
  assert.ok(safeTimber(game, 10, 10));
  assert.ok(!safeTimber(game, 5, 4));
  assert.ok(!safeTimber(game, 10, 19));
  game.player.path = [{ x: 10, y: 10 }];
  assert.ok(!safeTimber(game, 10, 10));
  game.player.path = [];
  game.npcs = [{ spawnX: 10, spawnY: 10 }];
  assert.ok(!safeTimber(game, 10, 10));
  game.npcs = [];
  game.world.stepOk = (ax, ay, bx, by) => ax !== 11 || ay !== 10 || bx !== 11 || by !== 9;
  assert.ok(!safeTimber(game, 10, 10));
});

test('a cleared log stays gone on reload, while temporary fish leave permanent XP unchanged', () => {
  const game = street();
  const slot = Array.from({ length: 200 }, (_, i) => i).find(i => slotWeather(i) === 1);
  game.playMs = slot * WEATHER_SLOT_MS;
  const pond = game.world.addObject('kampong_pond', 10, 20);
  const xp = pond.def.catches[0].xp;
  syncWeatherChanges(game);
  const { sites } = game.weatherFront;
  assert.equal(sites.get('flood').target.def.catches[0].xp, Math.round(xp * 1.5));
  assert.equal(pond.def.catches[0].xp, xp);
  sites.get('timber').target.depleted = true;
  syncWeatherChanges(game);
  assert.equal(game.weatherMarks.timber, slot);
  resetWeatherChanges(game, { ...game.weatherMarks, storm: 'untrusted' });
  assert.deepEqual(game.world.objects, [pond]);
  assert.deepEqual(game.weatherMarks, { timber: slot });
  syncWeatherChanges(game);
  assert.equal(game.weatherFront.sites.has('timber'), false);
});

test('tide caves close without altering the coast and haze never overlaps wet weather', () => {
  const game = street();
  game.world.stations = [];
  const diving = game.world.addObject('shell_shallows', 10, 20);
  syncWeatherChanges(game);
  const cave = game.weatherFront.sites.get('cave');
  assert.equal(cave.target.def.chest, 2);
  game.playMs = cave.expiry;
  syncWeatherChanges(game);
  assert.deepEqual(game.world.objects, [diving]);
  for (let slot = 1; slot < 50; slot++) {
    assert.equal(hazeAt({ slot, wet: 2, damp: false }), false);
    assert.equal(hazeAt({ slot, wet: 0, damp: true }), false);
  }
});
