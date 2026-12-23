import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { classDamageFactor } from '../src/game/classDamage.js';

function bonus(jobClass, mode, level, target) {
  const skills = { attack: level, ranged: level, magic: level, agility: level };
  return classDamageFactor({ jobClass, skills }, mode, target ? { level: target } : undefined);
}

test('PvE assistance only increases damage, and training never loses a bonus against the same foe', () => {
  for (const { id, style } of CLASSES) {
    for (const foe of [1, 75, 400, 850, 10000, 80000]) {
      let previous = 1;
      for (const level of [1, 50, 100, 200, 400, 750, 1000, 5000, 10000, 99999]) {
        const value = bonus(id, style, level, foe);
        assert.ok(Number.isFinite(value) && value >= previous, id);
        previous = value;
      }
    }
  }
});

test('the target-free sheet uses an equal-level opponent and the correct fighting skill', () => {
  for (const { id, style } of CLASSES) {
    for (const level of [50, 100, 250, 1000, 10000]) {
      assert.equal(bonus(id, style, level), bonus(id, style, level, level));
    }
  }
  const dancer = { jobClass: 'dancer', skills: { agility: 1000, attack: 1 } };
  assert.equal(classDamageFactor(dancer, 'dance'), 1.8);
});

test('early and late help stay in the intended encounters', () => {
  assert.ok(bonus('corsair', 'melee', 100, 100) > 1);
  assert.equal(bonus('corsair', 'melee', 10000, 10000), 1);
  assert.equal(bonus('firefighter', 'ranged', 100, 10000), 1);
  assert.equal(bonus('firefighter', 'ranged', 10000, 100), 1);
  const middle = bonus('firefighter', 'ranged', 5500, 5500);
  assert.ok(middle > bonus('firefighter', 'ranged', 1000, 1000));
  assert.ok(middle < bonus('firefighter', 'ranged', 10000, 10000));
  assert.equal(bonus('sniper', 'ranged', 10000, 10000), 1);
  assert.equal(bonus(null, 'melee', 100, 100), 1);
});
