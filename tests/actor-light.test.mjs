import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actorLight, beginHeroLight, finishHeroLight, heroCanvasPoint, litActor } from '../src/render/actorlight.js';
import { bakeBudget } from '../src/render/governor.js';
import { SpriteBatch } from '../src/render/sprite-batch.js';
import { attachFishing, drawPictureTool, sampleHeroClip } from '../src/render/heroanim.js';

test('character light follows the hour and softens under clouds', () => {
  assert.deepEqual([0.05, 0.32, 0.5, 0.69, 0.94].map(phase => actorLight(phase, 1)),
    ['night', 'dawn', 'day', 'dusk', 'night']);
  assert.equal(actorLight(0.5, 0.5), 'cloud');
  assert.equal(actorLight(0.05, 0.5), 'night');
});

test('the rounded actor light has matching Canvas and atlas coordinates on either facing', () => {
  const previous = globalThis.document, clock = bakeBudget.clock;
  const art = { width: 48, height: 64 };
  const batch = new SpriteBatch({}, 256);
  batch.begin({ globalAlpha: 1, canvas: { width: 200, height: 160 },
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) });
  batch.images.set(art, { x: 1, y: 1, w: art.width, h: art.height });
  const near = (a, b) => assert.ok(Math.abs(a - b) < .00001);
  let ellipse;
  const g = {
    drawImage() {}, fillRect() {}, save() {}, restore() {}, createLinearGradient() {},
    transform(...args) { ellipse = args; },
    createRadialGradient() { return { addColorStop() {} }; },
  };
  globalThis.document = { createElement: () => ({ getContext: () => g }) };
  try {
    bakeBudget.clock = () => 0;
    bakeBudget.frame();
    for (const face of [1, -1]) {
      litActor(art, 'dawn', face);
      const [rx, , , ry, x, y] = ellipse;
      assert.equal(x > art.width / 2, face > 0);
      const i = batch.count * 4 * 7;
      assert.ok(batch.actor(art, 0, 0, art.width, art.height, 'dawn', face));
      near(batch.vertices[i + 5], -x / rx);
      near(batch.vertices[i + 6], -y / ry);
      near(batch.vertices[i + 7 + 5], (art.width - x) / rx);
      near(batch.vertices[i + 14 + 6], (art.height - y) / ry);
    }
    assert.ok(batch.draw(art, 0, 0, art.width, art.height));
    assert.equal(batch.vertices[2 * 4 * 7 + 5], -16, 'unlit art skips the actor shader');
  } finally {
    bakeBudget.clock = clock;
    bakeBudget.frame();
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});

test('character lighting preserves the sprite footprint and reuses bakes', () => {
  const art = { width: 48, height: 64 };
  assert.equal(litActor(art, 'dusk', 1), art, 'headless keeps the source picture');
  const created = [];
  const previous = globalThis.document;
  const clock = bakeBudget.clock;
  globalThis.document = {
    createElement() {
      const g = {
        calls: [],
        drawImage(...args) { this.calls.push(['picture', args]); },
        setTransform(a, b, c, d, e, f) { this.matrix = { a, b, c, d, e, f }; },
        getTransform() { return this.matrix; },
        clearRect(...args) { this.calls.push(['clear', args]); },
        createLinearGradient(...args) {
          this.calls.push(['gradient', args]);
          return { addColorStop() {} };
        },
        fillRect(...args) { this.calls.push([this.globalCompositeOperation, args]); },
        beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, arc() {}, fill() {}, stroke() {},
      };
      const cv = { getContext: () => g };
      created.push(cv);
      return cv;
    },
  };
  try {
    bakeBudget.clock = () => 0;
    bakeBudget.frame();
    bakeBudget.spend(bakeBudget.ms);
    assert.equal(litActor(art, 'dusk', 1), art, 'lighting waits if the frame is busy');
    bakeBudget.frame();
    const right = litActor(art, 'dusk', 1);
    const left = litActor(art, 'dusk', -1);
    assert.deepEqual([right.width, right.height], [48, 64]);
    assert.equal(litActor(art, 'dusk', 1), right);
    assert.equal(litActor(art, 'dusk', -1), left);
    assert.equal(created.length, 2);
    const [, ray, mask] = right.getContext().calls;
    assert.deepEqual(mask, ['source-atop', [0, 0, 48, 64]]);
    assert.ok(left.getContext().calls[1][1][0] > ray[1][0], 'the mirrored picture has the key light on the opposite side');

    const blits = [];
    const screenMatrix = { a: -1.6, b: 0, c: 0, d: 1.6, e: 475, f: 210 };
    const screen = { drawImage: (...args) => blits.push(args), getTransform: () => screenMatrix };
    assert.equal(beginHeroLight(null, screen), null);
    const layer = beginHeroLight('dawn', screen);
    layer.drawImage(art, 8, -22);
    const release = heroCanvasPoint(layer, 12, -6, {});
    assert.deepEqual(release, heroCanvasPoint(screen, 12, -6, {}), 'the Zealot casts from the same point through the light layer');
    finishHeroLight(screen, 'dawn', 1);
    const [clear, , , heroMask] = layer.calls;
    assert.deepEqual(heroMask, ['source-atop', clear[1]], 'the light reaches equipment outside the body');
    assert.equal(blits.length, 1);
    assert.deepEqual(blits[0].slice(1), clear[1]);
    assert.equal(layer.globalCompositeOperation, 'source-over');
    assert.equal(beginHeroLight('day', screen), layer, 'the player layer is reused every frame');
    finishHeroLight(screen, 'day', 1);

    const fishing = () => attachFishing(sampleHeroClip('fish_rod_reel', 0.26), { tool: 'rod', phase: 'haul', k: 0.26, tx: 22, ty: 12 });
    const direct = fishing(), lit = fishing();
    drawPictureTool({
      ...layer, globalAlpha: 1, getTransform: () => screenMatrix,
    }, direct);
    drawPictureTool(beginHeroLight('night', screen), lit);
    for (const point of ['hand', 'tip']) {
      assert.ok(lit.fish[point].every((value, i) => Math.abs(value - direct.fish[point][i]) < 1e-9));
    }
    finishHeroLight(screen, 'night', -1);
  } finally {
    bakeBudget.clock = clock;
    bakeBudget.frame();
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});
