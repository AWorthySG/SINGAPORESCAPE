// Automatic graphics on slow phones (render/phonePerformance.js, autoStart.js,
// governor.js, depthview.js, island-ground.js). A runtime profile at 4x and 6x
// CPU found that Automatic started every device at full detail, never stepped
// down when every frame took over 250 ms (they were all thrown away as
// hitches), and lowered resolution below 1x while keeping the tilt, the light
// pass and the WebGL batches. Low and High never take these steps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { PhonePacing, applyGraphics, autoLean } from '../src/render/phonePerformance.js';
import { FxGovernor, HitchFilter, STALL_MS } from '../src/render/governor.js';
import { DepthGuard, depthRequested, GIVE_UP_MS } from '../src/render/depthview.js';
import { slowDeviceHints } from '../src/render/deviceProfile.js';
import { BENCH_MID_MS, BENCH_SLOW_MS, firstLaunchStep, forgetMeasurement, measureDevice, startStep } from '../src/render/autoStart.js';
import { IslandGround } from '../src/render/island-ground.js';

function storage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), map: m };
}

function phoneGame(over = {}) {
  return {
    graphicsProfile: 'automatic', deviceProfile: { active: 'phone' }, desktopDisplay: null, highRefresh: false,
    heatLevel: 0, autoRenderStep: 0, autoResolution: 1, worldFrameTarget: 60,
    player: { isMoving: true, path: [] }, clock: 0, ...over,
  };
}

/** `ms` of walking with frames `frame` ms apart and `work` ms of work each. */
function play(pacing, game, ms, frame, work = Math.min(50, frame)) {
  for (const end = game.clock + ms; game.clock < end;) pacing.sample(game, game.clock += frame, work, frame);
}

test('a long frame among quick ones is a hitch; long frames that keep coming are a slow device', () => {
  const f = new HitchFilter(250);
  for (let i = 0; i < 20; i++) assert.equal(f.hitch(16), false);
  assert.equal(f.hitch(400), true, 'one stall among quick frames');
  for (let i = 0; i < 20; i++) f.hitch(16);
  const verdicts = [];
  for (let i = 0; i < 10; i++) verdicts.push(f.hitch(300));
  assert.deepEqual(verdicts.slice(0, 4), [true, true, true, true], 'the first few could still be loading');
  assert.ok(verdicts.slice(4).every((v) => v === false), 'then every slow frame counts');
  const alternating = new HitchFilter(250);
  const late = [];
  for (let i = 0; i < 24; i++) late.push(alternating.hitch(i % 2 ? 300 : 30));
  assert.equal(late.slice(12).filter(Boolean).length, 0, 'every other frame over 250 ms is not a one-off either');
  assert.equal(f.hitch(STALL_MS), true, 'a hidden tab or suspended page is never play');
  assert.equal(f.hitch(300), true, '...and starts the evidence afresh');
});

test('Automatic steps down on a phone that is slow on every frame (it never did at 6x)', () => {
  const pacing = new PhonePacing(), g = phoneGame();
  play(pacing, g, 1000, 16);
  play(pacing, g, 4000, 300);
  assert.ok(g.autoRenderStep >= 1, 'a couple of windows of 300 ms frames: lighter already');
  play(pacing, g, 8000, 300);
  assert.equal(g.autoRenderStep, 3, 'then flat, lower resolution and 30 FPS');
  assert.equal(g.autoResolution, .8);
  // A one-off stall among quick frames still changes nothing.
  const calm = new PhonePacing(), q = phoneGame();
  for (let i = 0; i < 30; i++) {
    play(calm, q, 2000, 16, 6);
    calm.sample(q, q.clock += 400, 30, 400);
  }
  assert.equal(q.autoRenderStep, 0);
});

