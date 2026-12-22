import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { ABILITY_BY_ID } from '../src/data/abilities.js';
import { COMBAT_BEAT_MS } from '../src/config.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { speedNow } from '../src/game/statsheet.js';

function fight(id) {
  const g = new Game({ wildTrees: false });
  g.newGame();
  g.chooseClass(id);
  g.autoBattle = false;
  // Keep the loadout and levels fixed over the sample.
  g.skills.addXp = () => {};
  g._consumeRunes = () => {};
  g.inventory.add('coins', 10000);
  const t = new NPC('rat', g.player.x + 1, g.player.y, 0);
  t.hp = t.maxHp = 1e12;
  g.npcs = [t];
  g.attackNpc(t, { swingNow: false });
  return g;
}

// Count damaging attack cycles, independent of the number of arrows,
// off-hand hits, procs or merged damage labels in each cycle.
function observe(g, haste, frameMs) {
  const p = g.player, t = g.npcs[0];
  p.attackCooldown = 0;
  g.stackBuffs.sample = { haste, until: g.tickCount + 100 };
  const expected = speedNow(g).secs * 1000;
  let count = 0;
  for (let time = 0; time < 6000; time += frameMs) {
    const hp = t.hp;
    g._combatBeat(time ? frameMs / COMBAT_BEAT_MS : 0);
    if (t.hp < hp) count++;
  }
  return { expected, count };
}

test('all classes deliver weapon attacks at the interval shown by Combat stats', () => {
  const failures = [];
  for (const { id } of CLASSES) {
    const g = fight(id);
    const base = observe(g, 0, 20);
    const fast = observe(g, 100, 25);
    if (fast.expected > base.expected * .55) failures.push({ id, base, fast });
    console.log('cadence', id, g.combatMode(), base.expected.toFixed(2), fast.expected.toFixed(2), base.count, fast.count);
    for (const { count, expected } of [base, fast]) {
      if (Math.abs(count - 6000 / expected) > 1.01) failures.push({ id, count, expected });
    }
  }
  assert.deepEqual(failures, []);
});

test('Auto Battle follows each basic with a skill without eating the next due basic', () => {
  const g = fight('paladin');
  g.autoBattle = g.autoCfg.abilities = true;
  for (const ab of g.currentAbilities()) if (ab.id !== 'smite') g.abilityCd[ab.id] = 20;
  g._combatBeat(0);
  const { attackSerial, attackCooldown } = g.player;
  const ms = g._attackMotion.ms;
  assert.equal(g.player.swingAbility, null);
  g._autoSkills(g.npcs[0]);
  assert.equal(g.player.attackSerial, attackSerial);
  g._combatBeat(ms / COMBAT_BEAT_MS);
  assert.equal(g.player.swingAbility, 'smite');
  assert.equal(g.player.attackSerial, attackSerial + 1);
  assert.ok(Math.abs(g.player.attackCooldown - (attackCooldown - ms / COMBAT_BEAT_MS)) < 1e-6);
  g.abilityCd.smite = 0;
  g._combatBeat(Math.max(g._attackMotion.ms / COMBAT_BEAT_MS, g.player.attackCooldown));
  assert.equal(g.player.swingAbility, null);
  assert.equal(g.player.attackSerial, attackSerial + 2);
});

test('a skill holds one due swing until follow-through, even under repeated inputs', () => {
  const g = fight('swordsman');
  g._combatBeat(0);
  const due = g.player.attackCooldown;
  g._combatBeat(due * .95);
  const remaining = g.player.attackCooldown;
  g.activateAbility('riposte');
  assert.equal(g.player.attackCooldown, remaining);
  const serial = g.player.attackSerial;
  g._combatBeat(remaining);
  assert.equal(g.player.attackSerial, serial);
  assert.equal(g.player.swingAbility, 'riposte');
  g.requestAbility(ABILITY_BY_ID.battle_focus);
  assert.equal(g.queuedAbility.id, 'battle_focus');
  g._combatBeat(g._attackMotion.ms / COMBAT_BEAT_MS);
  assert.equal(g.player.attackSerial, serial + 1);
  assert.equal(g.player.swingAbility, null);
  assert.equal(g.queuedAbility.id, 'battle_focus');
  g._combatBeat(g._attackMotion.ms / COMBAT_BEAT_MS);
  assert.equal(g.player.swingAbility, 'battle_focus');
  assert.equal(g.queuedAbility, null);
});

