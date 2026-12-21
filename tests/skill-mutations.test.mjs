import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { CLASS_TECHNIQUES, abilitiesFor } from '../src/data/abilities.js';
import { castMutation, mutatedAbility, mutationBook, mutationFor, readMutations, selectMutation } from '../src/game/skillMutations.js';

function character(jobClass) {
  return {
    jobClass, player: { alive: true, hp: 80, x: 0, y: 0 }, maxHp: () => 100,
    abilityUnlocked: () => true, skillPoints: 95, tickCount: 17, stackBuffs: {},
    currentAbilities: () => mutationBook(jobClass).map(e => e.skill),
    abilityCd: {}, abilityDuration: {}, bus: { emit() {} },
  };
}

test('each class offers three distinct choices for each active slot and technique', () => {
  for (const cls of CLASSES) {
    const g = character(cls.id);
    const skills = [...abilitiesFor(cls.style, cls.id), CLASS_TECHNIQUES[cls.id]].filter(s => s && s.kind !== 'passive');
    const entries = mutationBook(cls.id);
    assert.deepEqual(entries.map(e => e.skill.id), skills.map(s => s.id));
    for (const { skill, branches } of entries) {
      assert.equal(branches.length, 3, cls.id + '/' + skill.id);
      assert.equal(new Set(branches.map(b => b.id)).size, 3);
      for (const b of branches) {
        assert.ok(b.name && b.text);
        assert.ok(selectMutation(g, skill.id, b.id));
        assert.equal(mutationFor(g, skill), b);
      }
    }
    assert.deepEqual(readMutations(g.mutations, cls.id), g.mutations);
  }
});

test('Pistoler burst branches keep the shared template intact and respect live actions', () => {
  const g = character('pistoler');
  const { skill, branches } = mutationBook(g.jobClass).find(e => e.skill.id === 'fan_the_hammer');
  assert.deepEqual(branches.map(b => b.id), ['ricochet', 'crossfire', 'execution']);
  g.abilityCd[skill.id] = 4;
  assert.ok(selectMutation(g, skill.id, 'crossfire'));
  assert.equal(mutatedAbility(g, skill).strike.mutation, 'crossfire');
  assert.equal(skill.strike.mutation, undefined);
  assert.equal(g.abilityCd[skill.id], 4);
  g.casting = { id: skill.id };
  assert.equal(selectMutation(g, skill.id, 'execution'), false);
  g.casting = null;
  g.arenaDuel = {};
  assert.equal(mutationFor(g, skill), null);
  assert.equal(selectMutation(g, skill.id, null), false);
  g.arenaDuel = null;
  assert.ok(selectMutation(g, skill.id, null));
  assert.equal(g.mutations, null);
});

test('unknown, locked and cross-class selections cannot be equipped', () => {
  const g = character('rogue'), { skill, branches } = mutationBook('rogue')[0];
  g.abilityUnlocked = () => false;
  assert.equal(selectMutation(g, skill.id, branches[0].id), false);
  assert.equal(readMutations({ cls: 'rogue', picks: { [skill.id]: 'missing' } }, 'rogue'), null);
  assert.equal(readMutations({ cls: 'rogue', picks: { [skill.id]: branches[0].id } }, 'wizard'), null);
  assert.deepEqual(mutationBook('__proto__'), []);
});

test('a combo boost requires its own manual finish and expires on the skill clock', () => {
  const g = character('swordsman');
  const { skill, branches } = mutationBook(g.jobClass).find(e => e.branches.some(b => b.chain));
  const branch = branches.find(b => b.chain), key = 'mutation_' + skill.id;
  assert.ok(selectMutation(g, skill.id, branch.id));
  castMutation(g, skill);
  assert.equal(g.stackBuffs[key], undefined);
  const combo = { stage: 'finish', label: branch.name, skill };
  castMutation(g, skill, combo);
  assert.equal(g.stackBuffs[key][branch.chain.stat], branch.chain.value);
  castMutation(g, skill, { ...combo, boosted: true });
  assert.equal(g.stackBuffs[key][branch.chain.stat], branch.chain.value * 2);
  assert.equal(g.stackBuffs[key].until, 22);
  selectMutation(g, skill.id, null);
  assert.equal(g.stackBuffs[key], undefined);
});

test('the shared recovery choices cap SP and shorten only the longest other cooldown', () => {
  const g = character('sniper'), skills = g.currentAbilities();
  const v = skills.find(s => s.key === 'V');
  assert.ok(selectMutation(g, v.id, 'focus'));
  castMutation(g, v);
  assert.equal(g.skillPoints, 100);
  g.abilityCd = { [skills[0].id]: 1, [skills[1].id]: 4, [v.id]: 8 };
  assert.ok(selectMutation(g, v.id, 'refresh'));
  castMutation(g, v);
  assert.deepEqual(g.abilityCd, { [skills[0].id]: 1, [skills[1].id]: 2, [v.id]: 8 });
});
