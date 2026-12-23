import test from 'node:test';
import assert from 'node:assert/strict';
import { VALID_CLASSES } from '../src/arena/rules.js';
import { ghostTactics, openingLimit } from '../src/game/arenaGhosts.js';

test('opening ward fades across the ticket minimum and covers repeated hits', () => {
  assert.equal(openingLimit(100, 100, 0, 1000), 20);
  assert.equal(openingLimit(100, 80, 0, 1000), 0);
  assert.equal(openingLimit(100, 80, 2500, 1000), 40);
  assert.equal(openingLimit(100, 1, 4999, 30), 0);
  assert.equal(openingLimit(100, 1, 5000, 30), 30);
});

function duel(cls) {
  const hits = [];
  const ghost = {
    x: 0, y: 0, hp: 100, maxHp: 100, def: { attackSpeed: 5, maxHit: 1000 },
    stop() {}, healCapped() { return 0; }, takeDamage(n) { this.hp -= n; },
  };
  const game = {
    jobClass: 'swordsman', player: { x: 1, y: 0, hp: 100 }, maxHp: () => 100,
    tickCount: 0, bus: { emit() {} }, msg() {}, spawnSparkle() {}, _swingToward() {},
    resolveNpcAttack(npc, { heavy }) { hits.push({ heavy, max: npc.def.maxHit }); },
  };
  const ai = ghostTactics(game, ghost, { cls });
  function tick() {
    game.tickCount++;
    if (ghost.attackCooldown > 0) ghost.attackCooldown--;
    ai.tick();
  }
  return { ai, ghost, game, tick, hits };
}

test('rated class decks announce attacks, bound raw damage and restore card stats', () => {
  for (const cls of [...VALID_CLASSES, '__proto__']) {
    const { ai, ghost, tick, hits } = duel(cls);
    for (let i = 0; i < 36; i++) {
      const warning = ai.warning, before = hits.length;
      tick();
      if (hits.length > before) {
        assert.ok(warning, cls);
        assert.doesNotMatch(warning, /undefined/, cls);
        const { heavy, max } = hits.at(-1);
        if (['bus_captain', 'delivery_rider', 'grab_driver'].includes(cls)) {
          assert.equal(heavy, false, 'mounted ghosts have no active ultimate');
          assert.equal(ai.mounted, true);
        }
        assert.ok(heavy ? 2 * max <= 24 : max <= 16, cls);
        assert.equal(ghost.def.maxHit, 1000);
      }
    }
    assert.ok(hits.length, cls);
  }
});

test('an interrupted wind-up or a step out of melee reach cancels the hit', () => {
  for (const interrupt of [true, false]) {
    const { ai, ghost, game, tick, hits } = duel('swordsman');
    tick();
    tick();
    assert.ok(ai.warning);
    if (interrupt) ghost.windup = 0;
    else game.player.x = 4;
    tick();
    tick();
    assert.equal(hits.length, 0);
    assert.equal(ai.warning, '');
  }
});

test('a Bus Captain ghost completes the route and rams on Smooth Turn', () => {
  const { ai, ghost, tick } = duel('bus_captain');
  for (let i = 0; i < 36; i++) {
    tick();
    if (ghost.chatText === 'Interchange ram') {
      assert.equal(ai.motion.id, 'smooth_turn');
      return;
    }
  }
  assert.fail('the ghost never used its three-stop passive');
});
