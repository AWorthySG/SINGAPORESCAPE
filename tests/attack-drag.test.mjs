import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useLoopController } from '../src/core/loop-controller.js';
import { bindAttackDrag } from '../src/ui/attackDrag.js';
import { bindSkillAim } from '../src/ui/skillAim.js';

function controls(t) {
  let timer, draw;
  useLoopController({
    setTimeout(fn, ms) { timer = { fn, ms }; return Symbol(); },
    clearTimer() { timer = null; },
    requestFrame(fn) { draw = fn; return Symbol(); },
    cancelFrame() { draw = null; },
  });
  t.after(() => useLoopController(null));
  const win = Object.assign(new EventTarget(), { innerWidth: 400, innerHeight: 640 });
  const classList = { add() {}, remove() {}, toggle() {} };
  const button = () => Object.assign(new EventTarget(), { isConnected: true, classList, setAttribute() {} });
  const attack = button(), skill = button();
  const cancel = { classList, getBoundingClientRect: () => ({ top: 450, bottom: 500, left: 10, right: 60 }) };
  const doc = Object.assign(new EventTarget(), {
    defaultView: win, getElementById: id => ({ 'aim-cancel': cancel, 'attack-btn': attack })[id],
  });
  const actions = [], previews = [], stick = { x: .8, y: .1 };
  const game = {
    player: { alive: true, stick }, attackHeld: false,
    input: { canvas: { getBoundingClientRect: () => ({ left: 3, top: 12 }) } },
    target: { x: 2 },
    attackNearest() { actions.push('nearest'); },
    releaseAttack() { this.attackHeld = false; },
    previewAttack(drag, previous) {
      previews.push({ drag, previous });
      const foe = drag.follow && drag.follow !== this.target ? null : this.target;
      return { skill: true, basic: true, foe, invalid: !foe };
    },
    lockAttack(aim) { actions.push(aim.foe); },
    previewSkill() { return { skill: true }; },
    releaseSkill() { actions.push('skill'); },
  };
  const ui = { game };
  bindAttackDrag(ui, doc);
  bindSkillAim(ui, skill, { id: 'shot' }, doc);
  const point = (type, dx = 0, dy = 0, pointerId = 2, control = attack) =>
    control.dispatchEvent(Object.assign(new Event(type), {
      clientX: 300 + dx, clientY: 610 + dy, pointerId, pointerType: 'touch', button: 0,
    }));
  return { game, ui, win, skill, stick, point, actions, previews, hold: () => timer, paint: () => draw?.() };
}

test('a hold chases once, can become a drag, and never fires a second tap', t => {
  const { point, actions, hold, game } = controls(t);
  point('pointerdown');
  assert.equal(actions.length, 0);
  assert.equal(hold().ms, 300);
  hold().fn();
  assert.ok(game.attackHeld);
  point('pointerup');
  assert.equal(game.attackHeld, false);
  assert.deepEqual(actions, ['nearest']);
  point('pointerdown');
  hold().fn();
  point('pointermove', -35);
  assert.equal(game.attackHeld, false);
  point('pointerup', -35);
  assert.deepEqual(actions, ['nearest', 'nearest', game.target]);
});

test('dragging Attack tracks moving enemies with the other thumb steering', t => {
  const { game, point, actions, hold, paint, previews, stick, skill } = controls(t);
  point('pointerdown');
  point('pointermove', -30, -10);
  assert.equal(hold(), null);
  assert.equal(game.aim.foe, game.target);
  assert.deepEqual(previews[0].drag, { x: 300, y: 610, dx: -30, dy: -10, width: 400, height: 640, left: 3, top: 12, follow: null });
  const old = game.target;
  game.target = { x: 1 };
  paint();
  assert.equal(previews.at(-1).previous, old);
  assert.equal(game.aim.foe, null, 'a different enemy requires fresh input');
  point('pointermove', -34, -10);
  paint();
  assert.equal(game.aim.foe, game.target);
  point('pointerdown', 0, 0, 3, skill);
  point('pointerup', 0, 0, 3, skill);
  point('pointerup', 0, 0, 1);
  assert.deepEqual(actions, []);
  point('pointerup', -34, -10);
  assert.deepEqual(actions, [game.target]);
  assert.equal(game.player.stick, stick);
  assert.equal(game.aim, null);
});

test('lost targets, cancelled drags and ignored inputs never attack a substitute', t => {
  const { point, actions, game, ui, win, paint } = controls(t);
  const drag = () => { point('pointerdown'); point('pointermove', 35); };
  drag();
  game.target = { x: 4 };
  paint();
  paint();
  point('pointerup', 35);
  drag();
  point('pointerup', 2);
  drag();
  point('pointerup', -260, -130);
  drag();
  point('lostpointercapture');
  drag();
  win.dispatchEvent(new Event('blur'));
  drag();
  ui.modal = {};
  paint();
  ui.modal = null;
  point('pointerup', 35);
  game.target = null;
  drag();
  point('pointerup', 35);
  assert.equal(game.aim, null);
  assert.deepEqual(actions, []);
  game.target = { x: 9 };
  point('pointerdown');
  point('pointerup', 50);
  assert.deepEqual(actions, [game.target], 'a final flick can commit between frames');
});

