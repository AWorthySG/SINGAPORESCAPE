// The depth view (Settings > Depth view): the tilted camera's projection
// (projection.js), its use by the camera for taps and the hover tile, the sun's
// cast shadows and the tilt's own rules (depthview.js), and that low graphics,
// Reduce motion and headless runs keep it safe.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { Camera } from '../src/engine/camera.js';
import { Renderer } from '../src/render/renderer.js';
import { clearSave, saveGame } from '../src/game/save.js';
import { TILE, SAVE_KEY } from '../src/config.js';
import {
  DEPTH_TILT, makeProjection, projectRel, unprojectRel, worldToScreen, screenToWorld, rowTransform, projectFlat,
  CAMERA_ANGLES, CAMERA_ANGLE_DEFAULT, angleTilt,
} from '../src/render/projection.js';
import { depthTarget, easeTilt, shadowVec, hazeColour, DepthView, trimmedFxPixels, RELEASE_FULL_FRAMES } from '../src/render/depthview.js';
import { buildingSun } from '../src/render/streetdepth.js';

const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);
// Phone (iPhone 13 at the game's zoom) and desktop views, in world px.
const VIEWS = [[390 / 1.76, 844 / 1.76], [1440 / 1.875, 900 / 1.875], [800, 600]];

test('buildings catch the sun on the side opposite their shadow, with less light under cloud', () => {
  const dawn = buildingSun(shadowVec(0.31), 1);
  const noon = buildingSun(shadowVec(0.5), 1);
  const dusk = buildingSun(shadowVec(0.69), 1);
  assert.ok(dawn.east > dawn.west);
  assert.ok(dusk.west > dusk.east);
  near(noon.east, noon.west, 1e-9, 'even roof light at noon');
  const cloudy = buildingSun(shadowVec(0.69), 0.4);
  near(cloudy.west, dusk.west * 0.4, 1e-9, 'cloud softens direct light');
  assert.deepEqual(buildingSun(shadowVec(0), 1), { east: 0, west: 0 });
});

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame(fresh = true) {
  if (fresh) { globalThis.localStorage = fakeStorage(); clearSave(); }
  const g = new Game();
  g.start();
  if (fresh) g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}
