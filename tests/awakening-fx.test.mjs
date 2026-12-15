import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { AWAKENINGS } from '../src/data/awakenings.js';
import { makeProjection } from '../src/render/projection.js';
import { AWAKENING_MOTIONS, drawAwakening } from '../src/render/awakeningFx.js';

// Compare geometry with identical colours and an unloaded crest. This catches
// missing class animations even if each one still has different sticker art.
function frame(cls, path, { age = .62, ultimate = false, trim = false, calm = false, pj = null, caster } = {}) {
  const calls = [];
  const stack = [];
  const ctx = new Proxy({
    globalAlpha: 1,
    save() { stack.push(this.globalAlpha); },
    restore() { this.globalAlpha = stack.pop(); },
  }, {
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => {
        if (!args.every(Number.isFinite)) assert.fail(`${cls} / ${path} sent invalid coordinates to ${key}`);
        if (key === 'arc' || key === 'ellipse') assert.ok(args[2] >= 0);
        if (key === 'ellipse') assert.ok(args[3] >= 0);
        calls.push([key, ...args]);
      };
    },
  });
  const e = { type: 'awakening', cls, path, colour: '#fea060', ultimate, crest: { complete: false },
    x: 310, y: 245, ex: 440, ey: 155, life: 1000 * (1-age), maxLife: 1000 };
  drawAwakening(ctx, e, 0, 0, pj, trim, calm, caster);
  assert.equal(stack.length, 0);
  assert.equal(ctx.globalAlpha, 1);
  return calls;
}

test('every playable class draws a unique awakening for each path, including on low FX', () => {
  assert.deepEqual(Object.keys(AWAKENING_MOTIONS).sort(), CLASSES.map(c => c.id).sort());
  const seen = new Set();
  for (const { id } of CLASSES) {
    for (const { path } of AWAKENINGS[id]) {
      const standard = frame(id, path, { trim: true });
      const signature = JSON.stringify(standard);
      assert.ok(!seen.has(signature), `Duplicate motion for ${id}, path ${path}`);
      seen.add(signature);
      assert.notDeepEqual(standard, frame(id, path, { trim: true, ultimate: true }));
    }
  }
});

test('tilted camera keeps travel and impact finite, reduced motion holds one pose', () => {
  const pj = makeProjection(1.6, 800, 480);
  for (const { id } of CLASSES) {
    for (const { path } of AWAKENINGS[id]) {
      const early = frame(id, path, { pj, age: .28 });
      const late = frame(id, path, { pj, age: .83 });
      assert.notDeepEqual(early, late);
      assert.deepEqual(frame(id, path, { pj, calm: true, age: .22 }), frame(id, path, { pj, calm: true, age: .73 }));
    }
  }
});

test('a protection barrier follows the caster when they keep moving', () => {
  const caster = { x: 355, y: 276 };
  const translations = frame('paladin', 2, { caster }).filter(([method]) => method === 'translate');
  assert.deepEqual(translations[0], ['translate', 355, 270]);
  assert.equal(translations.filter(([, x, y]) => x === 355 && y === 270).length, 2);
});
