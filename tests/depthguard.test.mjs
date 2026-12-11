// The depth view's guard (render/depthview.js DepthGuard): it steps aside only
// on a device that truly can't keep up, never for a hitch (loading, a
// teleport, a boss's entrance), says so once with a way back, and tries again
// later. It used to give up for the whole visit after any 8 s of the
// governor's trim, which a single teleport hitch was enough to cause.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  DepthGuard, keepDepth, depthTarget, GIVE_UP_MS, RETRY_MS, MAX_TRIES, GRACE_MS,
} from '../src/render/depthview.js';

function fakeGame(over = {}) {
  const said = [], told = [];
  return {
    depthView: true, lowFx: false, reduceMotion: true, cameraAngle: 'deep', camera: { zoomMul: 1 },
    playMs: 0, fxTrim: true, player: { x: 100, y: 100 }, currentZoneName: 'Kampong Glam', cine: { intro: null },
    msg: (m) => said.push(m), bus: { emit: (e) => told.push(e) }, said, told, ...over,
  };
}
/** Run `ms` of frames `dt` ms apart, tilted unless paused (as the renderer does). */
function run(guard, game, ms, dt, { title = false } = {}) {
  const out = [];
  for (let t = 0; t < ms; t += dt) {
    if (!title) game.playMs += dt;
    const r = guard.frame(game, !game.depthPaused, dt);
    if (r) out.push(r);
  }
  return out;
}

test('a phone keeping up is never paused, even trimmed for a long while', () => {
  const g = fakeGame(), guard = new DepthGuard();
  run(guard, g, 120000, 16);
  assert.ok(!g.depthPaused);
  run(guard, g, 120000, 33);   // a 30fps cap (Low Power Mode) is not slow
  assert.ok(!g.depthPaused);
});

test('hitches never pause it: the first area loading, a teleport, an MRT ride, a boss entrance', () => {
  const g = fakeGame(), guard = new DepthGuard();
  run(guard, g, 1000, 16);
  // Loading: a run of long frames, then the governor's trim holds on for 8 s of quick ones.
  for (let i = 0; i < 12; i++) run(guard, g, 250, 250);
  run(guard, g, 20000, 16);
  assert.ok(!g.depthPaused, 'loading hitches');
  // A teleport: the player jumps, a few slow frames while the new area bakes.
  g.player = { x: 400, y: 50 }; g.currentZoneName = 'Changi Coast';
  run(guard, g, GRACE_MS - 200, 60);
  run(guard, g, 20000, 16);
  assert.ok(!g.depthPaused, 'teleport');
  // A boss's entrance: zoom, shake and a roar, a few seconds of heavier frames.
  g.cine.intro = { t: 0 };
  run(guard, g, GRACE_MS, 45);
  g.cine.intro = null;
  run(guard, g, 20000, 16);
  assert.ok(!g.depthPaused, 'boss entrance');
  assert.equal(g.said.length, 0);
});

test('truly slow frames with the extras already trimmed pause it, once, and say so quietly', () => {
  const g = fakeGame({ fxTrim: false }), guard = new DepthGuard();
  run(guard, g, 1000, 16);
  run(guard, g, GIVE_UP_MS * 3, 50);
  assert.ok(!g.depthPaused, 'the extras go first (governor.js); then the depth view');
  g.fxTrim = true;
  assert.deepEqual(run(guard, g, GIVE_UP_MS + 3000, 50), ['pause']);
  assert.equal(g.depthPaused, true);
  assert.equal(depthTarget(g, g.camera, true), 0, 'flat while paused');
  assert.equal(g.said.length, 1);
  assert.match(g.said[0], /paused to keep things smooth/);
  assert.deepEqual(g.told, ['depthPaused'], 'the note with Turn back on (ui/depthnote.js)');
});

