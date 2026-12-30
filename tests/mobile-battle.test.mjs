import test from 'node:test';
import assert from 'node:assert/strict';
import { crowdBudget } from '../src/world-3d/crowd.js';
import { Horizon } from '../src/world-3d/horizon.js';
import { Mesh } from '../src/preview-3d/mesh.js';
import { finish, surface } from '../src/preview-3d/surfaces.js';
import { MovePad } from '../src/engine/movepad.js';
import { MobileBattleBudget, mobileBattleDpr, mobileBattleEnabled, mobileDetailDeadline } from '../src/render/mobileBattle.js';
import { raidDensity } from '../src/ui/islandRaidView.js';

const phone = { deviceProfile: { detected: 'phone' }, graphicsProfile: 'automatic' };
function frames(budget, count, elapsed, work, hz = 60, crowd = 0) {
  for (let i = 0; i < count; i++) budget.sample(elapsed, work, hz, crowd);
}

test('the mobile budget follows the device, preserves quality overrides and leaves computers alone', () => {
  assert.equal(mobileBattleEnabled(phone), true);
  assert.equal(mobileBattleEnabled({ ...phone, graphicsProfile: 'balanced' }), true);
  for (const override of [{ photoMode: true }, { graphicsProfile: 'ultra' }, { graphicsProfile: 'high' },
    { deviceProfile: { detected: 'desktop' } }, { deviceProfile: { detected: 'laptop' } }]) {
    assert.equal(mobileBattleEnabled({ ...phone, ...override }), false);
  }
  assert.equal(mobileBattleEnabled(null), false);
});

test('crowd relief starts on the next draw and eases one step at a time', () => {
  const b = new MobileBattleBudget();
  b.sample(16, 9, 60, 2);
  assert.equal(b.level, 2);
  frames(b, 180, 1000 / 60, 5);
  assert.equal(b.level, 2);
  frames(b, 90, 1000 / 60, 5);
  assert.equal(b.level, 1);
  frames(b, 300, 1000 / 60, 5, 60, 1);
  assert.equal(b.level, 1);
  frames(b, 300, 1000 / 60, 5);
  assert.equal(b.level, 0);
});

test('steady low-power 30 Hz, matched refresh and a single delayed frame are not overload', () => {
  const b = new MobileBattleBudget();
  frames(b, 150, 1000 / 30, 6);
  frames(b, 150, 1000 / 45, 10, 45);
  b.sample(170, 120, 45);
  frames(b, 150, 1000 / 45, 10, 45);
  b.sample(10000, 9000, 60, 2);
  frames(b, 150, 1000 / 30, 14, 30);
  assert.equal(b.level, 0);
});

test('repeated expensive or late draws lower detail without changing another scene', () => {
  const world = new MobileBattleBudget(), raid = new MobileBattleBudget();
  frames(world, 60, 22, 16);
  assert.equal(world.level, 1);
  frames(world, 55, 45, 6);
  assert.equal(world.level, 2);
  assert.equal(raid.level, 0);
  frames(raid, 50, 55, 26, 30);
  assert.equal(raid.level, 2);
  world.reset();
  assert.equal(world.level, 0);
  assert.equal(raid.level, 2);
});

test('resolution relief works in both orientations and never stacks scales or enlarges a buffer', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) {
    assert.equal(mobileBattleDpr(1.5, w, h, 0), 1.5);
    assert.equal(mobileBattleDpr(1.5, w, h, 1), 1.25);
    assert.equal(mobileBattleDpr(1.5, w, h, 2), 1);
    assert.equal(mobileBattleDpr(.8, w, h, 2), .8);
    assert.equal(raidDensity(phone, w, h, 3, 2), 1);
    assert.equal(raidDensity({ ...phone, graphicsProfile: 'high' }, w, h, 3, 2), 2);
  }
  const d = mobileBattleDpr(2, 1366, 1024, 2);
  assert.ok(d * d * 1366 * 1024 <= 760001);
});
test('optional rendering work uses the actual frame target and respects manual detail', () => {
  const a = mobileDetailDeadline({ ...phone, worldFrameTarget: 60 }, 30);
  const b = mobileDetailDeadline({ ...phone, worldFrameTarget: 30 }, 30);
  assert.ok(a > 30 && a < 30 + 1000 / 60 && b > a);
  assert.equal(mobileDetailDeadline({ ...phone, photoMode: true }, 30), 0);
});

