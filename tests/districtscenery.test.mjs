import './seed.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { TERRAIN } from '../src/data/world.js';
import { Game } from '../src/game/game.js';
import { drawDistrictFloors, visibleDistrictScenery } from '../src/render/districtscenery.js';
import { wayfindingInfo } from '../src/game/wayfinding.js';
import { servingPose, ticketPresence } from '../src/render/streetlife.js';

const viewpoints = [
  { x: 447, y: 154, art: 'tiled_planter' }, // Transit Road
  { x: 469, y: 223, art: 'fallen_log' }, // Mandai
  { x: 192, y: 167, art: 'orchid_planter' }, // Marina Bay
  { x: 62, y: 81, art: 'tiled_planter' }, // Kampong Glam
  { x: 37, y: 54, art: 'bay_bench' }, // MacRitchie
  { x: 39, y: 149, art: 'trail_marker' }, // Sungei Buloh
  { x: 49, y: 96, art: 'buoy_pile' }, // Sentosa
];

test('painted accents follow the relocated viewpoints and stay off travel lanes', () => {
  const { world } = new Game({ layout: 'singapore' });
  const props = [];
  for (const { x, y, art } of viewpoints) {
    const at = world.authoredTile({ x, y });
    assert.equal(visibleDistrictScenery(world, at.x - 6, at.y - 6, at.x + 6, at.y + 6, props), props);
    assert.ok(props.some((p) => p.objId === art), art);
    for (const prop of props) {
      assert.equal(prop.def.verb, undefined, prop.objId);
      assert.equal(world.objectAt(prop.x, prop.y), null);
      assert.ok(!world.isBlocked(prop.x, prop.y));
      assert.ok(![TERRAIN.PATH, TERRAIN.WOOD, TERRAIN.WATER].includes(world.terrainAt(prop.x, prop.y)));
    }
  }
});

test('a ferry sign keeps the full terminal name and bearing behind its short label', () => {
  const sign = { sign: 'Pulau Ubin · Ferry to Changi Point Ferry Terminal (NW)', def: { type: 'scenery' } };
  const info = wayfindingInfo({}, sign);
  assert.equal(info.label, 'Changi ferry');
  assert.equal(info.kind, 'ferry');
  assert.deepEqual(info.rows[1], { name: 'Changi Point Ferry Terminal', bearing: 'North-west', kind: 'ferry' });
  const station = { x: 3, y: 8, def: { type: 'transport' } };
  assert.equal(wayfindingInfo({ stations: [{ x: 3, y: 8, name: 'Marina Bay' }] }, station).label, 'Marina Bay MRT');
  assert.equal(wayfindingInfo({}, { sign: 'Wilderness (N)', def: { type: 'scenery' } }).warning, true);
});

test('doorstep tiles reach the path and decorative paving leaves the terrain as it was', () => {
  const terrain = new Map();
  const world = { terrain, terrainAt: (x, y) => terrain.get(`${x},${y}`) ?? TERRAIN.WATER };
  terrain.set('53,74', TERRAIN.PATH);
  terrain.set('191,142', TERRAIN.STONE);
  const original = [...terrain];
  const paints = [];
  const ctx = { fillRect: (...r) => paints.push(r), globalAlpha: 1, save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {} };
  drawDistrictFloors(ctx, world, 53 * 32, 74 * 32, 32, 32);
  assert.ok(paints.length > 0, 'paint reaches the path tile');
  assert.ok(paints.every(([x, , width]) => x >= 0 && x + width <= 32), 'paint stays off the water tile');
  const n = paints.length;
  drawDistrictFloors(ctx, world, 191 * 32, 142 * 32, 32, 32);
  assert.ok(paints.length > n, 'worn paving is drawn at the hawker square');
  assert.deepEqual([...terrain], original);
});

test('the ticket attendant approaches and the serving plate crosses the counter', () => {
  assert.ok(ticketPresence(0, true, 160, false) > 0);
  assert.equal(ticketPresence(0, true, 470, false), 1);
  assert.equal(ticketPresence(1, false, 470, false), 0);
  assert.equal(ticketPresence(0, true, 16, true), 1, 'the still pose is ready immediately');
  assert.equal(servingPose(-1, false), null);
  assert.ok(servingPose(300, false).dx > servingPose(0, false).dx);
  assert.equal(servingPose(0, true).dx, servingPose(300, true).dx);
  assert.equal(servingPose(740, false), null);
});
