// December batch 03 (WO-14 to WO-21): the seven life skills' world objects wear
// their paintings, each state choosing its own picture, with the drawn ones
// kept while a picture loads and headless.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OBJECTS } from '../src/data/objects.js';
import { APIARIES, HOME_HIVE } from '../src/data/beekeeping.js';
import { FARMS, HOME_PEN } from '../src/data/kampongkeeping.js';
import { ORCHIDS } from '../src/data/orchids.js';
import { drawObjectSprite, worldArt } from '../src/render/sprites.js';
import { farmArtSrc } from '../src/render/penart.js';

// A canvas that records each picture drawn, with where it lands on the page
// (following translate and scale, which place a pen's animal).
function canvas() {
  const drawn = [], stack = [];
  let m = { x: 0, y: 0, s: 1 };
  const noop = () => {};
  const grad = { addColorStop: noop };
  const ctx = {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, lineJoin: '', lineCap: '', filter: 'none',
    save() { stack.push({ ...m }); }, restore() { m = stack.pop() || m; },
    translate(x, y) { m = { x: m.x + x * m.s, y: m.y + y * m.s, s: m.s }; }, scale(k) { m = { ...m, s: m.s * k }; },
    rotate: noop, transform: noop, setTransform: noop, clip: noop, setLineDash: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, arc: noop, ellipse: noop, rect: noop, roundRect: noop,
    quadraticCurveTo: noop, bezierCurveTo: noop, fill: noop, stroke: noop, fillRect: noop, strokeRect: noop, fillText: noop,
    createRadialGradient: () => grad, createLinearGradient: () => grad, measureText: () => ({ width: 10 }),
    drawImage(img, x, y, w, h) { drawn.push([img?.src, m.x + x * m.s, m.y + y * m.s, w * m.s, h * m.s]); },
  };
  return { ctx, drawn };
}
const obj = (objId, extra = {}) => ({ objId, def: OBJECTS[objId], x: 12, y: 20, ...extra });
const world = (key) => `assets/world/${key}.webp`;
const draw = (o, time = 900) => {
  const { ctx, drawn } = canvas();
  drawObjectSprite(ctx, o, 50, 50, time);
  return drawn;
};

const HIVES = [...APIARIES.map((a) => a.hive), HOME_HIVE];
const PENS = [...FARMS.map((f) => f.pen), HOME_PEN];
const SINGLES = ['obj-orchid_board', 'obj-kite_field', 'obj-wau_bench', 'obj-wau_pole', 'obj-bird_hook', 'obj-bird_corner',
  'obj-enchanting_table', 'obj-tinker_bench', 'rock-essence_crystal'];

test('every hive and pen has its three state pictures, the orchid pot its four, and the stations theirs (91 in all)', () => {
  const keys = [
    ...HIVES.flatMap((id) => [0, 1, 2].map((i) => `obj-${id}-${i}`)),
    ...PENS.flatMap((id) => [0, 1, 2].map((i) => `obj-${id}-${i}`)),
    ...[0, 1, 2, 3].map((i) => `obj-orchid_pot-${i}`), ...SINGLES,
  ];
  assert.equal(keys.length, 91);
  for (const k of keys) assert.ok(worldArt().has(k), k);
  for (const id of [...HIVES, ...PENS]) assert.ok(OBJECTS[id], `${id} is an object`);
  assert.ok(!OBJECTS.orchid_board.art && !OBJECTS.orchid_board.tint, 'the orchid board no longer borrows the tinted signboard');
});

test('headless, and while a picture loads, the drawn hive and pen stand in', () => {
  assert.equal(typeof Image, 'undefined');
  assert.deepEqual(draw(obj('hive_buloh')), [], 'the drawn hive');
  assert.deepEqual(draw(obj('pen_goats')).filter(([src]) => src?.startsWith('assets/world/')), [], 'the drawn pen');
});

