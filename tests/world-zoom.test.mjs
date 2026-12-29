import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { Camera } from '../src/engine/camera.js';
import { IslandView } from '../src/world-3d/view.js';
import { storyBystander } from '../src/world-3d/sightline.js';
import { zoomStep } from '../src/ui/worldZoom.js';

function setup(w, h) {
  const camera = new Camera();
  camera.resize(w, h, 1.25, 2);
  camera.cx = 28 * TILE;
  camera.cy = 32 * TILE;
  const game = { camera, world: {}, player: { renderCenter: () => ({ lift: 0 }) } };
  return { camera, game };
}

function pick(camera) {
  const x = camera.cx + 1.2 * TILE, y = camera.cy - .8 * TILE;
  const screen = camera.worldToScreen(x, y);
  const back = camera.screenToWorld(screen.x, screen.y);
  assert.ok(Math.hypot(back.x - x, back.y - y) < .001);
}

test('2.5D zoom survives resizing and preserves tilt and ground picking', () => {
  const { camera } = setup(960, 540);
  camera.tilt = .35;
  camera.setWorldZoom(.1);
  assert.equal(camera.worldZoom, .6);
  assert.equal(camera.viewW, 1280);
  pick(camera);
  camera.resize(520, 900, 1.5);
  assert.equal(camera.worldZoom, .6);
  camera.setWorldZoom(4);
  assert.equal(camera.worldZoom, 1.8);
  assert.equal(camera.tilt, .35);
  pick(camera);
});

test('3D world zoom changes the field of view with a fixed eye and matching taps', () => {
  for (const [w, h] of [[1280, 720], [390, 844]]) {
    const { camera, game } = setup(w, h);
    camera.setWorldZoom(1.3);
    const view = camera.view3d = new IslandView(game, () => {});
    view.angle = .46;
    view.update(0);
    const { eye, distance, pitch, focal } = view;
    assert.equal(camera.worldZoom, 1);
    for (const scale of [.6, 1.6, 1]) {
      camera.setWorldZoom(scale);
      view.update(16);
      assert.deepEqual(view.eye, eye);
      assert.equal(view.distance, distance);
      assert.equal(view.pitch, pitch);
      assert.ok(Math.abs(view.focal - focal * scale) < .001);
      pick(camera);
    }
    camera.setWorldZoom(2);
    assert.equal(camera.worldZoom, 1.6);
    game.photoMode = true;
    view.update(16);
    assert.equal(view.focal, focal);
    camera.view3d = null;
    assert.equal(camera.worldZoom, 1.3);
  }
});

test('button steps advance from the percentage visible after a pinch', () => {
  assert.equal(zoomStep(.9998, 1), 1.1);
  assert.equal(zoomStep(1.0002, -1), .9);
  assert.equal(zoomStep(1.075, -1), 1);
  assert.equal(zoomStep(1.075, 1), 1.1);
});

test('a chapter keeps both speakers in view without hiding a threat or the rest of the market', () => {
  const guide = { alive: true }, resident = { alive: true };
  const player = { x: 845, y: 484, scale: 110 }, speaker = { x: 550, y: 405, scale: 98 };
  const blocks = (x, y, scale, n = resident) => storyBystander(
    { n, pt: { x, y, scale }, scale: 1 }, guide, player, speaker);
  assert.equal(blocks(785, 595, 125), true, 'in front of the player');
  assert.equal(blocks(546, 492, 112), true, 'in front of the Guide');
  assert.equal(blocks(785, 595, 125, guide), false);
  assert.equal(blocks(785, 595, 125, { alive: true, attackable: true }), false);
  assert.equal(blocks(785, 595, 125, { alive: true, ally: true }), false);
  assert.equal(blocks(845, 469, 101), false, 'behind the player');
  assert.equal(blocks(1150, 610, 124), false, 'beside the conversation');
  assert.equal(blocks(845, 735, 124), false, 'below the conversation');
});
