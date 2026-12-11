import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CombatFx, FX_KIND } from '../src/render/combatfx.js';
import { drawBossBlastSparks, drawBossHazards, drawBossShockwave, drawBossTelegraph, drawHealerMark, drawHealingBeam } from '../src/render/bossmechfx.js';
import { drawSpellBolt, spellPose } from '../src/render/fxdepth.js';
import { LightPass } from '../src/render/lighting.js';
import { makeProjection, projectFlat } from '../src/render/projection.js';

test('a spell follows its painted flight and lights the floor directly below it', () => {
  const shot = { type: 'projectile', kind: 'bolt', el: 'fire', x: 20, y: 180, ex: 140, ey: 220,
    color: '#ffb140', life: 120, maxLife: 240 };
  assert.deepEqual(spellPose(shot, 0), { x: 20, y: 180, row: 192 });
  assert.deepEqual(spellPose(shot, 1), { x: 140, y: 220, row: 232 });
  assert.deepEqual(spellPose(shot, 0.5), { x: 80, y: 192, row: 212 });
  assert.equal(spellPose({ ...shot, el: 'radiance' }, 0.3).x, shot.ex);
  const blade = spellPose({ ...shot, el: 'judgement' }, 0);
  assert.equal(blade.x, shot.ex);
  assert.equal(blade.y, shot.ey - 78);

  const lp = new LightPass(), pj = makeProjection(1, 300, 400);
  const [light] = lp.gather({ world: { objects: [] }, effects: [shot] }, 0, 0, 300, 400, 2000, pj);
  const foot = projectFlat(pj, 80, 212);
  assert.equal(light.x, foot.x);
  assert.equal(light.y, foot.y);
  assert.ok(light.sq < 1);
});

test('a held impact illuminates the floor on its strike and ages only after release', () => {
  const fx = new CombatFx();
  fx.impact('blade', 60, 80, { melee: true });
  const glow = fx.slots.find(s => s.k === FX_KIND.GLOW);
  const lights = [];
  const collect = (...light) => { lights.push(light); return true; };
  fx.lights(collect);
  assert.equal(lights.length, 0);
  fx.armFresh(30);
  fx.update(20);
  fx.lights(collect);
  assert.equal(lights.length, 0);
  assert.equal(glow.life, glow.max);
  fx.update(17);
  fx.lights(collect);
  assert.equal(lights.length, 1);
  assert.deepEqual(lights[0].slice(0, 2), [60, 92]);
  assert.equal(glow.life, glow.max - 7);
});

function recorder() {
  const calls = [];
  const ctx = new Proxy({ globalAlpha: 1 }, {
    get: (target, key) => key in target ? target[key] : (...args) => calls.push([key, ...args]),
  });
  return { ctx, calls };
}

test('elemental bolt heads stay on their floor path and retain a steady outline with Reduce Motion', () => {
  const shot = { x: 10, y: 10, ex: 110, ey: 70, el: 'lightning', color: '#ffe475' };
  const paint = (time, calm, el = 'lightning') => {
    const { ctx, calls } = recorder(), e = { ...shot, el };
    const pose = spellPose(e, time);
    drawSpellBolt(ctx, e, pose, time, 10, 20, true, calm);
    assert.deepEqual(calls.find(c => c[0] === 'translate'), ['translate', pose.x - 10, pose.y - 20]);
    return calls;
  };
  const animated = paint(.18, false), quiet = paint(.18, true), later = paint(.88, true);
  assert.ok(animated.findIndex(c => c[0] === 'lineTo') < animated.findIndex(c => c[0] === 'translate'), 'the thunder wake trails the head');
  assert.ok(quiet.findIndex(c => c[0] === 'lineTo') > quiet.findIndex(c => c[0] === 'translate'), 'the shape still renders without its wake');
  assert.deepEqual(quiet.find(c => c[0] === 'scale'), later.find(c => c[0] === 'scale'));
  assert.notDeepEqual(quiet.find(c => c[0] === 'scale'), animated.find(c => c[0] === 'scale'));
  const ice = paint(.18, true, 'ice');
  assert.notEqual(ice.filter(c => c[0] === 'lineTo').length, quiet.filter(c => c[0] === 'lineTo').length);
});