function recordingCtx() {
  const calls = [];
  const grad = { addColorStop() {} };
  return new Proxy({ calls }, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => grad;
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'getTransform') return undefined;
      return (...a) => { calls.push([k, a]); };
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

test('projection: screenToWorld undoes worldToScreen, all over the screen and past it', () => {
  for (const [vw, vh] of VIEWS) {
    const pj = makeProjection(DEPTH_TILT, vw, vh);
    for (let u = -vw; u <= vw; u += vw / 7) {
      for (let v = -vh * 0.8; v <= vh * 0.45; v += vh / 9) {
        const s = projectRel(pj, u, v), r = unprojectRel(pj, s.x, s.y);
        near(r.u, u, 1e-9, 'u'); near(r.v, v, 1e-9, 'v');
        const w = screenToWorld(pj, s.x, s.y, 1000, 2000);
        near(w.x, 1000 + u, 1e-9, 'world x'); near(w.y, 2000 + v, 1e-9, 'world y');
        const back = worldToScreen(pj, w.x, w.y, 1000, 2000);
        near(back.x, s.x, 1e-9, 'screen x'); near(back.y, s.y, 1e-9, 'screen y');
      }
    }
  }
});

test('projection: a modest tilt; far rows smaller, near rows bigger, the camera centre a little low', () => {
  for (const [vw, vh] of VIEWS) {
    const pj = makeProjection(DEPTH_TILT, vw, vh);
    assert.ok(pj.sTop > 0.72 && pj.sTop < 0.9, `the top row shrinks a little (${pj.sTop})`);
    assert.ok(pj.sBot > 1.05 && pj.sBot < 1.25, `the bottom row grows a little (${pj.sBot})`);
    assert.ok(pj.scy > vh / 2 && pj.scy < vh * 0.6, 'you stand a little below the middle');
    // More of the world above you than flat, and the rectangle drawn covers the whole screen.
    assert.ok(-unprojectRel(pj, vw / 2, 0).v > vh / 2, 'the top of the screen shows further away');
    for (const [X, Y] of [[0, 0], [vw, 0], [0, vh], [vw, vh], [vw / 2, vh / 2]]) {
      const r = unprojectRel(pj, X, Y), fx = r.u + vw / 2 - pj.fx0, fy = r.v + vh / 2 - pj.fy0;
      assert.ok(fx >= 0 && fx <= pj.fw && fy >= 0 && fy <= pj.fh, `screen corner (${X}, ${Y}) is inside the ground drawn`);
    }
    // Every row stays level, and straight lines stay straight (a true perspective).
    const a = projectRel(pj, -50, -80), b = projectRel(pj, 50, -80);
    near(a.y, b.y, 1e-9, 'rows stay level');
    const p = projectRel(pj, 0, -100), q = projectRel(pj, 40, 0), m = projectRel(pj, 20, -50);
    near((m.x - p.x) * (q.y - p.y), (m.y - p.y) * (q.x - p.x), 1e-6, 'collinear');
  }
});

test('tilt 0 is exactly the flat view, in the projection and in the camera', () => {
  const pj = makeProjection(0, 390, 844);
  assert.equal(pj.k, 0); assert.equal(pj.c, 1);
  for (const [u, v] of [[0, 0], [-123.5, 77.25], [400, -900]]) {
    const s = projectRel(pj, u, v);
    assert.equal(s.x, 195 + u); assert.equal(s.y, 422 + v); assert.equal(s.s, 1);
  }
  assert.equal(pj.fx0, 0); assert.equal(pj.fy0, 0); assert.equal(pj.fw, 390); assert.equal(pj.fh, 844);
  const cam = new Camera(), flat = new Camera();
  for (const c of [cam, flat]) { c.resize(390, 844, 1.76, 2); c.follow(1234.5, 987.25, 1); }
  cam.tilt = 0;
  assert.equal(cam.proj(), null, 'no projection while flat');
  for (const [x, y] of [[0, 0], [195, 422], [390, 844], [17.3, 801.9]]) {
    assert.deepEqual(cam.screenToWorld(x, y), { x: x / flat.zoom + flat.originX, y: y / flat.zoom + flat.originY });
    assert.deepEqual(cam.screenToTile(x, y), flat.screenToTile(x, y));
  }
  assert.deepEqual(cam.worldToScreen(1300, 900), { x: (1300 - flat.originX) * flat.zoom, y: (900 - flat.originY) * flat.zoom });
});

test('tilted picking: the tile you tap is the tile drawn there, right to the screen edges', () => {
  const cam = new Camera();
  cam.resize(390, 844, 1.76, 2);
  cam.follow(60 * TILE + 16, 56 * TILE + 16, 1);
  cam.tilt = DEPTH_TILT;
  // Points along every edge and corner of an iPhone screen (CSS px).
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push([390 * i / 10, 1], [390 * i / 10, 843], [1, 844 * i / 10], [389, 844 * i / 10]);
  for (const [x, y] of pts) {
    const t = cam.screenToTile(x, y);
    // The middle of that tile lands within the tile's drawn footprint around the tap.
    const c = cam.worldToScreen(t.x * TILE + TILE / 2, t.y * TILE + TILE / 2);
    assert.ok(Math.abs(c.x - x) <= TILE * 1.76 * 0.65 && Math.abs(c.y - y) <= TILE * 1.76 * 0.65, `tap (${x}, ${y}) picks the tile under it`);
    // And the tile's own middle, tapped, picks that same tile.
    assert.deepEqual(cam.screenToTile(c.x, c.y), t);
  }
  // The renderer's sprite transform puts a foot exactly where the camera says it is.
  const pj = Object.assign({}, cam.proj());
  const ox = cam.originX + pj.fx0, oy = cam.originY + pj.fy0;
  for (const [wx, wy] of [[cam.cx - 90, cam.cy - 230], [cam.cx + 100, cam.cy + 120], [cam.cx, cam.cy]]) {
    const m = rowTransform(pj, wy - oy), sx = m.a * (wx - ox) + m.e, sy = m.d * (wy - oy) + m.f;
    const c = cam.worldToScreen(wx, wy);
    near(sx * cam.zoom, c.x, 1e-6, 'sprite x'); near(sy * cam.zoom, c.y, 1e-6, 'sprite y');
    const f = projectFlat(pj, wx - ox, wy - oy);
    near(f.x * cam.zoom, c.x, 1e-6, 'light x'); near(f.y * cam.zoom, c.y, 1e-6, 'light y');
  }
  // At the world's edge the tilted view (taller above you, wider at the top) stays inside the world.
  const edge = new Camera();
  edge.resize(390, 844, 1.76, 2);
  edge.tilt = DEPTH_TILT;
  edge.follow(5, 5, 1, { width: 400, height: 280 });
  for (const [x, y] of [[0, 0], [390, 0], [195, 844]]) {
    const w = edge.screenToWorld(x, y);
    assert.ok(w.x >= -2.5 && w.y >= -2.5, `screen (${x}, ${y}) shows the world, not past its edge`);
  }
  // Further up the screen a tile is drawn smaller.
  const top = cam.worldToScreen(cam.cx + TILE, cam.cy - 200), mid = cam.worldToScreen(cam.cx + TILE, cam.cy);
  assert.ok(top.x - 195 < mid.x - 195, 'far tiles are narrower');
});

test('camera angles: Gentle is the original look, Deep and Deeper lean further, and taps still land exactly', () => {
  assert.equal(CAMERA_ANGLE_DEFAULT, 'deep');
  assert.equal(CAMERA_ANGLES.gentle, DEPTH_TILT);
  assert.ok(CAMERA_ANGLES.gentle < CAMERA_ANGLES.deep && CAMERA_ANGLES.deep < CAMERA_ANGLES.deeper, 'ordered');
  assert.equal(angleTilt(undefined), CAMERA_ANGLES.deep, 'no setting: the default');
  assert.equal(angleTilt('sideways'), CAMERA_ANGLES.deep);
  // The deepest the camera ever goes: Deeper, leaning in for a fight.
  const fightMax = depthTarget({ depthView: true, cameraAngle: 'deeper' }, { zoomMul: 3 }, true);
  assert.ok(fightMax > CAMERA_ANGLES.deeper);
  for (const [vw, vh] of VIEWS) {
    // Gentle is exactly the numbers the depth view always had.
    const g = makeProjection(angleTilt('gentle'), vw, vh);
    assert.equal(g.k, 0.34 / vh); assert.equal(g.c, 1 - 0.09); assert.equal(g.scy, vh * (0.5 + 0.05));
    // Each angle deeper than the last: more recede, more squash, the far rows smaller, the near ones bigger.
    const [a, b, c] = ['gentle', 'deep', 'deeper'].map((n) => makeProjection(angleTilt(n), vw, vh));
    assert.ok(a.k < b.k && b.k < c.k && a.c > b.c && b.c > c.c);
    assert.ok(a.sTop > b.sTop && b.sTop > c.sTop && a.sBot < b.sBot && b.sBot < c.sBot);
    for (const t of [CAMERA_ANGLES.deeper, fightMax]) {
      const pj = makeProjection(t, vw, vh);
      assert.equal(pj.tilt, t, 'not clamped');
      assert.ok(pj.sTop > 0.3, `the top row stays clear of the row-scale floor (${pj.sTop})`);
      // Every screen point round-trips exactly, and the ground drawn covers the whole screen.
      for (let X = 0; X <= vw; X += vw / 8) {
        for (let Y = 0; Y <= vh; Y += vh / 8) {
          const r = unprojectRel(pj, X, Y), s = projectRel(pj, r.u, r.v);
          near(s.x, X, 1e-9, 'screen x'); near(s.y, Y, 1e-9, 'screen y');
          const w = screenToWorld(pj, X, Y, 1000, 2000), back = worldToScreen(pj, w.x, w.y, 1000, 2000);
          near(back.x, X, 1e-9, 'world -> screen x'); near(back.y, Y, 1e-9, 'world -> screen y');
          const fx = r.u + vw / 2 - pj.fx0, fy = r.v + vh / 2 - pj.fy0;
          assert.ok(fx >= 0 && fx <= pj.fw && fy >= 0 && fy <= pj.fh, `screen (${X}, ${Y}) is inside the ground drawn`);
        }
      }
      // Still a true perspective: rows level, straight lines straight.
      const p = projectRel(pj, 0, -100), q = projectRel(pj, 40, 0), m = projectRel(pj, 20, -50);
      near((m.x - p.x) * (q.y - p.y), (m.y - p.y) * (q.x - p.x), 1e-6, 'collinear');
      near(projectRel(pj, -50, -80).y, projectRel(pj, 50, -80).y, 1e-9, 'rows stay level');
    }
  }
  // The ground canvas keeps Gentle's resolution, and keeps its size in check at the deeper angles.
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => recordingCtx() }) };
  try {
    const dv = new DepthView(), [vw, vh] = VIEWS[0];
    dv.begin(makeProjection(DEPTH_TILT * 1.18, vw, vh), 2, '#000');
    assert.equal(dv.G, 2 * 0.85, 'Gentle (leaning in too): as before');
    const pj = makeProjection(fightMax, vw, vh);
    dv.begin(pj, 2, '#000');
    assert.ok(dv.G < 2 * 0.85 && dv.buf.width * dv.buf.height <= 2.5 * (vw * 2 * 0.85) * (vh * 2 * 0.85), 'Deeper: no more than about 2.4 screens of ground');
  } finally { delete globalThis.document; }
  // The camera picks the tile drawn under a tap at Deeper too, right to the edges.
  const cam = new Camera();
  cam.resize(390, 844, 1.76, 2);
  cam.follow(60 * TILE + 16, 56 * TILE + 16, 1);
  cam.tilt = fightMax;
  for (let i = 0; i <= 10; i++) {
    for (const [x, y] of [[390 * i / 10, 1], [390 * i / 10, 843], [1, 844 * i / 10], [389, 844 * i / 10]]) {
      const t = cam.screenToTile(x, y), c = cam.worldToScreen(t.x * TILE + TILE / 2, t.y * TILE + TILE / 2);
      assert.deepEqual(cam.screenToTile(c.x, c.y), t, `tap (${x}, ${y}): the tile's own middle picks it again`);
      const w = cam.screenToWorld(x, y), b = cam.worldToScreen(w.x, w.y);
      near(b.x, x, 1e-6, 'tap x'); near(b.y, y, 1e-6, 'tap y');
    }
  }
});

