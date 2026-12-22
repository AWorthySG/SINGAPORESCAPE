import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useLoopController } from '../src/core/loop-controller.js';
import { bindSkillAim } from '../src/ui/skillAim.js';
import { bindAutoSkillToggle } from '../src/ui/autoSkillsui.js';

function controls(t) {
  let draw = null;
  useLoopController({
    requestFrame(fn) { draw = fn; return Symbol(); },
    cancelFrame() { draw = null; },
  });
  t.after(() => useLoopController(null));
  const win = Object.assign(new EventTarget(), { innerWidth: 400, innerHeight: 640 });
  const classList = { add() {}, remove() {}, toggle() {} };
  const cancel = { classList, getBoundingClientRect: () => ({ top: 450, bottom: 500, left: 10, right: 60 }) };
  const doc = Object.assign(new EventTarget(), {
    defaultView: win, getElementById: id => id === 'aim-cancel' ? cancel : null,
  });
  const btn = Object.assign(new EventTarget(), { isConnected: true, classList, querySelector: () => null });
  const ab = { id: 'shot', kind: 'attack' };
  const releases = [], foe = { x: 1 };
  const game = {
    player: { alive: true, action: { type: 'attack', npc: foe }, stick: { x: .5, y: 0 } },
    previewSkill(id, dir, fraction, target) { return { id, dir, fraction, target, x: target.x }; },
    releaseSkill(id, aim) { releases.push(aim); },
    currentAbilities: () => [ab], jobClass: 'sniper', msg() {},
  };
  const ui = { game, hideTooltip() {} };
  bindSkillAim(ui, btn, ab, doc);
  bindAutoSkillToggle(ui, btn, ab);
  const point = (type, dx = 0, dy = 0, pointerId = 2) => btn.dispatchEvent(Object.assign(new Event(type), {
    clientX: 300 + dx, clientY: 610 + dy, pointerId, pointerType: 'touch', button: 0,
  }));
  return { game, foe, ui, btn, win, releases, point, frame: () => draw?.() };
}

test('holding follows the lock, leaves Auto alone and casts once on release', t => {
  const { game, btn, foe, frame, point, releases } = controls(t);
  point('pointerdown');
  assert.equal(game.aim.target, foe);
  assert.equal(game.aim.dir, null);
  btn.dispatchEvent(new Event('contextmenu'));
  foe.x = 3;
  game.player.action.npc = { x: 5 };
  frame();
  assert.equal(game.aim.x, 3);
  assert.equal(game.autoSkillOff, undefined);
  point('pointerup', 30, 0, 1);
  assert.equal(releases.length, 0);
  point('pointerup', 3);
  point('click');
  assert.equal(releases.length, 1);
  assert.equal(releases[0].target, foe);
  assert.equal(releases[0].dir, null);
  assert.equal(game.aim, null);
  assert.deepEqual(game.player.stick, { x: .5, y: 0 });
});

test('right-click changes Auto and keyboard activation still uses the current target', t => {
  const { game, btn, releases } = controls(t);
  btn.dispatchEvent(Object.assign(new Event('pointerdown'), { button: 2, pointerType: 'mouse' }));
  btn.dispatchEvent(new Event('contextmenu'));
  assert.deepEqual(game.autoSkillOff.sniper, ['shot']);
  assert.equal(releases.length, 0);
  const pick = { x: 4 };
  game.worldSelection = { kind: 'npc', ref: pick };
  btn.dispatchEvent(Object.assign(new Event('click'), { detail: 0 }));
  assert.equal(releases[0].target, pick);
});

test('direction follows the drag, full range works against the screen edge and quick flicks use the last point', t => {
  const { game, frame, point, releases } = controls(t);
  point('pointerdown');
  point('pointermove', -30);
  frame();
  assert.deepEqual(game.aim.dir, { x: -1, y: 0 });
  point('pointerup', 0, 28);
  assert.deepEqual(releases[0].dir, { x: 0, y: 1 });
  assert.equal(releases[0].fraction, 1);
  point('pointerdown');
  point('pointerup', 30);
  assert.deepEqual(releases[1].dir, { x: 1, y: 0 });
});

test('a cancelled preview cannot leak a cast after the finger lifts', t => {
  const { game, ui, win, frame, point, releases } = controls(t);
  for (const stop of [
    () => point('pointercancel'),
    () => point('lostpointercapture'),
    () => win.dispatchEvent(new Event('blur')),
    () => win.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' })),
    () => { ui.modal = {}; frame(); ui.modal = null; },
    () => { game.equipment = { get: () => 'bow' }; frame(); game.equipment = null; },
    () => ui._cancelSkillAim(),
  ]) {
    point('pointerdown');
    point('pointermove', -50);
    stop();
    point('pointerup', -50);
    assert.equal(game.aim, null);
  }
  for (const [x, y] of [[2, 2], [-260, -130]]) {
    point('pointerdown');
    point('pointermove', -50);
    point('pointermove', x, y);
    frame();
    assert.ok(game.aim.cancel);
    point('pointerup', x, y);
  }
  assert.equal(releases.length, 0);
});