test('both pistols release before a queued buff strike spends SP or starts its cooldown', () => {
  const g = fight('pistoler');
  g._combatBeat(0);
  const serial = g.player.attackSerial, sp = g.skillPoints;
  const shots = g.effects.filter(e => e.type === 'projectile' && e.attackSerial === serial);
  assert.ok(shots.some(e => e.shotHand === 'off'));
  g.activateAbilityKey('X');
  assert.equal(g.queuedAbility.id, 'fan_the_hammer');
  g._advanceSkillClocks(g._attackMotion.ms - 1);
  assert.equal(g.player.attackSerial, serial);
  assert.equal(g.skillPoints, sp);
  assert.ok(!g.abilityCd.fan_the_hammer);
  g._advanceSkillClocks(1);
  assert.equal(g.player.attackSerial, serial + 1);
  assert.equal(g.player.swingAbility, 'fan_the_hammer');
  assert.ok(g.skillPoints < sp && g.abilityCd.fan_the_hammer > 0);
});

test('an instant ultimate queues behind a basic and fires as soon as the hands are free', () => {
  const g = fight('swordsman');
  g.abilityUnlocked = () => true;
  g._combatBeat(0);
  const { attackSerial } = g.player;
  const sp = g.skillPoints, life = g.npcs[0].hp;
  g.requestAbility(ABILITY_BY_ID.heroic_strike);
  assert.equal(g.queuedAbility.id, 'heroic_strike');
  g._advanceSkillClocks(g._attackMotion.ms - 1);
  assert.equal(g.skillPoints, sp);
  assert.equal(g.npcs[0].hp, life);
  g._advanceSkillClocks(1);
  assert.equal(g.queuedAbility, null);
  assert.equal(g.casting, null);
  assert.equal(g.player.attackSerial, attackSerial + 1);
  assert.equal(g.player.swingAbility, 'heroic_strike');
  assert.ok(g.npcs[0].hp < life && g.abilityCd.heroic_strike > 0);
  assert.equal(g.skillPoints, sp - 32);
});

test('a magic X attack waits for the current basic and protects its cast and release', () => {
  const g = fight('tuition_teacher');
  g._combatBeat(0);
  const { attackSerial } = g.player;
  g.requestAbility(ABILITY_BY_ID.pop_quiz);
  assert.ok(!g.casting);
  g._advanceSkillClocks(g._attackMotion.ms);
  assert.equal(g.casting.id, 'pop_quiz');
  g.player.attackCooldown = 0;
  g._combatBeat(0);
  assert.equal(g.player.attackSerial, attackSerial);
  g._advanceSkillClocks(g.casting.remaining);
  g._combatBeat(0);
  assert.equal(g.player.swingAbility, 'pop_quiz');
  assert.equal(g.player.attackSerial, attackSerial + 1);
  g._combatBeat(g._attackMotion.ms / COMBAT_BEAT_MS);
  assert.equal(g.player.swingAbility, null);
  assert.equal(g.player.attackSerial, attackSerial + 2);
});

test('mid-swing input can be cancelled, loses stale targets and leaves pure healing immediate', () => {
  const g = fight('swordsman');
  g._combatBeat(0);
  const { attackSerial } = g.player;
  g.activateAbilityKey('Z');
  assert.equal(g.queuedAbility.id, 'riposte');
  g.activateAbilityKey('Z');
  assert.equal(g.queuedAbility, null);
  g.player.hp = 1;
  g.activateAbilityKey('V');
  assert.ok(g.player.hp > 1);
  g.activateAbilityKey('Z');
  g.npcs[0].alive = false;
  g._advanceSkillClocks(g._attackMotion.ms);
  assert.equal(g.queuedAbility, null);
  assert.equal(g.player.attackSerial, attackSerial);
  assert.ok(!g.abilityCd.riposte);
});