test('small projection changes reuse the transparent ground canvas', () => {
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => recordingCtx() }) };
  try {
    const view = new DepthView();
    const pj = makeProjection(angleTilt('gentle'), 640, 480);
    view.begin(pj, 1, null);
    const size = [view.buf.width, view.buf.height];
    const next = { ...pj, fw: pj.fw - 1, fh: pj.fh - 1 };
    view.begin(next, 1, null);
    assert.deepEqual([view.buf.width, view.buf.height], size);

    view.begin(next, 1, '#000');
    assert.equal(view.buf.width, Math.ceil(next.fw * view.G));
    assert.equal(view.buf.height, Math.ceil(next.fh * view.G));
  } finally { delete globalThis.document; }
});

test('the ground-effects layer: full detail as before, a capped canvas for slow frames, neither reallocated by the switch', () => {
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => recordingCtx() }) };
  try {
    // A 1080p screen at 2x and the game's zoom: about 1 Mpx of flat ground in world px.
    const css = 1920 * 1080, D = 3.74;
    const pj = makeProjection(angleTilt('deep'), 1920 / 2.2, 1080 / 2.2);
    const view = new DepthView();
    view.begin(pj, D, null, false, false, Infinity, false, css);
    const full = view.buf, fullSize = [full.width, full.height], fullG = view.G;
    assert.equal(view.tier, 'full');
    // Full detail keeps exactly the size it always had (the opaque pass's scale).
    const plain = new DepthView();
    plain.begin(pj, D, '#000');
    assert.equal(fullG, plain.G, 'full detail: the same resolution as before');

    // Trimmed: its own canvas, about the screen's CSS pixel count, the full one left as it was.
    view.begin(pj, D, null, true, false, Infinity, false, css);
    const capped = view.buf;
    assert.notEqual(capped, full);
    assert.equal(view.tier, 'capped');
    assert.ok(view.G <= Math.sqrt(trimmedFxPixels(css) / (pj.fw * pj.fh)) + 1e-9);
    assert.ok(capped.width * capped.height < full.width * full.height / 2, 'well under the full layer');
    assert.ok(capped.width * capped.height <= (Math.ceil(pj.fw * view.G) + 64) * (Math.ceil(pj.fh * view.G) + 64));
    assert.deepEqual([full.width, full.height], fullSize, 'the full canvas keeps its pixels');
    const cappedSize = [capped.width, capped.height];

    // The governor flickering the trim on and off: the same two canvases at the same sizes.
    for (let i = 0; i < 6; i++) {
      view.begin(pj, D, null, i % 2 === 0, false, Infinity, false, css);
      view.finish();
    }
    assert.equal(view.buf, full);
    assert.deepEqual([full.width, full.height], fullSize);
    assert.deepEqual([capped.width, capped.height], cappedSize);
    // Automatic stepped down (or Performance 2.5D) paints the capped canvas too.
    view.begin(pj, D, null, true, true, Infinity, false, css);
    assert.equal(view.buf, capped);
    // A cinematic keeps the decals sharp while trimmed: full detail.
    view.begin(pj, D, null, true, false, Infinity, true, css);
    assert.equal(view.buf, full);
    assert.equal(view.tier, 'full');
    // The opaque (no WebGL) ground has no tier.
    view.begin(pj, D, '#000');
    assert.equal(view.tier, null);
  } finally { delete globalThis.document; }
  // Small screens keep the trimmed size they had; big ones stop at 3.5 Mpx.
  assert.equal(trimmedFxPixels(0), 1_200_000);
  assert.equal(trimmedFxPixels(390 * 844), 1_200_000);
  assert.equal(trimmedFxPixels(1920 * 1080), 1920 * 1080);
  assert.equal(trimmedFxPixels(3840 * 2160), 3_500_000);
});