test('disposable lit batches keep every material and reuse their vertex storage', () => {
  const m = new Mesh();
  const populate = () => {
    m.box(0, 0, 0, .6, .1, .7, 0xdeaabb);
    surface(m, finish.metal, () => m.box(0, .3, 0, .7, .5, .2, 0x926477));
  };
  populate();
  const reference = m.litBuffer.slice();
  const packed = m.finishBuffer();
  assert.equal(packed.buffer, m.data.buffer);
  assert.deepEqual(packed, reference);
  assert.deepEqual(m.finishBuffer(), reference);
  m.reset();
  populate();
  assert.deepEqual(m.finishBuffer(), reference);
});

test('thumb movement is immediate, painting is coalesced and rotation cancels queued paint', t => {
  const node = () => {
    const listeners = new Map();
    return {
      style: {}, classList: { add() {}, remove() {} }, setAttribute() {},
      appendChild(child) { this.child = child; },
      addEventListener(type, fn) { listeners.set(type, fn); },
      fire(type, event) { listeners.get(type)(event); },
    };
  };
  const win = { ...node(), innerWidth: 390, innerHeight: 844 };
  let token = 0;
  const paints = new Map();
  const browser = {
    window: win, document: { ...node(), createElement: node },
    requestAnimationFrame(draw) { paints.set(++token, draw); return token; },
    cancelAnimationFrame(id) { paints.delete(id); },
  };
  for (const [name, value] of Object.entries(browser)) {
    const previous = globalThis[name];
    globalThis[name] = value;
    t.after(() => {
      if (previous === undefined) delete globalThis[name];
      else globalThis[name] = previous;
    });
  }
  let move;
  const pad = new MovePad({ ...phone, setMoveInput(x, y) { move = [x, y]; } }, node()).el;
  pad.getBoundingClientRect = () => ({ left: 14, right: 122, top: 678, bottom: 786, width: 108, height: 108 });
  const event = (clientX, clientY) => ({ pointerId: 1, clientX, clientY, pointerType: 'touch', button: 0, preventDefault() {} });
  pad.fire('pointerdown', event(68, 732));
  win.fire('pointermove', event(114, 732));
  assert.deepEqual(move, [1, 0]);
  win.fire('pointermove', event(68, 686));
  assert.deepEqual(move, [0, -1]);
  assert.equal(paints.size, 1);
  const draw = paints.get(token);
  paints.clear();
  draw();
  assert.match(pad.child.style.transform, /-46px/);
  win.fire('pointermove', event(114, 732));
  win.fire('orientationchange');
  assert.deepEqual(move, [0, 0]);
  assert.equal(paints.size, 0);
  assert.equal(pad.child.style.transform, 'translate(-50%, -50%)');
});
test('mobile detail changes do not keep a quiet street in the crowd state', () => {
  const scene = { game: { ...phone, player: {}, world: {} }, renderer: { mobileLevel: 2 },
    heroPos: { x: 0, z: 0 }, now: 200, small: true };
  crowdBudget(scene, 3, 0);
  assert.equal(scene.crowd, 0);
  assert.equal(scene.actorBudget, 2);
  scene.renderer.mobileLevel = 0;
  crowdBudget(scene, 3, 0);
  assert.equal(scene.actorBudget, 6);
});

test('small turns reuse the skyline, large turns and new lighting replace it', () => {
  let uploads = 0;
  const gl = {
    STATIC_DRAW: 1, STREAM_DRAW: 2,
    createBuffer: () => ({}), bindBuffer() {},
    bufferData(target, data, kind) { if (kind === this.STATIC_DRAW) uploads++; },
  };
  const sky = Object.assign(Object.create(Horizon.prototype), {
    stream: {}, mesh: new Mesh(), paint() {},
  });
  const view = { width: 390, height: 844, angle: 0, pitch: .3, focal: 550 };
  const scene = { gl, view, small: true, light: { clock: 0, wet: 0, night: 0 },
    game: { ...phone, fxTrim: true, world: { station: () => null } } };
  sky.draw(scene);
  view.angle += .1;
  sky.draw(scene);
  assert.equal(uploads, 1);
  view.angle += 1;
  sky.draw(scene);
  assert.equal(uploads, 2);
  scene.light.night = .9;
  sky.draw(scene);
  assert.equal(uploads, 3);
});
