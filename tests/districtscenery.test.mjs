import './seed.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { TERRAIN } from '../src/data/world.js';
import { Game } from '../src/game/game.js';
import { collectMarinaSkyline, drawDistrictFloors, drawMarinaSkylineReflection, visibleDistrictScenery } from '../src/render/districtscenery.js';
import { wayfindingInfo } from '../src/game/wayfinding.js';
import { wayfindingSign } from '../src/render/wayfindingArt.js';
import { InteractionClearance } from '../src/render/interaction-clearance.js';
import { servingPose, ticketPresence } from '../src/render/streetlife.js';
import { ISLAND_WATER_DROP } from '../src/render/island-mesh.js';

const viewpoints = [
  { x: 447, y: 154, art: 'tiled_planter' }, // Transit Road
  { x: 469, y: 223, art: 'fallen_log' }, // Mandai
  { x: 192, y: 167, art: 'orchid_planter' }, // Marina Bay
  { x: 62, y: 81, art: 'tiled_planter' }, // Kampong Glam
  { x: 37, y: 54, art: 'bay_bench' }, // MacRitchie
  { x: 39, y: 149, art: 'trail_marker' }, // Sungei Buloh
  { x: 49, y: 96, art: 'buoy_pile' }, // Sentosa
];

test('foreground clearance uses the painted screen bounds and resets each frame', () => {
  const clear = new InteractionClearance();
  const flat = { a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 };
  const shifted = { ...flat, f: -84 };
  clear.begin(2, 320, 200);
  assert.equal(clear.alpha(flat, 100, 54, 30, 20), 1, 'no protected sign has been drawn yet');
  clear.protect(flat, 100, 50, 40, 24);
  assert.ok(clear.alpha(shifted, 100, 96, 30, 20) < 0.5, 'a later prop overlaps the face after projection');
  assert.equal(clear.alpha(flat, 100, 96, 30, 20), 1, 'the same prop at a different screen row stays opaque');
  assert.equal(clear.alpha(flat, 134, 55, 30, 20), 1, 'slightly grazing the face does not fade a prop');
  clear.begin(2, 320, 200);
  assert.equal(clear.alpha(shifted, 100, 96, 30, 20), 1, 'earlier frames cannot fade unrelated scenery');
});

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

test('trail signs read each bearing and select the island where they stand', () => {
  const trail = { sign: 'Sungei Buloh ←  Jurong → · ↓ Rain-Tree Verge', def: { type: 'scenery' } };
  assert.deepEqual(wayfindingInfo({}, trail).rows.map(({ name, bearing }) => [name, bearing]), [
    ['Sungei Buloh', 'West'], ['Jurong', 'East'], ['Rain-Tree Verge', 'South'],
  ]);
  const island = { zoneAt: () => ({ name: 'Southern Islands' }), legacyTile: () => ({ x: 40, y: 236 }) };
  const local = { x: 502, y: 548, sign: 'Temple path', def: { type: 'scenery' } };
  assert.equal(wayfindingInfo(island, local).region, 'Kusu Island');
});

test('the Celestial Peaks entrance keeps its own stone and a readable level across the border', () => {
  const labels = [], colours = [];
  const paint = new Proxy({
    measureText: text => ({ width: text.length * 6 }),
    createLinearGradient: () => ({ addColorStop: (_, colour) => colours.push(colour) }),
    fillText: text => labels.push(text),
  }, { get: (target, key) => target[key] ?? (() => {}) });
  const ctx = { canvas: { ownerDocument: { createElement: () => ({ getContext: () => paint }) } } };
  const world = { zoneAt: () => ({ name: 'Temasek Ruins' }) };
  const obj = { x: 12, y: 30, sign: '⚠ The Celestial Peaks: lvl 360+', def: { type: 'scenery' } };
  const info = wayfindingInfo(world, obj);
  assert.equal(info.warning, true);
  const art = wayfindingSign(ctx, obj, info);
  assert.deepEqual(colours, ['#d9ebf1', '#acc9dc']);
  assert.equal(labels.slice(0, -1).join(' '), 'The Celestial Peaks');
  assert.equal(labels.at(-1), 'Lv 360+');
  assert.ok(art.w <= 140 && art.boardH < art.h);
  assert.equal(wayfindingSign(ctx, obj, info), art, 'the painted stone is reused');
});

