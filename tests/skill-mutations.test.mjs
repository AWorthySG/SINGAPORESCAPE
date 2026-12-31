import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { CLASS_TECHNIQUES, abilitiesFor } from '../src/data/abilities.js';
import { activeMutations, castMutation, hasStrikeMutation, mutatedAbility, mutationBook, mutationFor,
  mutationSetName, readMutations, renameMutationSet, savedMutations, selectMutation, switchMutationSet } from '../src/game/skillMutations.js';

function character(jobClass) {
  return {
    jobClass, player: { alive: true, hp: 80, x: 0, y: 0 }, maxHp: () => 100,
    level: 10000, abilityUnlocked(ab) { return this.level >= (ab.unlock || 1); },
    skillPoints: 95, tickCount: 17, stackBuffs: {},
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
    const levels = [0, 1, 2].flatMap(index => entries.map(e => e.branches[index].unlock));
    assert.equal(levels[0], 100);
    assert.equal(levels.at(-1), 10000);
    assert.ok(levels.every((n, i) => Number.isFinite(n) && (!i || n > levels[i - 1])), cls.id);
    for (const { skill, branches } of entries) {
      assert.equal(branches.length, 3, cls.id + '/' + skill.id);
      assert.equal(new Set(branches.map(b => b.id)).size, 3);
      for (const b of branches) {
        assert.ok(b.name && b.text);
        assert.ok(b.unlock > (skill.unlock || 1));
        g.level = b.unlock - 1;
        assert.equal(selectMutation(g, skill.id, b.id), false);
        g.level++;
        assert.ok(selectMutation(g, skill.id, b.id));
        assert.equal(mutationFor(g, skill), b);
      }
      for (let i = 0; i < branches.length; i++) {
        const pair = branches.filter((_, j) => j !== i);
        assert.ok(selectMutation(g, skill.id, pair.map(b => b.id)));
        assert.deepEqual(activeMutations(g, skill), pair);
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
  const branch = branches.find(b => b.chain), key = 'mutation_' + skill.id + '_combo';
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

test('old saves remember locked choices but cannot apply them or forged levels', () => {
  const g = character('pistoler'), { skill, branches } = mutationBook(g.jobClass)[0];
  const old = { cls: g.jobClass, picks: { [skill.id]: 'dodge' } };
  g.mutations = readMutations(old, g.jobClass);
  g.level = 100;
  assert.deepEqual(g.mutations, old);
  assert.deepEqual(savedMutations(g, skill), [branches[2]]);
  assert.equal(mutationFor(g, skill), null);
  castMutation(g, skill);
  assert.deepEqual(g.stackBuffs, {});
  assert.ok(selectMutation(g, skill.id, ['first', 'dodge']));
  assert.deepEqual(activeMutations(g, skill), [branches[0]]);
  assert.equal(selectMutation(g, skill.id, ['first', 'near']), false);
  assert.equal(selectMutation(g, skill.id, ['first', 'first']), false);
  assert.equal(selectMutation(g, skill.id, ['first', 'dodge', 'near']), false);
  g.level = 4000;
  assert.deepEqual(activeMutations(g, skill), [branches[0], branches[2]]);
  castMutation(g, skill);
  assert.equal(Object.values(g.stackBuffs)[0].dodge, .15);
  g.mutations = readMutations({ cls: g.jobClass, active: -3,
    picks: { [skill.id]: ['dodge', 'dodge', { id: 'first', unlock: 1 }, 'missing'] } }, g.jobClass);
  assert.deepEqual(g.mutations, old);
});

test('paired conditional damage and dual-pistol upgrades work in either selection order', () => {
  const g = character('pistoler');
  const [{ skill }, { skill: burst }] = mutationBook(g.jobClass);
  const target = { hp: 100, maxHp: 100, x: 1, y: 0 };
  assert.ok(selectMutation(g, skill.id, ['near', 'first']));
  assert.ok(Math.abs(mutatedAbility(g, skill, target).dmgMul - skill.dmgMul * 1.6) < 1e-8);
  target.hp = 40;
  assert.equal(mutatedAbility(g, skill, target).dmgMul, skill.dmgMul * 1.24);
  assert.ok(selectMutation(g, burst.id, ['execution', 'crossfire']));
  const strike = mutatedAbility(g, burst).strike;
  assert.ok(hasStrikeMutation(strike, 'execution') && hasStrikeMutation(strike, 'crossfire'));
  assert.equal(hasStrikeMutation(strike, 'ricochet'), false);
  assert.equal(burst.strike.mutation, undefined);
  g.pvpScene = {};
  assert.equal(mutatedAbility(g, burst), burst);
  assert.equal(switchMutationSet(g, 1), false);
});

test('two timed buffs stay independent across saved sets and switching never renews them', () => {
  const g = character('ranger'), { skill } = mutationBook(g.jobClass)[0];
  const byStat = stat => Object.values(g.stackBuffs).find(b => b[stat]);
  assert.ok(selectMutation(g, skill.id, ['crit', 'haste']));
  castMutation(g, skill);
  assert.equal(byStat('crit').crit, .18);
  assert.equal(byStat('haste').haste, 25);
  const crit = byStat('crit');
  g.tickCount++;
  g.abilityCd[skill.id] = 7;
  assert.ok(renameMutationSet(g, ' Bosses '));
  assert.ok(switchMutationSet(g, 1));
  assert.equal(activeMutations(g, skill).length, 2);
  assert.ok(renameMutationSet(g, 'Raids'));
  assert.ok(selectMutation(g, skill.id, ['piercing', 'crit']));
  assert.equal(byStat('haste'), undefined);
  assert.equal(byStat('pierce'), undefined);
  assert.equal(byStat('crit'), crit);
  assert.equal(crit.until, 22);
  const loaded = readMutations(JSON.parse(JSON.stringify(g.mutations)), g.jobClass);
  assert.deepEqual(loaded, g.mutations);
  g.mutations = loaded;
  assert.equal(mutationSetName(g, 0), 'Bosses');
  assert.equal(mutationSetName(g, 1), 'Raids');
  g._queuedAbilityArm = { id: skill.id };
  assert.equal(switchMutationSet(g, 0), false);
  assert.equal(selectMutation(g, skill.id, null), false);
  assert.ok(switchMutationSet(g, 2)); // identical copy leaves queued skill intact
  g._queuedAbilityArm = null;
  assert.ok(selectMutation(g, skill.id, null));
  assert.ok(switchMutationSet(g, 0));
  assert.deepEqual(activeMutations(g, skill).map(b => b.id), ['crit', 'haste']);
  assert.equal(byStat('crit'), undefined);
  assert.ok(switchMutationSet(g, 2));
  assert.deepEqual(activeMutations(g, skill), []);
  assert.equal(g.abilityCd[skill.id], 7);
  assert.equal(g.skillPoints, 95);
  assert.equal(switchMutationSet(g, 3), false);
});

test('any legitimate finish for a skill triggers its bonus without accepting unrelated combos', () => {
  const g = character('swordsman');
  const { skill, branches } = mutationBook(g.jobClass).find(e => e.skill.key === 'B');
  const { chain } = branches.find(b => b.chain);
  assert.equal(chain.finishes.length, 2);
  assert.ok(selectMutation(g, skill.id, 'combo'));
  const combo = { stage: 'finish', cls: g.jobClass, skill, boosted: true };
  castMutation(g, skill, { ...combo, label: 'unrelated' });
  assert.deepEqual(g.stackBuffs, {});
  castMutation(g, skill, { ...combo, label: chain.finishes[1].name });
  assert.equal(Object.values(g.stackBuffs)[0][chain.stat], 2 * chain.value);
});

test('paired recovery applies once per cast and never changes the casting skill cooldown', () => {
  const g = character('sniper'), v = g.currentAbilities().find(s => s.key === 'V');
  const other = g.currentAbilities()[0];
  g.abilityCd = { [v.id]: 50, [other.id]: 9 };
  g.skillPoints = 32;
  assert.ok(selectMutation(g, v.id, ['refresh', 'focus']));
  castMutation(g, v);
  assert.equal(g.skillPoints, 38);
  assert.deepEqual(g.abilityCd, { [v.id]: 50, [other.id]: 7 });
});
