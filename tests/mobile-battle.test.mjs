import test from 'node:test';
import assert from 'node:assert/strict';
import { MobileBattleBudget, mobileBattleDpr, mobileBattleEnabled } from '../src/render/mobileBattle.js';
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
