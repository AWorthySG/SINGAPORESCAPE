import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { ABILITY_BY_ID } from '../src/data/abilities.js';
import { magicXp } from '../src/game/combat.js';
import { beginProfessionStrike, professionHit, tickProfession } from '../src/game/professionCombat.js';
import { wizardPlaystyle } from '../src/game/runeAndCurse.js';

function foe(x, hp = 200, hpScale = 1) {
  return {
    x, y: 0, hp, def: { hpScale }, alive: true, attackable: true,
    takeDamage(value) { this.hp -= value; },
  };
}

function arena(foes) {
  const kills = [], hits = [], awards = [];
  return {
    kills, hits, awards, player: { alive: true }, tickCount: 1, bus: { emit() {} },
    nearbyNpcs: () => foes, _aoeSpares: (target) => target.spared,
    killNpc(target) { kills.push(target); target.alive = false; },
    _applyAttackDot: Game.prototype._applyAttackDot,
    addHitsplat(target, damage) { hits.push([target, damage]); },
    spawnSparkle() {},
    combatXpMult: () => 2, _styleXp: (damage) => [{ skill: 'attack', xp: damage }],
    skills: { addXp(skill, xp) { awards.push([skill, xp]); } },
  };
}

test('Arcane Power bursts at full strength, respecting scale, radius, spare rules and the four-foe limit', () => {
  const main = foe(0, 200, 2), small = foe(1, 7), scaled = foe(-1, 200, 4);
  const edge = foe(2), extra = foe(-2), far = foe(3), spared = foe(0);
  spared.spared = true;
  const game = arena([spared, far, edge, extra, small, scaled, main]);
  wizardPlaystyle.land(game, main, 100, ABILITY_BY_ID.arcane_power);
  assert.deepEqual(game.hits, [[main, 60], [small, 7], [scaled, 30], [edge, 120]]);
  assert.deepEqual(game.kills, [small]);
  assert.deepEqual(game.awards, magicXp(217).map(({ skill, xp }) => [skill, xp * 2]));
  assert.ok(!game.classField);
  wizardPlaystyle.land(game, main, 100, ABILITY_BY_ID.wizard_meteor);
  for (let i = 0; i < 12; i++) { game.tickCount++; wizardPlaystyle.tick?.(game); }
  assert.equal(game.hits.length, 4, 'neither Meteor nor a later tick repeats the burst');
});

test('Arcane Power hits nearby foes even on a lethal bolt and leaves the primary kill to attack cleanup', () => {
  for (const life of [0, 2]) {
    const main = foe(0, life), neighbour = foe(1);
    const game = arena([main, neighbour]);
    wizardPlaystyle.land(game, main, 10, ABILITY_BY_ID.arcane_power);
    assert.equal(main.hp, 0);
    assert.equal(neighbour.hp, 194);
    assert.equal(game.kills.length, 0);
  }
});

test('Feel the Burn rounds four 6% shares separately and awards XP only for remaining life', () => {
  for (const [life, bonus] of [[100, 8], [3, 3], [0, 0]]) {
    const target = foe(0, life), game = arena([target]);
    game.jobClass = 'personal_trainer';
    beginProfessionStrike(game, target, ABILITY_BY_ID.feel_the_burn);
    professionHit(game, target, 26);
    assert.equal(target.hp, life - bonus);
    professionHit(game, target, 26);
    for (let i = 0; i < 7; i++) { game.tickCount++; tickProfession(game); }
    assert.deepEqual(game.hits, bonus ? [[target, bonus]] : []);
    assert.deepEqual(game.awards, bonus ? [['attack', bonus * 2]] : []);
    assert.equal(game.kills.length, 0);
  }
});
