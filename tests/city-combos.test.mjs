import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASS_TECHNIQUE_SHORTCUT as T } from '../src/data/keyboard.js';
import { tactics } from '../src/game/jobs/city.js';
import { cityTips } from '../src/game/jobs/cityTips.js';

// Sample an opening at a chosen tick, without rolling combat damage. Looking
// at a skill must not advance a combo before the hit actually lands.
function opening(jobClass) {
  const job = tactics[jobClass];
  const game = {
    jobClass, player: { x: 0, y: 0, alive: true, hp: 100 }, maxHp: () => 100,
    tickCount: 0, bus: { emit() {} }, abilityCd: {}, nearbyNpcs: () => [],
  };
  const target = { x: 1, y: 0, alive: true, hp: 100, maxHp: 100 };
  const ctx = { game, target, s: {}, now: 0, points: 0, distance: 1 };
  const land = (key, spent = 0) => job.land({ ...ctx, key, spent });
  const preview = key => job.prepare({ ...ctx, key }, { dmgMul: 1 });
  return { ctx, game, job, land, preview };
}

test('every city job has a distinct play tip', () => {
  assert.deepEqual(Object.keys(cityTips).sort(), Object.keys(tactics).sort());
  assert.equal(new Set(Object.values(cityTips)).size, Object.keys(tactics).length);
});

test('a flash can set up a portrait or a shot of another foe, once', () => {
  const { ctx, land, preview } = opening('social_influencer');
  land('Z');
  assert.equal(preview(T).pierce, 12);
  ctx.target = { ...ctx.target };
  assert.equal(preview(T).pierce, undefined);
  assert.equal(preview('X').aoe, 2);
  land('X');
  assert.equal(ctx.s.viewers, 2);
  assert.equal(preview('X').dmgMul, 1);
});

test('a block matures savings early and the free withdrawal consumes the dividend', () => {
  const { ctx, game, job, land, preview } = opening('financial_advisor');
  land('X', 3);
  job.guard(ctx, 'diversify');
  assert.ok(preview('B').dmgMul > 1.45);
  game.player.hp = 45;
  job.activate({ ...ctx, key: T }, { healFrac: 0.12 });
  assert.equal(game.player.hp, 54);
  assert.equal(ctx.s.savings, 5);
  assert.equal(preview('B').dmgMul, 1.45);
});

test('a property offer follows the original buyer and ends after six ticks', () => {
  const { ctx, land, preview } = opening('property_agent');
  land('Z');
  land('X', 3);
  const buyer = ctx.target;
  ctx.target = { ...buyer };
  assert.equal(preview('B').dmgMul, 1);
  ctx.target = buyer;
  assert.equal(preview('B').dmgMul, 1.16);
  ctx.now = 6;
  assert.equal(preview('B').dmgMul, 1);
});

test('changing the order of tasks changes the meeting payoff', () => {
  const { land, preview } = opening('middle_manager');
  land('X', 3);
  land('Z');
  assert.equal(preview(T).aoe, 2);
  land(T);
  land('X', 3);
  land(T);
  assert.equal(preview('Z').pierce, 10);
});

test('a moving Pivot trades the Series A offer for one triple launch', () => {
  const { game, land, preview } = opening('startup_founder');
  land('X', 5);
  game.player.x++;
  land('C');
  assert.equal(preview('B').dmgMul, 1);
  assert.equal(preview(T).hits, 3);
  land(T);
  assert.equal(preview(T).hits, undefined);
});

test('a timely brace makes three reps enough to earn a rest', () => {
  const { ctx, job, land, preview } = opening('personal_trainer');
  job.guard(ctx, 'personal_trainer_technique');
  assert.ok(preview('X').burn > 0);
  land('X', 3);
  assert.equal(preview('B').hits, 2);
  assert.equal(preview('X').burn, undefined);
});

test('an exact table and an overfilled table reward different play', () => {
  const { game, job, ctx, land, preview } = opening('kopitiam_barista');
  land('X', 3);
  assert.equal(preview('B').dmgMul, 1.12);
  land('Z');
  assert.equal(preview('B').dmgMul, 1);
  game.player.hp = 50;
  job.activate({ ...ctx, key: 'C' });
  land('X', 5);
  assert.equal(game.player.hp, 52);
});

test('crossing the signal line protects on approach and empowers on retreat', () => {
  const { ctx, land, preview } = opening('mrt_controller');
  land('Z');
  ctx.distance = 3;
  assert.equal(preview('X').dmgMul, 1.15);
  land('X');
  land('Z');
  ctx.distance = 2;
  assert.equal(preview('B').guard, 3);
  ctx.now = 8;
  assert.equal(preview('B').guard, undefined);
});