test('Kampong Glam workshop signs paint the destination separately from the direction', () => {
  const labels = [], colours = [];
  const paint = new Proxy({
    measureText: text => ({ width: text.length * 6 }),
    createLinearGradient: () => ({ addColorStop: (_, colour) => colours.push(colour) }),
    fillText: text => labels.push(text),
  }, { get: (target, key) => target[key] ?? (() => {}) });
  const ctx = { canvas: { ownerDocument: { createElement: () => ({ getContext: () => paint }) } } };
  const obj = { sign: 'Forge & Enchanting →', def: { type: 'scenery' } };
  const info = wayfindingInfo({ zoneAt: () => ({ name: 'Kampong Glam' }) }, obj);
  assert.equal(info.rows[0].bearing, 'East');
  const art = wayfindingSign(ctx, obj, info);
  assert.deepEqual(colours, ['#fff5dd', '#e7d9b9']);
  assert.equal(labels.join(' '), 'Forge & Enchanting');
  assert.ok(art.w <= 140 && art.boardH < art.h);
  assert.equal(wayfindingSign(ctx, obj, info), art, 'the enamel board is reused');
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

test('the ferry deck shares painted wood with and without the Canvas terrain textures', () => {
  const previous = globalThis.Image;
  const painted = [];
  globalThis.Image = class { complete = true; naturalWidth = 128; };
  try {
    const world = {
      ferryLinks: [{ id: 'changi-ubin' }],
      terrainAt: (x, y) => x === 189 && y === 51 ? TERRAIN.STONE : TERRAIN.WATER,
    };
    const ctx = { fillRect() {}, drawImage: (img, ...rects) => painted.push([img, ...rects]) };
    const view = [189 * 32, 51 * 32, 32, 32];
    drawDistrictFloors(ctx, world, ...view);
    drawDistrictFloors(ctx, world, ...view);
    const canvasWood = { complete: true, naturalWidth: 128, src: 'assets/world/ground-wood.webp' };
    drawDistrictFloors(ctx, world, ...view, canvasWood);
    assert.equal(painted.length, 3);
    assert.equal(painted[0][0].src, canvasWood.src);
    assert.equal(painted[1][0], painted[0][0], 'the deck reuses its first image');
    assert.equal(painted[2][0], canvasWood);
    assert.deepEqual(painted[0].slice(1), painted[2].slice(1));
  } finally {
    if (previous === undefined) delete globalThis.Image;
    else globalThis.Image = previous;
  }
});

test('Marina buildings use upright depth sorting and their reflection starts at the same waterline', () => {
  const previous = globalThis.Image;
  globalThis.Image = class { complete = true; naturalWidth = 1056; naturalHeight = 513; };
  try {
    const world = { terrainAt: () => TERRAIN.WATER };
    const view = [191 * 32 - 140, 173 * 32 - 100, 480, 300];
    for (const drop of [0, ISLAND_WATER_DROP]) {
      const drawables = [], painted = [], flips = [];
      const ctx = { globalAlpha: 1, save() {}, restore() {},
        translate(x, y) { flips.push([x, y]); }, scale(x, y) { flips.push([x, y]); },
        drawImage(image, ...rects) { painted.push([image.src, ...rects]); },
      };
      const waterline = 108 + drop;
      drawMarinaSkylineReflection(ctx, world, ...view, drop);
      collectMarinaSkyline(drawables, () => ctx, world, ...view, drop);
      assert.equal(painted.length, 1, 'only water paint belongs on the ground pass');
      assert.equal(drawables.length, 1, 'the city joins the upright objects');
      assert.deepEqual(flips, [[0, waterline], [1, -1]]);
      const { sortY, lift } = drawables[0];
      assert.equal(sortY * 32 + 12 - view[1] - lift, waterline);
      drawables[0].draw();
      assert.equal(painted[0][0], 'assets/places/marina-bay-skyline.webp');
      assert.deepEqual(painted[1].slice(0, 5), painted[0].slice(0, 5), 'both layers use the same cropped buildings');
      assert.equal(painted[0][6] + painted[0][8], 0, 'the flipped reflection begins at the waterline');
      assert.equal(painted[1][6] + painted[1][8], waterline, 'the skyline reaches down to the waterline');
    }
  } finally {
    if (previous === undefined) delete globalThis.Image;
    else globalThis.Image = previous;
  }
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
