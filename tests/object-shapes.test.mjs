// Object shapes the per-frame code relies on (render/particle.js,
// game/gamefields.js, game/npc.js): every particle is one record shape, the
// Game declares the fields play adds later, NPCs start with their fade and
// carry fields as numbers, and NpcIndex.around() keeps roster order.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { GameFields } from '../src/game/gamefields.js';
import { NPC } from '../src/game/npc.js';
import { NpcIndex } from '../src/game/npcindex.js';
import { clearSave } from '../src/game/save.js';
import { Particle, particleFrom } from '../src/render/particle.js';
import { ImpactPool } from '../src/render/combatfx.js';
import { spawnBeatFx } from '../src/render/heroanim.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
const freshGame = (cls = 'swordsman') => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
};
const keysOf = (o) => Object.keys(o).join(',');

test('every particle spawner makes the one Particle record shape', () => {
  const g = freshGame();
  g.lowFx = false;
  g.particles.length = 0;
  const foe = g.nearbyNpcs().find((n) => n.def.attackable) || g.player;
  g.spawnHitSparks(foe, '#ffffff');
  g.spawnSparkle(g.player, '#ffd24a', 4);
  g.spawnPoof(100, 100, '#caa15a');
  g.spawnConfetti(100, 100, 6);
  spawnBeatFx(g, 'chips', 100, 100);
  spawnBeatFx(g, 'ore', 100, 100, '#999999');
  assert.ok(g.particles.length > 10);
  const shape = keysOf(new Particle());
  for (const p of g.particles) {
    assert.ok(p instanceof Particle, 'a Particle record');
    assert.equal(keysOf(p), shape, 'with every field, in one order');
  }
  // The extras each spawner sets still read as before.
  assert.ok(g.particles.some((p) => p.shape === 'confetti' && p.drag === 0.996 && p.maxLife === 1500));
  assert.ok(g.particles.some((p) => p.shape === 'leaf' && p._showAt === 0));
  assert.ok(g.particles.some((p) => p._impactSpark && p.add));
  assert.ok(g.particles.filter((p) => !p.shape).every((p) => p.rot === 0 && p.spin === 0 && p.sway === undefined));
});

test('spent particles are recycled with every field reset', () => {
  const pool = new ImpactPool();
  const leaf = particleFrom(pool, { x: 1, y: 2, vx: 0, vy: 0, g: 0, life: 10, maxLife: 20, size: 1, color: '#000', shape: 'leaf', rot: 1, spin: 0.1, sway: 2 });
  leaf._showAt = 50;
  pool.release(leaf);
  const dust = pool.mote(5, 6, 0.1, 0.2, 0, 30, 2, '#fff', false, 'dust_s');
  assert.equal(dust, leaf, 'the spare record is reused');
  assert.equal(dust.shape, undefined);
  assert.equal(dust.rot, 0);
  assert.equal(dust.spin, 0);
  assert.equal(dust.sway, undefined);
  assert.equal(dust._showAt, undefined);
  assert.equal(dust.maxLife, 30);
  assert.equal(dust._impactSpark, false);
  const spark = pool.spark(0, 0, 0, 0, 0, 5, 1, '#fff', true);
  assert.equal(spark._impactSpark, true);
  assert.notEqual(spark, dust);
});

test('the Game declares its runtime fields up front, without hiding a method', () => {
  const g = freshGame();
  const own = new Set(Object.keys(g));
  for (const k of ['_autoTop', '_crowd', 'deeds', 'warmth', '_lvlFxTick', 'interactTarget']) assert.ok(own.has(k), k);
  const declared = Object.keys(new GameFields());
  assert.ok(declared.length > 100);
  for (const k of declared) {
    assert.equal(k in Game.prototype, false, `${k} would hide Game.prototype.${k}`);
  }
  // Kept by returnWorld.js across a world handoff only when the Game owns them.
  for (const k of ['packSummary', 'backgroundEnabled', 'graphicsProfile', 'desktopDisplay']) assert.ok(!declared.includes(k), k);
});

test('NPC fades and carried numbers start as numbers that read as absent', () => {
  globalThis.localStorage = fakeStorage();
  const n = new NPC('chicken', 5, 5);
  for (const k of ['deathT', 'spawnT', 'castT', 'eliteXpPaid', 'swingAcc']) assert.equal(n[k], 0, k);
  assert.equal(n.mechOpeningDamage, 1);
  assert.equal(n.deathT > 0 || n.spawnT > 0 || n.castT > 0, false);
});

test('NpcIndex.around() lists its candidates in roster order', () => {
  globalThis.localStorage = fakeStorage();
  const npcs = [];
  for (let i = 0; i < 60; i++) npcs.push(new NPC('chicken', (i * 37) % 70, (i * 23) % 50));
  const index = new NpcIndex(npcs).sync();
  const list = index.around(30, 20, 40);
  assert.ok(list.length > 10);
  const at = new Map(npcs.map((n, i) => [n, i]));
  for (let i = 1; i < list.length; i++) assert.ok(at.get(list[i - 1]) < at.get(list[i]), 'ascending roster order');
});
