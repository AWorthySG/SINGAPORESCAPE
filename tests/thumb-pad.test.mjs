import { test } from 'node:test';
import assert from 'node:assert/strict';
import { thumbDirection, thumbPad, positionThumbPad } from '../src/ui/thumbPad.js';
import { readTouchLayouts, touchFrame } from '../src/ui/touchlayout.js';
import { thumbSpeed } from '../src/game/player.js';
import { hapticFor, Haptics } from '../src/ui/haptics.js';

test('each orientation reserves the complete skill fan including both optional buttons', () => {
  for (const [mode, height] of [['portrait', 640], ['landscape', 320], ['landscape', 390]]) {
    const { width, height: h, slots } = thumbPad(mode, height);
    assert.equal(Object.keys(slots).length, 12);
    const placed = [];
    for (const [name, [x, y, size]] of Object.entries(slots)) {
      const r = size / 2;
      assert.ok(size >= 44 && x >= r && y >= r && x + r <= width && y + r <= h, name);
      for (const b of placed) assert.ok(Math.hypot(x - b.x, y - b.y) >= r + b.r + 3, name + ' and ' + b.name);
      placed.push({ x, y, r, name });
    }
  }
});

test('skill placement survives a class change and an incomplete loadout', () => {
  const button = (abilityKey, cls) => {
    const style = { setProperty(k, v) { this[k] = v; } };
    return { style, classList: { contains: x => x === cls }, dataset: { abilityKey } };
  };
  const children = [button('X'), button(null, 'passive'), button('Shift+Z', 'class-technique'), button('N', 'set-skill')];
  const doc = { getElementById: id => id === 'ability-buttons' ? { children } : null };
  const { slots } = thumbPad('landscape', 320);
  positionThumbPad(slots, doc);
  for (const [i, key] of ['X', 'B', 'technique', 'set'].entries()) {
    const [x, y, size] = slots[key], { style } = children[i];
    assert.equal(style['--thumb-size'], size + 'px');
    assert.equal(style['--thumb-x'], x - size / 2 + 'px');
    assert.equal(style['--thumb-y'], y - size / 2 + 'px');
  }
});

test('a saved camera opt-out is local to its orientation, with safe-area and handedness respected', () => {
  const saved = readTouchLayouts({ landscape: { followCombat: false }, portrait: {} });
  assert.equal(saved.landscape.followCombat, false);
  assert.notEqual(saved.portrait.followCombat, false);
  const frame = touchFrame('landscape', 852, 390, { bottom: 21, left: 32, leftHanded: true });
  assert.equal(frame.pad.height, 172);
  assert.equal(frame.zones.find(z => z.name === 'Combat').left, frame.left);
  assert.ok(frame.zones.some(z => z.name === 'Vitals'));
});

test('screen drags account for perspective and thumb movement stops immediately', () => {
  assert.deepEqual(thumbDirection({}, 3, 4), { x: .6, y: .8 });
  const camera = { proj: () => ({}), worldToScreen: (x, y) => ({ x, y: y / 2 }),
    screenToWorld: (x, y) => ({ x, y: 2 * y }) };
  const player = { renderCenter: () => ({ x: 32, y: 42 }) };
  const dir = thumbDirection({ camera, player }, 1, 1);
  assert.ok(Math.abs(dir.y / dir.x - 2) < 1e-6);
  assert.ok(Math.abs(Math.hypot(dir.x, dir.y) - 1) < 1e-6);
  const start = thumbSpeed(undefined, 1, 20);
  assert.ok(start > .4 && start < 1);
  assert.equal(thumbSpeed(start, 1, 40), 1);
  assert.equal(thumbSpeed(1, 0, 5), 0);
});

test('boosted finishers use a distinct pulse and honour vibration settings', () => {
  const game = { vibration: false }, pulses = [];
  const feedback = new Haptics(game, { nav: { vibrate: value => pulses.push(value) }, now: () => 20 });
  assert.equal(feedback.play(hapticFor('comboBoost')), false);
  game.vibration = true;
  feedback.play('tap');
  feedback.play(hapticFor('comboBoost'));
  assert.deepEqual(pulses, [7, [12, 28, 20]]);
});
