import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TICK_MS } from '../src/config.js';
import { clearElement, MARK_MS, reactToElement, REACTION_REST_MS, reactionRecipes, reactionStatus } from '../src/game/elementalReactions.js';
import { counterDamage, DODGE_COUNTER_MS, DODGE_SLOW_TICKS, finishResponseTick, noteStep, react } from '../src/game/battleTiming.js';

function enemy(x, y) {
  return { alive: true, attackable: true, hp: 1000, x, y, attackCooldown: 1,
    takeDamage(n) { this.hp -= n; } };
}

function fight() {
  const foe = enemy(4, 5);
  const player = { x: 4, y: 4, hp: 100, target: foe, alive: true };
  foe.target = player;
  return {
    player, jobClass: 'samurai', playMs: 1000, tickCount: 4, stackBuffs: {},
    bus: { emit() {} }, addHitsplat() {}, msg() {}, spawnSparkle() {},
    combatMode: () => 'melee', combatXpMult: () => 1, _styleXp: () => [],
    _aoeSpares: n => n.spare, _actionNpcs: () => [foe],
    _slowFoe(n, ticks) { n.slow = ticks; }, _stunFoe(n, ticks) { n.stun = ticks; },
    _shatterFoe(n) { n.stacks = (n.stacks || 0) + 1; },
  };
}

test('a second landed element on the same foe triggers once and uses the finishing damage', () => {
  const g = fight(), foe = g.player.target, other = enemy(6, 5);
  reactToElement(g, foe, 'water', 50);
  reactToElement(g, other, 'fire', 100);
  reactToElement(g, foe, 'fire', 0);
  assert.equal(reactionStatus(g, foe).source, 'water');
  assert.equal(reactToElement(g, foe, 'fire', 100), 'Flash steam');
  assert.equal(foe.hp, 955);
  reactToElement(g, foe, 'fire', 100);
  assert.equal(reactionStatus(g, foe).source, null);
  g.playMs += REACTION_REST_MS;
  reactToElement(g, foe, 'water', 100);
  g.playMs += MARK_MS;
  assert.equal(reactionStatus(g, foe), null);
  reactToElement(g, foe, 'fire', 100);
  assert.equal(foe.hp, 955);
  clearElement(foe);
  assert.equal(reactionStatus(g, foe), null);
});

test('Inferno respects the area filter and cannot chain to more than three secondary targets', () => {
  const g = fight(), foe = g.player.target, spare = enemy(4, 6);
  spare.spare = true;
  const near = [enemy(5, 5), enemy(6, 5), enemy(7, 5), enemy(6, 6)];
  const distant = enemy(8, 5);
  g._actionNpcs = () => [foe, spare, distant, ...near];
  reactToElement(g, foe, 'wind', 100);
  assert.equal(reactToElement(g, foe, 'fire', 100), 'Inferno');
  assert.equal(foe.hp, 972);
  assert.equal(spare.hp, 1000);
  assert.equal(distant.hp, 1000);
  assert.deepEqual(near.map(n => n.hp), [982, 982, 982, 1000]);
  assert.equal(reactionStatus(g, near[0]), null);
});

test('both round families and spell variants can electrocute in either order', () => {
  for (const [a, b] of [['frost_pistol_rounds', 'shock_pistol_rounds'], ['shock_rounds', 'frost_rounds'], ['water', 'chaos']]) {
    const g = fight(), foe = g.player.target;
    reactToElement(g, foe, a, 100);
    assert.equal(reactToElement(g, foe, b, 100), 'Electrocution');
    assert.equal(foe.stun, 2);
    assert.equal(foe.hp, 966);
  }
});

test('class spellbooks offer their own pairs and arena targets never receive marks', () => {
  const g = fight(), foe = g.player.target;
  const recipes = reactionRecipes('tuition_teacher');
  assert.deepEqual(recipes.map(r => r.name), ['Model answer', 'Field trip']);
  g.arenaDuel = true;
  reactToElement(g, foe, 'english', 30);
  assert.equal(reactionStatus(g, foe), null);
  g.arenaDuel = false;
  reactToElement(g, foe, 'maths', 60);
  assert.equal(reactToElement(g, foe, 'english', 100), 'Model answer');
  assert.equal(foe.stacks, 2);
});

function dodge(g, left) {
  g.tickAcc = TICK_MS - left;
  noteStep(g);
  g.player.y -= 2;
  g.tickCount++;
  g.playMs += left;
  finishResponseTick(g);
}

test('a last-second dodge earns one manually activated counter on the original attacker', () => {
  const g = fight(), foe = g.player.target;
  dodge(g, DODGE_COUNTER_MS);
  assert.equal(g.stackBuffs.perfectDodge.crit, .15);
  assert.equal(foe.slow, DODGE_SLOW_TICKS);
  assert.equal(counterDamage(g, foe, 100), 100);
  assert.equal(react(g), true);
  assert.equal(counterDamage(g, enemy(1, 1), 100), 100);
  assert.equal(counterDamage(g, foe, 100), 170);
  assert.equal(counterDamage(g, foe, 100), 100);
});

test('earlier dodges keep the crit reward and landing in another marker grants nothing', () => {
  const g = fight();
  dodge(g, DODGE_COUNTER_MS + 1);
  assert.equal(g.stackBuffs.perfectDodge.crit, .15);
  assert.ok(!g.counterOffer && !g.player.target.slow);
  const overlap = fight();
  overlap.hazards = [4, 2].map(cy => ({ cx: 4, cy, r: 0, npc: overlap.player.target, fireTick: 5 }));
  dodge(overlap, DODGE_COUNTER_MS);
  assert.ok(!overlap.stackBuffs.perfectDodge && !overlap.counterOffer);
});
