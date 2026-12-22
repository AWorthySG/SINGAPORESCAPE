import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TICK_MS } from '../src/config.js';
import { ABILITY_BY_ID, CLASS_TECHNIQUES } from '../src/data/abilities.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { abilityTiming, MAX_SP, skillCost, skillHaste, SP_REGEN } from '../src/game/skillTiming.js';

const strike = ABILITY_BY_ID.pop_quiz;

function fight() {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(strike.cls);
  game.abilityUnlocked = () => true;
  game.attrs.int = 20;
  const foe = new NPC('goblin', game.player.x + 1, game.player.y, 0, {});
  foe.maxHp = foe.hp = 1000000;
  game.npcs = [foe];
  game.player.setAction({ type: 'attack', npc: foe });
  return { game, foe };
}

test('Intelligence and equipment haste shorten only variable cast and cooldown time', () => {
  assert.equal(skillHaste({ attrs: { int: 20 }, equipment: { hasteMult: () => .8 } }), 24.5);
  const quiz = abilityTiming(strike, 100);
  assert.equal(quiz.baseCastMs, 450);
  assert.equal(quiz.fixedCastMs, 150);
  assert.equal(quiz.castMs, 300);
  const meteor = abilityTiming(ABILITY_BY_ID.wizard_meteor, 100);
  assert.equal(meteor.castMs, 0);
  assert.equal(meteor.cdMs, meteor.fixedCdMs + (meteor.baseCdMs - meteor.fixedCdMs) / 2);
  const heal = ABILITY_BY_ID.second_wind;
  assert.equal(abilityTiming(heal, 100).cdMs, heal.cd * TICK_MS);
  assert.equal(skillCost(CLASS_TECHNIQUES.swordsman), 15);
  assert.equal(skillCost(ABILITY_BY_ID.last_bus), 0);
});

test('a cast pays SP once at release and its fractional cooldown expires on the last millisecond', () => {
  const { game, foe } = fight();
  const { castMs, cdMs } = game.abilityTiming(strike);
  game.activateAbility(strike.id);
  game._advanceSkillClocks(castMs - 1);
  game._combatBeat(0);
  assert.equal(foe.hp, foe.maxHp);
  assert.equal(game.skillPoints, MAX_SP);
  assert.ok(!game.abilityCd[strike.id]);
  game._advanceSkillClocks(1);
  assert.equal(game.casting, null);
  assert.ok(foe.hp < foe.maxHp);
  assert.equal(game.skillPoints, MAX_SP - 18);
  assert.equal(game.abilityDuration[strike.id], cdMs);
  assert.equal(game.abilityCd[strike.id], cdMs / TICK_MS);
  assert.ok(!Number.isInteger(game.abilityCd[strike.id]));
  game.attrs.int = 0;
  game._advanceSkillClocks(cdMs - 1);
  assert.ok(game.abilityCd[strike.id] > 0);
  game._advanceSkillClocks(1);
  assert.equal(game.abilityCd[strike.id], undefined);
  assert.equal(game.abilityDuration[strike.id], undefined);
});

test('a frame spanning release also advances the new cooldown', () => {
  const { game } = fight();
  const { castMs, cdMs } = game.abilityTiming(strike);
  game.activateAbility(strike.id);
  game._advanceSkillClocks(castMs + 150);
  assert.equal(game.casting, null);
  assert.equal(Math.round(game.abilityCd[strike.id] * TICK_MS), cdMs - 150);
});

test('regeneration enables an unaffordable cast and a stun cancels it without charging the player', () => {
  const { game, foe } = fight();
  game.skillPoints = skillCost(strike) - 1;
  game.activateAbility(strike.id);
  assert.equal(game.casting, null);
  game._tickCombatResources();
  const afterRegen = skillCost(strike) - 1 + SP_REGEN * TICK_MS / 1000;
  assert.equal(game.skillPoints, afterRegen);
  game.activateAbility(strike.id);
  assert.equal(game.casting.id, strike.id);
  game.playerStun = 1;
  game._advanceSkillClocks(TICK_MS);
  assert.equal(game.casting, null);
  assert.equal(foe.hp, foe.maxHp);
  assert.equal(game.skillPoints, afterRegen);
  assert.ok(!game.abilityCd[strike.id]);
});
