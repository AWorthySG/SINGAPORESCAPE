// Cheaper fight rendering: hit numbers, "miss", ability labels and the "!"
// are stamped from cached pictures (no font is ever set on the game's own
// canvas, which forces the page's styles to be worked out mid-frame); the
// effect pool sets a blend, colour or line cap only when it changes; water
// reflections step aside when effects are trimmed and in a phone's boss fight;
// and the creature pass hands each NPC an offset to fill, not a number.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Renderer } from '../src/render/renderer.js';
import { CombatFx } from '../src/render/combatfx.js';
import { makeProjection } from '../src/render/projection.js';
import { reflectionsOn } from '../src/render/terrainfx.js';
import {
  textStamp, drawStamp, stampRes, stampCacheSize, clearNamePillCache, STAMP_CAP, STAMP_LOOKS,
} from '../src/render/namepill.js';

// A 2D context that notes every draw call and every property set on it.
function recordingCtx(canvas = null) {
  const calls = [], sets = [];
  const state = { font: '10px sans-serif', globalAlpha: 1, globalCompositeOperation: 'source-over', strokeStyle: '#000', fillStyle: '#000', lineCap: 'butt', lineJoin: 'miter', lineWidth: 1, canvas };
  const ctx = new Proxy(state, {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'calls') return calls;
      if (k === 'sets') return sets;
      if (k === 'measureText') return (s) => ({ width: String(s).length * 6, actualBoundingBoxAscent: 7, actualBoundingBoxDescent: 2 });
      if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => ({ addColorStop() {} });
      if (k === 'getTransform') return () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 });
      return (...a) => { calls.push([k, ...a]); };
    },
    set(o, k, v) { sets.push([k, v]); o[k] = v; return true; },
  });
  return ctx;
}

// A stand-in page that makes canvases (off the page) with recording contexts.
function withCanvases(fn) {
  const made = [];
  const had = Object.hasOwn(globalThis, 'document'), prev = globalThis.document;
  globalThis.document = {
    createElement(tag) {
      const cv = { tag, width: 0, height: 0 };
      cv.getContext = () => (cv.ctx ||= recordingCtx(cv));
      made.push(cv);
      return cv;
    },
  };
  try { return fn(made); } finally { if (had) globalThis.document = prev; else delete globalThis.document; }
}

function fightScene(tilt) {
  const mk = (x, y, boss) => ({ x: x / 32, y: y / 32, def: boss ? { boss: true, scale: 2 } : {}, renderCenter(o = {}) { o.x = x; o.y = y; return o; } });
  const ents = [mk(120, 200), mk(260, 220, true), mk(200, 400)];
  const effects = [];
  const kinds = [{ dmg: 12 }, { dmg: 12345, crit: true }, { dmg: 88, critX: 2, hits: 3 }, { dmg: 4321, critX: 4 }, { dmg: 0 },
    { dmg: 0, text: 'Dodged!' }, { dmg: 77, aoe: true, tint: '#7fc3ff', hits: 2 }, { dmg: 15, secondary: 'splash', hits: 2 },
    { dmg: 9, secondary: 'periodic' }, { dmg: 56, weak: true, tint: '#ffb347' }];
  let i = 0;
  for (const entity of ents) for (const k of kinds) {
    const age = [40, 300, 700][i++ % 3];
    effects.push({ type: 'hitsplat', entity, hits: 1, fan: (i % 3) - 1, row: i % 2, life: 1000 - age, maxLife: 1000, ...k });
  }
  const r = Object.create(Renderer.prototype);
  r.game = { effects, player: {}, camera: { dpr: 2, zoom: 1, viewW: 400, viewH: 600 } };
  r._now = 5000; r._pillRes = 2;
  r._pj = tilt ? Object.assign(makeProjection(tilt, 400, 600), { D: 2 }) : null;
  return r;
}

test('hit numbers are stamped from cached pictures: no font, text or measuring on the game canvas', () => {
  clearNamePillCache();
  for (const tilt of [0, 1.6]) {
    withCanvases((made) => {
      const r = fightScene(tilt);
      r.ctx = recordingCtx({ isConnected: true });
      r._drawSplats(0, 0);
      const fontSets = r.ctx.sets.filter(([k]) => k === 'font');
      assert.deepEqual(fontSets, [], 'no font is set on the game canvas');
      for (const op of ['fillText', 'strokeText', 'measureText']) {
        assert.ok(!r.ctx.calls.some(([k]) => k === op), `no ${op} on the game canvas`);
      }
      const stamped = r.ctx.calls.filter(([k, src]) => k === 'drawImage' && made.includes(src));
      assert.ok(stamped.length >= 25, `every number is a stamp (${stamped.length})`);
      // Only a crit's burst and a miss's puff still save and restore round themselves.
      const saves = r.ctx.calls.filter(([k]) => k === 'save').length;
      assert.ok(saves <= 9, `${saves} saves for 30 numbers`);
      // The words were painted once, onto canvases off the page.
      assert.ok(made.some((cv) => cv.ctx?.calls.some(([k, s]) => k === 'fillText' && s === 'Dodged!')));
      // A second frame paints nothing new: every stamp comes from the cache.
      const before = made.length;
      r._drawSplats(0, 0);
      assert.equal(made.length, before, 'no new canvases on the next frame');
      // Each number is set in one transform, and the canvas is left at full opacity.
      assert.ok(r.ctx.calls.filter(([k]) => k === 'setTransform').length >= 25);
      assert.equal(r.ctx.globalAlpha, 1);
    });
  }
});

