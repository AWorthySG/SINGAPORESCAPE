import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { CLASSES } from '../src/data/classes.js';
import { activeRelief, setActiveRelief, RELIEF_STEP } from '../src/game/relief.js';
import { IslandPlayers, drawIslandLabels } from '../src/render/islandPlayers.js';
import { makeProjection, rowTransform } from '../src/render/projection.js';
import { OverheadLayout } from '../src/render/overheadlayout.js';
import { Renderer } from '../src/render/renderer.js';

const visitor = (changes = {}) => Object.freeze({
  id: 'one', name: 'Ang', cls: 'pistoler', x: 4, y: 5, dx: 1, dy: 0, activity: 'idle', emote: '', ...changes,
});
const frame = (time, changes = {}) => ({ time, vw: 480, vh: 320, ox: 0, oy: 0, zoom: 1, calm: false, trim: false, ...changes });

test('each class gets its own rig, weapon and combat clip without writing to the network sample', () => {
  const players = new IslandPlayers();
  const all = CLASSES.map(c => visitor({ id: c.id, cls: c.id, activity: 'fight' }));
  const rows = players.prepare(all, frame(0));
  assert.equal(rows.length, all.length);
  for (const [i, c] of CLASSES.entries()) {
    const { opts, mounted } = rows[i];
    assert.equal(opts.jobClass, c.id);
    assert.equal(opts.anim.weapon, c.weapon);
    assert.equal(opts.anim.kind, 'combat');
    assert.equal(mounted, ['bus_captain', 'delivery_rider', 'grab_driver'].includes(c.id));
    assert.notEqual(opts.entity, all[i]);
  }
  const pistoler = players.actors.get('pistoler').opts;
  assert.ok(pistoler.dualWield && pistoler.offhandWeaponId);
  assert.equal(pistoler.anim.id, 'pistols');
  players.prepare(all, frame(950));
  assert.equal(pistoler.anim.id, 'pistols_b');
});

test('a fractional stride turns the avatar, switches to a work tool, then releases its state on departure', () => {
  const players = new IslandPlayers();
  const pose = (time, changes) => players.prepare([visitor(changes)], frame(time))[0];
  pose(0, {});
  const step = pose(90, { x: 3.75, activity: 'walk', dx: -1 });
  assert.equal(step.opts.gait.phase, .25);
  assert.equal(step.opts.fx, -1);
  assert.ok(step.opts.gait.turn > 0);
  assert.equal(pose(240, { activity: 'mine' }).opts.anim.tool, 'bronze_pickaxe');
  assert.equal(pose(850, { activity: 'chop' }).opts.anim.id, 'woodcut');
  assert.equal(pose(1450, { activity: 'gather' }).opts.anim.id, 'forage');
  assert.equal(pose(2100, { activity: 'fish' }).opts.anim.fish.phase, 'cast');
  assert.equal(pose(3100, { activity: 'fish' }).opts.anim.fish.phase, 'wait');
  assert.equal(pose(4700, { activity: 'fish' }).opts.anim.fish.phase, 'haul');
  assert.equal(pose(5000, { cls: 'bus_captain', activity: 'mine' }).mounted, false);
  players.prepare([visitor({ x: 90 }), visitor({ cls: 'constructor' }), visitor({ y: NaN })], frame(5050));
  assert.equal(players.actors.size, 0);
  assert.equal(players.pick(144, 176), null);
});

test('selection follows zoom and the raised, upright depth row, yielding to the local player and nearer targets', () => {
  const players = new IslandPlayers(), pj = makeProjection(1.6, 480, 320);
  const previous = activeRelief();
  const level = new Uint8Array(100);
  level[54] = 1;
  setActiveRelief({ x0: 0, y0: 0, x1: 9, y1: 9, w: 10, level, ramp: new Uint8Array(100) });
  try {
    const view = frame(50, { pj, zoom: 2, ox: pj.fx0, oy: pj.fy0, vw: pj.fw, vh: pj.fh });
    const [s] = players.prepare([visitor()], view);
    const x = 4.5 * TILE, y = 5.5 * TILE - RELIEF_STEP;
    const row = rowTransform(pj, y - view.oy + 12);
    const sx = 2 * ((x - view.ox) * row.a + row.e), sy = 2 * ((y - view.oy - 11) * row.d + row.f);
    assert.equal(s.lift, RELIEF_STEP);
    assert.equal(players.pick(sx, sy).id, 'one');
    const renderer = Object.assign(Object.create(Renderer.prototype), { _islandPlayers: players,
      game: { camera: { screenToTile: () => ({ x: 4, y: 5 }) }, world: {}, nearbyNpcs: () => [],
        _projectedWorldTarget: () => ({ kind: 'obj', ref: { y: 6, def: {} } }) } });
    assert.equal(renderer.islandPlayerAt(sx, sy), null);
    renderer.game._projectedWorldTarget = () => null;
    assert.equal(renderer.islandPlayerAt(sx, sy), 'one');
    players.prepare([visitor()], { ...view, hero: { x, y } });
    assert.equal(players.pick(sx, sy), null);
  } finally { setActiveRelief(previous); }
});

test('mint nameplates and local and remote stickers respect overhead space and photo mode', () => {
  const players = new IslandPlayers(), layout = new OverheadLayout();
  const game = { camera: { zoom: 2 }, player: {}, sharedIsland: { myEmote: 'here' } };
  let stickers = 0;
  const ctx = new Proxy({ measureText: () => ({ width: 22 }), arc: (_x, _y, r) => { if (r === 11) stickers++; } },
    { get: (t, key) => t[key] ?? (() => {}) });
  const r = Object.assign(Object.create(Renderer.prototype), { game, ctx, _overhead: layout, _now: 100 });
  const draw = (mode) => {
    const rows = players.prepare([visitor({ emote: 'wave' })], frame(200, { zoom: 2 }));
    layout.begin(null, 480, 320, 2);
    layout.reserve(144, 130, 35, 8);
    drawIslandLabels(r, rows, mode, { x: 300, y: 180 }, 0, 0, true);
    return rows[0];
  };
  const s = draw('smart');
  assert.ok(s.hasLabel && s.label.y < 260);
  assert.equal(players.pick(s.label.x, s.label.y).label, true);
  assert.equal(stickers, 2);
  assert.equal(draw('off').hasLabel, false);
  game.photoMode = true;
  assert.equal(draw('all').hasLabel, false);
  assert.equal(stickers, 4);
});
