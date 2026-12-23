import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { fakeStorage } from '../tools/balance/common.mjs';

function setup(t, classId) {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: fakeStorage() });
  t.after(() => {
    if (saved) Object.defineProperty(globalThis, 'localStorage', saved);
    else delete globalThis.localStorage;
  });
  const game = new Game();
  game.start();
  game.chooseClass(classId);
  game.skills.combatLevel = () => 60;
  game.npcs = [];
  game.player.hp = game.maxHp();
  return game;
}

function sparringFoe(game, id) {
  const p = game.player;
  const foe = new NPC(id, p.x + 1, p.y, 0, { wander: 0 });
  foe.def = { ...foe.def, maxHit: 3 };
  foe.hp = foe.maxHp = 10000;
  game.npcs = [foe];
  game.autoBattle = true;
  p.setAction({ type: 'attack', npc: foe });
  return foe;
}

test('class tactics skip a better-scoring boss warning and refuse to move inside one', (t) => {
  const game = setup(t, 'fisher');
  const { x, y } = game.player;
  const target = { x: x + 2, y };
  const warning = { cx: x + 1, cy: y, r: 0 };
  t.mock.method(game.world, 'isBlocked', () => false);
  game.world.cliffEdges = null;
  game.attackRange = () => 3;
  game.hazards = [warning];
  const score = (tile) => tile.x === x + 1 && tile.y === y ? 3
    : tile.x === x && tile.y === y + 1 ? 2 : 0;

  assert.deepEqual(game.classTacticalStep(target, score), { x, y: y + 1 });
  assert.equal(game.player.isMoving, false, 'selecting a step leaves movement to its caller');
  warning.cx = x;
  assert.equal(game.classTacticalStep(target, score), null, 'a player in danger leaves movement to the dodge logic');
});

test('Wizard Auto Battle can use Meteor and Arcane Power without a charging delay', (t) => {
  const game = setup(t, 'wizard');
  const boss = sparringFoe(game, 'goblin_warchief');
  game.abilityCd = { mana_shield: 99, elemental_bolt: 99 };
  game.player.attackCooldown = 99;

  game._autoSkills(boss);
  assert.equal(game.casting, null);
  assert.ok(game.abilityCd.arcane_power > 0, 'Arcane Power sets up Meteor on a durable single target');
  assert.ok(!game.abilityCd.wizard_meteor);
  const life = boss.hp;
  assert.ok(life < boss.maxHp);
  game._advanceSkillClocks(game._attackMotion.ms);
  game._autoSkills(boss);
  assert.equal(game.casting, null);
  assert.ok(game.abilityCd.wizard_meteor > 0);
  assert.ok(game.abilityActive('arcane_power'));
  assert.ok(boss.hp < life);
  assert.ok(!game.classField, 'the burst leaves no charging rune');
  assert.match(game.classPlaystyleStatus(boss)?.text, /instantly/);
});

test('a Samurai in Auto Battle uses the Scabbard Check opening before Thousand Cuts', (t) => {
  const game = setup(t, 'samurai');
  const foe = sparringFoe(game, 'goblin');
  foe.target = game.player;
  game.player.attackCooldown = 99;
  game.activateAbility('samurai_technique');
  game.resolveNpcAttack(foe, { heavy: true });

  assert.equal(game.classPlaystyleStatus(foe)?.readyKey, 'Z');
  game._autoSkills(foe);
  assert.ok(game.abilityCd.iaijutsu > 0, 'Iaijutsu uses the opening while the ultimate is ready');
  assert.ok(!game.abilityCd.thousand_cuts);
  assert.notEqual(game.classPlaystyleStatus(foe)?.readyKey, 'Z', 'the opening was spent');
  game._advanceSkillClocks(game._attackMotion.ms);
  game._autoSkills(foe);
  assert.equal(game.casting, null);
  assert.ok(game.abilityCd.thousand_cuts > 0);
});