test('a stamp keeps its words, colour and scale apart, and the stamp cache stays bounded', () => {
  clearNamePillCache();
  withCanvases(() => {
    const a = textStamp(STAMP_LOOKS.splat, '42', 1.5, '#c81e1e');
    assert.equal(textStamp(STAMP_LOOKS.splat, '42', 1.5, '#c81e1e'), a, 'the same stamp comes back');
    assert.notEqual(textStamp(STAMP_LOOKS.splat, '42', 1.5, '#f2c029'), a, 'another colour is another stamp');
    assert.notEqual(textStamp(STAMP_LOOKS.splat, '42', 2, '#c81e1e'), a, 'another scale too');
    assert.notEqual(textStamp(STAMP_LOOKS.splatCrit, '42', 1.5, '#c81e1e'), a, 'and another look');
    // Painted at its scale, with room for the disc round the words.
    assert.equal(a.cv.width, Math.ceil(a.w * 1.5 - 1e-9));
    assert.ok(a.w >= 16 && a.h >= 16, 'the disc fits');
    assert.equal(a.tw, 12, 'the words were measured off the page');
    for (let i = 0; i < STAMP_CAP * 2; i++) textStamp(STAMP_LOOKS.splat, String(i), 1.5, '#c81e1e');
    assert.ok(stampCacheSize() <= STAMP_CAP, `at most ${STAMP_CAP} kept: ${stampCacheSize()}`);
    clearNamePillCache();
    assert.equal(stampCacheSize(), 0, 'a font refresh repaints the stamps too');
  });
  // A slow camera drift only repaints at quarter steps; tiny scales stay small.
  assert.equal(stampRes(1.44), 1.5);
  assert.equal(stampRes(1.5), 1.5);
  assert.equal(stampRes(0.3), 0.5);
  assert.equal(stampRes(20), 8);
});

test('a stamp pushed out of the cache hands its canvas on, so a long fight stops making canvases', () => {
  clearNamePillCache();
  withCanvases((made) => {
    const first = textStamp(STAMP_LOOKS.splat, '0', 1.5, '#c81e1e');
    const start = made.length;   // (its canvas, and the one words are measured on)
    for (let i = 1; i < STAMP_CAP; i++) textStamp(STAMP_LOOKS.splat, String(i), 1.5, '#c81e1e');
    assert.equal(made.length, start + STAMP_CAP - 1, 'a canvas a stamp while the cache fills');
    // A fight's stream of new numbers: each pushes the oldest out and takes its canvas.
    let last = null;
    for (let i = 0; i < STAMP_CAP * 2; i++) last = textStamp(STAMP_LOOKS.crit, String(1000 + i), 2);
    assert.equal(made.length, start + STAMP_CAP, 'only one more canvas, however long the fight');
    assert.equal(first.cv, null, 'a stamp pushed out lets go of its canvas');
    assert.ok(made.indexOf(last.cv) < start + STAMP_CAP - 1, 'the newest stamp is on a handed-on canvas');
    const words = last.cv.ctx.calls.filter(([k]) => k === 'fillText');
    assert.equal(words.at(-1)[1], String(1000 + STAMP_CAP * 2 - 1), 'painted with its own words');
    assert.equal(last.cv.width, Math.ceil(last.w * 2 - 1e-9), 'and sized for them');
    // A font refresh lets the waiting canvases go too.
    clearNamePillCache();
    const before = made.length;
    const fresh = textStamp(STAMP_LOOKS.splat, '7', 1.5, '#c81e1e');
    assert.ok(made.indexOf(fresh.cv) >= before, 'a fresh canvas after a font refresh');
  });
});