test('the cuts come in order: flat and lean at 1x before any resolution under it, then 30 FPS; back the same way', () => {
  const pacing = new PhonePacing(), g = phoneGame();
  const seen = [];
  const note = () => { const k = `${g.autoRenderStep}@${g.autoResolution}`; if (seen.at(-1) !== k) seen.push(k); };
  note();
  for (let i = 0; i < 12; i++) { play(pacing, g, 1900, 40, 30); note(); }
  assert.deepEqual(seen, ['0@1', '1@1', '2@1', '2@0.9', '2@0.8', '3@0.8']);
  // Quick frames bring detail back in the reverse order (one change per guard).
  g.worldFrameTarget = 30;
  const back = [];
  for (let i = 0; i < 200 && g.autoRenderStep + (1 - g.autoResolution) > 0; i++) {
    play(pacing, g, 1900, g.autoRenderStep === 3 ? 33 : 16, 4);
    g.worldFrameTarget = g.autoRenderStep === 3 ? 30 : 60;
    const k = `${g.autoRenderStep}@${g.autoResolution}`;
    if (back.at(-1) !== k) back.push(k);
  }
  assert.deepEqual(back, ['3@0.8', '2@0.8', '2@0.9', '2@1', '1@1', '0@1']);
});

test('only Automatic at step 2 or beyond draws flat and lean; Low and High are as chosen', () => {
  assert.equal(autoLean(phoneGame({ autoRenderStep: 1 })), false);
  assert.equal(autoLean(phoneGame({ autoRenderStep: 2 })), true);
  assert.equal(autoLean(phoneGame({ autoRenderStep: 3 })), true);
  for (const graphicsProfile of ['high', 'low', 'ultra', 'balanced', 'performance', 'battery']) {
    assert.equal(autoLean(phoneGame({ graphicsProfile, autoRenderStep: 3 })), false, graphicsProfile);
  }
  const view = { depthView: true, lowFx: false, graphicsProfile: 'automatic', autoRenderStep: 1 };
  assert.equal(depthRequested(view), true, 'lighter scenery keeps the tilt');
  view.autoRenderStep = 2;
  assert.equal(depthRequested(view), false, 'the flat step has no tilt, so no ground layer to upload');
  assert.equal(depthRequested({ ...view, graphicsProfile: 'high' }), true, 'High keeps its tilt');
  // The renderer and main.js wire the rest: no light pass, no WebGL sprite
  // or spark batches, and a 1x canvas cap, as Low draws.
  const r = readFileSync(new URL('../src/render/renderer.js', import.meta.url), 'utf8');
  assert.match(r, /const leanFrame = autoLean\(game\);\s*const accelerated = island && !game\.desktopEco && game\.graphicsProfile !== 'battery' && !leanFrame;/);
  assert.match(r, /if \(game\.lowFx \|\| !this\.lights\.ok \|\| leanFrame \|\| !this\.lights\.draw\(/);
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /lowFx: game\.lowFx \|\| leanCanvas/);
  assert.match(main, /governor\.lockScale\(preset === 'automatic' && !autoLean\(game\)\)/);
  assert.match(main, /leanCanvas !== autoLean\(game\) \|\| easedCanvas !== easedDensity\(game, densityChosen\)\) \{\s*autoScale = sceneScale\(\);\s*resize\(\);/);
  assert.match(main, /desktopQuality: game\.desktopDisplay\?\.quality, eased: easedCanvas/);
});

test('the governor counts frames that are slow every time, and keeps Automatic sharp until it is flat', () => {
  const gov = new FxGovernor();
  let t = 0;
  for (; t < 6000; t += 300) gov.frame(280, t, 300);
  assert.equal(gov.trim, true, 'every frame over 250 ms: trimmed (it used to pause on each)');
  for (; t < 12000; t += 300) gov.frame(280, t, 300);
  assert.ok(gov.scale < 1, 'and the resolution drops, as it does for Low and High');
  const auto = new FxGovernor();
  auto.lockScale(true);
  t = 0;
  for (; t < 12000; t += 45) auto.frame(6, t, 45);
  assert.equal(auto.trim, true);
  assert.equal(auto.scale, 1, 'locked: Automatic goes flat and lean first');
  auto.lockScale(false);
  for (; t < 16000; t += 45) auto.frame(6, t, 45);
  assert.ok(auto.scale < 1, 'unlocked once flat: it may drop');
  auto.lockScale(true);
  assert.equal(auto.scale, 1, 'tilted again: back at full resolution');
});

test('the depth guard counts frames over 120 ms when they keep coming, but not a hitch among quick ones', () => {
  const fake = (over = {}) => ({ depthView: true, lowFx: false, reduceMotion: true, cameraAngle: 'deep', camera: { zoomMul: 1 },
    playMs: 0, fxTrim: true, player: { x: 100, y: 100 }, currentZoneName: 'Kampong Glam', cine: { intro: null },
    msg() {}, bus: { emit() {} }, ...over });
  const run = (guard, g, ms, dt) => { for (let t = 0; t < ms; t += dt) { g.playMs += dt; guard.frame(g, !g.depthPaused, dt); } };
  const slow = fake(), guard = new DepthGuard();
  run(guard, slow, 1000, 16);
  run(guard, slow, GIVE_UP_MS + 4000, 200);
  assert.equal(slow.depthPaused, true, 'a device at 5 FPS pauses the tilt (it never did)');
  const quick = fake(), steady = new DepthGuard();
  for (let i = 0; i < 40; i++) { run(steady, quick, 2000, 16); run(steady, quick, 200, 200); }
  assert.ok(!quick.depthPaused, 'single slow frames among quick ones are hitches');
});

test('first launch: device hints and a short benchmark pick the starting step', async () => {
  const win = (nav, { phone = true } = {}) => ({
    navigator: { userAgent: phone ? 'Mozilla/5.0 (Linux; Android 11) Mobile' : 'Mozilla/5.0 (Windows NT 10.0)', maxTouchPoints: phone ? 5 : 0, ...nav },
    screen: { width: phone ? 390 : 1920, height: phone ? 844 : 1080 },
    matchMedia: () => ({ matches: false }),
  });
  assert.equal(slowDeviceHints(win({ deviceMemory: 2, hardwareConcurrency: 8 })), 2, 'an entry-level phone');
  assert.equal(slowDeviceHints(win({ deviceMemory: 1 })), 2);
  assert.equal(slowDeviceHints(win({ deviceMemory: 4, hardwareConcurrency: 4 })), 1, 'an older quad-core');
  assert.equal(slowDeviceHints(win({ deviceMemory: 4, hardwareConcurrency: 8 })), 0, 'most phones: the benchmark decides');
  assert.equal(slowDeviceHints(win({ deviceMemory: 8, hardwareConcurrency: 4 })), 0, 'plenty of memory');
  assert.equal(slowDeviceHints(win({ hardwareConcurrency: 4 })), 0, 'Safari says nothing: the benchmark decides');
  assert.equal(slowDeviceHints(win({ deviceMemory: 2 }, { phone: false })), 0, 'a computer is judged by the benchmark');
  assert.equal(slowDeviceHints(win({ connection: { saveData: true } }, { phone: false })), 1, 'Data Saver');
  assert.equal(slowDeviceHints(null), 0);

  assert.equal(startStep(0, 3), 0, 'a quick device starts at full detail');
  assert.equal(startStep(0, BENCH_MID_MS + 1), 1, 'a middling phone: lighter scenery');
  assert.equal(startStep(0, BENCH_MID_MS + 1, false), 0, 'a busy computer still starts at full detail');
  assert.equal(startStep(0, BENCH_SLOW_MS + 1), 2, 'a slow device: flat and lean');
  assert.equal(startStep(0, BENCH_SLOW_MS + 1, false), 2);
  assert.equal(startStep(1, BENCH_MID_MS + 1), 2);
  assert.equal(startStep(2, null), 2);
  assert.equal(startStep(0, null), 0, 'no benchmark, no hints: full detail');
  assert.equal(firstLaunchStep(null, { navigator: {} }), 0, 'no document (tests, workers): full detail');

  // The benchmark: the quickest of its runs, spread over idle moments; four
  // slow runs are enough. Measured once a page.
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  const page = {
    navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 11) Mobile', maxTouchPoints: 5, deviceMemory: 4, hardwareConcurrency: 8 },
    screen: { width: 390, height: 844 }, matchMedia: () => ({ matches: false }),
    document: { createElement: () => ({ getContext: () => ctx }) },
  };
  const timed = (durations) => {
    let i = 0, t = 0;
    const clock = () => { const v = i % 2 ? t + durations[Math.min(durations.length - 1, i >> 1)] : (t += 1000); i++; return v; };
    clock.runs = () => i / 2;
    return clock;
  };
  const slots = [];
  const later = (fn) => slots.push(fn);
  const drain = () => { while (slots.length) slots.shift()(); };
  forgetMeasurement();
  const busy = measureDevice(page, later, timed([40, 30, 4.5, 30, 12, 9, 50, 20]));
  assert.equal(slots.length, 1, 'nothing runs at launch itself: each run waits for an idle moment');
  drain();
  assert.equal(await busy, 4.5, 'busy moments only add time: the quickest run tells');
  assert.equal(await measureDevice(page, later, timed([40])), 4.5, 'measured once a page');
  forgetMeasurement();
  const slowClock = timed([40, 50, 33, 60, 1]);
  const slow = measureDevice(page, later, slowClock);
  drain();
  assert.equal(await slow, 33);
  assert.equal(slowClock.runs(), 4, 'four slow runs: no more');
  forgetMeasurement();
  assert.equal(await measureDevice({ document: { createElement: () => { throw new Error('no canvas'); } } }, later, () => 0), null);
  // A first launch starts from the hints, and hears the benchmark a moment later.
  forgetMeasurement();
  let heard = null;
  const step = firstLaunchStep((s) => { heard = s; }, { ...page, requestIdleCallback: (fn) => later(fn), performance: { now: timed([30]) } });
  assert.equal(step, 0, 'a phone that says nothing about itself: full detail until measured');
  drain();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(heard, 2, 'a slow benchmark: start flat and lean');
  forgetMeasurement();
});

