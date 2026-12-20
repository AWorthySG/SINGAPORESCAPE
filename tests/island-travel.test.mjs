import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MRT_FARE, RAIL_STATIONS } from '../src/data/transport.js';
import { Game } from '../src/game/game.js';
import { Player } from '../src/game/player.js';
import { approachPlayer, islandRallies, travelToRally } from '../src/game/islandTravel.js';

test('meeting points are real, public stations and only an explicit ride spends the map fare', () => {
  const game = new Game({ layout: 'singapore' });
  game.chooseClass('rogue');
  const coins = () => game.inventory.count('coins');
  game.inventory.remove('coins', coins());
  const origin = game.playerTile();
  const stops = islandRallies(game);
  assert.deepEqual(stops[0], { id: 'kampong_glam', name: 'Kampong Glam' });
  const names = new Map(stops.map(s => [s.id, s.name]));
  assert.equal(names.size, stops.length);
  for (const { id, name } of RAIL_STATIONS) assert.equal(names.get(id), name);
  for (const id of names.keys()) assert.match(id, /^[a-z0-9_-]{1,48}$/);
  assert.equal(travelToRally(game, 'mayflower'), false, 'no free ride');
  game.inventory.add('coins', MRT_FARE * 2);
  for (const id of ['pulau_ubin', 'coney', 'southern_islands', 'unknown', '../map']) {
    assert.equal(names.has(id), false);
    assert.equal(travelToRally(game, id), false);
  }
  assert.deepEqual(game.playerTile(), origin);
  assert.equal(coins(), MRT_FARE * 2);
  assert.equal(travelToRally(game, 'ang_mo_kio'), true);
  const { x, y } = game.world.station('ang_mo_kio');
  assert.deepEqual(game.playerTile(), { x, y });
  assert.equal(game.stationsFound.has('ang_mo_kio'), true);
  assert.equal(travelToRally(game, 'ang_mo_kio'), false, 'already there');
  assert.equal(coins(), MRT_FARE);
});

function street() {
  const width = 42, height = 9;
  const world = {
    width, height, stations: [{ id: 'mayflower', name: 'Mayflower', x: 9, y: 4 }],
    inBounds: (x, y) => x >= 0 && x < width && y >= 0 && y < height,
    zoneAt: () => null, isBlocked: () => false,
  };
  return Object.assign(Object.create(Game.prototype), {
    player: new Player(2, 4), npcs: [], world, bus: { emit() {} },
    fightLevel: () => 1, hasNpcAttacker: () => false, hazardAt: () => false,
    mrtFromMap: () => assert.fail('unexpected MRT ride'),
    messages: [], msg(line) { this.messages.push(line); },
  });
}

test('a local walk takes a safe route, stops next to the snapshot and can be cancelled', () => {
  const game = street(), p = game.player;
  game.hazardAt = (x, y) => x === 5 && y === 4;
  const peer = { x: 9.8, y: 4.15 };
  assert.equal(approachPlayer(game, peer), true);
  assert.equal(game.cancelManualTravel(), true);
  assert.equal(p.action, null);
  assert.equal(p.path.length, 0);
  assert.equal(approachPlayer(game, peer), true);
  assert.equal(p.action.avoidTile(5, 4), true, 'the smoothing pass also avoids the hazard');
  assert.ok(p.path.every(({ x, y }) => !game.hazardAt(x, y)));
  peer.x = 24;
  p.update(10000);
  p.update(1);
  game.resolvePlayerAction();
  assert.equal(p.action, null);
  assert.equal(p.x, 9);
  assert.ok(Math.abs(p.y - 4) <= 1);
});

test('invalid positions, cliffs, water and restricted zones cannot start a walk', () => {
  const game = street(), w = game.world;
  for (const x of [null, '6', NaN, Infinity, -1, 34.01]) {
    assert.equal(approachPlayer(game, { x, y: 4 }), false);
  }
  const peer = { x: 7, y: 4 };
  w.cliffEdges = new Uint8Array(w.width * w.height);
  for (let y = 0; y < w.height; y++) w.cliffEdges[y * w.width + 6] = 1;
  assert.equal(approachPlayer(game, peer), false, 'cannot meet across the final cliff edge');
  w.cliffEdges = null;
  w.isBlocked = x => x === 5;
  assert.equal(approachPlayer(game, peer), false);
  w.isBlocked = () => false;
  w.zoneAt = x => x === 5 ? { wilderness: true } : null;
  assert.equal(approachPlayer(game, peer), false);
  assert.equal(game.player.action, null);
  assert.equal(game.player.path.length, 0);
});

test('meetups leave ongoing fights, jobs and journeys alone', () => {
  for (const state of [
    { hasNpcAttacker: () => true }, { casting: {} }, { playerRoot: 3 }, { pvpScene: {} },
    { autoBattle: true }, { _autoLife: { kind: 'gather' } }, { autoQuest: true },
    { trainingPlan: { active: true } }, { waves: { active: true } }, { arenaDuel: {} },
    { player: Object.assign(new Player(2, 4), { action: { type: 'mine' } }) },
    { player: Object.assign(new Player(2, 4), { path: [{ x: 3, y: 4 }] }) },
  ]) {
    const game = Object.assign(street(), state);
    const { action, path } = game.player;
    assert.equal(approachPlayer(game, { x: 8, y: 4 }), false);
    assert.equal(travelToRally(game, 'mayflower'), false);
    assert.equal(game.messages.length, 2);
    assert.equal(game.player.action, action);
    assert.equal(game.player.path, path);
  }
});