test('a boss\'s entrance banner sets no font on the game canvas: its name and level are stamps', () => {
  clearNamePillCache();
  withCanvases((made) => {
    const r = Object.create(Renderer.prototype);
    r.game = { cine: { flash: 0, intro: { t: 600, name: 'Toman Tyrant', level: 42, plate: 'Level 42 · Thick-hided' } }, camera: { zoom: 1 }, currentZoneName: 'MacRitchie Reservoir' };
    r.ctx = recordingCtx({ isConnected: true });
    r._drawCinematics(400, 800);
    assert.deepEqual(r.ctx.sets.filter(([k]) => k === 'font'), [], 'no font is set on the game canvas');
    for (const op of ['fillText', 'strokeText', 'measureText']) assert.ok(!r.ctx.calls.some(([k]) => k === op), `no ${op} on the game canvas`);
    const painted = (words) => made.find((cv) => cv.ctx?.calls.some(([k, s]) => k === 'fillText' && s === words));
    const name = painted('TOMAN TYRANT'), plate = painted('Level 42 · Thick-hided');
    assert.ok(name && plate, 'both were painted off the page');
    assert.ok(name.ctx.calls.some(([k, s]) => k === 'strokeText' && s === 'TOMAN TYRANT'), 'the name keeps its navy edge');
    for (const cv of [name, plate]) assert.ok(r.ctx.calls.some(([k, src]) => k === 'drawImage' && src === cv), 'and stamped onto the banner');
  });
});

test('headless, a stamp paints its words straight onto the context, as before', () => {
  clearNamePillCache();
  const ctx = recordingCtx();
  const s = textStamp(STAMP_LOOKS.crit, '1.2K', 2);
  assert.equal(s.cv, null);
  drawStamp(ctx, s, 5, 6);
  assert.ok(ctx.calls.some(([k, t]) => k === 'strokeText' && t === '1.2K'));
  assert.deepEqual(ctx.calls.find(([k]) => k === 'fillText'), ['fillText', '1.2K', 5, 6], 'at the spot asked for');
  // A word on a card puts its card round the same spot.
  drawStamp(ctx, textStamp(STAMP_LOOKS.word, 'Dodged!', 2), 50, 60);
  assert.deepEqual(ctx.calls.find(([k, t]) => k === 'fillText' && t === 'Dodged!'), ['fillText', 'Dodged!', 50, 61]);
  assert.ok(ctx.calls.some(([k, x, y, w, h]) => k === 'roundRect' && x === 50 - w / 2 && y === 52 && h === 16));
});

test('ability labels and level ribbons are stamps too: the effect pool sets no font', () => {
  clearNamePillCache();
  withCanvases((made) => {
    const fx = new CombatFx();
    fx.label(100, 100, 'Ground Slam!', '#C2185B', 1200, 1.1);
    fx.levelPop(200, 200, 'Attack 42!');
    fx.update(16);
    const ctx = recordingCtx({ isConnected: true });
    fx.draw(ctx, 0, 0, null, true);
    assert.deepEqual(ctx.sets.filter(([k]) => k === 'font'), []);
    assert.ok(!ctx.calls.some(([k]) => k === 'fillText' || k === 'measureText'));
    assert.ok(made.some((cv) => cv.ctx?.calls.some(([k, s]) => k === 'fillText' && s === 'Ground Slam!')));
  });
});

// The state each draw call depends on, so two passes can be compared: a
// stroke its blend, colour, cap, width and opacity, a fill its blend, colour
// and opacity, a picture its blend and opacity.
function drawStates(ctx) {
  const out = [];
  const keys = ['globalCompositeOperation', 'strokeStyle', 'fillStyle', 'lineCap', 'lineJoin', 'lineWidth', 'globalAlpha'];
  const uses = {
    stroke: ['globalCompositeOperation', 'strokeStyle', 'lineCap', 'lineWidth', 'globalAlpha'],
    strokeRect: ['globalCompositeOperation', 'strokeStyle', 'lineWidth', 'globalAlpha'],
    fill: ['globalCompositeOperation', 'fillStyle', 'globalAlpha'],
    fillRect: ['globalCompositeOperation', 'fillStyle', 'globalAlpha'],
    drawImage: ['globalCompositeOperation', 'globalAlpha'],
  };
  const stack = [];
  return new Proxy(ctx, {
    get(o, k) {
      if (k === 'states') return out;
      if (k === 'save') return () => stack.push(keys.map((x) => o[x]));
      if (k === 'restore') return () => { const v = stack.pop(); keys.forEach((x, i) => { o[x] = v[i]; }); };
      if (uses[k]) return () => out.push([k, ...uses[k].map((x) => o[x])]);
      return o[k];
    },
    set(o, k, v) { o[k] = v; return true; },
  });
}