test('short of memory, a long trim lets the unused full-size layer go; otherwise it is kept', () => {
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => recordingCtx() }) };
  try {
    const pj = makeProjection(angleTilt('deep'), 640, 480);
    for (const lowMemory of [false, true]) {
      const view = new DepthView();
      view.lowMemory = lowMemory;
      view.begin(pj, 2, null);
      const full = view.buf, size = full.width * full.height;
      assert.ok(size > 0);
      for (let i = 0; i < RELEASE_FULL_FRAMES - 2; i++) { view.begin(pj, 2, null, true); view.finish(); }
      assert.equal(full.width * full.height, size, 'a short trim keeps it, so untrimming reallocates nothing');
      for (let i = 0; i < 4; i++) { view.begin(pj, 2, null, true); view.finish(); }
      assert.equal(full.width === 0, lowMemory, lowMemory ? 'released after a long trim' : 'kept on a roomy device');
      view.begin(pj, 2, null);
      assert.equal(view.buf, full);
      assert.equal(full.width * full.height, size, 'back to full detail: allocated again at its size');
    }
  } finally { delete globalThis.document; }
});

test('cast shadows follow the clock: west in the morning, short at noon, east at dusk, none at night', () => {
  const morning = shadowVec(0.3), noon = shadowVec(0.5), evening = shadowVec(0.7), night = shadowVec(0.02);
  assert.ok(morning.on && noon.on && evening.on);
  assert.ok(morning.kx < -0.3, 'morning shadows fall west');
  assert.ok(evening.kx > 0.3, 'evening shadows fall east');
  near(noon.kx, 0, 1e-9, 'noon shadows lean neither way');
  assert.ok(noon.len < morning.len && noon.len < evening.len, 'short at noon, long when the sun is low');
  for (const s of [morning, noon, evening]) assert.ok(s.ky < 0, 'away from the southern sun, up the screen');
  assert.equal(night.on, false, 'the moon leaves only the contact shadows');
  assert.equal(night.alpha, 0);
  assert.ok(shadowVec(0.27).alpha < noon.alpha, 'faint as the sun comes up');
  // The haze takes the sky's colour: warm at dusk, deep blue at night.
  const d = hazeColour(0.72), n = hazeColour(0.95), m = hazeColour(0.5);
  assert.ok(d[0] > d[2], 'dusk haze is warm');
  assert.ok(n[2] > n[0] && n[0] < 120, 'night haze is a deep blue');
  assert.ok(m[2] > 230, 'noon haze is pale sky');
});

