import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useLoopController } from '../src/core/loop-controller.js';
import { bindThumbTarget, thumbTarget } from '../src/ui/thumbTarget.js';

const foe = (x, y) => ({
  x, y, name: 'Cobra', alive: true, hp: 100, attackable: true, def: {},
  renderCenter() { return { x: this.x, y: this.y }; },
});

function scene(...npcs) {
  return {
    player: { ...foe(0, 0), fx: 0, fy: 0, stick: { x: .9, y: 0 } },
    camera: { screenW: 320, screenH: 200, worldToScreen: (x, y) => ({ x: 160 + 20 * x, y: 100 + 10 * y }) },
    _actionNpcs: () => npcs,
  };
}

test('target direction follows the projected screen and protects neutral and offscreen actors', () => {
  const forward = foe(4, 0), angled = foe(2, 4), story = foe(1, 0);
  story.def.fixed = true;
  const game = scene(foe(6, 0), story, angled, forward, { ...foe(1, 0), ally: true },
    { ...foe(1, 0), temporaryAlly: true }, { ...foe(1, 0), alive: false });
  assert.equal(thumbTarget(game, 80, 0).best.npc, forward);
  assert.equal(thumbTarget(game, 80, 80).best.npc, angled);
  assert.equal(thumbTarget(game, -80, 0).best, null);
  assert.equal(thumbTarget(game, 4, 3), null);
  story.target = game.player;
  assert.equal(thumbTarget(game, 80, 0).best.npc, story);
  assert.equal(thumbTarget(scene(foe(9, 0), foe(7, 8)), 80, 0).best, null);
});

test('one thumb can steer while the other previews, cancels or deliberately changes target', t => {
  useLoopController({ requestFrame: () => Symbol(), cancelFrame() {} });
  t.after(() => useLoopController(null));
  const listeners = {}, actions = [];
  const button = {
    setAttribute() {}, classList: { add() {}, remove() {} },
    addEventListener(type, handler) { listeners[type] = handler; },
  };
  const doc = {
    getElementById: id => id === 'target-btn' ? button : { append() {} },
    addEventListener() {},
    createElement: () => ({ setAttribute() {}, style: {}, dataset: {} }),
  };
  const mob = foe(2, 0), game = scene(mob, foe(4, 0));
  game.nextTarget = () => actions.push('cycle');
  game.selectTouchTarget = hit => { actions.push(hit.ref); return true; };
  game.attackNearest = () => actions.push('change');
  bindThumbTarget(game, doc);
  const touch = (type, x = 0, pointerId = 2) =>
    listeners[type]({ clientX: x, clientY: 0, pointerId, preventDefault() {} });
  const start = () => { touch('pointerdown'); touch('pointermove', 40); };

  touch('pointerdown'); touch('pointerup'); listeners.click({ detail: 1 });
  assert.deepEqual(actions, ['cycle']);
  start(); touch('pointerup', 2); // slide back
  start(); touch('pointercancel'); touch('pointerup', 40);
  start(); mob.alive = false; touch('pointerup', 40); // never replace the previewed mob
  assert.deepEqual(actions, ['cycle']);
  mob.alive = true;
  start(); touch('pointerup', 40, 1);
  assert.deepEqual(actions, ['cycle']);
  touch('pointerup', 40);
  assert.deepEqual(actions, ['cycle', mob]);
  game.player.action = { type: 'attack', npc: foe(-1, 0) };
  start(); touch('pointerup', 40);
  assert.deepEqual(actions, ['cycle', mob, mob, 'change']);
  assert.deepEqual(game.player.stick, { x: .9, y: 0 });
});
