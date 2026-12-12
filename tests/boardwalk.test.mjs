import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { TERRAIN } from '../src/data/world.js';
import { Camera } from '../src/engine/camera.js';
import { findPath } from '../src/engine/pathfinding.js';
import { Game } from '../src/game/game.js';
import { GroundMarks, stepMarks } from '../src/game/groundmarks.js';
import { loadGame, saveGame } from '../src/game/save.js';
import { collectBoardwalkRails, drawBoardwalkSurface } from '../src/render/boardwalk.js';
import { Renderer } from '../src/render/renderer.js';

const store = new Map();
globalThis.localStorage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: (key) => store.delete(key) };
const game = new Game({ layout: 'singapore' });
const { world } = game;
const b = world.boardwalk;

test('the Buloh MRT has a level walking route to the lookout and back', () => {
  assert.ok(b);
  const station = world.station('sungei_buloh');
  const start = world.isBlocked(station.x, station.y) ? { x: station.x - 1, y: station.y } : station;
  assert.equal(world.isBlocked(start.x, start.y), false);
  assert.equal(world.isBlocked(b.approach.x, b.approach.y), false);
  assert.equal(world.relief, null);
  assert.equal(game.pathCfg().edges, null);
  assert.equal(b.tiles.length, 8);
  for (const { x, y } of b.tiles) {
    assert.equal(world.terrainAt(x, y), TERRAIN.WATER);
    assert.equal(world.isBlocked(x, y), false);
    assert.equal(world.objectAt(x, y), null);
    assert.equal(world.heightAt(x, y), 0);
    assert.equal(world.rampAt(x, y), 0);
  }
  assert.equal(world.terrainAt(b.lookout.x + 1, b.lookout.y), TERRAIN.WATER);
  assert.equal(world.isBlocked(b.lookout.x + 1, b.lookout.y), true, 'the pond at the far end is still blocked');
  for (const [from, to] of [[start, b.lookout], [b.lookout, b.approach]]) {
    const path = findPath(game.pathCfg(), from, to);
    assert.deepEqual(path.at(-1), { x: to.x, y: to.y });
    assert.ok(path.some(({ x, y }) => x === b.entry.x && y === b.entry.y));
    let prev = from;
    for (const p of path) {
      assert.equal(world.isBlocked(p.x, p.y), false);
      assert.ok(world.stepOk(prev.x, prev.y, p.x, p.y));
      prev = p;
    }
  }
});

test('the level boardwalk entrance and lookout pick the same tiles in flat and depth views', () => {
  const cam = new Camera();
  cam.resize(390, 664);
  cam.follow(b.entry.x * TILE, b.entry.y * TILE, 1);
  for (const tilt of [0, 1.6]) {
    cam.tilt = tilt;
    for (const [tile, fx, fy] of [[b.entry, 0.15, 0.06], [b.entry, 0.9, 0.94], [b.lookout, 0.5, 0.5]]) {
      const x = (tile.x + fx) * TILE, y = (tile.y + fy) * TILE;
      const screen = cam.worldToScreen(x, y);
      assert.deepEqual(cam.screenToTile(screen.x, screen.y, world.relief), tile);
    }
  }
});

test('boardwalk rails leave the lookout interior open and sort around a character on the deck', () => {
  const fills = [];
  const noop = () => {};
  const ctx = { save: noop, restore: noop, beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, clip: noop,
    transform: noop, ellipse: noop, fill: noop, createRadialGradient: () => ({ addColorStop: noop }), fillRect: (...args) => fills.push(args) };
  const drawables = [], ox = b.x0 * TILE, oy = b.y0 * TILE;
  drawBoardwalkSurface(ctx, world, b.x0, b.y0, b.x1, b.y1, ox, oy);
  for (const tile of b.tiles) {
    const left = tile.x * TILE - ox, top = tile.y * TILE - oy;
    assert.ok(fills.some(([x, y, w, h]) => x === left && y === top && w === TILE && h === TILE), 'each deck tile sits at ground level');
  }
  collectBoardwalkRails(drawables, () => ctx, world, b.x0, b.y0, b.x1, b.y1, ox, oy);
  const platform = b.lookout.y;
  assert.equal(drawables.filter(d => d.sortY === platform + 0.01).length, 2, 'the north rail borders the lookout');
  assert.equal(drawables.filter(d => d.sortY === platform + 0.98).length, 2, 'only side rails, no rail across the interior');
  assert.equal(drawables.filter(d => d.sortY === b.entry.y + 0.98).length, 7, 'the front rail sits ahead of a walker in that row');
  for (const { draw } of drawables) draw();
});

test('a character can save on the deck without stepping in the water', () => {
  const marks = new GroundMarks();
  assert.equal(stepMarks(world, marks, b.lookout, b.lookout.x - 1, b.lookout.y, 1000), false);
  assert.equal(marks.liveRipples(1000), 0);
  assert.equal(marks.livePrints(1000), 0);

  const fire = world.addObject('fire', b.lookout.x, b.lookout.y);
  world.removeObject(fire);
  assert.equal(world.isBlocked(b.lookout.x, b.lookout.y), false, 'the deck survives changes to temporary objects');

  game.start();
  game.chooseClass('rogue');
  Object.assign(game.player, b.lookout);
  game.player.stopNow();
  assert.ok(saveGame(game));
  const copy = new Game({ layout: 'singapore' });
  assert.ok(loadGame(copy));
  copy.player.update(0);   // the first frame syncs the rendered position to the saved tile
  assert.deepEqual(copy.player.tile(), b.lookout);
  assert.deepEqual(copy.player.renderCenter(), { x: (b.lookout.x + 0.5) * TILE, y: (b.lookout.y + 0.5) * TILE });
});

test('shore rings land in open water when stepping off the boardwalk', () => {
  const marks = new GroundMarks();
  assert.equal(stepMarks(world, marks, b.approach, b.entry.x, b.entry.y, 1000), true);
  assert.equal(marks.liveRipples(1000), 1);
  assert.equal(Math.floor(marks.rx[0] / TILE), b.approach.x);
  assert.equal(Math.floor(marks.ry[0] / TILE), b.approach.y + 1);
});

test('the renderer draws water glints and rain rings under the deck and the hero shadow over it', () => {
  const scene = new Game({ layout: 'singapore' });
  scene.start();
  scene.chooseClass('rogue');
  Object.assign(scene.player, b.lookout);
  scene.player.stopNow();
  scene.player.update(0);
  scene.camera.resize(390, 664);
  const hero = scene.player.renderCenter();
  scene.camera.follow(hero.x, hero.y, 1, scene.world);
  scene.dayPhase = () => 0.45;
  const order = [], gradient = { addColorStop() {} };
  const ctx = new Proxy({
    getTransform: undefined,
    fillRect() { if (this.fillStyle === '#996536' && order.at(-1) !== 'wood') order.push('wood'); },
    measureText: () => ({ width: 40 }),
    createRadialGradient: () => gradient,
    createLinearGradient: () => gradient,
  }, { get: (o, k) => k in o ? o[k] : () => {} });
  const renderer = new Renderer(scene, { width: 390, height: 664 }, ctx);
  renderer.amb.drawWater = () => order.push('glints');
  renderer.weather.drawGround = () => order.push('rain');
  renderer.depth.ok = true;
  renderer.depth.castShadows = () => {};
  renderer.depth.castCreatureShadow = () => false;
  renderer.depth.castHeroShadow = () => { order.push('shadow'); return true; };
  renderer.render(1000);
  assert.deepEqual(order.slice(0, 4), ['glints', 'rain', 'wood', 'shadow']);
});