test('the tilt: on by default, flat in low graphics, headless or switched off, still with Reduce motion', () => {
  const g = { depthView: true, lowFx: false, reduceMotion: false, camera: { zoomMul: 1 } };
  assert.equal(depthTarget(g, g.camera, true), CAMERA_ANGLES.deep, 'no camera angle saved: Deep');
  for (const a of ['gentle', 'deep', 'deeper']) assert.equal(depthTarget({ ...g, cameraAngle: a }, g.camera, true), CAMERA_ANGLES[a]);
  assert.equal(depthTarget({ ...g, lowFx: true }, g.camera, true), 0, 'low graphics forces flat');
  assert.equal(depthTarget({ ...g, depthView: false }, g.camera, true), 0, 'the setting off is flat');
  assert.equal(depthTarget(g, g.camera, false), 0, 'nothing to draw on (headless): flat');
  const fight = { zoomMul: 1.06 };
  assert.ok(depthTarget(g, fight, true) > CAMERA_ANGLES.deep, 'a fight leans the tilt in a touch');
  assert.ok(depthTarget(g, { zoomMul: 3 }, true) <= CAMERA_ANGLES.deep + 0.2, '...never far');
  assert.equal(depthTarget({ ...g, reduceMotion: true }, fight, true), CAMERA_ANGLES.deep, 'Reduce motion keeps it still');
  // Gentle leans in exactly as the depth view always did.
  const gentle = { ...g, cameraAngle: 'gentle' };
  for (const z of [1.03, 1.06, 3]) assert.equal(depthTarget(gentle, { zoomMul: z }, true), DEPTH_TILT * (1 + Math.min(0.18, (z - 1) * 2.5)));
  // Easing: gradual normally, a snap with Reduce motion, and it settles exactly.
  const half = easeTilt(0, 1, 100);
  assert.ok(half > 0.2 && half < 0.6);
  assert.equal(easeTilt(0, 1, 100, true), 1);
  let t = 0;
  for (let i = 0; i < 200; i++) t = easeTilt(t, 1, 16);
  assert.equal(t, 1);
  for (let i = 0; i < 200; i++) t = easeTilt(t, 0, 16);
  assert.equal(t, 0);
  // (When a slow device pauses it, and how it comes back: depthguard.test.mjs.)
  assert.equal(depthTarget({ ...g, depthPaused: true }, g.camera, true), 0, 'paused: flat');
});