test('the effect pool sets a blend, colour or cap only when it changes, and draws the same whatever it was handed', () => {
  const fx = new CombatFx();
  for (let i = 0; i < 6; i++) fx.impact('pierce', 100 + i * 30, 100, { from: { x: 0, y: 100 } });
  fx.impact('bullet', 300, 300, { from: { x: 0, y: 0 } });
  fx.impact('blunt', 200, 200, {});
  fx.critStars(220, 220, {});
  fx.coinSparkle(250, 250);
  fx.burstOf('bolt', 50, 50, 3, { col: '#ffe066' });
  fx.burstOf('gust', 60, 60, 2, { col: '#aee' });
  fx.update(30);
  // In a busy fight (detail off), a run of sparks shares one blend, colour and cap.
  const ctx = recordingCtx();
  fx.draw(ctx, 0, 0, null, false);
  const count = (k) => ctx.sets.filter(([x]) => x === k).length;
  const strokes = ctx.calls.filter(([k]) => k === 'stroke').length;
  assert.ok(strokes > 30, `plenty drawn (${strokes})`);
  // #1195 cut the sparks each hit leaves (78 strokes down to 50) while each
  // effect still sets its blend once, so the ratio is now about one in four.
  assert.ok(count('globalCompositeOperation') < strokes / 3, `blend set ${count('globalCompositeOperation')} times for ${strokes} strokes`);
  assert.ok(count('lineCap') <= 3, `line cap set ${count('lineCap')} times`);
  assert.ok(count('strokeStyle') < strokes, `stroke colour set ${count('strokeStyle')} times for ${strokes} strokes`);
  assert.equal(ctx.globalCompositeOperation, 'source-over', 'left painting over');
  assert.equal(ctx.lineCap, 'butt');
  // Whatever state the canvas arrives in, every piece draws with the same state.
  const clean = drawStates(recordingCtx());
  fx.draw(clean, 0, 0, makeProjection(1.6, 800, 600), true);
  const messy = drawStates(recordingCtx());
  Object.assign(messy, { globalCompositeOperation: 'multiply', strokeStyle: '#123456', fillStyle: '#654321', lineCap: 'square', lineJoin: 'bevel' });
  fx.draw(messy, 0, 0, makeProjection(1.6, 800, 600), true);
  assert.ok(clean.states.length > 40);
  assert.deepEqual(messy.states, clean.states);
});

test('reflections step aside when effects are trimmed and in a boss fight on a phone', () => {
  const boss = { alive: true, def: { boss: true } }, rat = { alive: true, def: {} };
  const player = { target: rat };
  const game = (o = {}) => ({ player, lowFx: false, fxTrim: false, performanceDepth: false, autoRenderStep: 0, nearbyNpcs: () => [boss, rat], ...o });
  assert.equal(reflectionsOn(game()), true, 'full graphics on a computer');
  assert.equal(reflectionsOn(game({ lowFx: true })), false, 'low graphics');
  assert.equal(reflectionsOn(game({ autoRenderStep: 1, performanceDepth: true, fxTrim: true })), false, 'the adaptive ladder trimmed effects');
  assert.equal(reflectionsOn(game({ fxTrim: true })), false, 'slow frames');
  assert.equal(reflectionsOn(game({ fxTrim: true, performanceDepth: true })), true, 'the Performance profile keeps its few');
  // A phone (no desktop display settings) in an ordinary fight keeps them...
  assert.equal(reflectionsOn(game({ desktopDisplay: null })), true);
  // ...but not while fighting a boss, as its target or its quarry.
  player.target = boss;
  assert.equal(reflectionsOn(game({ desktopDisplay: null })), false);
  assert.equal(reflectionsOn(game({ desktopDisplay: {} })), true, 'a computer keeps them in a boss fight');
  player.target = null; boss.target = player;
  assert.equal(reflectionsOn(game({ desktopDisplay: null })), false, 'a boss on you counts too');
  boss.alive = false;
  assert.equal(reflectionsOn(game({ desktopDisplay: null })), true);
});

test('the creature pass gives each NPC an offset to fill, not a number', async () => {
  const { Game } = await import('../src/game/game.js');
  const { clearSave } = await import('../src/game/save.js');
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  g.camera.resize(800, 600);
  const near = g.nearbyNpcs().filter((n) => n.alive).slice(0, 3);
  assert.ok(near.length, 'someone nearby');
  const p = g.player.renderCenter();
  for (const [i, n] of near.entries()) { n.x = n.tx = g.player.x + i + 1; n.y = n.ty = g.player.y; }
  g.camera.follow(p.x, p.y, 1);
  const seen = [];
  for (const n of near) {
    const own = n.renderOffset;
    n.renderOffset = function (out) { seen.push(typeof out); return own.call(this, out); };
  }
  const r = new Renderer(g, { width: 800, height: 600 }, recordingCtx());
  r.render(1000);
  assert.ok(seen.length > 0, 'the creatures were drawn');
  assert.ok(seen.every((t) => t === 'object' || t === 'undefined'), `offsets handed over: ${seen}`);
});
