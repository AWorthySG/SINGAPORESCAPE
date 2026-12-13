import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TICK_MS } from '../src/config.js';
import { ISLAND_LIFE, LANDINGS, LOOMS, STAGES } from '../src/data/islandlife.js';
import { SAILING_PRACTICE } from '../src/data/sailing.js';
import { PHOTO_WALKS } from '../src/data/photowalks.js';
import { islandAutoPlan, tickIslandAuto } from '../src/game/islandAuto.js';
import { restoreIslandLife } from '../src/game/islandlife.js';
import { islandRunXp, PHOTO_STOP_MS } from '../src/game/islandxp.js';

function practiceGame() {
  const fixtures = new Map(), blocked = new Set(), paid = [];
  const world = {
    authoredTile: ({ x, y }) => ({ x: x + 400, y: y + 200 }),
    objectAt: (x, y) => fixtures.get(x + ',' + y),
    isBlocked: (x, y) => blocked.has(x + ',' + y),
  };
  for (const [sites, objId] of [[Object.values(LANDINGS), 'sailing_landing'], [STAGES, 'busker_stage'], [LOOMS, 'batik_loom']]) {
    for (const site of sites) {
      const { x, y } = world.authoredTile(site);
      fixtures.set(x + ',' + y, { objId, x, y });
    }
  }
  const player = { x: 465, y: 254, alive: true, clearAction() { this.action = null; } };
  const game = {
    player, world, tickCount: 20, tickAcc: 0, autoGather: true, msg() {},
    skills: { level: () => 1, addXp(skill, xp) { paid.push({ skill, xp }); return xp; } },
    islandLife: restoreIslandLife({ daily: { day: '2026-12-13', claims: ['photo:market'] } }),
  };
  function begin(skill) {
    const plan = islandAutoPlan(game, skill);
    assert.ok(plan.target && !plan.blocked);
    const { x, y } = plan.target;
    Object.assign(player, { x, y });
    player.action = { type: 'islandpractice', obj: plan.target, skill, plan };
    tickIslandAuto(game, player.action);
    return player.action;
  }
  return { game, player, blocked, fixtures, paid, begin };
}

for (const { id: skill } of ISLAND_LIFE) {
  test(skill + ' repeats free site practice only after each full interval', () => {
    const { game, paid, begin } = practiceGame();
    const before = JSON.stringify(game.islandLife);
    const action = begin(skill);
    assert.ok(action.obj.x >= 400 && action.obj.y >= 200, 'uses the translated site');
    const ticks = Math.ceil(action.plan.paceMs / TICK_MS);
    for (let i = 1; i <= ticks * 2; i++) {
      game.tickCount++;
      tickIslandAuto(game, action);
      tickIslandAuto(game, action);
      assert.equal(paid.length, Math.floor(i / ticks));
    }
    const expected = islandRunXp(game, skill, action.plan.baseXp);
    assert.ok(expected > 0);
    for (const payment of paid) {
      assert.equal(payment.skill, skill);
      assert.ok(Math.abs(payment.xp - expected) < 1e-6, 'base practice XP without a quality or first-clear bonus');
    }
    assert.equal(JSON.stringify(game.islandLife), before, 'no daily claim, first clear, album entry or certificate');
    game.autoGather = false;
    tickIslandAuto(game, action);
    assert.equal(game.player.action, null);
  });
}

test('sailing drills require the charted passage throughout the exercise', () => {
  const { game, begin, paid } = practiceGame();
  const route = SAILING_PRACTICE.find((row) => row.id === 'changi_harbour');
  game.skills.level = () => route.level;
  assert.equal(islandAutoPlan(game, 'sailing').activity.id, 'changi_basics');
  game.islandLife.voyages.push(route.requires);
  const action = begin('sailing');
  assert.equal(action.plan.activity.id, route.id);
  game.islandLife.voyages.length = 0;
  game.tickCount += 100;
  tickIslandAuto(game, action);
  assert.equal(game.player.action, null);
  assert.equal(paid.length, 0);
});

test('photography picks a walkable spot near the subject and pays only one stop', () => {
  const { game, blocked, begin } = practiceGame();
  const walk = PHOTO_WALKS[0];
  for (const stop of walk.stops) {
    const { x, y } = game.world.authoredTile(stop);
    blocked.add(x + ',' + y);
  }
  const { plan, obj } = begin('photography');
  assert.ok(!game.world.isBlocked(obj.x, obj.y));
  assert.equal(plan.paceMs, PHOTO_STOP_MS);
  assert.equal(plan.baseXp, walk.xp / walk.stops.length);
});

test('an interrupted or stale drill cannot pay or clear a replacement action', () => {
  for (const interrupt of [
    ({ player }) => { player.x += 4; },
    ({ fixtures }) => fixtures.clear(),
    ({ game }) => { game.waves = { active: true }; },
    ({ game }) => { game.skills.level = () => 0; },
  ]) {
    const scene = practiceGame(), { game, player, paid, begin } = scene;
    const action = begin('music');
    interrupt(scene);
    game.tickCount += 100;
    tickIslandAuto(game, action);
    assert.equal(player.action, null);
    player.action = { type: 'walk' };
    tickIslandAuto(game, action);
    assert.equal(player.action.type, 'walk');
    assert.equal(paid.length, 0);
  }
});
