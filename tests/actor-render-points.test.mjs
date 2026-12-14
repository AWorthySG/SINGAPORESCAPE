import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { NPC } from '../src/game/npc.js';
import { elementTint } from '../src/render/worldlabels.js';

test('crowd render points are reusable without changing saved poses', () => {
  const n = new NPC('goblin', 2, 3, 0, {});
  const saved = n.renderCenter();
  const point = { x: -1, y: -1, lift: 42 };
  assert.equal(n.renderCenter(point), point);
  assert.equal(point.lift || 0, 0);
  assert.equal(point.x, saved.x);
  assert.equal(point.y, saved.y);
  n.moving = true; n.tx = 3; n.ty = 4; n.progress = 0.5;
  assert.equal(n.renderCenter(point), point);
  assert.equal(point.x, saved.x + TILE / 2);
  assert.equal(point.y, saved.y + TILE / 2);
  n._fallCenter = n.renderCenter();
  n.moving = false;
  assert.equal(n.renderCenter(point), n._fallCenter);
  n._offOn = true; n._offX = 4; n._offY = -1;
  assert.equal(n.renderOffset(point), point);
  assert.equal(point.x, 4);
  assert.equal(point.y, -1);
  assert.equal(n._fallCenter.x, saved.x + TILE / 2);
});

test('element tint scratch does not leak a previous monster’s status', () => {
  const game = { tickCount: 5 }, tint = {};
  const first = { ignite: { burns: [1] } };
  assert.equal(elementTint(game, first, 20, tint), tint);
  assert.deepEqual(tint, elementTint(game, first, 20));
  assert.equal(elementTint(game, {}, 20, tint), null);
  assert.equal(elementTint(game, { slowTicks: 3 }, 20, tint), tint);
  assert.deepEqual(tint, { col: '#7fd4ff', a: 0.34 });
});