test('a device that settles low remembers it for the next launch, even when it ran hot from the start', () => {
  const saved = globalThis.localStorage;
  globalThis.localStorage = storage();
  try {
    const g = phoneGame();
    applyGraphics(g, 'automatic');
    assert.equal(g.autoRenderStep, 0, 'headless: no benchmark, full detail');
    assert.equal(g.performanceMemory.observed, false);
    const pacing = new PhonePacing();
    play(pacing, g, 60000, 300);
    assert.ok(g.heatLevel >= 1, 'every window strained: the device counts as under load');
    const key = 'singaporescape:performance-v1:phone';
    const kept = JSON.parse(globalThis.localStorage.getItem(key));
    assert.equal(kept?.start, 2, 'it learned to start flat and lean (never at 30 FPS or under 1x)');
    const next = phoneGame();
    applyGraphics(next, 'automatic');
    assert.equal(next.autoRenderStep, 2);
    assert.equal(next.autoResolution, 1);
    assert.equal(autoLean(next), true);
    // A manual profile ignores what Automatic learned.
    const high = phoneGame();
    applyGraphics(high, 'high');
    assert.equal(high.autoRenderStep, 0);
    assert.equal(autoLean(high), false);
  } finally {
    globalThis.localStorage = saved;
  }
});

test('the ground-effects layer is uploaded once per painting, never again for the same picture', () => {
  const calls = [];
  const gl = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => { calls.push(k); }) });
  const ground = new IslandGround();
  Object.assign(ground, { gl, texture: {}, overlay: {}, corners: {}, canvas: { width: 100, height: 100 } });
  const layer = { width: 64, height: 64, layerVersion: 1 };
  const pj = { scx: 0, scy: 0, fcx: 0, fcy: 0, k: 0, c: 1 };
  const uploads = () => calls.filter((c) => c === 'texImage2D' || c === 'texSubImage2D').length;
  ground._drawOverlay(pj, 1, 100, 100, layer, 1);
  ground._drawOverlay(pj, 1, 100, 100, layer, 1);
  assert.equal(uploads(), 1, 'the same painting: no second upload');
  layer.layerVersion++;
  ground._drawOverlay(pj, 1, 100, 100, layer, 1);
  assert.equal(uploads(), 2, 'painted again: uploaded');
  const plain = { width: 64, height: 64 };
  ground._drawOverlay(pj, 1, 100, 100, plain, 1);
  ground._drawOverlay(pj, 1, 100, 100, plain, 1);
  assert.equal(uploads(), 4, 'a canvas without a version uploads every time, as before');
  assert.equal(calls.filter((c) => c === 'drawArrays').length, 5, 'the layer is still drawn every frame');
  const depth = readFileSync(new URL('../src/render/depthview.js', import.meta.url), 'utf8');
  assert.match(depth, /this\.buf\.layerVersion = \(this\.buf\.layerVersion \|\| 0\) \+ 1;/);
});

