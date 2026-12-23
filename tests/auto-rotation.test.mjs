import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { readAwakening } from '../src/game/awakenings.js';
import { setAutoSkillAllowed } from '../src/game/autoSkillPrefs.js';
import { createLiveMatch } from '../src/arena/liveCombat.js';
import { createAutoPilot } from '../src/arena/liveAuto.js';

function fight(cls, keys) {
  const g = new Game({ wildTrees: false });
  g.newGame();
  g.chooseClass(cls);
  g.skills.combatLevel = () => 60;
  g.autoBattle = g.autoCfg.abilities = true;
  for (const ab of g.currentAbilities()) {
    if (!keys.includes(ab.key)) setAutoSkillAllowed(g, ab.id, false);
  }
  const foe = new NPC('goblin', g.player.x + 1, g.player.y, 0, { wander: 0 });
  foe.hp = foe.maxHp = 1e8;
  g.npcs = [foe];
  g.player.hp = g.maxHp();
  g.player.attackCooldown = 99;
  g.player.setAction({ type: 'attack', npc: foe });
  return { g, foe };
}

test('Battle Focus boosts Heroic Strike even at exactly 50 SP under ordinary pressure', () => {
  const { g, foe } = fight('swordsman', ['X', 'B', 'C', 'Z']);
  g.skillPoints = 50;
  foe.target = g.player;
  g._autoSkills(foe);
  assert.ok(g.abilityActive('battle_focus'));
  assert.equal(g.skillPoints, 32);
  assert.ok(!g.abilityCd.parry && !g.abilityCd.heroic_strike);
  g._advanceSkillClocks(g._attackMotion.ms);
  g._autoSkills(foe);
  assert.ok(g.abilityCd.heroic_strike > 0);
  assert.equal(g.skillPoints, 0);
});

test('a free lethal hit saves the ultimate against one foe, but the ultimate can hit a group', () => {
  for (const grouped of [false, true]) {
    const { g, foe } = fight('swordsman', ['Z', 'B']);
    foe.hp = 1;
    if (grouped) {
      const other = new NPC('goblin', foe.x, foe.y + 2, 0);
      other.hp = other.maxHp = 1e6;
      other.target = g.player;
      g.npcs = [foe, other];
    }
    g._autoSkills(foe);
    assert.ok(g.abilityCd[grouped ? 'heroic_strike' : 'riposte'] > 0);
    assert.equal(g.skillPoints, grouped ? 68 : 100);
  }
});

test('reserve SP for an imminent ultimate but keep using the free attack', () => {
  const { g, foe } = fight('swordsman', ['Z', 'B', 'X']);
  g.abilityCd.heroic_strike = 1;
  g.skillPoints = 30;
  g._autoSkills(foe);
  assert.ok(g.abilityCd.riposte > 0);
  assert.equal(g.skillPoints, 30);
});

test('an incoming heavy blow warrants Parry even if it postpones the ultimate', () => {
  const { g, foe } = fight('swordsman', ['B', 'C']);
  g.skillPoints = 32;
  foe.target = g.player;
  foe.windup = 2;
  g._autoSkills(foe);
  assert.equal(g.braceAbility, 'parry');
  assert.ok(!g.abilityCd.heroic_strike);
});

test('disabling Hex still lets a Sorcerer use either remaining curse attack', () => {
  for (const [key, id] of [['B', 'chaos_storm'], ['C', 'soul_siphon']]) {
    const { g, foe } = fight('sorcerer', [key]);
    g._autoSkills(foe);
    assert.ok(g.abilityCd[id] > 0);
    assert.ok(!g.abilityCd.hex);
  }
});

test('ordinary selection cannot start a reserved pair while its closer is unavailable', () => {
  const { g, foe } = fight('swordsman', ['Z', 'X', 'B']);
  g.awakening = readAwakening({ cls: 'swordsman', path: 1 }, 'swordsman');
  g.abilityCd.battle_focus = 20;
  g._autoSkills(foe);
  assert.ok(!g.awakeningChain && !g.abilityCd.riposte);
  assert.ok(g.abilityCd.heroic_strike > 0, 'B can recover before the delayed combo finishes');
});

test('a due basic, a held aim and a manual queue each keep their strike slot', () => {
  const { g, foe } = fight('swordsman', ['Z', 'B', 'X']);
  g._autoSkills(foe, { reserveBasic: true });
  g.aim = { skill: 'riposte' };
  g._autoSkills(foe);
  g.aim = null;
  g.queuedAbility = { id: 'riposte', manual: true, targeted: true };
  g._autoSkills(foe);
  assert.equal(g.queuedAbility.id, 'riposte');
  assert.equal(foe.hp, foe.maxHp);
  assert.equal(g.skillPoints, 100);
  assert.ok(!g._attackMotion);
});

test('optional PvP Auto uses scaled damage, shields and projected SP in the battleground', () => {
  const s = createLiveMatch(['swordsman', 'swordsman'], 1000, { map: 'battleground' });
  const [me, foe] = s.fighters;
  const now = s.start + 8000;
  Object.assign(foe, { x: me.x + 45, y: me.y, hp: 1.7 });
  const pick = () => createAutoPilot({ seat: 0, seed: 5, on: true }).next(s, now).key;
  // At this class's arena multiplier Z deals 1.5, X 1.8 and B 2.5.
  assert.equal(pick(), 'X');
  foe.armour = .5;
  foe.armourUntil = now + 3000;
  assert.equal(pick(), 'B');
  foe.hp = 100;
  me.sp = 45;
  me.cd.B = now + 1000;
  assert.equal(pick(), 'Z');
});
