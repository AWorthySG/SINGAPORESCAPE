// Automated trips take the MRT. A long walk that started without the fare
// re-plans onto the train as soon as the player can pay for it.
import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game/game.js';
import { MRT_FARE } from '../src/data/transport.js';

const storage = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};

function freshGame() {
  globalThis.localStorage = storage();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  return game;
}

// A spot on open ground far from the start, so the walk is long.
function farTile(game) {
  const from = game.playerTile();
  const npc = game.npcs.filter((n) => n.attackable && !n.temporary)
    .sort((a, b) => Math.hypot(b.x - from.x, b.y - from.y) - Math.hypot(a.x - from.x, a.y - from.y))[0];
  return game._nearestFree(npc.x, npc.y);
}

test('an automated trip rides the MRT when the fare is there', () => {
  const game = freshGame();
  const tile = farTile(game);
  assert.ok(game.inventory.count('coins') >= MRT_FARE);
  const before = game.playerTile();
  assert.ok(game._autoRun(() => game.travelToTile(tile)));
  const after = game.playerTile();
  assert.ok(Math.max(Math.abs(after.x - before.x), Math.abs(after.y - before.y)) > 40, 'the trip hopped onto the train');
  assert.ok(game.player.path.length < 120, 'only the last stretch is walked');
});

test('an automated walk started without the fare switches to the MRT once it can pay', () => {
  const game = freshGame();
  const tile = farTile(game);
  const coins = game.inventory.count('coins');
  game.inventory.remove('coins', coins);
  assert.ok(game._autoRun(() => game.travelToTile(tile)));
  const walk = game.player.path.length;
  assert.ok(walk > 120, `a long walk with no fare (${walk} tiles)`);
  assert.equal(game.routeInfo()?.mrtReady, false);

  game.update(600);
  assert.ok(game.player.path.length >= walk - 3, 'still walking while it cannot pay');

  game.inventory.add('coins', coins);
  const before = game.playerTile();
  game.doTick();
  const after = game.playerTile();
  assert.ok(Math.max(Math.abs(after.x - before.x), Math.abs(after.y - before.y)) > 40, 'the walk became a train ride');
  assert.ok(game.player.path.length < walk / 2, 'the remaining walk is much shorter');
  assert.equal(game.inventory.count('coins'), coins - MRT_FARE, 'the fare was paid once');
});

test('a player-started walk is left as the player chose it', () => {
  const game = freshGame();
  const tile = farTile(game);
  const coins = game.inventory.count('coins');
  game.inventory.remove('coins', coins);
  assert.ok(game.travelToTile(tile));
  const walk = game.player.path.length;
  game.inventory.add('coins', coins);
  game.doTick();
  assert.ok(game.player.path.length >= walk - 3, 'no surprise train ride');
  assert.equal(game.inventory.count('coins'), coins);
});