test('a headless game stays flat, and the setting is saved (older saves: on)', () => {
  const g = newGame();
  assert.equal(g.depthView, true, 'on by default');
  for (let i = 0; i < 30; i++) g.update(16);
  assert.equal(g.camera.tilt, 0, 'no renderer, no tilt');
  assert.equal(g.camera.proj(), null);
  g.depthView = false;
  saveGame(g);
  assert.equal(newGame(false).depthView, false, 'kept across a reload');
  // An older save with no such setting loads with it on.
  const raw = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  assert.equal(raw.settings.depthView, false);
  delete raw.settings.depthView;
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  assert.equal(newGame(false).depthView, true, 'older saves: on');
});

test('the camera angle is saved; older saves (and anything unknown) get Deep', () => {
  const g = newGame();
  assert.equal(g.cameraAngle, 'deep', 'Deep for a new player');
  g.cameraAngle = 'deeper';
  saveGame(g);
  assert.equal(newGame(false).cameraAngle, 'deeper', 'kept across a reload');
  const raw = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  assert.equal(raw.settings.cameraAngle, 'deeper');
  raw.settings.cameraAngle = 'gentle';
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  assert.equal(newGame(false).cameraAngle, 'gentle');
  delete raw.settings.cameraAngle;
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  assert.equal(newGame(false).cameraAngle, 'deep', 'older saves: Deep');
  raw.settings.cameraAngle = 'upside-down';
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  assert.equal(newGame(false).cameraAngle, 'deep', 'an unknown angle: Deep');
});

test('the renderer: tilted, the ground goes through the warp; low graphics and headless stay flat', () => {
  const made = { canvases: 0 };
  globalThis.document = { createElement: () => { made.canvases++; return { width: 0, height: 0, getContext: () => recordingCtx() }; } };
  try {
    const g = newGame();
    g.camera.resize(390, 844, 1.76, 2);
    const player = g.player.renderCenter();
    g.camera.follow(player.x, player.y, 1, g.world);
    const main = recordingCtx();
    // (The recording context has no getTransform, so the renderer draws at 1 canvas px per world px.)
    const r = new Renderer(g, { width: Math.ceil(g.camera.viewW), height: Math.ceil(g.camera.viewH) }, main);
    g.spawnNpc('goblin', g.player.x + 1, g.player.y, { temporary: true, wander: 0 });
    g.dayPhase = () => 0.3;
    let creatureCastContext = null;
    r.depth.castCreatureShadow = (ctx, id) => {
      if (id === 'goblin') creatureCastContext = ctx;
      return false;
    };
    g.reduceMotion = true;   // snap the tilt on at once
    r.render(1000);
    assert.equal(g.camera.tilt, CAMERA_ANGLES.deep, 'tilted at once with Reduce motion (at the default angle, Deep)');
    assert.ok(r._pj, 'this frame drew through the projection');
    assert.equal(creatureCastContext, r.depth.g, 'creature casts are painted on the ground before the warp');
    assert.ok(r.depth.strips > 20, `the ground went on in rows (${r.depth.strips})`);
    const draws = main.calls.filter(([k, a]) => k === 'drawImage' && a[0] === r.depth.buf).length;
    assert.equal(draws, r.depth.strips, 'each row is one copy of the ground canvas');
    // Easing back out when switched off, then flat: the old path, no ground canvas used.
    g.depthView = false; g.reduceMotion = false;
    for (let i = 0; i < 120; i++) r.render(1016 + i * 16);
    assert.equal(g.camera.tilt, 0);
    main.calls.length = 0;
    creatureCastContext = null;
    r.render(4000);
    assert.equal(r._pj, null);
    assert.equal(creatureCastContext, main, 'creature casts are painted before actors in flat view too');
    assert.equal(main.calls.filter(([k, a]) => k === 'drawImage' && a[0] === r.depth.buf).length, 0, 'flat: no warp');
    // Low graphics forces flat even with the setting on.
    g.depthView = true; g.lowFx = true;
    creatureCastContext = null;
    for (let i = 0; i < 60; i++) r.render(5000 + i * 16);
    assert.equal(g.camera.tilt, 0, 'low graphics is flat');
    assert.equal(creatureCastContext, null, 'low graphics uses the contact shadow alone');
  } finally { delete globalThis.document; }
  // No DOM at all: the renderer never tilts.
  const g = newGame();
  g.camera.resize(390, 844, 1.76, 2);
  const r = new Renderer(g, { width: 780, height: 1688 }, recordingCtx());
  for (let i = 0; i < 10; i++) r.render(1000 + i * 16);
  assert.equal(g.camera.tilt, 0);
  assert.equal(new DepthView().ok, false);
});

