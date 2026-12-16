import './seed.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { TILE } from '../src/config.js';
import { TERRAIN as T } from '../src/data/world.js';
import { drawPlaza, planPlaza, estatePathStamp } from '../src/render/rail/plaza.js';
import { districtGroundPlan } from '../src/render/terrainfx.js';

test('station links use laid stone while the reserve and Transit Road keep their materials', () => {
  const surface = zone => districtGroundPlan({ zoneAt: () => zone }, T.PATH, 9, 4);
  assert.equal(surface(null).kind, 'street');
  assert.equal(surface({ mrt: true }).kind, 'street');
  assert.equal(surface({ name: 'Mandai Rainforest' }).kind, 'roots');
  assert.equal(surface({ name: 'Transit Road, Nee Soon Camp', y0: 0 }).kind, 'asphalt');
});

test('a station pavement steps down onto grass but stays level at the road', () => {
  const zone = { x0: 1, y0: 1, x1: 9, y1: 8 };
  const world = {
    width: 12, zoneAt: () => zone, objectAt: () => null,
    terrainAt: (x, y) => x === 3 && y === 7 ? T.PATH : T.GRASS,
  };
  const { tiles } = planPlaza(world, { station: { x: 5, y: 4 }, street: 'shops' });
  const at = (x, y) => tiles.find(t => t.tx === x && t.ty === y);
  assert.equal(at(2, 6).ledge, true);
  assert.ok(!at(3, 6).ledge);
  assert.equal(at(5, 5).type, 'crossing');
  assert.equal(at(5, 6).type, 'lower');
});

test('camera motion reuses the same stonework and skips offscreen paving', t => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const document = { createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {} }) }) };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: document });
  t.after(() => old ? Object.defineProperty(globalThis, 'document', old) : delete globalThis.document);
  const calls = [], ctx = { drawImage: (...args) => calls.push(args) };
  const plaza = { colour: 'sand', tiles: [{ tx: 5, ty: 4, type: 'walk' }, { tx: 15, ty: 4, type: 'walk' }] };
  drawPlaza(ctx, plaza, 5 * TILE, 4 * TILE, TILE, TILE);
  drawPlaza(ctx, plaza, 5 * TILE + 1.25, 4 * TILE, TILE, TILE);
  assert.equal(calls.length, 2);
  assert.equal(calls[0][0], calls[1][0]);
  assert.equal(calls[1][1], -1.25);
  const lane = { tx: 5, ty: 4, mask: 1 };
  assert.equal(estatePathStamp(lane), estatePathStamp({ ...lane, art: undefined }));
  assert.notEqual(estatePathStamp(lane), estatePathStamp({ tx: 5, ty: 4, mask: 2 }));
});