test('boss warnings retain their tile bounds and the blast leaves the safe circle clear', () => {
  const { ctx, calls } = recorder();
  const h = { cx: 4, cy: 5, r: 2, safe: { cx: 3, cy: 5, r: 1 }, start: 1000, dur: 1000 };
  drawBossTelegraph(ctx, h, 64, 64, 1500, true, true);
  assert.deepEqual(calls.filter(c => c[0] === 'strokeRect'), [
    ['strokeRect', 2, 34, 156, 156],
    ['strokeRect', 2, 34, 156, 156],
  ]);
  assert.ok(calls.some(c => c[0] === 'fillText' && c[1] === 'SAFE'));
  assert.equal(ctx.lineDashOffset, 0, 'the danger stripe is steady with Reduce Motion');
  calls.length = 0;
  drawBossShockwave(ctx, { x: 144, y: 176, r: 80, life: 150, maxLife: 380, safe: h.safe }, 64, 64, true);
  assert.ok(calls.some(c => c[0] === 'clip' && c[1] === 'evenodd'));
  assert.ok(calls.some(c => c[0] === 'ellipse'));
});

test('danger and refuge are lifted to their own tiles where a boss warning crosses a terrace', () => {
  const { ctx, calls } = recorder();
  const rel = { w: 5, h: 5, x0: 0, y0: 0, x1: 4, y1: 4, level: new Uint8Array(25), ramp: new Uint8Array(25) };
  rel.level.fill(1, 10);
  const h = { cx: 2, cy: 2, r: 1, safe: { cx: 2, cy: 2, r: 0 }, start: 1000, dur: 1000, sign: false };
  drawBossHazards(ctx, [h], 0, 0, 1500, false, true, 1, rel, true);

  const firstFill = calls.findIndex(([name]) => name === 'fill');
  const red = calls.slice(0, firstFill);
  const green = calls.slice(firstFill + 1);
  assert.equal(red.filter(([name]) => name === 'moveTo').length, 8, 'the refuge is left out of the danger path');
  assert.deepEqual(red.filter(([name]) => name === 'moveTo').slice(0, 4), [
    ['moveTo', 33, 33], ['moveTo', 65, 33], ['moveTo', 97, 33], ['moveTo', 33, 51],
  ]);
  assert.ok(red.some(([name, x, y]) => name === 'lineTo' && x === 33 && y === 50), 'the low warning stops behind the near terrace');
  assert.deepEqual(green.filter(([name]) => name === 'moveTo'), [['moveTo', 65, 51]]);
  assert.ok(green.some(([name, label, x, y]) => name === 'fillText' && label === 'SAFE' && x === 80 && y === 66));
});

test('the reduced-motion boss blast fades on its footprint with no flying fragments', () => {
  const { ctx, calls } = recorder();
  const effect = { x: 160, y: 128, r: 80, life: 240, maxLife: 400 };
  drawBossShockwave(ctx, effect, 0, 0, true, true);
  const ring = calls.find(c => c[0] === 'ellipse');
  assert.deepEqual(ring.slice(1, 5), [160, 128, 80, 80]);
  calls.length = 0;
  drawBossShockwave(ctx, { ...effect, life: 80 }, 0, 0, true, true);
  assert.deepEqual(calls.find(c => c[0] === 'ellipse'), ring);
  calls.length = 0;
  drawBossBlastSparks(ctx, effect, 0, 0, null, true);
  assert.equal(calls.length, 0);
});

test('healing beams remain attached to both figures at different depths', () => {
  const { ctx, calls } = recorder();
  const healer = { renderCenter: () => ({ x: 140, y: 260 }) };
  healer.mechHealer = { alive: true, renderCenter: () => ({ x: 190, y: 90 }) };
  const pj = makeProjection(1, 330, 470);
  drawHealingBeam(ctx, healer, 140, 260, 0, 0, 2000, pj, true, true);
  const p = projectFlat(pj, 140, 272), q = projectFlat(pj, 190, 102);
  assert.deepEqual(calls.find(c => c[0] === 'moveTo'), ['moveTo', p.x, p.y - 18 * p.s]);
  assert.deepEqual(calls.find(c => c[0] === 'quadraticCurveTo').slice(3), [q.x, q.y - 18 * q.s]);
});

test('a healer mark is independent of its tether and visible in steady graphics', () => {
  const { ctx, calls } = recorder();
  drawHealerMark(ctx, 140, 260, true);
  assert.ok(calls.some(c => c[0] === 'arc' && c[1] === 140 && c[2] === 260));
  assert.ok(calls.some(c => c[0] === 'lineTo' && c[1] === 143.5 && c[2] === 260));
  assert.ok(calls.some(c => c[0] === 'lineTo' && c[1] === 140 && c[2] === 263.5));
});