test('each state picks its picture: a hive empty, filling, full; a pen hungry, content, ready', () => {
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 200; this.naturalHeight = 180; } };
  try {
    const hive = 'hive_kampong';
    assert.equal(draw(obj(hive))[0][0], world(`obj-${hive}-0`), 'no frame: empty');
    assert.equal(draw(obj(hive, { frame: 'hive_frame', fillLeft: 20 }))[0][0], world(`obj-${hive}-1`), 'filling');
    assert.equal(draw(obj(hive, { frame: 'hive_frame', fillLeft: 0 }))[0][0], world(`obj-${hive}-2`), 'full');
    // A state change keeps the picture's place: one crop, one foot.
    const rects = [{}, { frame: 'f', fillLeft: 3 }, { frame: 'f', fillLeft: 0 }].map((s) => draw(obj(hive, s))[0].slice(1).join());
    assert.equal(new Set(rects).size, 1, rects.join(' | '));
    assert.equal(draw(obj(HOME_HIVE, { frame: 'f', fillLeft: 0 }))[0][0], world(`obj-${HOME_HIVE}-2`), 'the home hive');
    // The sheep's pen: the painted pen, then its sheep in the middle (the pen is painted empty).
    const sheep = draw(obj('pen_sheep'));
    assert.deepEqual(sheep.map(([src]) => src), [world('obj-pen_sheep-0'), farmArtSrc('sheep')]);
    assert.equal(draw(obj('pen_sheep', { fed: true, readyLeft: 4 }))[0][0], world('obj-pen_sheep-1'), 'content');
    assert.equal(draw(obj('pen_sheep', { fed: true, readyLeft: 0 }))[0][0], world('obj-pen_sheep-2'), 'ready');
    // The home pen keeps whichever animal you chose.
    assert.deepEqual(draw(obj(HOME_PEN, { animal: 'ducks', fed: true, readyLeft: 0 })).map(([src]) => src),
      [world(`obj-${HOME_PEN}-2`), farmArtSrc('kampong_duck')]);
    // The animal stands inside the pen's picture.
    const [[, px, py, pw, ph], [, ax, ay, aw, ah]] = draw(obj('pen_sheep'));
    assert.ok(ax > px && ax + aw < px + pw && ay > py && ay + ah < py + ph, 'the sheep is inside its pen');
  } finally { delete globalThis.Image; }
});

test('the orchid pot shows its stage, and the stations their pictures with what the code hangs on them', () => {
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 160; this.naturalHeight = 200; } };
  try {
    const kind = ORCHIDS[0].id;
    assert.equal(draw(obj('orchid_pot'))[0][0], world('obj-orchid_pot-0'), 'empty');
    assert.equal(draw(obj('orchid_pot', { kind, growLeft: 9, growTotal: 10 }))[0][0], world('obj-orchid_pot-1'), 'leaves');
    assert.equal(draw(obj('orchid_pot', { kind, growLeft: 2, growTotal: 10 }))[0][0], world('obj-orchid_pot-2'), 'a flower spike');
    assert.equal(draw(obj('orchid_pot', { kind, growLeft: 0, growTotal: 10 }))[0][0], world('obj-orchid_pot-3'), 'in bloom');
    for (const [id, key] of [['orchid_board', 'obj-orchid_board'], ['kite_field', 'obj-kite_field'], ['wau_bench', 'obj-wau_bench'],
      ['bird_corner', 'obj-bird_corner'], ['enchanting_table', 'obj-enchanting_table'], ['tinker_bench', 'obj-tinker_bench']]) {
      assert.deepEqual(draw(obj(id)).map(([src]) => src), [world(key)], id);
    }
    assert.deepEqual(draw(obj('wau_pole', { kite: 'wau_bulan' })).map(([src]) => src),
      [world('obj-wau_pole'), 'assets/icons/item-wau_bulan.webp'], 'the painted kite is hung on the pole');
    assert.deepEqual(draw(obj('bird_hook', { bird: 'white_rumped_shama' })).map(([src]) => src),
      ['assets/icons/bird-white_rumped_shama.webp', world('obj-bird_hook')], 'the painted bird sits behind the cage');
  } finally { delete globalThis.Image; }
});
