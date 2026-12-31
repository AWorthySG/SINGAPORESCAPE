import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { ROUND_SECONDS, TRIAL_BONUSES, simulateCombat, trialOutfits, trialSkills } from '../src/game/combatSimulator.js';
import { captureLoadout } from '../src/game/loadouts.js';
import { critNow } from '../src/game/statsheet.js';
import { selectMutation } from '../src/game/skillMutations.js';

function character(cls) {
  const storage = new Map();
  globalThis.localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: key => storage.delete(key),
  };
  clearSave();
  const game = new Game();
  game.start();
  game.chooseClass(cls);
  for (const skill of ['attack', 'ranged', 'magic', 'hitpoints', 'defence']) game.skills.addXp(skill, 3_000_000);
  return game;
}

test('simulator trial bonuses label the amount as a percentage', () => {
  for (const [key, label] of Object.entries(TRIAL_BONUSES)) {
    if (key !== 'none') assert.match(label, /^\+20% /, key);
  }
});

const dummy = { boss: false, armour: 20, weak: false };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const snapshot = g => JSON.stringify({
  equipment: g.equipment.serialize(), inventory: g.inventory.slots, bank: g.bank.items,
  hp: g.player.hp, sp: g.skillPoints, xp: g.skills.xp, tick: g.tickCount,
  ready: g.abilityCd, buffs: g.stackBuffs, prayers: [...g.activePrayers],
  mutations: g.mutations, loadouts: g.loadouts, save: g.saveSoon,
});

for (const cls of ['swordsman', 'wizard', 'pistoler']) {
  test(`30s ${cls} estimates are reproducible, add up and leave world state intact`, () => {
    const g = character(cls);
    const before = snapshot(g);
    const [outfit] = trialOutfits(g);
    const trial = simulateCombat(g, { outfit }, dummy);
    assert.deepEqual(simulateCombat(g, { outfit }, dummy), trial);
    assert.ok(trial.dps > 0 && trial.hits > 0);
    assert.ok(trial.sources.some(row => row.id !== 'basic'));
    assert.equal(trial.buckets.length, 6);
    near(trial.total, trial.dps * ROUND_SECONDS);
    near(trial.total, trial.buckets.reduce((sum, damage) => sum + damage, 0));
    near(trial.total, trial.sources.reduce((sum, row) => sum + row.dmg, 0));
    assert.equal(snapshot(g), before);
  });
}

test('saved sets use their own gear and armour changes the comparison', () => {
  const g = character('pistoler');
  const single = captureLoadout(g, 'One pistol');
  single.gear.shield = null;
  g.loadouts = [single];
  const before = snapshot(g);
  const [pair, one] = trialOutfits(g);
  assert.equal(one.name, single.name);
  const run = (outfit, target = dummy) => simulateCombat(g, { outfit, rotation: 'basic' }, target);
  assert.ok(run(pair).hits > run(one).hits);
  assert.ok(run(one, { ...dummy, weak: true }).dps > run(one, { ...dummy, armour: 60 }).dps);
  assert.equal(snapshot(g), before);
});

test('150% crit is multiplicative and 450% extra gives four guaranteed strikes plus half a strike on average', () => {
  const g = character('swordsman');
  const [outfit] = trialOutfits(g);
  const stats = g.equipment.extra();
  const baseCrit = critNow(g).total;
  const perk = g.perkMods(g.combatMode()).extra || 0;
  const run = chance => {
    const extra = { ...stats, crit: (stats.crit || 0) + 100 * (chance - baseCrit), extra: 450 - 100 * perk };
    g.equipment.extra = () => extra;
    return simulateCombat(g, { outfit, rotation: 'basic' }, dummy);
  };
  const full = run(1), over = run(1.5);
  near(over.opening.chance, 1.5);
  near(over.hits, over.sources[0].uses * 5.5);
  near(over.crits, over.hits);
  near(over.dps, full.dps * 1.5);
});

test('the trial uses evolved pistol bonuses without awarding kills or changing the inset', () => {
  const g = character('pistoler');
  const [outfit] = trialOutfits(g);
  const run = () => simulateCombat(g, { outfit, rotation: 'basic' }, { ...dummy, boss: true });
  const before = run();
  g.equipment.weaponGrowth = { kills: { pistol: 50 }, bosses: {}, forms: { pistol: { rank: 1, path: 'sunbird' } } };
  const state = snapshot(g);
  const after = run();
  near(after.opening.chance, before.opening.chance + .02);
  assert.ok(after.dps > before.dps);
  assert.equal(snapshot(g), state);
});

test('Fan the Hammer honours Gunslinger and Executioner without using the equipped rounds', () => {
  const g = character('pistoler');
  g.skills.combatLevel = () => 5000;
  const [outfit] = trialOutfits(g);
  const rotation = 'fan_the_hammer';
  assert.ok(trialSkills(g, outfit).some(ab => ab.id === rotation));
  const run = () => {
    const before = snapshot(g);
    const result = simulateCombat(g, { outfit, rotation }, dummy);
    assert.equal(snapshot(g), before);
    return result.sources.find(row => row.id === rotation);
  };
  const base = run();
  assert.ok(selectMutation(g, rotation, 'crossfire'));
  const gunslinger = run();
  near(gunslinger.hits, base.hits + 2 * base.uses);
  assert.ok(selectMutation(g, rotation, 'execution'));
  const executioner = run();
  near(executioner.hits, base.hits);
  assert.ok(executioner.dmg > base.dmg);
  assert.ok(selectMutation(g, rotation, ['crossfire', 'execution']));
  const together = run();
  near(together.hits, gunslinger.hits);
  assert.ok(together.dmg > gunslinger.dmg);
});
