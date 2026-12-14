import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NPC } from '../src/game/npc.js';
import { NpcIndex } from '../src/game/npcindex.js';
import { LightPass } from '../src/render/lighting.js';

const monster = (x, y = 64) => new NPC('goblin', x, y, 0, {});

test('the camera reuses cells and preserves spawn order across steps and roster edits', () => {
  const a = monster(69), b = monster(52), c = monster(81), far = monster(102);
  const index = new NpcIndex([a, far, b, c]).sync();
  const view = (dx = 0) => index.sync().viewport(50 + dx, 52, 74 + dx, 74, 64, 64, 60);
  index.around(64, 64, 60);
  const simulation = index.candidateBox;
  const first = view();
  assert.deepEqual(first, [a, b]);
  a.x = 61;
  assert.equal(view(1), first, 'sub-cell pan and internal step preserve membership');
  c.x = 79;
  assert.deepEqual(view(), [a, b, c]);
  b.y = 47;
  assert.deepEqual(view(), [a, c]);
  const d = monster(60);
  index.roster.push(d);
  assert.deepEqual(view(), [a, c, d]);
  index.remove(new Set([a]));
  assert.deepEqual(view(), [c, d]);
  index.roster.reverse();
  assert.deepEqual(view(), [d, c]);
  assert.equal(index.candidateBox, simulation);
});

test('wide cameras retain the exact player radius even within a single boundary cell', () => {
  const edge = monster(124), outside = monster(125);
  const index = new NpcIndex([edge, outside]).sync();
  const view = px => index.viewport(0, 0, 140, 140, px, 64, 60);
  assert.deepEqual(view(64), [edge]);
  outside.x = 123;
  assert.deepEqual(view(64), [edge, outside]);
  assert.deepEqual(view(63), [outside]);
  assert.deepEqual(view(62), []);
});

test('shared lighting candidates keep offscreen boss spill and skip a second roster scan', () => {
  const pass = new LightPass();
  const game = { world: { objects: [] }, nearbyNpcs() { assert.fail('redundant lookup'); } };
  const boss = { alive: true, def: { boss: true, scale: 1.6, color: '#abcdef' },
    renderCenter: () => ({ x: -190, y: 80 }) };
  const lights = pass.gather(game, 0, 0, 320, 200, 0, null, [boss]);
  assert.equal(lights.length, 1);
  assert.equal(lights[0].actor, true);
  assert.deepEqual(lights[0].rgb, [171, 205, 239]);
  assert.equal(pass.gather(game, 0, 0, 320, 200, 0, null, []).length, 0);
});
