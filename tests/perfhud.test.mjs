// Settings > Show performance (src/ui/perfhud.js): the readout's figures are
// plain functions, checked here on made-up frames, and the readout itself runs
// headless on a real game (no page: it keeps its words in `text`). Off, main.js
// never loads the module and its frame loop reads no clock.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { Game } from '../src/game/game.js';
import { TILE } from '../src/config.js';
import { moduleGraph } from '../tools/modulepreload.mjs';
import {
  quantile, frameFigures, creatureCounts, bagCounts, menuFigures, perSecond, perfText, PerfHud, WINDOW_MS, REFRESH_MS,
  groundTimes, gpuLabel, groundLines,
} from '../src/ui/perfhud.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function freshGame() {
  globalThis.localStorage = fakeStorage();
  const g = new Game();
  g.ui = new Proxy({}, { get: () => () => {} });
  g.start(); g.chooseStartingStyle('melee');
  return g;
}

test('quantiles by nearest rank: the median and the time only the slowest 5% go over', () => {
  assert.equal(quantile([], 0.5), 0);
  assert.equal(quantile([7], 0.95), 7);
  const s = Array.from({ length: 20 }, (_, i) => i + 1);   // 1..20
  assert.equal(quantile(s, 0.5), 10);
  assert.equal(quantile(s, 0.95), 19, 'one frame in twenty is slower');
  assert.equal(quantile(s, 1), 20);
});

test('frame figures: fps from the gaps, median and p95 frame time, and the script split', () => {
  assert.equal(frameFigures([], [], [], []), null);
  const n = 20, gaps = Array(n).fill(100);
  gaps[3] = 300;   // one hitch in twenty: under the worst 5%
  const f = frameFigures(gaps, Array(n).fill(20), Array(n).fill(40), Array(n).fill(65));
  assert.equal(f.frames, 20);
  assert.equal(f.frameMs, 110);
  assert.ok(Math.abs(f.fps - 1000 / 110) < 1e-9);
  assert.equal(f.p50, 100);
  assert.equal(f.p95, 100);
  assert.equal(f.longest, 300, 'a hitch can fall beyond even the p95');
  assert.equal(f.hitches, 20);
  assert.deepEqual([f.upd, f.ren, f.work], [20, 40, 65]);
  assert.deepEqual([f.updMax, f.renMax], [20, 40]);
  gaps[9] = 250;   // two in twenty: the worst 5% now shows a hitch
  const upd = Array(n).fill(20);
  upd[9] = 180;   // ...and the slowest update says the update made it
  const g = frameFigures(gaps, upd, Array(n).fill(40), Array(n).fill(65));
  assert.equal(g.p95, 250);
  assert.deepEqual([g.updMax, g.renMax], [180, 40]);
  assert.equal(gaps[3], 300, 'the gaps passed in are left as they were');
});

test('creature counts: what is in view is drawn (falling bodies too), monsters count as alive', () => {
  const cam = { originX: 0, originY: 0, viewW: 10 * TILE, viewH: 8 * TILE };
  const npc = (x, y, o = {}) => ({ x, y, alive: true, attackable: true, def: {}, ...o });
  const npcs = [
    npc(2, 2),                                                  // a monster in view
    npc(5, 5, { ally: true }),                                  // your mercenary: drawn, not a foe
    npc(6, 3, { attackable: false }),                           // a townsperson: drawn, not a foe
    npc(4, 4, { alive: false, attackable: false, deathT: 200 }),   // keeling over: still drawn
    npc(3, 3, { alive: false, attackable: false, deathT: 0 }),     // dead and gone
    npc(40, 40),                                                // a monster nearby, off screen
    npc(13, 4, { def: { scale: 3 } }),                          // a big boss just past the edge
    npc(13, 4),                                                 // ...where a small one isn't drawn
  ];
  assert.deepEqual(creatureCounts(npcs, cam), { drawn: 5, alive: 4 });
  assert.deepEqual(creatureCounts([], cam), { drawn: 0, alive: 0 });
});

