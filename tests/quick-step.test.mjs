import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { Player } from '../src/game/player.js';
import { planQuickStep, startQuickStep, STEP_COOLDOWN_MS } from '../src/game/quickStep.js';

function fight() {
  const player = new Player(5, 5);
  const foe = { x: 6, y: 5, alive: true, attackable: true };
  player.setAction({ type: 'attack', npc: foe });
  player.attackCooldown = 1.25;
  return Object.assign(Object.create(Game.prototype), {
    player, playMs: 500, moveInput: { x: 0, y: 0 }, bus: { emit() {} },
    nearbyNpcs: () => [foe], toggleAutoBattle(on) { this.autoBattle = on; },
  });
}

test('previewing a shorter step spends nothing and respects a new obstacle on release', () => {
  const g = fight(), p = g.player;
  g.autoBattle = true;
  p.walkable = x => x !== 3;
  const plan = planQuickStep(g, { x: -1, y: 0 });
  assert.ok(plan.remaining >= .5 && plan.remaining < 2);
  assert.equal(p.quickStep, null);
  assert.equal(g.autoBattle, true);
  p.walkable = x => x !== 4;
  assert.equal(startQuickStep(g, { x: -1, y: 0 }), 'Blocked');
  assert.equal(p.stepReadyAt, 0);
  assert.equal(g.autoBattle, true);
});

test('a tap steps away from danger, preserving the target, queue and attack clock', () => {
  const g = fight(), p = g.player, target = p.target;
  g.autoBattle = true;
  const queued = g.queuedAbility = { targeted: true };
  assert.equal(startQuickStep(g), null);
  assert.equal(g.autoBattle, false);
  assert.equal(g.queuedAbility, queued);
  assert.equal(p.fx, 5);
  p.update(95);
  assert.ok(Math.abs(p.fx - 4) < 1e-6);
  p.update(95);
  assert.equal(p.x, 3);
  assert.equal(p.target, target);
  assert.equal(p.attackCooldown, 1.25);
  assert.equal(p.quickStep, null);
  assert.ok(g._classStepActive());
  g.playMs += STEP_COOLDOWN_MS - 1;
  assert.equal(startQuickStep(g), 'Wait');
  assert.equal(g._classStepActive(), false);
  g.playMs++;
  assert.equal(startQuickStep(g), null);
});

test('a drag overrides the walking stick for one step, then returns control', () => {
  const g = fight(), p = g.player;
  p.stick = g.moveInput = { x: 0, y: -1 };
  assert.equal(startQuickStep(g, { x: 30, y: 0 }), null);
  p.update(500);
  assert.equal(p.x, 7);
  assert.equal(p.y, 5);
  p.update(100);
  assert.ok(p.fy < 5);
  g.playMs += STEP_COOLDOWN_MS;
  assert.equal(startQuickStep(g), null);
  p.update(190);
  assert.equal(p.y, 3);
});

test('steps stop at blocked tiles and recheck the route if a gate closes', () => {
  const g = fight(), p = g.player;
  p.walkable = x => x !== 4;
  assert.equal(startQuickStep(g), 'Blocked');
  assert.equal(p.stepReadyAt, 0);
  p.walkable = x => x !== 3;
  assert.equal(startQuickStep(g), null);
  p.update(500);
  assert.equal(p.x, 4);
  g.playMs += STEP_COOLDOWN_MS;
  assert.equal(startQuickStep(g, { x: 1, y: 0 }), null);
  p.walkable = x => x !== 5;
  p.update(500);
  assert.equal(p.x, 4);
  assert.equal(p.quickStep, null);
});

test('no dodge in PvP or while incapacitated, busy or casting', () => {
  for (const fields of [{ arenaDuel: {} }, { pvpScene: {} }, { casting: {} }, { playerRoot: 1 },
    { playerStun: 1 }, { story: { scene: {} } }, { ui: { modal: {} } }, { backgroundProgress: true }]) {
    const g = Object.assign(fight(), fields);
    assert.ok(startQuickStep(g));
    assert.equal(g.player.stepReadyAt, 0);
    assert.equal(g.player.quickStep, null);
  }
  const g = fight();
  g.player.setAction({ type: 'fish' });
  assert.equal(startQuickStep(g), 'Blocked');
});
