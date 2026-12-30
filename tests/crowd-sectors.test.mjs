import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NPC } from '../src/game/npc.js';
import { NpcIndex } from '../src/game/npcindex.js';
import { reserveApproach } from '../src/game/raidApproach.js';
import { findPath } from '../src/engine/pathfinding.js';
import { pillageTarget } from '../src/game/siege.js';

const foe = (x, y) => new NPC('goblin', x, y, 0, { aggressive: false });

test('one-tile raid queries preserve roster order across cells, moves and summons', () => {
  const left = foe(15, 16), same = foe(16, 16), other = foe(22, 20), ally = foe(16, 16);
  const visitor = { x: 16, y: 16, alive: true };
  ally.ally = true;
  const roster = [left, same, other, visitor, ally];
  const index = new NpcIndex(roster).sync();
  const at = () => index.sync().around(16, 16, 0, false, true);
  assert.deepEqual(at(), [same, visitor, ally]);
  left.x = 16; visitor.y = 30; ally.x = 17;
  assert.deepEqual(at(), [left, same]);
  index.roster.push(same);
  assert.deepEqual(at(), [left, same, same]);
});

test('occupancy reacts immediately to residents stepping, dying or being removed', () => {
  const a = foe(15, 15), b = foe(16, 15);
  const guest = { x: 16, y: 15, alive: true };
  const index = new NpcIndex([a, b, guest, a]).sync();
  assert.equal(index.livingAt(15, 15, n => n !== a), false);
  a.x = 16;
  assert.equal(index.livingAt(15, 15), false);
  assert.equal(index.livingAt(16, 15, n => n === a), true);
  b.alive = false;
  assert.equal(index.livingAt(16, 15, n => n !== a), true);
  guest.y = 18;
  assert.equal(index.livingAt(16, 15, n => n !== a), false);
  assert.equal(index.livingAt(16, 18), true);
  index.remove(new Set([a, guest]));
  assert.equal(index.sync().livingAt(16, 15), false);
});

test('nearby combat count excludes distant pursuers but keeps the global cap', () => {
  const player = { x: 14.7, y: 20 }, a = foe(75, 80), b = foe(76, 20);
  const index = new NpcIndex([a, b]).sync();
  a.target = b.target = player;
  assert.equal(index.attackerCount(player, false, 60), 1);
  assert.equal(index.attackerCount(player, true), 2);
  b.x = 75; a.temporary = true;
  assert.equal(index.attackerCount(player, false, 60), 2);
  assert.equal(index.attackerCount(player, true), 1);
  a.alive = false; b.target = null;
  assert.equal(index.attackerCount(player, false, 60), 0);
});

test('reserve approaches honour blocked streets, edges, corners and the exact 18-step boundary', () => {
  const width = 43, height = 11, grid = new Uint8Array(width * height), edges = grid.slice();
  const player = { x: 20, y: 4 };
  for (let y = 0; y < height; y++) grid[y * width + 11] = 1;
  grid[4 * width + 18] = grid[5 * width + 17] = 1;
  edges[6 * width + 21] = 8;
  edges[9 * width + 23] = 15;
  const cfg = { width, height, grid, edges, isBlocked: (x, y) => grid[y * width + x] === 1 };
  const canReach = reserveApproach(cfg, player);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (cfg.isBlocked(x, y)) continue;
    const path = findPath(cfg, { x, y }, player, { reachAdjacent: true, maxNodes: 2400 });
    assert.equal(canReach(x, y), path.length > 0 && path.length <= 18, [x, y].join(','));
  }
});

test('a raid volley keeps the first tied target and reads attack range once', () => {
  let calls = 0;
  const g = { player: { x: 10, y: 10 }, _autoSkip: new Map(), tickCount: 1,
    attackRange: () => { calls++; return 4; } };
  const targets = [foe(8, 10), foe(12, 10), foe(10, 3)];
  const raid = { pillage: true, priority: 1, watch: [], residents: [], targets };
  assert.equal(pillageTarget(g, raid, null, true), targets[0]);
  assert.equal(calls, 1);
  targets[0].hp = 0;
  assert.equal(pillageTarget(g, raid, null, true), targets[1]);
});