test('the full and capped ground layers each keep a texture: switching between them never reallocates', () => {
  const calls = [];
  const gl = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => { calls.push([k, a]); return k === 'createTexture' ? {} : undefined; }) });
  const ground = new IslandGround();
  Object.assign(ground, { gl, overlay: {}, corners: {}, canvas: { width: 100, height: 100 } });
  const full = { width: 256, height: 128, layerVersion: 1 }, capped = { width: 96, height: 64, layerVersion: 1 };
  const pj = { scx: 0, scy: 0, fcx: 0, fcy: 0, k: 0, c: 1 };
  const count = (name) => calls.filter(([k]) => k === name).length;
  ground._drawOverlay(pj, 1, 100, 100, full, 1);
  ground._drawOverlay(pj, 1, 100, 100, capped, 1);
  assert.equal(count('texImage2D'), 2, 'each size allocated once');
  assert.equal(ground.layerPx, 96 * 64, 'the readout sees the layer drawn last');
  for (let i = 0; i < 6; i++) {
    const layer = i % 2 ? capped : full;
    layer.layerVersion++;
    ground._drawOverlay(pj, 1, 100, 100, layer, 1);
  }
  assert.equal(count('texImage2D'), 2, 'the trim flickering on and off: no reallocation');
  assert.equal(count('texSubImage2D'), 6, 'each new painting still uploaded');
  assert.equal(count('createTexture'), 2, 'one texture for each canvas, made once');
  // Short of memory DepthView sizes the unused full canvas to nothing: its texture shrinks too.
  full.width = full.height = 0;
  capped.layerVersion++;
  ground._drawOverlay(pj, 1, 100, 100, capped, 1);
  const shrink = calls.filter(([k]) => k === 'texImage2D').at(-1)[1];
  assert.deepEqual([shrink[3], shrink[4], shrink.at(-1)], [1, 1, null]);
  // Timing is off unless the performance readout is on: no clock read.
  assert.equal(ground.uploadMs, 0);
  ground.timing = true;
  capped.layerVersion++;
  ground._drawOverlay(pj, 1, 100, 100, capped, 1);
  assert.ok(ground.uploadMs >= 0 && Number.isFinite(ground.uploadMs));
  // No WebGL: no chip to name.
  assert.equal(new IslandGround().gpuName, null);
});