test('bag counts, chat lines a second, and the readout lines', () => {
  assert.deepEqual(bagCounts({ slots: [{ id: 'coins', qty: 5 }, null, { id: 'logs', qty: 1 }, null] }), { used: 2, size: 4 });
  assert.deepEqual(bagCounts(null), { used: 0, size: 0 });
  assert.equal(perSecond([[10, 500], [12, 500]]), 22);
  assert.equal(perSecond([]), 0);
  const fig = {
    frames: 30, fps: 6.1, frameMs: 163.9, p50: 160, p95: 220.4, upd: 24.13, ren: 48.3, work: 75, updMax: 90.24, renMax: 61,
    canvasW: 780, canvasH: 1688, dpr: 2, deviceDpr: 3, autoScale: 0.85, trim: true, low: false,
    drawn: 14, alive: 37, bagUsed: 663, bagSize: 668, chat: 22,
  };
  assert.equal(perfText(fig), [
    '6.1 fps · frame p50 160 · p95 220',
    'script 75.0 of 164 ms a frame',
    'upd 24.1 · draw 48.3 · rest 2.6',
    'slowest upd 90.2 · draw 61.0',
    'canvas 780×1688 · 1.32 Mpx · 2.00 of 3x',
    'res 85% · trim on · low gfx off',
    'mobs 14 drawn · 37 alive near',
    'bag 663/668 · chat 22.0 lines/s',
  ].join('\n'));
  // Quick frames keep a decimal; before any frame there is nothing to time yet.
  assert.match(perfText({ ...fig, fps: 60, frameMs: 16.67, p50: 16.6, p95: 18.25 }), /^60\.0 fps · frame p50 16\.6 · p95 18\.3\nscript 75\.0 of 16\.7 ms a frame/);
  assert.match(perfText({ ...fig, frames: 0 }), /^measuring…\ncanvas 780×1688/);
  assert.match(perfText({ ...fig, webglTerrain: true }), /Terrain · WebGL/);
  assert.match(perfText({ ...fig, webglTerrain: false }), /Terrain · Canvas fallback/);
});

test('the readout runs headless on a real game: frames, the window, pauses, chat, bag and canvas', () => {
  const g = freshGame();
  g._movePlayerNear(58, 55, 3);
  g.camera.resize(390, 664, 1.6, 2);
  g.update(16);
  const hud = new PerfHud(g, { width: 780, height: 1688 }, () => 0.85);
  assert.equal(hud.el, null, 'no page: no element');
  assert.equal(hud.text, 'measuring…');

  // Two seconds of slow frames, then six of quick ones: the slow ones fall out of the window.
  let t = 1000;
  for (let i = 0; i < 10; i++) hud.frame(t += 200, 50, 100, 160);
  for (let i = 0; i < 60; i++) {
    if (i % 5 === 0) g.msg('A line for the chat.');
    hud.frame(t += 100, 20, 40, 65);
  }
  const lines = hud.text.split('\n');
  assert.equal(lines[0], '10.0 fps · frame p50 100 · p95 100');
  assert.equal(lines[1], 'script 65.0 of 100 ms a frame');
  assert.equal(lines[2], 'upd 20.0 · draw 40.0 · rest 5.0');
  assert.equal(lines[3], 'slowest upd 20.0 · draw 40.0', 'the slow frames have left the window');
  assert.match(lines[4], /^longest frame 100 ms · \d+ at 80\+ ms$/);
  assert.equal(lines[5], 'canvas 780×1688 · 1.32 Mpx · 2.00 of 1x');
  assert.equal(lines[6], 'res 85% · trim off · low gfx off');
  const near = g.nearbyNpcs();
  assert.equal(lines[7], `mobs ${creatureCounts(near, g.camera).drawn} drawn · ${near.filter((n) => n.attackable && !n.ally).length} alive near`);
  const { used, size } = bagCounts(g.inventory);
  assert.ok(used > 0 && size >= used);
  assert.match(lines[8], new RegExp(`^bag ${used}/${size} · chat 2\\.0 lines/s$`), 'a line every half second');

  // A hidden tab (seconds between frames) is a pause, not a slow frame, and
  // the time away doesn't water down the chat's lines a second.
  hud.frame(t += 6000, 20, 40, 65);
  for (let i = 0; i < 10; i++) hud.frame(t += 100, 20, 40, 65);
  assert.match(hud.text, /^10\.0 fps · frame p50 100 · p95 100\n/);
  assert.match(hud.text, /chat 1\.\d lines\/s$/);

  // It only ever reads the game: no dice rolled, no tick, nobody moved.
  const rnd = Math.random;
  let rolls = 0;
  Math.random = () => { rolls++; return rnd(); };
  const tick = g.tickCount, pos = [g.player.x, g.player.y], list = g.nearbyNpcs();
  try { for (let i = 0; i < 20; i++) hud.frame(t += REFRESH_MS, 20, 40, 65); } finally { Math.random = rnd; }
  assert.equal(rolls, 0);
  assert.equal(g.tickCount, tick);
  assert.deepEqual([g.player.x, g.player.y], pos);
  assert.equal(g.nearbyNpcs(), list, 'the nearby list is read, not rebuilt');

  // Off, it stops counting the chat.
  g.msg('Counted.');
  assert.equal(hud.chatLines, 1);
  hud.remove();
  g.msg('Not counted.');
  assert.equal(hud.chatLines, 1);
  assert.ok(WINDOW_MS / REFRESH_MS >= 2);
});

