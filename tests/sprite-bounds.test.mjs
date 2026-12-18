// A promise sprites.js makes to save drawing work, checked against a 2D context
// that records where everything lands (Node has no DOM, so pictures and
// canvases are stand-ins that are always loaded): a rigged monster's hit flash
// is coloured from a box on its scratch canvas, and that box holds every posed
// layer, so no part of the flash is lost. And one the renderer makes: a dying
// pack monster keeps to its sticker in low graphics or slow frames, as the live
// ones do.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

// A context that keeps its transform and notes the screen box of each draw.
const contexts = [];
function recordingCtx(canvas) {
  const c = { canvas, m: [1, 0, 0, 1, 0, 0], stack: [], ops: [], globalAlpha: 1, globalCompositeOperation: 'source-over', filter: 'none' };
  const mul = (a, b, cc, d, e, f) => { const [A, B, C, D, E, F] = c.m; c.m = [A * a + C * b, B * a + D * b, A * cc + C * d, B * cc + D * d, A * e + C * f + E, B * e + D * f + F]; };
  const box = (x, y, w, h) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
      const X = c.m[0] * px + c.m[2] * py + c.m[4], Y = c.m[1] * px + c.m[3] * py + c.m[5];
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    return [x0, y0, x1, y1];
  };
  Object.assign(c, {
    save() { c.stack.push([[...c.m], c.globalAlpha, c.globalCompositeOperation, c.filter]); },
    restore() { const s = c.stack.pop(); if (s) [c.m, c.globalAlpha, c.globalCompositeOperation, c.filter] = s; },
    setTransform(a, b, cc, d, e, f) { c.m = [a, b, cc, d, e, f]; },
    transform: mul,
    translate(x, y) { mul(1, 0, 0, 1, x, y); },
    scale(x, y) { mul(x, 0, 0, y, 0, 0); },
    rotate(r) { const co = Math.cos(r), si = Math.sin(r); mul(co, si, -si, co, 0, 0); },
    drawImage(img, ...a) {
      const d = a.length === 2 ? [a[0], a[1], img.width, img.height] : a.length === 4 ? a : a.slice(4);
      c.ops.push({ op: 'drawImage', img, args: a, box: box(...d) });
    },
    ellipse(x, y, rx, ry) { c.ops.push({ op: 'ellipse', box: box(x - rx, y - ry, rx * 2, ry * 2) }); },
    arc(x, y, r) { c.ops.push({ op: 'arc', box: box(x - r, y - r, r * 2, r * 2) }); },
    fillRect(x, y, w, h) { c.ops.push({ op: 'fillRect', comp: c.globalCompositeOperation, args: [x, y, w, h], box: box(x, y, w, h) }); },
    measureText: () => ({ width: 10 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  });
  for (const k of ['beginPath', 'closePath', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'roundRect', 'fill', 'stroke',
    'clip', 'clearRect', 'strokeRect', 'fillText', 'strokeText', 'setLineDash']) c[k] = () => {};
  contexts.push(c);
  return c;
}
function fakeCanvas() {
  const cv = { width: 300, height: 150, _ctx: null };
  cv.getContext = () => cv._ctx || (cv._ctx = recordingCtx(cv));
  return cv;
}
// Every picture "loads" at once, at a size the test picks.
let picSize = [320, 311];
globalThis.Image = class { constructor() { [this.naturalWidth, this.naturalHeight] = picSize; this.width = this.naturalWidth; this.height = this.naturalHeight; this.complete = true; } };
globalThis.document = { createElement: () => fakeCanvas() };

const S = await import('../src/render/sprites.js');
const { NPCS } = await import('../src/data/npcs.js');
const { bakeBudget } = await import('../src/render/governor.js');
// Every monster and boss now moves on a parts rig (the December art). Until a
// rig's parts have loaded, the creature draws as its painted sticker, and in
// full graphics walks as a puppet cut from it. L is a second copy of
// sprites.js for that moment: its part pictures, made while PartsLoading
// stands in for Image, never finish loading.
const L = await import('../src/render/sprites.js?parts-loading');
const Painted = globalThis.Image;
class PartsLoading extends Painted {
  get complete() { return !/\/rig\//.test(this.src || ''); }
  set complete(v) {}
}

const within = (b, o, slack = 1e-6) => b[0] >= o[0] - slack && b[1] >= o[1] - slack && b[2] <= o[2] + slack && b[3] <= o[3] + slack;

test('a rigged monster\'s hit flash is coloured from a box that holds every posed layer', () => {
  let checked = 0;
  // Ink outlines are baked a few a frame in the game (governor.js BakeBudget); here every rig is inked at once.
  const was = bakeBudget.ms;
  bakeBudget.ms = Infinity;
  for (const id of S.rigIds()) {
    const kind = S.rigKind(id);
    if (kind !== 'boss' && kind !== 'species') continue;
    const def = kind === 'boss' ? NPCS[id] : Object.values(NPCS).find((d) => d.family === id && !d.boss && d.sprite);
    if (!def || !def.sprite) continue;
    for (const extra of [{ hurt: 150 }, { hurt: 150, attackK: 0.45, moving: true, move: 1 }, { windup: true, castK: 0.5 }, { hurt: 90, attackK: 0.8 }]) {
      for (const t of [0, 1234.5, 5678, 99999]) {
        for (const c of contexts) c.ops.length = 0;
        const screen = recordingCtx(fakeCanvas());
        S.drawCreature(screen, id, 100, 120, { time: t, facing: { dx: 1, dy: 0 }, scale: def.scale || 1, sprite: def.sprite, color: def.color,
          boss: def.boss, family: kind === 'boss' ? def.family : id, ...extra });
        // The tinted copy takes (sx, sy, sw, sh) of the scratch canvas onto the same spot of its own: find that copy,
        // then the scratch canvas's posed layers. (The screen copies the same area out, to another spot.)
        const copy = contexts.flatMap((c) => c.ops.filter((o) => o.op === 'drawImage' && o.args.length === 8 && o.img.getContext &&
          o.args[4] === o.args[0] && o.args[5] === o.args[1]).map((o) => ({ c, o })))[0];
        assert.ok(copy, `${id}: the flash takes a tinted copy`);
        const [sx, sy, sw, sh] = copy.o.args;
        const scratch = copy.o.img._ctx;
        const layers = scratch.ops.filter((o) => o.op === 'drawImage');
        assert.ok(layers.length >= 2, `${id}: its layers were composed`);
        // (Only the part of a layer on the scratch canvas counts: the rest is cut off anyway. A whole
        // layer's navy copy, as these stand-in pictures give, can reach past the canvas's edge.)
        const cw = copy.o.img.width, ch = copy.o.img.height;
        const onCanvas = (b) => [Math.max(0, b[0]), Math.max(0, b[1]), Math.min(cw, b[2]), Math.min(ch, b[3])];
        for (const l of layers) assert.ok(within(onCanvas(l.box), [sx, sy, sx + sw, sy + sh]), `${id} at ${t}: a layer at ${l.box.map((v) => v.toFixed(1))} lies outside the flash box ${[sx, sy, sx + sw, sy + sh]}`);
        // ...and the colour goes on over that same box, and only there.
        const fill = copy.c.ops.find((o) => o.op === 'fillRect');
        assert.deepEqual(fill.args, [sx, sy, sw, sh]);
        assert.equal(fill.comp, 'source-atop');
        checked++;
      }
    }
  }
  bakeBudget.ms = was;
  assert.ok(checked > 100, `checked ${checked} flashes`);
});

test('a dying pack monster falls as its sticker when frames are trimmed or graphics are low', async () => {
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  picSize = [256, 256];
  const { Game } = await import('../src/game/game.js');
  const { Renderer } = await import('../src/render/renderer.js');
  const g = new Game();
  g.start();
  g.camera.resize(800, 600);
  g.camera.follow(g.player.x * 32, g.player.y * 32);
  // A rat (it has a parts rig) beside the hero, part-way through its fall.
  const rat = g.npcs.find((n) => n.def.family === 'rat' && !n.def.boss);
  rat.x = rat.tx = g.player.x + 1; rat.y = rat.ty = g.player.y; rat.alive = false; rat.deathT = 200; rat.hurt = 0;
  g._near = null; g._around = null;
  const screen = recordingCtx(fakeCanvas());
  const r = new Renderer(g, screen.canvas, screen);
  const rigDraws = (trim, low) => {
    g.fxTrim = trim; g.lowFx = low;
    for (const c of contexts) c.ops.length = 0;
    r.render(1000);
    return contexts.flatMap((c) => c.ops).filter((o) => o.op === 'drawImage' && /species\/rig\/rat_/.test(o.img.src || '')).length;
  };
  // Bakes cost nothing here: on a slow runner the frame's bake allowance
  // ran out before the rat's rig was inked, so it fell as its sticker for
  // that reason instead (governor.js).
  const spend = bakeBudget.spend;
  bakeBudget.spend = () => {};
  try {
    assert.ok(rigDraws(false, false) > 0, 'full graphics: it falls with its moving parts');
    assert.equal(rigDraws(true, false), 0, 'frames trimmed: it falls as its sticker, like the live ones');
    assert.equal(rigDraws(false, true), 0, 'low graphics: likewise');
  } finally { bakeBudget.spend = spend; }
});

test('an exhausted bake budget draws the painted monster and prepares its sticker on a later frame', () => {
  const { ms, clock, defaultMs } = bakeBudget;
  let now = 0;
  // A new frame resets the allowance to the default (governor.js, #1125).
  bakeBudget.ms = bakeBudget.defaultMs = 1;
  bakeBudget.clock = () => ++now;
  const render = (family, sprite) => {
    const screen = recordingCtx(fakeCanvas());
    S.drawCreature(screen, family, 100, 120, { family, sprite, low: true });
    assert.equal(screen.ops.length, 1);
    return screen.ops[0].img;
  };
  try {
    bakeBudget.frame();
    assert.equal(typeof render('paddy_locust', 'insect').getContext, 'function');
    const direct = render('hyacinth_tangle', 'plant');
    assert.match(direct.src, /species\/hyacinth_tangle\.webp/);
    assert.equal(typeof render('paddy_locust', 'insect').getContext, 'function', 'a cached sticker is still available');
    bakeBudget.frame();
    assert.equal(typeof render('hyacinth_tangle', 'plant').getContext, 'function');
  } finally {
    bakeBudget.ms = ms; bakeBudget.defaultMs = defaultMs;
    bakeBudget.clock = clock;
    bakeBudget.frame();
  }
});

test('low and trimmed graphics draw ordinary monsters in one blit without preparing their puppet', () => {
  const { ms, clock, defaultMs } = bakeBudget;
  const createElement = document.createElement;
  let reads = 0, now = 0;
  document.createElement = () => {
    const canvas = fakeCanvas();
    canvas.getContext().getImageData = (x, y, w, h) => {
      reads++;
      const data = new Uint8ClampedArray(w * h * 4);
      for (let py = 20; py < 80; py++) for (let px = 30; px < 100; px++) {
        data[(py * w + px) * 4 + 3] = 255;
      }
      return { data };
    };
    return canvas;
  };
  // An ordinary painted monster whose parts are still loading, so it walks as a puppet cut
  // from its still. Every species has since been rigged, so it is picked from the data
  // (a serpent first, as before) and drawn by L.
  const painted = Object.values(NPCS).filter((d) => !d.boss && d.sprite && L.speciesArt().has(d.family)
    && L.creaturePuppetKind(d.sprite, d.family));
  const ex = painted.find((d) => d.sprite === 'serpent') || painted[0];
  const render = (extra = {}) => {
    const screen = recordingCtx(fakeCanvas());
    L.drawCreature(screen, ex.family, 100, 120, {
      family: ex.family, sprite: ex.sprite, moving: true, walk: 0.3, ...extra,
    });
    return screen.ops.filter(({ op }) => op === 'drawImage').length;
  };
  try {
    globalThis.Image = PartsLoading;
    assert.ok(ex, 'a painted monster whose parts are loading is left to draw as a puppet');
    // A new frame resets the allowance to the default (governor.js, #1125).
    bakeBudget.ms = bakeBudget.defaultMs = 1;
    bakeBudget.clock = () => ++now;
    bakeBudget.frame();
    assert.equal(render(), 1, 'the sticker bake uses up the allowance');
    assert.equal(reads, 0, 'the puppet readback waits for a fresh frame');
    bakeBudget.frame();
    assert.equal(render({ low: true }), 1);
    assert.equal(render({ trim: true }), 1);
    assert.equal(reads, 0);
    assert.ok(render() > 1, 'full graphics animate the painted body in pieces');
    assert.equal(reads, 1, 'puppet geometry is measured once');
    assert.ok(render() > 1, 'cached geometry is available after the allowance is spent');
    assert.equal(reads, 1);
  } finally {
    globalThis.Image = Painted;
    document.createElement = createElement;
    bakeBudget.ms = ms; bakeBudget.defaultMs = defaultMs;
    bakeBudget.clock = clock;
    bakeBudget.frame();
  }
});

test('painted turtles reuse their sticker across walk phases', () => {
  const draw = (walk) => {
    const screen = recordingCtx(fakeCanvas());
    S.drawCreature(screen, 'sea_turtle', 100, 120, {
      family: 'sea_turtle', sprite: 'turtle', low: true, moving: true, walk,
    });
    return screen.ops[0].img;
  };
  bakeBudget.frame();
  assert.equal(draw(0.5), draw(1.5));
});

function scaledScreen(screenScale) {
  const screen = recordingCtx(fakeCanvas());
  screen.scale(screenScale, screenScale);
  screen.getTransform = () => {
    const [a, b, c, d, e, f] = screen.m;
    return { a, b, c, d, e, f };
  };
  return screen;
}

// `sprites` L draws the creature's sticker while its parts load (see above).
function paintedDraws(id, screenScale, { alpha = 1, sprites = S, ...opts } = {}) {
  const screen = scaledScreen(screenScale);
  screen.globalAlpha = alpha;
  const { boss, family, sprite, scale, color } = NPCS[id];
  bakeBudget.frame();
  if (sprites === L) globalThis.Image = PartsLoading;
  try {
    sprites.drawCreature(screen, id, 100, 120, { boss, family, sprite, scale, color, calm: true, pet: true, ...opts });
  } finally { globalThis.Image = Painted; }
  return screen.ops.filter(({ op }) => op === 'drawImage');
}

function readableCanvas() {
  const canvas = fakeCanvas();
  canvas.getContext().getImageData = (x, y, w, h) => {
    const data = new Uint8ClampedArray(w * h * 4);
    for (let py = 20; py < 80; py++) for (let px = 30; px < 100; px++) data[(py * w + px) * 4 + 3] = 255;
    return { data };
  };
  return canvas;
}

test('painted creature stickers add resolution for close-ups without changing their footprint', () => {
  const still = (id, screenScale, opts) => {
    const draws = paintedDraws(id, screenScale, { still: true, sprites: L, ...opts });
    assert.equal(draws.length, 1);
    const [draw] = draws;
    assert.deepEqual(draw.args, [-40, -50, 80, 76], 'a denser sticker occupies the same local box');
    return draw.img;
  };
  const boss = 'breakwater_terrapin';
  const distant = still(boss, 1);
  const close = still(boss, 3);
  assert.equal(distant.width, 160);
  assert.ok(close.width > distant.width && close.height > distant.height, 'a close boss gets more pixels on both axes');
  assert.equal(still(boss, 3.1), close, 'nearby transforms reuse the same density tier');
  assert.equal(still(boss, 3, { low: true }), distant, 'low graphics keeps the baseline density');
  const trimmed = still(boss, 3, { trim: true });
  assert.ok(trimmed.width <= 320 && trimmed.width < close.width, 'a trimmed boss uses at most 4× density');
  assert.equal(still('canopy_lantern_beetle', 3, { trim: true }).width, 160, 'trimmed packs use 2× density');
});

test('animated painted boss strips and hit flashes sample the denser sticker at the same local size', () => {
  const { ms } = bakeBudget;
  const createElement = document.createElement;
  document.createElement = readableCanvas;
  try {
    bakeBudget.ms = Infinity;
    const boss = 'eclipse_archivist';
    const baseline = paintedDraws(boss, 3, { hurt: 180, low: true, sprites: L });
    const close = paintedDraws(boss, 3, { hurt: 180, sprites: L });
    const strips = baseline.length / 2;
    assert.ok(Number.isInteger(strips) && strips > 1, 'the body and its flash each draw several animated strips');
    assert.equal(close.length, baseline.length);
    const ratio = close[0].img.width / baseline[0].img.width;
    assert.ok(ratio > 1);
    for (const [i, draw] of close.entries()) {
      const args = baseline[i].args;
      assert.equal(draw.args.length, 8, 'a strip uses a source rectangle');
      assert.deepEqual(draw.args.slice(0, 4), args.slice(0, 4).map((n) => n * ratio));
      assert.deepEqual(draw.args.slice(4), args.slice(4));
    }
    const hit = close[strips].img;
    assert.equal(hit.width, close[0].img.width);
    assert.equal(hit._ctx.ops.find(({ op }) => op === 'drawImage').img, close[0].img, 'the flash is copied from the detailed sticker');
  } finally {
    document.createElement = createElement;
    bakeBudget.ms = ms;
    bakeBudget.frame();
  }
});

test('close-up rig parts retain the original paint samples without baking new outlines', () => {
  const { ms, clock } = bakeBudget;
  const createElement = document.createElement;
  const body = new Image();
  const rig = { order: ['body'], parts: {} };
  const draw = (screenScale, opts = {}) => {
    const screen = scaledScreen(screenScale);
    S.drawRigParts(screen, rig, { body }, opts, 0, -20, -30, 40, 40, null, 3);
    return screen.ops.filter(({ op }) => op === 'drawImage');
  };
  try {
    document.createElement = readableCanvas;
    bakeBudget.clock = () => 0;
    bakeBudget.ms = Infinity;
    bakeBudget.frame();
    const [outline, ordinary] = draw(1);
    bakeBudget.ms = 1;
    bakeBudget.spend(2);
    assert.equal(draw(5)[1].img, ordinary.img, 'the ordinary paint stays while the detail bake waits');
    bakeBudget.frame();
    const [closeOutline, detail] = draw(5);
    assert.equal(closeOutline.img, outline.img, 'the outline is reused at its normal density');
    assert.deepEqual(detail.args, ordinary.args, 'the part still fits the same world rectangle');
    assert.ok(detail.img.width > ordinary.img.width && detail.img.height > ordinary.img.height);
    const crop = detail.img._ctx.ops.find(({ op }) => op === 'drawImage');
    assert.equal(crop.img, body);
    assert.deepEqual(crop.args.slice(2, 4), crop.args.slice(6), 'the crop copies the original source pixels at 1:1');
    assert.equal(draw(5)[1].img, detail.img, 'the native crop is reused');
    assert.equal(draw(5, { trim: true })[1].img, ordinary.img, 'trimmed frames draw the smaller crop');
  } finally {
    document.createElement = createElement;
    bakeBudget.clock = clock;
    bakeBudget.ms = ms;
    bakeBudget.frame();
  }
});

test('a close rig hit flash and fade compose at a higher density without changing world bounds', () => {
  const boss = 'spider_queen';
  const opts = { scale: 1 };
  const low = paintedDraws(boss, 8, { ...opts, hurt: 180, low: true });
  const normal = paintedDraws(boss, 8, { ...opts, hurt: 180 });
  const fade = paintedDraws(boss, 8, { ...opts, alpha: 0.6 });
  assert.equal(low.length, 2);
  assert.equal(normal.length, 2);
  assert.equal(fade.length, 1);
  for (const [i, draw] of normal.entries()) {
    assert.ok(draw.img.width > low[i].img.width && draw.img.height > low[i].img.height);
  }
  assert.equal(fade[0].img, normal[0].img, 'the fade uses the same detailed scratch as a hit');
  // Each copies only the posed area of its scratch canvas, to where that area
  // lay when the whole canvas was drawn over the local box -40, -50, 80 by 76.
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  for (const { img, args } of [...low, ...normal, ...fade]) {
    assert.equal(args.length, 8, 'only the posed area is copied');
    const [sx, sy, sw, sh, dx, dy, dw, dh] = args, k = img.width / 80;
    assert.ok(close(img.height / k, 76), 'the scratch canvas spans the same local box');
    assert.ok(sw > 0 && sh > 0 && sx >= 0 && sy >= 0 && sx + sw <= img.width && sy + sh <= img.height, 'an area on the canvas');
    assert.ok(close(dx, -40 + sx / k) && close(dy, -50 + sy / k) && close(dw, sw / k) && close(dh, sh / k), 'in the same place at the same size');
  }
});

test('a rig composed on its scratch canvas clears only what the last one covered', () => {
  const boss = 'spider_queen';
  // See-through (the hero behind it), so it is composed on the scratch canvas.
  const seeThrough = () => {
    const draws = paintedDraws(boss, 8, { scale: 1, alpha: 0.6 });
    return { img: draws[0].img, args: draws[0].args };
  };
  // (The stand-in context notes no clears: watch them on the scratch canvas itself.)
  const first = seeThrough();
  const g = first.img.getContext();
  const clears = [];
  const had = g.clearRect;
  g.clearRect = (...a) => clears.push(a);
  try {
    const second = seeThrough();
    assert.equal(second.img, first.img, 'the same scratch canvas');
    assert.deepEqual(clears, [first.args.slice(0, 4)], 'the area the last pose took, and no more');
  } finally { g.clearRect = had; }
});
