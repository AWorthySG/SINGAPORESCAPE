import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catchBlow, counterDamage, finishResponseTick, noteStep, perfectFinish, react, reactionCue } from '../src/game/battleTiming.js';
import { createBattleRecord } from '../src/game/battleRecord.js';

function fight() {
  const player = { alive: true, x: 4, y: 4, hp: 70 };
  const foe = { alive: true, target: player, attackCooldown: 1, x: 4, y: 5, name: 'Test', npcId: 'rat' };
  player.target = foe;
  const game = { player, playMs: 1000, tickAcc: 300, tickCount: 4, jobClass: 'samurai',
    hazards: [], bus: { emit() {} }, maxHp: () => 70, inventory: { slots: [] },
    msg() {}, combatMode: () => 'melee', stackBuffs: {} };
  return { game, player, foe };
}

test('a manual parry protects against one attacker and the counter needs another input', () => {
  const { game, foe } = fight();
  game.tickAcc = 39;
  assert.equal(react(game), false);
  game.tickAcc = 40;
  assert.equal(react(game), true);
  game.tickCount++;
  assert.equal(catchBlow(game, { ...foe }), false);
  assert.equal(catchBlow(game, foe), true);
  assert.equal(catchBlow(game, foe), false);
  assert.ok(foe.stunTicks > 0);
  assert.equal(counterDamage(game, foe, 10), 10);
  assert.equal(reactionCue(game).kind, 'counter');
  assert.equal(react(game), true);
  assert.equal(counterDamage(game, { ...foe }, 10), 10);
  assert.equal(counterDamage(game, foe, 10), 17);
  assert.equal(counterDamage(game, foe, 10), 10);
  assert.equal(react(game), false);
});

test('counter input and the empowered hit have independent deadlines', () => {
  for (const elapsed of [3499, 3500]) {
    const { game, foe } = fight();
    game.jobClass = 'sniper';
    assert.equal(react(game), true);
    game.tickCount++;
    assert.ok(catchBlow(game, foe));
    assert.equal(reactionCue(game).left, 2100);
    game.playMs += 2099;
    assert.ok(react(game));
    game.playMs += elapsed;
    assert.equal(counterDamage(game, foe, 100), elapsed < 3500 ? 160 : 100);
  }
});

test('only a deliberate step clear of the danger area earns the dodge reward', () => {
  const { game, player, foe } = fight();
  foe.attackCooldown = 5;
  game.hazards = [{ cx: 4, cy: 4, r: 1, fireTick: game.tickCount + 1, npc: foe }];
  noteStep(game);
  player.x++;
  game.tickCount++;
  finishResponseTick(game);
  assert.equal(game.stackBuffs.perfectDodge, undefined);
  game.hazards[0].fireTick++;
  noteStep(game);
  player.x++;
  game.tickCount++;
  finishResponseTick(game);
  assert.equal(game.stackBuffs.perfectDodge.crit, .15);
  assert.equal(game.stackBuffs.perfectDodge.until, game.tickCount + 5);
});

test('arena and background play cannot issue reactions or earn manual bonuses', () => {
  for (const key of ['arenaDuel', 'pvpScene', 'backgroundProgress']) {
    const { game } = fight();
    game[key] = true;
    assert.equal(react(game), false);
    perfectFinish(game, 'Example');
    assert.equal(game.stackBuffs.perfectFinish, undefined);
  }
});

test('the final ten seconds are detached from live actors and count actual life lost', () => {
  const { game, foe, player } = fight();
  const record = createBattleRecord(game);
  for (let i = 0; i < 65; i++) { record.sample(); game.playMs += 200; }
  record.hit(foe, 90, {}, false);
  player.hp = 0;
  player.lastHealthLost = 70;
  record.hit(player, 400, { attacker: foe, cause: 'ground', pattern: 'line', move: 'Line' }, true);
  record.finish();
  player.x = foe.y = 99;
  const r = record.latest;
  assert.equal(r.frames.at(-1).at - r.frames[0].at, 10000);
  assert.equal(r.frames.at(-1).x, 4);
  assert.equal(r.frames.at(-1).foe.y, 5);
  assert.equal(r.dealt, 90);
  assert.equal(r.taken, 70);
  assert.equal(r.lastHit.move, 'Line');
  assert.ok(r.tips.some(text => text.includes('sideways')));
});
