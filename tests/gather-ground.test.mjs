import './seed.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { IslandGround } from '../src/render/island-ground.js';

function scene(error = 0) {
  const ground = new IslandGround();
  const draws = [];
  const noop = () => {};
  ground.attempted = true;
  ground.maxTextureSize = 4096;
  ground.canvas = { width: 640, height: 480 };
  ground.overlay = {};
  ground.gl = {
    drawingBufferWidth: 640, drawingBufferHeight: 480, NO_ERROR: 0,
    isContextLost: () => false, getShaderPrecisionFormat: () => ({ precision: 23 }),
    viewport: noop, clear: noop, activeTexture: noop, bindTexture: noop, texParameteri: noop,
    createTexture: () => ({}), deleteTexture: () => draws.push('release'), getError: () => error,
    copyTexImage2D: () => draws.push('copy'), useProgram: noop, uniform1i: noop, uniform1f: noop, uniform2f: noop,
    bindBuffer: noop, enableVertexAttribArray: noop, vertexAttribPointer: noop, disableVertexAttribArray: noop,
    drawArrays: () => draws.push('replay'),
  };
  ground._drawGround = (pj, D, W, H, world) => {
    ground.world = world;
    ground.terrain = world.terrain;
    ground.relief = world.relief;
    draws.push('mesh');
  };
  ground._drawOverlay = () => draws.push('effects');
  const batch = { draw: () => draws.push('water') };
  const ctx = { setTransform: noop, drawImage: noop };
  const pj = { fw: 640, fh: 480, fcx: 320, fcy: 240, scx: 320, scy: 240, k: .01, c: .9 };
  const world = { terrain: [], relief: {} };
  function frame(gathering = true, x = 30) {
    draws.length = 0;
    assert.equal(ground.warp(ctx, pj, 1, 640, 480, world, x, 4, ground.canvas, 1, 1, batch, gathering), true);
    return draws;
  }
  return { ground, world, pj, frame };
}

test('stationary gathering reuses the opaque mesh only and drops it when the view changes', () => {
  for (const change of [
    s => { s.pj.k = .05; }, s => { s.world.terrain = []; }, s => { s.world.relief = {}; },
  ]) {
    const s = scene();
    assert.deepEqual(s.frame(), ['mesh', 'water', 'effects']);
    for (let i = 0; i < 20; i++) s.frame();
    assert.deepEqual(s.frame(), ['replay', 'water', 'effects']);
    change(s);
    assert.deepEqual(s.frame(), ['release', 'mesh', 'water', 'effects']);
    for (let i = 0; i < 20; i++) s.frame();
    assert.deepEqual(s.frame(false), ['release', 'mesh', 'water', 'effects']);
  }
});

test('camera movement, compact mode and failed copies keep regular terrain drawing', () => {
  const s = scene();
  for (let i = 0; i < 30; i++) assert.deepEqual(s.frame(true, i), ['mesh', 'water', 'effects']);
  s.ground.textureBudget(100, true);
  for (let i = 0; i < 30; i++) assert.deepEqual(s.frame(), ['mesh', 'water', 'effects']);
  const failed = scene(1);
  for (let i = 0; i < 30; i++) failed.frame();
  assert.deepEqual(failed.frame(), ['mesh', 'water', 'effects']);
  assert.equal(failed.ground._stillGround, null);
});