test('on a first launch the benchmark answers a moment later and lowers the start; a learned device is not measured', async () => {
  const keep = ['localStorage', 'document', 'requestIdleCallback', 'screen', 'matchMedia'].map((k) => [k, globalThis[k]]);
  const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const slots = [];
  const drain = async () => { while (slots.length) slots.shift()(); await new Promise((r) => setTimeout(r, 0)); };
  try {
    globalThis.localStorage = storage();
    // A phone that says nothing about itself, whose drawing is slow (each run 20 ms).
    const slowCanvas = new Proxy({ getImageData() { const end = performance.now() + 20; while (performance.now() < end); } },
      { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
    globalThis.document = { createElement: () => ({ getContext: () => slowCanvas }) };
    globalThis.requestIdleCallback = (fn) => slots.push(fn);
    globalThis.screen = { width: 390, height: 844 };
    globalThis.matchMedia = () => ({ matches: false });
    Object.defineProperty(globalThis, 'navigator', { configurable: true,
      value: { userAgent: 'Mozilla/5.0 (Linux; Android 11) Mobile', maxTouchPoints: 5, deviceMemory: 4, hardwareConcurrency: 8 } });
    forgetMeasurement();
    const g = phoneGame();
    applyGraphics(g, 'automatic');
    assert.equal(g.autoRenderStep, 0, 'nothing known yet: the launch itself is not held up');
    assert.equal(slots.length, 1, 'the benchmark waits for an idle moment');
    await drain();
    assert.equal(g.autoRenderStep, 2, 'slow: flat and lean before play begins');
    assert.equal(g.performanceMemory.start, 2);
    assert.equal(g.performanceMemory.observed, false, 'a guess, until play teaches it');
    // A device that has learned starts where it settled, and is not measured.
    forgetMeasurement();
    globalThis.localStorage.setItem('singaporescape:performance-v1:phone', JSON.stringify({ at: Date.now(), mode: 'standard', start: 1, fight: 0 }));
    const learned = phoneGame();
    applyGraphics(learned, 'automatic');
    assert.equal(learned.autoRenderStep, 1);
    assert.equal(slots.length, 0);
  } finally {
    for (const [k, v] of keep) globalThis[k] = v;
    Object.defineProperty(globalThis, 'navigator', nav);
    forgetMeasurement();
  }
});
