// Wind spells fly as gusts of air, not a ball (src/render/windfx.js), and hit
// as a gust spiralling out (the pool's 'gust' piece, combatfx.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawWindShot } from '../src/render/windfx.js';
import { CombatFx, FX_KIND } from '../src/render/combatfx.js';
import { spawnElement } from '../src/render/elementfx.js';

/** A 2D context that records what is drawn: each fill and stroke, every full
 *  circle (a ball), and every point a path passes through. */
function recorder() {
  const log = { fills: 0, strokes: 0, circles: 0, arcs: 0, pts: [] };
  const ctx = new Proxy({ globalAlpha: 1 }, {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'fill') return () => { log.fills++; };
      if (k === 'stroke') return () => { log.strokes++; };
      if (k === 'arc') return (x, y, r, a0, a1) => { log.arcs++; if (Math.abs(a1 - a0) >= Math.PI * 2 - 1e-6) log.circles++; };
      if (k === 'moveTo' || k === 'lineTo') return (x, y) => { log.pts.push([x, y]); };
      if (k === 'ellipse') return () => {};
      return () => {};
    },
    set(o, k, v) { o[k] = v; return true; },
  });
  return { ctx, log };
}

const shot = { type: 'projectile', kind: 'bolt', el: 'wind', x: 100, y: 200, ex: 260, ey: 200, color: '#bfe8d0', life: 120, maxLife: 240 };

test('a Wind spell is drawn as streaks and a curling wisp, never a ball', () => {
  for (const t of [0.15, 0.5, 0.9]) {
    const { ctx, log } = recorder();
    drawWindShot(ctx, shot, t, 0, 0, true, false);
    assert.equal(log.circles, 0, `no orb at t=${t}`);
    assert.ok(log.fills >= 3, 'three ribbons of air on high graphics');
    assert.ok(log.arcs >= 2 && log.arcs < 4, 'an open hook at the front (with its ink edge and highlight)');
    for (const [x, y] of log.pts) assert.ok(Number.isFinite(x) && Number.isFinite(y));
  }
});

test('low graphics keeps two plain streaks; Reduce motion keeps them calmer', () => {
  const low = recorder();
  drawWindShot(low.ctx, shot, 0.5, 0, 0, false, false);
  assert.equal(low.log.fills, 2, 'two streaks, no motes');
  // How far the streaks wave across the line of the throw (it runs along y = 200).
  const sway = (calm) => {
    const r = recorder();
    drawWindShot(r.ctx, shot, 0.6, 0, 0, false, calm);
    return Math.max(...r.log.pts.map(([, y]) => Math.abs(y - 200)));
  };
  assert.ok(sway(true) < sway(false), 'less swirl with Reduce motion');
});

test('a Wind hit spirals out as a gust, a single arm on low graphics', () => {
  const fx = new CombatFx();
  spawnElement(fx, 'wind', 50, 50);
  const gusts = fx.slots.slice(0, fx.live).filter((s) => s.k === FX_KIND.GUST);
  assert.equal(gusts.length, 2, 'three arms thinned to 60% by #1195');
  assert.ok(!fx.slots.slice(0, fx.live).some((s) => s.k === FX_KIND.SWIRL), 'not the old round swirls');
  // Drawn on their own (the leaf and dust motes beside them are little dots).
  const arms = new CombatFx();
  arms.burstOf('gust', 50, 50, 3, { life: 480, col: '#8fe0b8', size: 21 });
  arms.update(120);
  for (const calm of [false, true]) {
    const { ctx, log } = recorder();
    arms.draw(ctx, 0, 0, null, true, calm);
    assert.equal(log.circles, 0);
    assert.ok(log.strokes >= 9, 'ink, colour and a white line per arm');
  }
  const lowFx = new CombatFx(); lowFx.low = true;
  spawnElement(lowFx, 'wind', 50, 50);
  assert.equal(lowFx.slots.slice(0, lowFx.live).filter((s) => s.k === FX_KIND.GUST).length, 1);
});