test('WebGL terrain stays active in flat, low graphics and paused depth views', () => {
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => recordingCtx() }) };
  try {
    const g = newGame();
    g.camera.resize(390, 844, 1.76, 2);
    const player = g.player.renderCenter();
    g.camera.follow(player.x, player.y, 1, g.world);
    g.reduceMotion = true;
    const main = recordingCtx(), canvas = { width: 390, height: 844 };
    const renderer = new Renderer(g, canvas, main);
    const calls = [];
    let active = true;
    renderer.island = {
      canvas, ready: true, maxTextureSize: 128, warm: () => false,
      warp(ctx, projection, _scale, _width, _height, world, _ox, _oy, overlay) {
        calls.push({ ctx, projection, world, overlay });
        return active;
      },
    };
    for (const [index, settings] of [
      { depthView: false, lowFx: false, depthPaused: false },
      { depthView: true, lowFx: true, depthPaused: false },
      { depthView: true, lowFx: false, depthPaused: true },
    ].entries()) {
      Object.assign(g, settings);
      renderer.render(1000 + index * 16);
      const { ctx, projection, world, overlay } = calls.at(-1);
      assert.equal(ctx, main);
      assert.equal(world, g.world);
      assert.equal(projection.k, 0);
      assert.equal(projection.c, 1);
      // The flat view passes no ground-effects overlay (null since the warp
      // call gained its later arguments).
      assert.equal(overlay ?? null, null);
      assert.equal(g.camera.proj(), null);
      assert.equal(g.camera.reliefSlopes, true);
      assert.equal(renderer._islandFrame, true);
    }
    assert.equal(calls.length, 3);
    assert.equal(renderer.groundTex, undefined);

    g.depthPaused = false;
    renderer.render(2000);
    const { overlay } = calls.at(-1);
    assert.equal(overlay, renderer.depth.buf);
    assert.ok(Math.max(overlay.width, overlay.height) <= renderer.island.maxTextureSize);
    assert.equal(renderer._islandFrame, true);

    active = false;
    renderer.render(2016);
    assert.equal(renderer._islandFrame, false);
    assert.equal(g.camera.reliefSlopes, false);
    assert.ok(renderer.depth.strips > 0, 'a failed WebGL frame falls back to the Canvas warp');
  } finally { delete globalThis.document; }
});

test('the renderer follows the hero and only the selected boss with pose shadows', () => {
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => recordingCtx() }) };
  try {
    const g = newGame(), p = g.player;
    g.depthView = false;
    g.dayPhase = () => 0.35;
    g.camera.resize(390, 844, 1.76, 2);
    const c = p.renderCenter();
    g.camera.follow(c.x, c.y, 1, g.world);
    const r = new Renderer(g, { width: 780, height: 1688 }, recordingCtx());
    r.terrainCanvas = null;   // this test only records the actor shadow pass
    const target = g.spawnNpc('jago_rooster_king', p.x + 1, p.y, { temporary: true });
    const other = g.spawnNpc('boar_king', p.x - 1, p.y, { temporary: true });
    const foe = g.spawnNpc('goblin', p.x, p.y - 1, { temporary: true });
    g.nearbyNpcs = () => [target, other, foe];
    p.target = target;
    p.swingDur = p.swing = 240;
    for (const n of [target, other, foe]) n.windup = 12;
    const shadows = new Map();
    r.depth.castCreatureShadow = (_ctx, id, ...args) => shadows.set(id, args.at(-1));
    r.depth.castHeroShadow = (...args) => shadows.set('hero', args.at(-1));
    r.render(1000); r.render(1100);
    assert.ok(shadows.get('hero'), 'the hero follows its swing');
    assert.ok(shadows.get(target.npcId)?.lean < 0, 'the selected boss gathers into its wind-up');
    assert.equal(shadows.get(other.npcId), null, 'another winding boss keeps the rest silhouette');
    assert.equal(shadows.get(foe.npcId), null, 'ordinary monsters keep the rest silhouette');

    g.reduceMotion = true;
    shadows.clear(); r.render(1150);
    assert.equal(shadows.size, 4);
    assert.ok([...shadows.values()].every((pose) => pose === null), 'Reduce motion keeps the rest silhouettes');

    g.lowFx = true;
    shadows.clear(); r.render(1200);
    assert.equal(shadows.size, 0, 'low graphics keeps the simpler contact shadows');
  } finally { delete globalThis.document; }
});

