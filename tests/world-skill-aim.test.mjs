import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { aimStillValid } from '../src/game/worldAim.js';
import { ABILITY_BY_ID } from '../src/data/abilities.js';

function field(cls = 'swordsman') {
  const g = new Game({ wildTrees: false });
  g.newGame();
  g.chooseClass(cls);
  g.autoBattle = false;
  const p = g.player;
  const foe = (x, y) => {
    const n = new NPC('rat', p.x + x, p.y + y, 0);
    n.hp = n.maxHp = 1e8;
    return n;
  };
  const east = foe(1, 0), west = foe(-1, 0);
  g.npcs = [east, west];
  p.attackCooldown = 100;
  return { g, p, east, west, foe };
}

function attackField() {
  const fieldState = field();
  const { g, p, east } = fieldState;
  g.camera.resize(500, 500);
  const centre = p.renderCenter();
  g.camera.cx = centre.x;
  g.camera.cy = centre.y;
  g.camera.tilt = .5;
  g.attackNpc(east, { swingNow: false, manualLock: true });
  return { ...fieldState, drag: { x: 430, y: 450, dx: -65, dy: 0, width: 500, height: 500 } };
}

test('dragging Attack switches the basic lock and next tap without speeding the swing', () => {
  const { g, p, east, west, drag } = attackField();
  const preview = g.previewAttack(drag);
  assert.equal(preview.foe, west);
  assert.equal(p.target, east);
  assert.equal(g.lockAttack(preview), true);
  assert.equal(p.target, west);
  assert.equal(g.previewSkill('riposte').foe, west);
  assert.equal(p.attackCooldown, 100);
  assert.equal(west.hp, west.maxHp);
});

test('a lost Attack preview cannot retarget a replacement or interrupt a committed cast', () => {
  const { g, p, east, west, foe, drag } = attackField();
  const preview = g.previewAttack(drag);
  g.npcs = [east, foe(-1, 0)];
  assert.equal(g.previewAttack({ ...drag, follow: west }).invalid, true);
  assert.equal(g.lockAttack(preview), false);
  assert.equal(p.target, east);
  const cast = g.casting = { target: east };
  const replacement = g.previewAttack(drag);
  assert.equal(g.lockAttack(replacement), true);
  assert.equal(g.casting, cast);
  assert.equal(p.target, east);
  g.casting = null;
  g._resumeCombatLock();
  assert.equal(p.target, replacement.foe);
});

test('a held tap follows the locked actor while a directional strike borrows another target', () => {
  const { g, p, east, west } = field();
  g.attackNpc(east, { swingNow: false, manualLock: true });
  const tap = g.previewSkill('riposte');
  const drag = g.previewSkill('riposte', { x: -1, y: 0 }, 1, east);
  assert.equal(tap.foe, east);
  assert.equal(drag.foe, west);
  assert.equal(tap.reach, g.attackRange());
  assert.equal(p.target, east);
  assert.equal(west.hp, west.maxHp);
  g.releaseSkill('riposte', drag);
  assert.ok(west.hp < west.maxHp);
  assert.equal(p.target, east);
  assert.equal(p.attackCooldown, 100);
});

test('a drag over empty ground and a stale actor leave SP, cooldown and the old lock alone', () => {
  const { g, p, east, west } = field();
  g.attackNpc(east, { swingNow: false, manualLock: true });
  const points = g.skillPoints;
  const miss = g.previewSkill('battle_focus', { x: 0, y: 1 });
  assert.equal(miss.invalid, true);
  g.releaseSkill('battle_focus', miss);
  const aim = g.previewSkill('battle_focus', { x: -1, y: 0 });
  assert.equal(aim.foe, west);
  west.x = p.x + 1;
  assert.equal(aimStillValid(g, aim), false);
  g.releaseSkill('battle_focus', aim);
  assert.equal(g.skillPoints, points);
  assert.ok(!g.abilityCd.battle_focus);
  assert.equal(p.target, east);
  assert.equal(g.previewSkill('parry').self, true);
});

test('a delayed drag cannot turn around after the swing already in flight', () => {
  const { g, p, east, west } = field();
  g.attackNpc(east, { swingNow: false, manualLock: true });
  g._attackMotion = { basic: true, ms: 200 };
  g.releaseSkill('riposte', g.previewSkill('riposte', { x: -1, y: 0 }));
  assert.equal(g.queuedAbility?.target, west);
  west.x = p.x + 1;
  g._advanceSkillClocks(200);
  g._combatBeat(0);
  assert.equal(west.hp, west.maxHp);
  assert.equal(p.target, east);
  assert.ok(!g.abilityCd.riposte);
});

test('diagonal ground range, tap area and a smoke field have distinct centres', () => {
  const { g, p, foe } = field('merchant');
  const r = g.attackRange();
  const corner = foe(r, r);
  g.npcs = [corner];
  const dir = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
  const aimed = g.previewSkill('hostile_takeover', dir, 1);
  assert.deepEqual(aimed.spot, { x: p.x + r, y: p.y + r });
  assert.equal(aimed.foe, corner);
  assert.equal(aimed.radius, ABILITY_BY_ID.hostile_takeover.aoe);
  const { g: ninja, p: caster, east } = field('ninja');
  const smoke = ninja.previewSkill('smoke_bomb', null, 0, east);
  assert.equal(smoke.round, true);
  assert.deepEqual(smoke.spot, { x: caster.x, y: caster.y });
  assert.equal(smoke.foe, east);
  assert.equal(smoke.radius, ABILITY_BY_ID.smoke_bomb.strike.aoe);
});

test('basic lock holds a target, reacquires within reach, then gives way to gathering', () => {
  const { g, p, east, west, foe } = field();
  const boss = foe(0, 1);
  boss.def = { ...boss.def, fixed: true, boss: true };
  g.npcs = [boss, east, west];
  g.attackNpc(west, { swingNow: false, manualLock: true });
  g._advanceCombatLock();
  assert.equal(p.target, west);
  west.x = p.x - g.attackRange() - 1;
  g._advanceCombatLock();
  assert.equal(p.target, east);
  east.hp = 0;
  g._advanceCombatLock();
  assert.equal(p.target, null);
  assert.equal(p.path.length, 0);
  assert.ok(g._lockSearch);
  p.setAction({ type: 'fish' });
  g._advanceCombatLock();
  assert.equal(p.action.type, 'fish');
  assert.equal(g._lockSearch, null);
});

