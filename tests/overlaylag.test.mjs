// Frame-cost guards for the playfield's overlays: the animated water layer is
// not remade every frame of a fight's zoom, names and bars skip the off-screen
// crowd, and the nearby node labels come from the square around you (the same
// nodes as before). All headless: a stand-in canvas counts what is made and drawn.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { Renderer } from '../src/render/renderer.js';
import { TERRAIN } from '../src/data/world.js';
import { TILE } from '../src/config.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function freshGame() {
  globalThis.localStorage = fakeStorage();
  const g = new Game();
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}
// A 2D context that does nothing but note what is drawn and cleared.
function countingCtx() {
  const noop = () => {}, grad = { addColorStop: noop };
  const calls = { drawImage: [], fillText: [], strokeText: [], clearRect: [], setTransform: [] };
  const ctx = {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, font: '', textAlign: '', textBaseline: '', lineJoin: '',
    measureText: (s) => ({ width: String(s).length * 6 }), createRadialGradient: () => grad, createLinearGradient: () => grad,
    drawImage: (...a) => calls.drawImage.push(a), fillText: (...a) => calls.fillText.push(a), strokeText: (...a) => calls.strokeText.push(a),
    clearRect: (...a) => calls.clearRect.push(a), setTransform: (...a) => calls.setTransform.push(a), calls,
  };
  for (const k of ['save', 'restore', 'translate', 'scale', 'rotate', 'clip', 'setLineDash', 'transform', 'beginPath', 'closePath',
    'moveTo', 'lineTo', 'arc', 'ellipse', 'rect', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo', 'fill', 'stroke', 'fillRect', 'strokeRect']) ctx[k] = noop;
  return ctx;
}
// document.createElement('canvas') for the test: each canvas counts how often
// it is sized (setting width or height remakes its pixels).
function withCanvases(fn) {
  const made = [];
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = { createElement: () => {
    const g = countingCtx();
    const cv = { w: 0, h: 0, sized: 0, g, getContext: () => g };
    Object.defineProperty(cv, 'width', { get() { return this.w; }, set(v) { this.w = v; this.sized++; } });
    Object.defineProperty(cv, 'height', { get() { return this.h; }, set(v) { this.h = v; this.sized++; } });
    made.push(cv);
    return cv;
  } };
  try { return fn(made); } finally { if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document; }
}

/** A spot on the shore with water just below it (the view around it holds water). */
function shoreSpot(g) {
  const w = g.world;
  for (let y = 85; y < 103; y++) for (let x = 5; x < 90; x++) {
    if (!w.isBlocked(x, y) && w.terrainAt(x, y + 1) === TERRAIN.WATER) return [x, y];
  }
  return null;
}

test('the water layer is not remade every frame of a fight zoom, and clears all it painted', () => withCanvases((made) => {
  const g = freshGame();
  const spot = shoreSpot(g);
  assert.ok(spot, 'a shore tile');
  let scale = 1.4;   // the screen's pixels per world pixel (device pixels x zoom)
  const main = countingCtx();
  main.getTransform = () => ({ a: scale });
  const r = new Renderer(g, {}, main);
  const x0 = spot[0] - 8, x1 = spot[0] + 7, y0 = spot[1] - 12, y1 = spot[1] + 12;   // 16 x 25 tiles
  const ox = x0 * TILE + 40, oy = y0 * TILE + 40;
  const layerOf = () => made.find((c) => c === r._waterCache?.cv);

  r._drawWaterOverlay(x0, y0, x1, y1, ox, oy, 1000);
  const cv = layerOf();
  assert.ok(cv && r._waterCache.any, 'water was painted into the layer');
  assert.equal(cv.sized, 2, 'made once (width and height)');
  const W = Math.ceil(16 * TILE * scale), H = Math.ceil(25 * TILE * scale);
  assert.ok(cv.width >= W && cv.height >= H, 'room for the whole view');
  // The copy maps the painted W x H corner onto the view, exactly as copying a W x H layer did.
  const b = r._waterCache.box, blit = main.calls.drawImage.at(-1);
  assert.equal(blit[0], cv);
  const kx = W / (16 * TILE), ky = H / (25 * TILE);
  assert.deepEqual(blit.slice(1), [b.x0 * kx, b.y0 * ky, (b.x1 - b.x0) * kx, (b.y1 - b.y0) * ky,
    x0 * TILE - ox + b.x0, y0 * TILE - oy + b.y0, b.x1 - b.x0, b.y1 - b.y0]);

  // The camera scrolls (the view gains and loses a column) while the zoom eases
  // in a little every frame: the same canvas throughout, never resized.
  for (let i = 1; i <= 40; i++) {
    scale = 1.4 * (1 + 0.0008 * i);
    r._drawWaterOverlay(x0, y0, x1 + (i % 2), y1, ox, oy, 1000 + i * 16);
  }
  assert.equal(layerOf(), cv, 'the same layer');
  assert.equal(cv.sized, 2, 'never resized');

  // Any change of scale repaints straight away (the layer always matches the
  // screen's pixels), wiping the whole layer first instead of remaking it.
  scale = 1.4;
  r._drawWaterOverlay(x0, y0, x1, y1, ox, oy, 5000);
  assert.equal(r._waterCache.t, 5000, 'repainted (time was up)');
  cv.g.calls.clearRect.length = 0;
  scale = 1.41;
  r._drawWaterOverlay(x0, y0, x1, y1, ox, oy, 5016);
  assert.equal(r._waterCache.t, 5016, 'a 0.7% zoom step: repainted at once');
  assert.equal(r._waterCache.dpr, 1.41);
  assert.deepEqual(cv.g.calls.clearRect[0], [0, 0, cv.width, cv.height], 'the whole layer is wiped');
  const bn = r._waterCache.box, blit2 = main.calls.drawImage.at(-1);
  assert.equal(blit2[3], (bn.x1 - bn.x0) * Math.ceil(16 * TILE * 1.41) / (16 * TILE), 'copied at the scale it was painted at');
  assert.equal(cv.sized, 2, 'still not remade');
  // The same view a moment later clears the box that was painted and, where
  // the box reached the layer's right or bottom edge, the spare room past it
  // (the edge tiles' 1px overlap lands there and must not build up).
  const sea = { ...r._waterCache.box };
  assert.ok(sea.x1 === 16 * TILE && sea.y1 === 25 * TILE, "this view's water reaches the right and bottom edges");
  cv.g.calls.clearRect.length = 0;
  r._drawWaterOverlay(x0, y0, x1, y1, ox, oy, 5116);
  assert.deepEqual(cv.g.calls.clearRect[0], [sea.x0, sea.y0, cv.width / 1.41 - sea.x0, cv.height / 1.41 - sea.y0], 'the old box and the room past it');
  // A pond in the middle of the view: the repaint after it clears just its box.
  const terrainAt = g.world.terrainAt;
  g.world.terrainAt = (x, y) => (x >= x0 + 3 && x <= x0 + 5 && y >= y0 + 4 && y <= y0 + 6 ? TERRAIN.WATER : TERRAIN.GRASS);
  try {
    r._drawWaterOverlay(x0, y0, x1, y1, ox, oy, 5216);
    const pond = { ...r._waterCache.box };
    assert.ok(pond.x1 < 16 * TILE && pond.y1 < 25 * TILE, "the pond's box is inside the layer");
    cv.g.calls.clearRect.length = 0;
    r._drawWaterOverlay(x0, y0, x1, y1, ox, oy, 5316);
    assert.deepEqual(cv.g.calls.clearRect[0], [pond.x0, pond.y0, pond.x1 - pond.x0, pond.y1 - pond.y0], 'just the old box');
  } finally { g.world.terrainAt = terrainAt; }

  // Far too big for the view (the resolution dropped a lot): made smaller again.
  scale = 0.7;
  r._drawWaterOverlay(x0, y0, x1, y1, ox, oy, 5300);
  assert.equal(cv.sized, 4, 'resized once');
  assert.ok(cv.width < Math.ceil(16 * TILE * 1.4), 'smaller');

  // Adaptive trim lowers only the decorative water buffer's pixel density.
  scale = 1.9;
  g.fxTrim = true;
  r._drawWaterOverlay(x0, y0, x1, y1, ox, oy, 6000, true);
  assert.equal(r._waterCache.dpr, 1);
  scale = 1.91;
  r._drawWaterOverlay(x0, y0, x1, y1, ox, oy, 6100, true);
  assert.equal(r._waterCache.t, 6000, 'still ripples are reused across small zoom changes');
  g.fxTrim = false;
  r._drawWaterOverlay(x0, y0, x1, y1, ox, oy, 6116);
  assert.equal(r._waterCache.dpr, scale, 'sharper water comes back with full effects');
}));

test('adaptive trim limits painted particles while retaining the newest feedback', () => {
  const ctx = countingCtx(), painted = [];
  ctx.arc = (x) => painted.push(x);
  const particles = Array.from({ length: 60 }, (_, x) => ({ x, y: 0, life: 100, maxLife: 100, size: 1 }));
  const r = { ctx, game: { particles, fxTrim: true, camera: { viewW: 400, viewH: 300 } } };
  Renderer.prototype._drawParticles.call(r, 0, 0);
  assert.deepEqual(painted, particles.slice(24).map((p) => p.x));
  assert.equal(particles.length, 60, 'drawing did not remove or retime particles');
  painted.length = 0;
  r.game.fxTrim = false;
  Renderer.prototype._drawParticles.call(r, 0, 0);
  assert.equal(painted.length, particles.length);
});

test('names and bars skip the off-screen crowd before working anything out, and still catch a walker stepping into view', () => {
  const g = freshGame();
  g.camera.resize(400, 300);
  g.camera.follow(g.player.x * TILE + TILE / 2, g.player.y * TILE + TILE / 2);
  const p = g.player;
  const r = new Renderer(g, {}, countingCtx());
  // Who the overheads look at: reading a monster's kind (def) is the first
  // thing done for one that is on screen.
  const looked = new Set();
  const watch = (n) => {
    const def = n.def;
    Object.defineProperty(n, 'def', { configurable: true, get() { looked.add(n); return def; }, set(v) { Object.defineProperty(n, 'def', { value: v, writable: true, configurable: true }); } });
    return n;
  };
  const near = watch(new NPC('goblin', p.x + 2, p.y, 0, {}));
  const far = watch(new NPC('goblin', p.x + 40, p.y, 0, {}));      // well off screen, still "nearby"
  const below = watch(new NPC('goblin', p.x, p.y + 30, 0, {}));
  // A walker on its last off-screen tile, stepping onto the screen's edge.
  const edgeX = Math.floor((g.camera.originX + g.camera.viewW + 90) / TILE) + 1;
  const walker = watch(new NPC('goblin', edgeX, p.y, 0, {}));
  walker.moving = true; walker.tx = edgeX - 3; walker.ty = p.y; walker.progress = 0.9;
  g.npcs.push(near, far, below, walker);
  g._near = null; g._around = null;
  assert.ok(g.nearbyNpcs().includes(far) && g.nearbyNpcs().includes(below), 'all four count as nearby');
  // In a fight all four would wear a health bar, if on screen.
  const bars = [];
  r._healthBar = (x, y) => bars.push(x);
  for (const n of [near, far, below, walker]) n.combatLatch = 5;
  const ox = g.camera.originX, oy = g.camera.originY;
  const wx = walker.renderCenter().x - ox;
  assert.ok(wx <= g.camera.viewW + 90 && (walker.x * TILE + TILE / 2 - ox) > g.camera.viewW + 90, 'the walker is drawn in view, its tile is not');
  looked.clear();
  r._drawOverheads(ox, oy, []);
  assert.ok(looked.has(near), 'the goblin beside you is looked at');
  assert.ok(!looked.has(far) && !looked.has(below), 'the off-screen ones are not');
  assert.ok(looked.has(walker), 'a walker whose next tile is on screen is looked at');
  const barAt = (n) => bars.some((x) => Math.abs(x - (n.renderCenter().x - ox)) < 1e-9);
  assert.ok(barAt(near) && barAt(walker), 'both fighters in view wear their bars');
  assert.ok(!barAt(far) && !barAt(below), 'the off-screen ones wear none');
});

test('the nearby node labels come from the square around you, and are the same nodes a walk of the whole world finds', async () => {
  const { nearbyWorkable, isLabelledObject, NEAR_LABEL_TILES, NEAR_LABEL_MAX } = await import('../src/render/worldlabels.js');
  const g = freshGame();
  g.hasTool = (tag) => tag !== 'harpoon';   // some tools, not all
  // The old way: every object in the world, nearest first, ties in list order.
  const reference = () => {
    const p = g.player, near = [];
    for (const o of g.world.objects) {
      if (!isLabelledObject(o)) continue;
      const d = Math.max(Math.abs(o.x - p.x), Math.abs(o.y - p.y));
      if (d > NEAR_LABEL_TILES || !(!o.def.tool || g.hasTool(o.def.tool))) continue;
      if (o.def.skill && o.def.level && g.skills.level(o.def.skill) < o.def.level) continue;
      near.push([d, o]);
    }
    near.sort((a, b) => a[0] - b[0]);
    return near.slice(0, NEAR_LABEL_MAX).map((e) => e[1]);
  };
  const labelled = g.world.objects.filter(isLabelledObject);
  let found = 0;
  for (let i = 0; i < 300; i++) {
    const o = labelled[(i * 7919) % labelled.length];
    g.player.x = o.x + (i % 5) - 2; g.player.y = o.y + (i % 3) - 1; g.tickCount++;
    const got = [...nearbyWorkable(g)];
    assert.deepEqual(got, reference(), `the same nodes at ${g.player.x},${g.player.y}`);
    if (got.length) found++;
  }
  assert.ok(found > 50, 'plenty of spots had nodes to label');
  // Worked out once per tick and tile: asking again hands back the same set.
  const s = nearbyWorkable(g);
  assert.equal(nearbyWorkable(g), s);
  g.tickCount++;
  assert.notEqual(nearbyWorkable(g), s, 'a new tick works it out afresh');
});
