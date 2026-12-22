import test from 'node:test';
import assert from 'node:assert/strict';
import { pickAttackTarget, priorityScore, readTargetPriority } from '../src/core/attackTarget.js';

const drag = (dx, dy, x = 340) => ({ x, y: 540, dx, dy, width: 400, height: 600, origin: { x: 200, y: 300 } });
const front = { id: 0, x: 200, y: 250, range: .25 };
const back = { id: 1, x: 200, y: 110, range: .95 };
const side = { id: 2, x: 300, y: 300, range: .9 };

test('a short and a long pull can reach both rivals on one bearing', () => {
  const group = [front, back, side];
  assert.equal(pickAttackTarget(group, drag(0, -29)), front);
  assert.equal(pickAttackTarget(group, drag(0, -108), front.id), back);
  assert.equal(pickAttackTarget(group, drag(0, -6), back.id), null);
  assert.equal(pickAttackTarget(group, drag(-40, 0)), null);
  assert.equal(pickAttackTarget([{ ...front, range: 1.1 }], drag(0, -40)), null);
});

test('edge travel, a direct drop and a steady pointer between rivals', () => {
  const right = { ...front, x: 225, y: 300 };
  assert.equal(pickAttackTarget([right, side], drag(27, 0, 370)), side);
  assert.equal(pickAttackTarget([front, back], drag(-140, -290)), front);
  assert.equal(pickAttackTarget([right, { ...right, id: 1, y: 301 }], drag(40, 0), 1).id, 1);
});

test('target priorities distinguish absolute and relative health and reject unknown preferences', () => {
  const a = { hp: 20, maxHp: 40 }, b = { hp: 100, maxHp: 1000 };
  assert.ok(priorityScore('lowHP', a, 10) < priorityScore('lowHP', b, 1));
  assert.ok(priorityScore('lowPct', b, 10) < priorityScore('lowPct', a, 1));
  assert.equal(readTargetPriority('whatever'), 'nearest');
  assert.equal(priorityScore('nearest', a, 5), 5);
});

