// The Ranger's skills are damage buffs, not strikes (the owner: "Change all the
// longbow archer skills to buffs instead of active damage skills"). Focused
// Draw (Z), Steady Aim (X), Camouflage (C) and Deadeye (B) each raise the
// Ranger's damage for a while and run alongside each other (stacking buffs).
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { clearSave } from '../src/game/save.js';
import { ABILITY_BY_ID, abilitiesFor, ULTIMATE_COST } from '../src/data/abilities.js';
import { fakeStorage } from '../tools/balance/common.mjs';
import { activeEffects } from '../src/game/statsheet.js';

const IDS = ['aimed_shot', 'steady_aim', 'camouflage', 'deadeye'];

test('all four Ranger skills are timed buffs with no direct damage, ids kept', () => {
  const set = abilitiesFor('ranged', 'ranger').filter((a) => a.key !== 'V');
  assert.deepEqual(set.map((a) => a.id), IDS, 'same ids (saves and the ability-<id> icons still work)');
  for (const a of set) {
    assert.equal(a.kind, 'buff', `${a.id} is a buff`);
    assert.ok(a.stack, `${a.id} stacks with the others`);
    assert.ok(!a.strike && !a.dmgMul && !a.hits && !a.instant, `${a.id} deals no damage of its own`);
    assert.ok(a.buff.dmg > 0 || a.buff.pierce > 0, `${a.id} raises damage`);
    assert.ok(a.ticks > 0 && a.desc, `${a.id} has a duration and a description`);
  }
  assert.equal(ABILITY_BY_ID.deadeye.buff.crit, 1, 'Deadeye: every shot a critical');
  assert.equal(ABILITY_BY_ID.deadeye.cost, ULTIMATE_COST, 'still spends the whole bar');
  assert.ok(ABILITY_BY_ID.aimed_shot.build > 0 && ABILITY_BY_ID.aimed_shot.cost === 0, 'Focused Draw is free and builds adrenaline');
});

function ranger() {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('ranger');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.msg = () => {};
  g.abilityUnlocked = () => true;
  const t = new NPC('goblin', g.player.x + 2, g.player.y, 0, {});
  t.hp = t.maxHp = 999999; t.def = { ...t.def, aggressive: false, maxHit: 0, boss: true };
  g.npcs = [t];
  return { g, t };
}

// (Focused Draw built adrenaline until adrenaline was taken out, #929: every skill is free now.)
test('using them: no hit lands, the buffs stack, and Focused Draw is free', () => {
  const { g, t } = ranger();
  g.attackNpc(t); g.player.attackCooldown = 99;
  const hp0 = t.hp;   // (the first shot may already have flown)
  const base = g._offensiveMods(t, 'ranged').dmgM;
  g.adrenaline = 0;
  g.activateAbility('aimed_shot');
  assert.equal(t.hp, hp0, 'Focused Draw hits nothing');
  assert.equal(g.abilityCostText(ABILITY_BY_ID.aimed_shot), 'free');
  assert.equal(g.adrenaline, 0, 'and builds no adrenaline');
  g.activateAbility('steady_aim');
  g.activateAbility('camouflage');
  assert.equal(t.hp, hp0, 'no strike from Steady Aim or Camouflage');
  for (const id of ['aimed_shot', 'steady_aim', 'camouflage']) assert.ok(g.stackBuffUp(id), `${id} is up`);
  const draw = ABILITY_BY_ID.aimed_shot.buff.dmg, aim = ABILITY_BY_ID.steady_aim.buff.dmg;
  assert.ok(Math.abs(g.buffMod('dmg') - (draw + aim)) < 1e-9, 'their damage adds up');
  assert.equal(g.buffMod('pierce'), ABILITY_BY_ID.camouflage.buff.pierce);
  const shown = activeEffects(g).map((e) => e.name);
  for (const n of ['Focused Draw', 'Steady Aim', 'Camouflage']) assert.ok(shown.includes(n), `the Stats tab lists ${n}`);
  assert.ok(g._offensiveMods(t, 'ranged').dmgM > base * (1 + draw + aim) * 0.999, 'and every shot hits harder');
  g.abilityCd = {};
  g.activateAbility('deadeye');
  assert.equal(t.hp, hp0, 'Deadeye is a buff too');
  assert.equal(g._offensiveMods(t, 'ranged').critCh >= 1, true, 'sure crits while it runs');
  g.tickCount += 30;
  assert.equal(g.buffMod('dmg'), 0, 'and they all wear off');
});

test('Auto Battle sustains Ranger buffs and uses Deadeye on ordinary foes', () => {
  const { g, t } = ranger();
  g.autoBattle = true; g.autoCfg.abilities = true;
  g.attackNpc(t);
  const used = new Set();
  const act = g.activateAbility.bind(g);
  g.activateAbility = (id) => { used.add(id); return act(id); };
  let upTicks = 0;
  for (let i = 0; i < 60; i++) { g._autoSkills(t); g.update(600); if (g.stackBuffUp('steady_aim')) upTicks++; }
  for (const id of IDS) assert.ok(used.has(id), `auto battle used ${id}`);
  assert.ok(upTicks >= 30, `Steady Aim was up most of the fight (${upTicks}/60 ticks)`);
  // Even a weak target can take extra damage from the ultimate and free buffs.
  const r = ranger();
  r.g.autoBattle = true; r.g.autoCfg.abilities = true;
  const mob = new NPC('goblin', r.g.player.x + 2, r.g.player.y, 0, {});
  mob.def = { ...mob.def, aggressive: false, maxHit: 0 }; mob.hp = mob.maxHp = 30;
  r.g.npcs = [mob]; r.g.player.setAction({ type: 'attack', npc: mob }); r.g.adrenaline = 100;
  r.g._autoSkills(mob);
  for (const id of ['deadeye', 'aimed_shot', 'camouflage']) assert.ok(r.g.stackBuffUp(id), id);
});

test('Ranger damage and armour pierce buffs use the increased values', () => {
  const draw = ABILITY_BY_ID.aimed_shot;
  assert.ok(Math.abs(draw.buff.dmg - .17 * 4 / 1.2) < 1e-9);
  assert.equal(draw.ticks, 4);
  assert.ok(!draw.postRollMult, 'Focused Draw only increases the buff');
  assert.equal(ABILITY_BY_ID.steady_aim.buff.dmg, 0.46);
  assert.equal(ABILITY_BY_ID.camouflage.buff.pierce, 21);
  assert.equal(ABILITY_BY_ID.deadeye.buff.dmg, 0.52);
});
