import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LIFE_STAGES } from '../src/data/lifeskills.js';
import { Game } from '../src/game/game.js';
import { drawWalkingRoute, walkingRoute } from '../src/render/maproute.js';

function recordCanvas() {
  const calls = [];
  const ctx = Object.fromEntries(['save', 'restore', 'beginPath', 'moveTo', 'lineTo', 'stroke', 'arc', 'fill', 'setLineDash']
    .map((name) => [name, (...args) => calls.push([name, ...args])]));
  return { calls, ctx };
}

test('the map draws the remaining route from the player’s sub-tile position in map coordinates', () => {
  const player = { x: 2, y: 3, fx: 2.25, fy: 3.5, alive: true, path: [{ x: 3, y: 4 }, { x: 4, y: 4 }, { x: 4, y: 5 }] };
  const { calls, ctx } = recordCanvas();
  const projectX = (x) => 10 + 4 * x;
  const projectY = (y) => 20 + 2 * y;
  assert.equal(walkingRoute(player), player.path);
  drawWalkingRoute(ctx, player, projectX, projectY);
  assert.deepEqual(calls.find(([name]) => name === 'moveTo'), ['moveTo', 19, 27]);
  assert.deepEqual(calls.filter(([name]) => name === 'lineTo').slice(0, 3), [
    ['lineTo', 22, 28], ['lineTo', 26, 28], ['lineTo', 26, 30],
  ]);
  assert.ok(calls.some(([name, x, y]) => name === 'arc' && x === 26 && y === 30), 'last waypoint is marked');
  assert.equal(player.path.length, 3, 'drawing does not consume the movement queue');

  player.path.shift();
  calls.length = 0;
  drawWalkingRoute(ctx, player, projectX, projectY);
  assert.deepEqual(calls.find(([name]) => name === 'lineTo'), ['lineTo', 26, 28]);
  assert.ok(!calls.some(([name, x, y]) => name === 'lineTo' && x === 22 && y === 28), 'walked tiles disappear');
});

test('standing, steering by hand, chasing a foe and dying hide the route', () => {
  const { calls, ctx } = recordCanvas();
  const project = (value) => value;
  for (const player of [
    { alive: true, path: [] },
    { alive: true, stick: { x: 1, y: 0 }, path: [{ x: 2, y: 3 }] },
    { alive: true, action: { type: 'attack' }, path: [{ x: 2, y: 3 }] },
    { alive: false, path: [{ x: 2, y: 3 }] },
  ]) {
    assert.equal(walkingRoute(player), null);
    drawWalkingRoute(ctx, player, project, project);
  }
  assert.deepEqual(calls, []);
});

test('map travel and quest Go show a live path that clears when stopped or reached', () => {
  const game = new Game();
  game.start();
  const { player, world } = game;
  const start = world.spawnPoint;
  const destination = world.authoredTile({ x: 58, y: 70 });
  assert.ok(game.travelToTile(destination, { label: 'Kampong Glam heritage walk' }));
  const route = walkingRoute(player);
  assert.ok(route?.length > 1);
  assert.deepEqual(route.at(-1), destination);
  const initialLength = route.length;
  game.update(600);
  assert.ok(walkingRoute(player)?.length < initialLength, 'the route shortens as the player walks');
  assert.ok(game.cancelManualTravel());
  assert.equal(walkingRoute(player), null);

  game._placePlayer(start.x, start.y);
  game.handleDialogueAction('lifeStart');
  game.quests.life_skills.stage = LIFE_STAGES.findIndex(({ need }) => need.item === 'raw_anchovy') + 1;
  assert.ok(game.questTravel('life_skills'));
  assert.equal(game.questGuide('life_skills').objId, 'sentosa_coast');
  assert.ok(walkingRoute(player)?.length, 'quest Go provides the walking leg');
  for (let i = 0; i < 500 && (walkingRoute(player) || player.action?.type !== 'fish'); i++) game.update(300);
  assert.equal(walkingRoute(player), null);
  const shore = player.action?.obj;
  assert.equal(shore?.objId, 'sentosa_coast');
  assert.ok(Math.max(Math.abs(player.x - shore.x), Math.abs(player.y - shore.y)) <= 1, 'the player reaches the quest shore');
});
