// The boss-only effect pictures (~2 MB) are not fetched at boot: they start
// loading once a boss is near, makes its entrance, or has marked the ground.
import { test } from 'node:test';
import assert from 'node:assert/strict';

// A stand-in Image that records what was asked for (set before fxart.js loads).
const asked = [];
globalThis.Image = class { set src(v) { asked.push(v); this._src = v; } get src() { return this._src; } };
const fx = await import('../src/render/fxart.js');
const { Game } = await import('../src/game/game.js');

test('boot preloading leaves the boss effects for later; preloadBossFx fetches them once', () => {
  const boss = fx.bossFxArt();
  assert.ok(boss.length >= 20);
  for (const k of boss) assert.ok(fx.fxArt().has(k), `${k} is a real fx file`);
  assert.ok(boss.includes('fx-hazard-quake') && boss.includes('fx-cast-glow_full') && boss.includes('fx-heal-pulse'));
  fx.preloadFx();
  const file = (k) => `assets/fx/${k}.webp`;
  for (const k of boss) assert.ok(!asked.includes(file(k)), `${k} not fetched at boot`);
  // The firework bursts wait for their first show (festivalfx.js loads them).
  for (const k of fx.FIREWORK_ART) assert.ok(fx.fxArt().has(k) && !asked.includes(file(k)), `${k} not fetched at boot`);
  assert.ok(asked.includes(file('critter-butterfly')), 'everything else still preloads');
  assert.equal(asked.length, fx.fxArt().size - boss.length - fx.FIREWORK_ART.length);
  assert.equal(fx.bossFxAsked(), false);
  assert.equal(fx.preloadBossFx(), true);
  for (const k of boss) assert.ok(asked.includes(file(k)), `${k} fetched once a boss is near`);
  const n = asked.length;
  assert.equal(fx.preloadBossFx(), false);
  assert.equal(asked.length, n, 'only once');
  assert.equal(fx.bossFxAsked(), true);
});

test('bossFxDue: a boss within range, a boss entrance, or warnings on the ground', () => {
  const player = { x: 100, y: 100 };
  const npc = (dx, def = { boss: true }, extra = {}) => ({ x: 100 + dx, y: 100, alive: true, def, ...extra });
  const g = (npcs, more = {}) => ({ player, npcs, hazards: [], cine: {}, ...more });
  assert.equal(fx.bossFxDue(g([])), false);
  assert.equal(fx.bossFxDue(g([npc(5, { boss: false })])), false, 'an ordinary monster');
  assert.equal(fx.bossFxDue(g([npc(fx.BOSS_FX_RANGE + 1)])), false, 'a boss too far away');
  assert.equal(fx.bossFxDue(g([npc(fx.BOSS_FX_RANGE)])), true, 'a boss in range');
  assert.equal(fx.bossFxDue(g([npc(3, { boss: true }, { alive: false })])), false, 'a dead boss');
  assert.equal(fx.bossFxDue(g([npc(3, {}, { worldBoss: true })])), true, 'a world boss');
  assert.equal(fx.bossFxDue(g([], { hazards: [{}] })), true, 'warnings on the ground');
  assert.equal(fx.bossFxDue(g([], { cine: { intro: { t: 0 } } })), true, 'a boss entrance');
  // Uses the game's own nearby list when it has one.
  assert.equal(fx.bossFxDue(g([], { nearbyNpcs: () => [npc(2)] })), true);
});

test('a real game: not due in the starting town, due beside a boss', () => {
  const game = new Game({ layout: 'singapore' });
  game.start();
  assert.equal(fx.bossFxDue(game), false, 'nothing to load at the start');
  const boss = game.npcs.find((n) => n.alive && n.def.boss);
  assert.ok(boss, 'the world has a boss');
  game.player.x = boss.x + 3; game.player.y = boss.y;
  assert.equal(fx.bossFxDue(game), true);
});
