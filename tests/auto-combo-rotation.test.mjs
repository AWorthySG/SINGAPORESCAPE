import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AWAKENINGS } from '../src/data/awakenings.js';
import { autoComboPlan } from '../src/game/autoCombo.js';
import { autoSkillAllowed, setAutoSkillAllowed } from '../src/game/autoSkillPrefs.js';
import { abilityTiming, skillCost } from '../src/game/skillTiming.js';

function fighter(cls, path) {
  const { skills, style } = AWAKENINGS[cls][path];
  const game = {
    player: { alive: true }, tickCount: 0, jobClass: cls, awakening: { cls, path }, stackBuffs: {},
    abilityCd: {}, abilityUnlocked: () => true, abilityTiming, skillPoints: 100,
    currentAbilities: () => Object.values(skills), combatMode: () => style,
  };
  const plan = () => autoComboPlan(game, key => {
    const ab = skills[key];
    return !game.abilityCd[ab.id] && autoSkillAllowed(game, ab) && skillCost(ab) <= game.skillPoints ? ab : null;
  });
  return { game, skills, plan };
}

test('a strike can fit inside an enhanced finisher without costing the next opener', () => {
  const { game, skills, plan } = fighter('pistoler', 0);
  game.stackBuffs.awakening = { until: 10, enhanced: true };
  assert.equal(plan().spare(skills.Z), true);
  game.tickCount = 4;
  assert.equal(plan().spare(skills.Z), false);
  // Fan the Hammer can recharge in seven ticks only with enough haste.
  game.tickCount = 3;
  assert.equal(plan().spare(skills.X), false);
  game.abilityTiming = ab => abilityTiming(ab, 100);
  assert.equal(plan().spare(skills.X), true);
});

test('a filler may spend only SP recovered by the scheduled combo payments', () => {
  const { game, skills, plan } = fighter('pistoler', 2);
  game.stackBuffs.awakening = { until: 10, enhanced: true };
  game.abilityCd[skills.B.id] = 14;
  // Two steps and the ultimate need 59 SP by tick 14. Regeneration adds 50.4.
  game.skillPoints = 30;
  assert.equal(plan().spare(skills.X), true);
  game.skillPoints = 25;
  assert.equal(plan().spare(skills.X), false);
});

test('a late amplifier delays the opener, but a disabled amplifier never blocks the pair', () => {
  const { game, skills, plan } = fighter('pistoler', 0);
  game.abilityCd[skills.B.id] = 14;
  assert.equal(plan().press, null);
  assert.equal(plan().spare(skills.Z), false);
  setAutoSkillAllowed(game, skills.B.id, false);
  assert.equal(plan().press, skills.Z);
  game.awakeningChain = { until: 10 };
  assert.equal(plan().press, skills.X);
  assert.equal(plan().spare(skills.Z), false);
  setAutoSkillAllowed(game, skills.X.id, false);
  assert.equal(plan(), null);
});

test('an active finisher reserves B for ordinary classes and Z for drivers', () => {
  for (const cls of ['pistoler', 'bus_captain', 'delivery_rider', 'grab_driver']) {
    const { game, skills, plan } = fighter(cls, 0);
    game.stackBuffs.awakening = { until: 10, enhanced: false };
    assert.equal(plan().press, cls === 'pistoler' ? skills.B : skills.Z);
  }
});