test('the renderer: cats, town birds and critters stand upright, and only a truly slow device pauses the tilt', () => {
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => recordingCtx() }) };
  try {
    const g = newGame();
    g.camera.resize(390, 844, 1.76, 2);
    const player = g.player.renderCenter();
    g.camera.follow(player.x, player.y, 1, g.world);
    const main = recordingCtx();
    const r = new Renderer(g, { width: Math.ceil(g.camera.viewW), height: Math.ceil(g.camera.viewH) }, main);
    const seen = {};
    r.amb.drawWater = (ctx) => { seen.waterCtx = ctx; };
    const groundOf = r.amb.drawGround.bind(r.amb);
    r.amb.drawGround = (ctx, objs, ox, oy, t, upright) => { seen.groundCtx = ctx; seen.upright = upright; return groundOf(ctx, objs, ox, oy, t, upright); };
    r.amb.drawStanding = (ctx, objs, ox, oy, t, pj) => { seen.standCtx = ctx; seen.standPj = pj; };
    r.critters.collectStanding = (ctx, world, ox, oy, list) => {
      list.push({ sortY: (oy + 140 - 12) / TILE, z: 1.5, draw: () => {
        seen.perchedCtx = ctx; seen.perchedRow = main.calls.at(-1);
      } });
    };
    r.critters.drawAir = (ctx, ox, oy, t, pj) => { seen.airPj = pj; };
    r.amb.drawAir = (ctx, ox, oy, t, pj) => { seen.ambientPj = pj; };
    r.motes.drawLow = (ctx, ox, oy, pj) => { seen.lowPj = pj; };
    r.motes.drawGlow = (ctx, ox, oy, t, pj) => { seen.glowPj = pj; };
    r.air.drawShimmer = () => { seen.shimmer = true; };
    g.reduceMotion = true;
    r.render(1000);
    assert.ok(r._pj, 'tilted');
    assert.equal(seen.waterCtx, r.depth.g, 'glints go on the ground canvas');
    assert.equal(seen.groundCtx, r.depth.g, 'flock shadows also go on the ground canvas');
    assert.equal(seen.upright, true, '...but not the cats and birds (the warp would squash them)');
    assert.equal(seen.standCtx, main, 'they are drawn after the warp, on the screen');
    assert.equal(seen.standPj, r._pj, '...through the projection');
    assert.equal(seen.perchedCtx, main, 'perched critters join the sorted sprite pass');
    const { a, d, e, f } = rowTransform(r._pj, 140), D = r._pj.D;
    assert.deepEqual(seen.perchedRow, ['setTransform', [a * D, 0, 0, d * D, e * D, f * D]]);
    assert.equal(seen.airPj, r._pj, 'butterflies and fireflies each at their own row');
    assert.equal(seen.ambientPj, r._pj, 'leaves, petals and flocks project individually too');
    assert.equal(seen.lowPj, r._pj, 'sand and spray project individually');
    assert.equal(seen.glowPj, r._pj, 'glow-flies and motes project individually');
    assert.equal(seen.shimmer, undefined, 'Reduce motion keeps heat shimmer off');
    // The lair label waits for the warp, then stands upright at the ring's row.
    main.calls.length = 0;
    r._drawLairLabel('Boss lair · back in 9s', 100, 200);
    const firstSet = main.calls.findIndex(([k]) => k === 'setTransform'), text = main.calls.findIndex(([k]) => k === 'fillText');
    assert.ok(firstSet >= 0 && firstSet < text, 'set to its row before the text');
    // Frames: a teleport hitch with the extras trimmed doesn't pause it...
    g.fxTrim = true;
    let t = 2000;
    const frames = (n, dt) => { for (let i = 0; i < n; i++) { t += dt; g.playMs = (g.playMs || 0) + dt; r.render(t); } };
    frames(30, 16);
    g.player.x += 40;   // the jump
    frames(3, 300);
    frames(700, 16);
    assert.ok(!g.depthPaused, 'a teleport hitch is not a slow device');
    assert.ok(g.camera.tilt > 0);
    // ...frames slow all the time do, and the tilt eases out.
    frames(250, 50);
    assert.equal(g.depthPaused, true);
    frames(60, 50);
    assert.equal(g.camera.tilt, 0, 'flat while paused');
  } finally { delete globalThis.document; }
});