test('ground figures: the copy and upload a frame on average, the slowest copy, and a short GPU name', () => {
  assert.equal(groundTimes([], []), null);
  assert.deepEqual(groundTimes([1, 3, 2, 6], [0, 2, 0, 0]), { copy: 3, copyMax: 6, upload: 0.5 });
  assert.equal(gpuLabel('ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)'), 'Apple, ANGLE Metal Renderer: Apple M1');
  assert.equal(gpuLabel('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)'), 'NVIDIA, NVIDIA GeForce RTX 3060');
  assert.equal(gpuLabel('Apple GPU'), 'Apple GPU');
  assert.equal(gpuLabel(null), 'unknown');
  assert.equal(gpuLabel('Mali-G78 MC24 '.repeat(4), 30).length, 30, 'cut to fit a phone');
  const g = {
    webgl: true, times: { copy: 1.24, copyMax: 5, upload: 0.4 }, layerPx: 650_000, tier: 'capped',
    canvasPx: 740_000, dpr: 1.5, profile: 'automatic', step: 1, gpu: 'Apple GPU',
  };
  assert.deepEqual(groundLines(g, true), [
    'Ground copy 1.2 · max 5.0 · upload 0.4 ms',
    'Layer 0.65 Mpx capped',
    'Canvas 0.74 Mpx @1.50x · step 1',
    'GPU Apple GPU',
  ]);
  assert.deepEqual(groundLines({ ...g, layerPx: 0, times: null, profile: 'high' }), ['ground layer off (flat view)', 'GPU Apple GPU']);
  assert.deepEqual(groundLines({ ...g, webgl: false, gpu: null }, true), ['Canvas 0.74 Mpx @1.50x · step 1', 'GPU unknown']);
  // The long readout: Automatic's step on the quality line, the ground's lines after the terrain's.
  const fig = {
    frames: 0, canvasW: 780, canvasH: 1688, dpr: 2, deviceDpr: 3, autoScale: 1, trim: false, low: false,
    profile: 'automatic', step: 2, webglTerrain: true, drawn: 0, alive: 0, bagUsed: 0, bagSize: 0, chat: 0, ground: g,
  };
  const text = perfText(fig);
  assert.match(text, /res 100% · trim off · low gfx off · auto step 2\n/);
  assert.match(text, /Terrain · WebGL\nground copy 1\.2 · max 5\.0 · upload 0\.4 ms\nground layer 0\.65 Mpx capped\nGPU Apple GPU\n/);
});