test('hysteresis: in between slow and quick the count holds; quick again starts it afresh', () => {
  const g = fakeGame(), guard = new DepthGuard();
  run(guard, g, 1000, 16);
  run(guard, g, GIVE_UP_MS * 0.7, 50);
  run(guard, g, 3000, 37);   // between QUICK_MS and SLOW_MS: neither counts on nor resets
  assert.ok(!g.depthPaused);
  assert.ok(guard.slowMs > GIVE_UP_MS * 0.5, 'held');
  run(guard, g, 4000, 16);
  assert.equal(guard.slowMs, 0, 'quick frames reset it');
  run(guard, g, GIVE_UP_MS * 0.7, 50);
  assert.ok(!g.depthPaused);
});

test('the depth view stays active while the play clock stands still', () => {
  const g = fakeGame(), guard = new DepthGuard();
  run(guard, g, GIVE_UP_MS * 3, 60, { title: true });
  assert.ok(!g.depthPaused);
});

test('slow title frames do not count towards pausing depth view even if the play clock advances', () => {
  const g = fakeGame(), guard = new DepthGuard();
  g.cine.held = true;
  assert.deepEqual(run(guard, g, GIVE_UP_MS * 2, 60), []);
  assert.ok(!g.depthPaused);

  g.cine.held = false;
  assert.deepEqual(run(guard, g, GIVE_UP_MS / 2, 60), [], 'loading did not build up slow time');
  assert.deepEqual(run(guard, g, GIVE_UP_MS + GRACE_MS, 60), ['pause'], 'slow frames still count during play');
});

test('paused, it tries again once flat frames run quick, backing off each time, then waits for you', () => {
  const g = fakeGame(), guard = new DepthGuard();
  run(guard, g, 1000, 16);
  run(guard, g, GIVE_UP_MS + 3000, 50);
  assert.equal(g.depthPaused, true);
  // Still slow while flat: no point trying.
  run(guard, g, RETRY_MS * 2, 30);
  assert.equal(g.depthPaused, true, 'flat frames not quick enough to make room for it');
  assert.deepEqual(run(guard, g, RETRY_MS + 2000, 16), ['resume']);
  assert.ok(!g.depthPaused, 'back on, by itself');
  run(guard, g, GIVE_UP_MS + 5000, 50);
  assert.equal(g.depthPaused, true, 'still too slow: paused again');
  assert.equal(g.said.length, 1, 'the note only the first time');
  run(guard, g, RETRY_MS + 2000, 16);
  assert.equal(g.depthPaused, true, 'the second wait is longer');
  run(guard, g, RETRY_MS, 16);
  assert.ok(!g.depthPaused);
  for (let i = guard.pauses; i < MAX_TRIES; i++) {
    run(guard, g, GIVE_UP_MS + 5000, 50);
    if (i < MAX_TRIES - 1) run(guard, g, RETRY_MS * 2 ** i + 2000, 16);
  }
  assert.equal(g.depthPaused, true);
  run(guard, g, RETRY_MS * 20, 16);
  assert.equal(g.depthPaused, true, `after ${MAX_TRIES} tries it waits for the player`);
});

test('turned back on by hand (the note, Settings) it stays on for the visit', () => {
  const g = fakeGame(), guard = new DepthGuard();
  run(guard, g, 1000, 16);
  run(guard, g, GIVE_UP_MS + 3000, 50);
  assert.equal(g.depthPaused, true);
  keepDepth(g);
  assert.ok(!g.depthPaused);
  assert.equal(depthTarget(g, g.camera, true) > 0, true);
  run(guard, g, GIVE_UP_MS * 4, 60);
  assert.ok(!g.depthPaused, 'the player chose it');
});

test('a device slow all the time still pauses, even teleporting often and hitching now and then', () => {
  const g = fakeGame(), guard = new DepthGuard();
  run(guard, g, 1000, 16);
  for (let i = 0; i < 8 && !g.depthPaused; i++) {
    g.player = { x: 100 + 50 * (i + 1), y: 100 };   // a jump every 8 s
    for (let t = 0; t < 8000 && !g.depthPaused; t += 600) { run(guard, g, 450, 60); run(guard, g, 150, 150); }   // with hitches
  }
  assert.equal(g.depthPaused, true);
});
