import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { Renderer } from '../src/render/renderer.js';
import { drawSkillPreview, includeSkillPreview, skillPreviewLabel } from '../src/render/skillPreview.js';

function actor(x, y) {
  return { x, y, alive: true, renderCenter: () => ({ x: (x + .5) * TILE, y: (y + .5) * TILE }) };
}

function render(aim) {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (o, key) => o[key] ?? ((...args) => calls.push([key, ...args])),
  });
  const game = { player: actor(20, 20), world: {}, aim };
  drawSkillPreview(ctx, game, 0, 0);
  const bounds = [];
  includeSkillPreview(game, (x, y, radius) => bounds.push({ x, y, radius }), 0);
  return { bounds, calls: name => calls.filter(c => c[0] === name).map(c => c.slice(1)) };
}

test('world reach includes both diagonal corners and a ground splash stays on the chosen tile', () => {
  const aim = { ground: true, reach: 12, spot: { x: 32, y: 32 }, foe: actor(31, 30), radius: 3 };
  const { calls, bounds } = render(aim);
  assert.deepEqual(calls('rect'), [
    [8 * TILE, 8 * TILE, 25 * TILE, 25 * TILE],
    [29 * TILE, 29 * TILE, 7 * TILE, 7 * TILE],
  ]);
  assert.equal(skillPreviewLabel(aim), 'Range 12 · Area 7×7');
  assert.ok(bounds.some(b => b.x + b.radius >= 36 * TILE && b.y + b.radius >= 36 * TILE));
});

test('smoke shows its circular field on the caster, while a self buff has no attack footprint', () => {
  const smoke = render({ round: true, reach: 5, radius: 3, spot: { x: 20, y: 20 }, foe: actor(24, 21) });
  assert.deepEqual(smoke.calls('arc')[0].slice(0, 3), [20.5 * TILE, 20.5 * TILE, 3 * TILE]);
  for (const aim of [{ self: true }, { cancel: true, reach: 10, foe: actor(25, 21) }]) {
    const preview = render(aim);
    assert.equal(preview.calls('rect').length, 0);
    assert.equal(preview.calls('rotate').length, 0);
  }
});

test('spear and rifle corridors extend beyond the target and survive the depth pass', () => {
  const foe = actor(24, 20);
  for (const [pierce, end, width] of [[true, 2.5, .75], [{ start: -1, end: 10, width: 1.5 }, 10, 1.5]]) {
    const { calls, bounds } = render({ reach: 4, foe, pierce });
    const x = (24.5 + end) * TILE, y = (20.5 + width) * TILE;
    assert.ok(calls('lineTo').some(([u, v]) => u === x && v === y));
    assert.ok(bounds.some(b => b.x + b.radius > x && b.y + b.radius > y));
  }
});

test('Attack drag shows the new name and candidate above the old lock until release', () => {
  const foe = { ...actor(24, 20), name: 'Macaque Alpha' }, locked = actor(22, 20);
  const aim = { skill: true, basic: true, reach: 8, dir: { x: 1, y: 0 }, foe };
  const marks = [];
  const ctx = new Proxy({ ellipse: x => marks.push(['candidate', x]) }, {
    get: (o, key) => o[key] ?? (() => {}),
  });
  const renderer = Object.assign(Object.create(Renderer.prototype), {
    ctx, game: { player: actor(20, 20), aim }, _lockOn: x => marks.push(['lock', x]),
  });
  const paint = () => renderer._drawCombatCues([foe, locked], locked, 0, 0, 1000, 1000, true);
  paint();
  assert.deepEqual(marks, [['lock', 22.5 * TILE], ['candidate', 24.5 * TILE]]);
  assert.equal(skillPreviewLabel(aim), 'Range 8 · Macaque Alpha');
  assert.equal(render(aim).calls('rotate').length, 1);

  marks.length = 0;
  aim.invalid = true;
  aim.foe = null;
  paint();
  assert.deepEqual(marks, [['lock', 22.5 * TILE]]);
  assert.equal(skillPreviewLabel(aim), 'Range 8 · No target');
  aim.cancel = true;
  assert.equal(skillPreviewLabel(aim), 'Release to cancel');
  assert.equal(render(aim).calls('rotate').length, 0);
});