test('the live 3D readout reports the active scene and releases it on a view change', () => {
  const g = freshGame();
  g.camera.resize(390, 664, 1.6, 2);
  g.deviceProfile = { active: 'phone' };
  let scene = { actors: 83, pages: 16, crowd: 'Heavy' };
  const hud = new PerfHud(g, { width: 780, height: 1328 }, undefined, () => false,
    undefined, undefined, undefined, () => scene);
  for (let i = 1; i <= 20; i++) hud.frame(1000 + i * 50, 4, 8, 14);
  hud.refresh(2000);
  assert.match(hud.text, /83 actors · 16 sections/);
  assert.equal(hud.figures(2000).drawn, 83);
  assert.equal(hud.figures(2000).webglTerrain, true);
  scene = null;
  hud.refresh(2050);
  assert.ok(!hud.text.includes('Crowd load'));
  assert.equal(hud.figures(2050).webglTerrain, false);
  hud.remove();
});

test('the readout times the ground only while it is on, and shows it on a phone too', () => {
  const g = freshGame();
  g.camera.resize(390, 664, 1.6, 2);
  g.deviceProfile = { active: 'phone' };
  g.graphicsProfile = 'automatic';
  g.autoRenderStep = 1;
  const island = { timing: false, copyMs: 9, uploadMs: 9, layerPx: 640 * 1024, gpuName: 'Apple GPU' };
  const depth = { tier: 'capped' };
  const hud = new PerfHud(g, { width: 780, height: 1328 }, () => 1, () => true, () => 0, () => island, () => depth);
  assert.equal(island.timing, true, 'on: the island times its copy and upload');
  assert.equal(island.copyMs, 0, 'nothing from before it was on');
  let t = 1000;
  for (let i = 0; i < 20; i++) {
    island.copyMs = 2; island.uploadMs = i % 2 ? 1 : 0;   // an upload every other frame
    hud.frame(t += 50, 4, 8, 14);
    assert.equal(island.copyMs, 0, 'each frame takes its own');
  }
  assert.deepEqual(hud.text.split('\n').slice(3), [
    'Ground copy 2.0 · max 2.0 · upload 0.5 ms',
    'Layer 0.66 Mpx capped',
    'Canvas 1.04 Mpx @2.00x · step 1',
    'GPU Apple GPU',
  ]);
  g.deviceProfile = { active: 'desktop' };
  island.copyMs = 2; island.uploadMs = 0;
  hud.frame(t += REFRESH_MS, 4, 8, 14);
  assert.match(hud.text, /ground copy 2\.0 · max 2\.0 · upload 0\.5 ms\nground layer 0\.66 Mpx capped\nGPU Apple GPU/);
  assert.match(hud.text, /auto step 1/);
  hud.remove();
  assert.equal(island.timing, false, 'off: no clock read for it');
});

test('menu opening samples are grouped without changing the recording order', () => {
  const bag = [54, 18, 27];
  assert.deepEqual(menuFigures(new Map([['Bag', bag], ['Skills', []], ['Crafting station', [41]]])),
    [{ name: 'Bag', count: 3, p50: 27, p95: 54 }, { name: 'Crafting station', count: 1, p50: 41, p95: 41 }]);
  assert.deepEqual(bag, [54, 18, 27]);
});

test('off, it costs nothing: main.js loads the module only when on, and reads no clock for it', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.ok(!moduleGraph().includes('src/ui/perfhud.js'), 'not in the static import graph (or the preload list)');
  assert.match(main, /import\('\.\/ui\/perfhud\.js'\)/);
  // The frame's clock is shared with the governor's judging and the return
  // check (#1093, #1112); the readout adds no clock read of its own.
  assert.match(main, /const ph = perfHud;/);
  assert.match(main, /const timing = !!ph \|\| judge \|\| returningFrame;\s*const p0 = timing \? now\(\) : 0;/);
  assert.match(main, /if \(drewWorld\) ph\.frame\(t, p1 - p0, p3 - p2\);/);
  // The readout is told about the frame after the governor has timed it.
  const governorAt = main.indexOf('setTrim(governor.frame(');
  assert.ok(governorAt >= 0 && main.indexOf('ph.frame(') > governorAt);
  // Off by default, kept on this device, and the Settings button flips it.
  assert.match(main, /localStorage\.getItem\(PERF_KEY\) === '1'/);
  const ui = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /row\('Show performance', \(\) => !!this\.perfOn,/);
  assert.match(ui, /this\.setPerf\?\.\(!this\.perfOn\)/);
});
