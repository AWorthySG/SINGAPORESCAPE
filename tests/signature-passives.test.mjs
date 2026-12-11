import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIG_BOSSES, authoredSigDropsFor } from '../src/data/bossWeapons.js';
import { ITEMS } from '../src/data/items.js';
import { NPCS } from '../src/data/npcs.js';
import { raceOf } from '../src/data/races.js';
import { signatureActiveFor } from '../src/data/signatureActives.js';
import { signaturePassiveFor, signaturePassiveBonus } from '../src/data/signaturePassives.js';
import { armourOf } from '../src/game/combat.js';
import { Game } from '../src/game/game.js';

const signatures = SIG_BOSSES.flatMap(([boss, level]) => authoredSigDropsFor(boss).map(({ id }) => ({ id, level })));
const hostiles = Object.entries(NPCS).filter(([, npc]) => npc.attack > 0);
const races = new Set(hostiles.map(([id, npc]) => raceOf(npc, id)));
const maxArmour = Math.max(...hostiles.map(([, npc]) => armourOf(npc)));
const reachOf = (id) => Game.prototype.attackRange.call({
  combatMode: () => ITEMS[id].equip.combatType || 'melee',
  equipment: { get: () => id },
  perkMods: () => ({}),
});

test('each boss signature has its own named passive and distinct rules', () => {
  const names = new Set(), profiles = new Set();
  for (const { id } of signatures) {
    const passive = signaturePassiveFor(id);
    assert.ok(passive, id);
    assert.equal(ITEMS[id].signature.passive, passive, id);
    assert.ok(passive.name && passive.desc && passive.rules.length, id);
    assert.ok(!names.has(passive.name), passive.name);
    names.add(passive.name);
    const profile = passive.rules.map(rule => JSON.stringify(rule)).sort().join('\n');
    assert.ok(!profiles.has(profile), id);
    profiles.add(profile);
  }
  assert.equal(signaturePassiveFor('bronze_dagger'), null);
  assert.equal(signaturePassiveBonus(null, {}), null);
});

test('every passive trigger can activate with its weapon, and uses the advertised bonus units', () => {
  const activeContext = (rule) => {
    const fraction = rule.value / 100;
    return {
      foeLow: { foeHp: fraction }, foeHigh: { foeHp: fraction },
      playerLow: { playerHp: fraction }, playerHigh: { playerHp: fraction },
      close: { distance: 1 }, far: { distance: rule.value },
      armoured: { armour: fraction }, weakness: { weakness: true },
      engaged: { engaged: true }, unengaged: { engaged: false },
      sundered: { sundered: true }, elite: { champion: true }, race: { race: rule.value },
    }[rule.condition];
  };
  for (const { id, level } of signatures) {
    const passive = signaturePassiveFor(id);
    assert.equal(signaturePassiveBonus(passive, {}), null, id);
    for (const rule of passive.rules) {
      const label = `${id} ${rule.condition}`;
      if (rule.condition === 'far') assert.ok(rule.value <= reachOf(id), label);
      if (rule.condition === 'armoured') assert.ok(rule.value / 100 <= maxArmour, label);
      if (rule.condition === 'race') assert.ok(races.has(rule.value), label);
      if (rule.condition === 'sundered') assert.ok(signatureActiveFor(id)?.sunder, label);
      if (level <= 70) assert.ok(rule.damage <= 9 && rule.crit <= 7 && rule.pierce <= 8, label);
      const expected = {};
      if (rule.damage) expected.damage = rule.damage / 100;
      if (rule.crit) expected.crit = rule.crit / 100;
      if (rule.pierce) expected.pierce = rule.pierce;
      assert.deepEqual(signaturePassiveBonus(passive, activeContext(rule)), expected, label);
    }
  }
});

test('one passive can stack its follow-up damage or share a target condition across races', () => {
  const opener = signaturePassiveFor('sig_spirit_of_badang_rogue');
  assert.deepEqual(signaturePassiveBonus(opener, { engaged: false, foeHp: 0.25 }), { damage: 0.20, crit: 0.06 });
  assert.equal(signaturePassiveBonus(opener, { engaged: true, foeHp: 0.26 }), null);

  const vigil = signaturePassiveFor('sig_hungry_ghost_king');
  assert.deepEqual(signaturePassiveBonus(vigil, { race: 'undead' }), { damage: 0.10 });
  assert.deepEqual(signaturePassiveBonus(vigil, { race: 'spirit' }), { damage: 0.10 });
  assert.equal(signaturePassiveBonus(vigil, { race: 'demon' }), null);
});
