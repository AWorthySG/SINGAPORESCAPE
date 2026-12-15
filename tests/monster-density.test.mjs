import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getNpc } from '../src/data/npcs.js';
import { Game } from '../src/game/game.js';
import { reduceMonsterDensity } from '../src/game/monsterDensity.js';

const anchor = ({ npcId, x, y }) => `${npcId}:${x},${y}`;
const home = ({ npcId, spawnX: x, spawnY: y }) => anchor({ npcId, x, y });

function districtPair() {
  const world = { width: 160, height: 80, mapHeight: 80, idx: (x, y) => y * 160 + x,
    npcSpawns: [], zoneAt: x => ({ name: x < 80 ? 'West' : 'East' }) };
  const npcs = [];
  function add(npcId, x, y, opts = null) {
    world.npcSpawns.push({ npcId, x, y, opts, wander: 3 });
    npcs.push({ npcId, x, y, spawnX: x, spawnY: y, def: getNpc(npcId), _spawnOpts: opts, _overworld: true });
  }
  for (const offset of [0, 80]) {
    for (let i = 0; i < 63; i++) add('goblin', offset + 20 + i % 8, 20 + Math.floor(i / 8));
    add('goblin', offset + 65, 65);
  }
  return { game: { world, npcs }, add };
}

test('both districts lose a quarter of their monsters, starting with crowded packs', () => {
  const { game } = districtPair();
  game.npcs.reverse(); // Spawn records and the live roster need not be in the same order.
  reduceMonsterDensity(game);
  for (const x of [0, 80]) {
    const kept = game.npcs.filter(n => n.spawnX >= x && n.spawnX < x + 80);
    assert.equal(kept.length, 48);
    assert.ok(kept.some(n => n.spawnY === 65), 'isolated encounter kept');
  }
  const again = districtPair().game;
  reduceMonsterDensity(again);
  assert.deepEqual(game.world.npcSpawns, again.world.npcSpawns);
  assert.deepEqual(game.npcs.map(home), game.world.npcSpawns.map(anchor).reverse());
});

test('rare regional encounters, special spawns and townsfolk survive a dense pack', () => {
  const { game, add } = districtPair();
  const start = game.npcs.length;
  for (const x of [21, 101]) {
    add('rat', x, 19);
    add('rat', x + 1, 19);
    add('wildform_goblin', x + 2, 19);
    add('goblin', x + 3, 19, { statMul: .5 });
    add('shopkeeper', x + 4, 19);
    add('lion_of_light', x + 5, 19);
  }
  const protectedNpcs = game.npcs.slice(start);
  reduceMonsterDensity(game);
  for (const n of protectedNpcs) assert.ok(game.npcs.includes(n), home(n));
  assert.deepEqual(game.npcs.map(home), game.world.npcSpawns.map(anchor));
});

for (const layout of ['legacy', 'singapore']) test(`${layout} publishes the reduced overworld roster`, t => {
  const game = new Game({ layout, recordPlacements: true });
  const removed = game.worldPlacements.steps.monsterDensity.values[0];
  const ordinary = game.npcs.filter(n => n.def.attackable && !n.def.boss && !n.temporary);
  const before = ordinary.length + removed.length, fraction = removed.length / before;
  t.diagnostic(`${layout}: ${before} → ${ordinary.length} ordinary monsters, ${removed.length} removed (${(100 * fraction).toFixed(2)}%)`);
  assert.equal(new Set(removed).size, removed.length);
  assert.ok(fraction >= .24 && fraction <= .26);
  const live = game.npcs.filter(n => n.def.attackable && !n.temporary).map(home);
  const markers = game.world.npcSpawns.filter(s => getNpc(s.npcId).attackable).map(anchor);
  assert.deepEqual(live.sort(), markers.sort());
});
