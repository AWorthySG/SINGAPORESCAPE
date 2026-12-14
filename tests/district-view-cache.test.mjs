import './seed.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { TILE } from '../src/config.js';
import { TERRAIN } from '../src/data/world.js';
import { drawDistrictFloors, visibleDistrictScenery } from '../src/render/districtscenery.js';

test('the floor and prop passes reuse a local window but clip to the exact camera', () => {
  let floorReads = 0, propReads = 0;
  const world = {
    terrainAt: () => TERRAIN.GRASS,
    authoredTile(p) {
      if (p.width && p.y === 142) return { ...p, get width() { floorReads++; return p.width; } };
      return p;
    },
  };
  const far = visibleDistrictScenery(world, 449, 149, 449, 149)[0];
  Object.defineProperty(far, 'x', { get() { propReads++; return 449; } });
  const out = [];
  const frame = (x) => {
    drawDistrictFloors({}, world, x * TILE, 52 * TILE, TILE, TILE);
    return visibleDistrictScenery(world, x, 52, x, 53, out);
  };
  assert.equal(frame(37), out);
  assert.deepEqual(out.map(p => p.objId), ['bay_bench']);
  assert.ok(propReads && floorReads);
  propReads = floorReads = 0;
  assert.deepEqual(frame(36).map(p => p.objId), ['bush']);
  assert.deepEqual(frame(35), []);
  assert.equal(propReads, 0);
  assert.equal(floorReads, 0);
  assert.equal(visibleDistrictScenery(world, 449, 149, 449, 149)[0], far);
});

test('a stationary view follows occupancy, water and replacement terrain', () => {
  let occupied = false, shift = 0;
  const world = {
    terrain: { ground: TERRAIN.GRASS },
    terrainAt() { return this.terrain.ground; },
    authoredTile: p => ({ ...p, x: p.x + shift }),
    objectAt: () => occupied ? {} : null,
  };
  const props = () => visibleDistrictScenery(world, 37, 52, 37, 52);
  assert.equal(props()[0].objId, 'bay_bench');
  occupied = true;
  assert.deepEqual(props(), []);
  occupied = false;
  world.terrain.ground = TERRAIN.WATER;
  assert.deepEqual(props(), []);
  world.terrain.ground = TERRAIN.GRASS;
  assert.equal(props()[0].objId, 'bay_bench');
  shift = 1;
  world.terrain = { ground: TERRAIN.GRASS };
  assert.deepEqual(props(), []);
  assert.equal(visibleDistrictScenery(world, 38, 52, 38, 52)[0].objId, 'bay_bench');
});

test('a quest changes the jetty chest even if the floor pass warmed the view first', () => {
  const world = { terrainAt: () => TERRAIN.GRASS, zoneAt: () => ({ name: 'Pulau Ubin' }) };
  const quests = { town_ubin_jetty_hinge: { state: 'active' } };
  drawDistrictFloors({}, world, 201 * TILE, 52 * TILE, TILE, TILE);
  const chest = () => visibleDistrictScenery(world, 201, 52, 201, 52, [], [], quests)[0];
  assert.equal(chest().scene, 'jetty-chest');
  assert.equal(chest().complete, undefined);
  quests.town_ubin_jetty_hinge.state = 'done';
  assert.equal(chest().complete, true);
});
