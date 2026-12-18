import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TICK_MS } from '../src/config.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';

function ninja(...tiles) {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass('ninja');
  for (const id of ['ranged', 'defence', 'hitpoints']) game.skills.xp[id] = skillXpForLevel(game.skills, id, 100);
  const p = game.player;
  p.hp = game.maxHp();
  game.npcs = tiles.map(([dx, dy]) => {
    const foe = new NPC('rat', p.x + dx, p.y + dy, 0);
    foe.hp = foe.maxHp = 1e6;
    return foe;
  });
  return game;
}

test('Shadow Clone summons without an opening hit and expires after nine seconds', () => {
  const g = ninja([1, 0]);
  const [foe] = g.npcs;
  g.attackNpc(foe, { swingNow: false });
  g.player.attackCooldown = 99;
  g.activateAbilityKey('X');
  assert.ok(g.shadowCloneActive());
  assert.equal(foe.hp, foe.maxHp);
  assert.equal(g.player.attackCooldown, 99);
  assert.ok(!g._strikeAb && !g.armedAbility);
  g.tickCount += 9000 / TICK_MS - 1;
  assert.ok(g.shadowCloneActive());
  g.tickCount++;
  assert.ok(!g.shadowCloneActive());
  g._damageFoeFromAttack(foe, 13);
  assert.equal(foe.hp, foe.maxHp - 13);
});

test('the clone repeats each hand, ricochet and ultimate hit once on its original foe', t => {
  const tiles = [[1, 0], [1, 1], [2, 1]];
  const solo = ninja(...tiles), pair = ninja(...tiles);
  pair.activateAbility('shadow_clone');
  // Spatial buckets may enumerate two equally close rats in opposite
  // orders in separate worlds. Give both attacks the same first bounce.
  for (const g of [solo, pair]) {
    t.mock.method(g, '_actionNpcs', () => g.npcs);
    for (const n of g.npcs) n.target = g.player;
  }
  // Match all rolls even if the extra visual effects use randomness.
  t.mock.method(Math, 'random', () => .5);
  const damage = (g, skill) => {
    const [target] = g.npcs;
    const before = g.npcs.map(n => n.hp);
    g.attackNpc(target, { swingNow: false });
    if (skill) {
      g.activateAbility('thousand_blades');
      // The ultimate is cast first (#1205).
      if (g.casting) g._advanceSkillClocks(g.casting.remaining);
    } else g.doPlayerAttack(target);
    return g.npcs.map((n, i) => before[i] - n.hp);
  };
  assert.ok(pair.equipment.isDualWielding());
  for (const skill of [false, true]) {
    const base = damage(solo, skill);
    assert.equal(base.filter(d => d > 0).length, skill ? 3 : 2);
    assert.deepEqual(damage(pair, skill), base.map(d => d * 2));
  }
});

test('a copy is capped to remaining life and does not copy periodic damage', t => {
  const g = ninja([1, 0]);
  const [foe] = g.npcs;
  g.activateAbility('shadow_clone');
  g._applyAttackDot(foe, 7, '#ff8800');
  assert.equal(foe.hp, foe.maxHp - 7);
  foe.hp = 11;
  const damage = t.mock.method(foe, 'takeDamage');
  g._damageFoeFromAttack(foe, 8);
  assert.equal(foe.hp, 0);
  assert.equal(damage.mock.calls.reduce((sum, call) => sum + call.arguments[0], 0), 11);
});

test('Auto Battle activates the clone before the first volley', t => {
  const g = ninja([1, 0]), [target] = g.npcs;
  g.autoBattle = g.autoCfg.abilities = true;
  g.attackNpc(target, { swingNow: false });
  const hit = t.mock.method(target, 'takeDamage');
  g._autoSkills(target);
  assert.ok(g.shadowCloneActive());
  // The first volley is the ultimate, cast after the clone is up (#1205).
  if (g.casting) g._advanceSkillClocks(g.casting.remaining);
  assert.ok(hit.mock.calls.length >= 2);
  assert.equal(hit.mock.calls[0].arguments[0], hit.mock.calls[1].arguments[0]);
});

test('a bomb with no selected target detonates on nearby enemies without drawing an idle boss', () => {
  const g = ninja([1, 0], [0, 1]), [boss, enemy] = g.npcs;
  boss.def = { ...boss.def, boss: true };
  enemy.target = g.player;
  g.activateAbility('smoke_bomb');
  assert.ok(enemy.hp < enemy.maxHp);
  assert.equal(boss.hp, boss.maxHp);
  assert.ok(!g._strikeAb);
});

test('Smoke Bomb damages the target and nearby enemies and leaves a stationary circular cloud', () => {
  const g = ninja([1, 0], [0, 2], [12, 0]);
  const [target, near, far] = g.npcs;
  const p = g.player, { x, y } = p;
  g.attackNpc(target, { swingNow: false });
  g.activateAbilityKey('C');
  assert.ok(target.hp < target.maxHp && near.hp < near.maxHp);
  assert.equal(far.hp, far.maxHp);
  assert.equal(g.buffMod('dodge'), .6);
  assert.ok(g.ninjaConcealed());
  p.x = p.fx = x + 3;
  assert.ok(g.ninjaConcealed(), 'the edge of the circle is inside');
  p.y = p.fy = y + 1;
  assert.ok(!g.ninjaConcealed(), 'three tiles across and one down is outside');
  assert.equal(g.buffMod('dodge'), 0);
  p.x = p.fx = x;
  g.tickCount += 4;
  assert.ok(g.ninjaConcealed());
  g.tickCount++;
  assert.ok(!g.ninjaConcealed());
  assert.equal(g.buffMod('dodge'), 0);
});

test('Smoke Bomb without enemies spends the strike immediately and death clears both effects', () => {
  const g = ninja();
  g.activateAbility('shadow_clone');
  g.activateAbilityKey('C');
  assert.ok(g.shadowCloneActive() && g.ninjaConcealed());
  assert.ok(!g._strikeAb && !g.armedAbility && !g.queuedAbility);
  g.player.hp = 0;
  g.playerDeath();
  assert.ok(!g.shadowCloneActive() && !g.ninjaConcealed());
});
