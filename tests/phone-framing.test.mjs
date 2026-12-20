import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { Camera } from '../src/engine/camera.js';
import { Cinematics } from '../src/game/cinematics.js';

function actor(x, y, boss = false) {
  return {
    x, y, alive: true, attackable: true, def: { boss },
    renderCenter(out = {}) {
      out.x = (this.x + .5) * TILE;
      out.y = (this.y + .5) * TILE;
      return out;
    },
  };
}

function world(w = 844, h = 390, tilt = 0) {
  const camera = new Camera(), cine = new Cinematics();
  camera.resize(w, h, 1.1, 2);
  camera.tilt = tilt;
  const player = actor(100, 100);
  const game = { camera, player, deviceProfile: { detected: 'phone' }, hazards: [] };
  function run(ms = 2400) {
    for (let t = 0; t < ms; t += 16) {
      const point = cine.update(game, 16);
      camera.follow(point.x, point.y, .22, { width: 400, height: 280 }, 16);
    }
  }
  return { game, player, camera, cine, run };
}

test('a selected foe takes priority over the current target without changing the attack', () => {
  const { game, player, camera, run } = world();
  const here = player.renderCenter();
  run();
  assert.ok(camera.zoomMul > 1);
  const original = player.target = actor(96, 100);
  game.worldSelection = { kind: 'npc', ref: actor(105, 100) };
  run();
  assert.ok(camera.cx > here.x && camera.cx < here.x + 3 * TILE);
  assert.equal(player.target, original);
  game.worldSelection.ref.alive = false;
  run();
  assert.ok(camera.cx < here.x);
});

test('both subjects and their tap coordinates stay in view as the phone turns and tilts', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) {
    for (const tilt of [0, 1.6, 2]) {
      const { camera, player, run } = world(w, h, tilt);
      for (const [dx, dy] of [[9, 0], [-8, 3], [0, -8], [2, 8]]) {
        const foe = player.target = actor(player.x + dx, player.y + dy, true);
        run();
        assert.ok(camera.zoomMul < 1);
        for (const who of [player, foe]) {
          const pos = who.renderCenter();
          const point = camera.worldToScreen(pos.x, pos.y);
          assert.ok(point.x > 0 && point.x < w && point.y > 0 && point.y < h);
          assert.deepEqual(camera.screenToTile(point.x, point.y), { x: who.x, y: who.y });
        }
      }
    }
  }
});

test('a nearby warning widens the frame and brief gaps between hazards keep it wide', () => {
  const { camera, player, game, run } = world();
  const npc = player.target = actor(103, 100);
  run();
  const close = camera.zoomMul;
  game.hazards.push({ npc, cx: 101, cy: 100, r: 2 });
  run(900);
  assert.ok(camera.zoomMul < .9);
  game.hazards.length = 0;
  run(700);
  assert.ok(camera.zoomMul < .9);
  run();
  assert.ok(Math.abs(camera.zoomMul - close) < .01);
});

test('desktop, reduced motion, manual zoom and other scenes retain their own framing', () => {
  for (const override of [
    { deviceProfile: { detected: 'desktop' } }, { reduceMotion: true }, { phoneCombatCamera: false },
    { story: { scene: {} } }, { photoMode: true }, { pvpScene: true }, { arenaDuel: true },
  ]) {
    const { game, player, camera, run } = world();
    Object.assign(game, override);
    player.target = actor(106, 100, true);
    run();
    assert.equal(camera.cx, player.renderCenter().x);
    assert.equal(camera.zoomMul, 1);
  }
  const { camera, player, run } = world();
  camera.setUserZoom(1.25);
  player.target = actor(108, 100);
  run();
  assert.equal(camera.zoom, camera.baseZoom * 1.25);
});
