import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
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

test('Auto Battle cannot push the next attack back by spending skills during recovery', () => {
  const g = fight('paladin');
  g.autoBattle = g.autoCfg.abilities = true;
  g._combatBeat(0);
  const due = g.player.attackCooldown, t = g.npcs[0];
  g._combatBeat(due * .8);
  const hp = t.hp;
  g._autoSkills(t);
  assert.ok(t.hp < hp, 'an early skill landed');
  const after = t.hp;
  g._combatBeat(due * .2);
  assert.ok(t.hp < after, 'attack due despite the early skill');
});

test('a skill during recovery preserves elapsed time before the next weapon swing', () => {
  const g = fight('swordsman');
  g._combatBeat(0);
  const due = g.player.attackCooldown;
  g._combatBeat(due * .9);
  const before = g.npcs[0].hp;
  g.activateAbility('riposte');
  const after = g.npcs[0].hp;
  assert.ok(after < before);
  console.log('recovery', due * COMBAT_BEAT_MS, g.player.attackCooldown * COMBAT_BEAT_MS);
  g._combatBeat(due * .1);
  assert.ok(g.npcs[0].hp < after, 'the weapon still swings at its original deadline');
});
