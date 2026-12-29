// Auto battle's "Targets" setting and how its choices are saved.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { clearSave, saveGame } from '../src/game/save.js';
import { chebyshev } from '../src/core/utils.js';

function fakeStorage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }
function startGame() {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  for (const k of ['attack', 'strength', 'defence', 'hitpoints']) g.skills.xp[k] = 2e6;   // strong enough for any champion near town
  return g;
}

// A world NPC can point back to the entire game. Keep a strict identity
// check, but avoid printing that whole graph when two targets differ.
function assertTarget(game, expected, message = 'auto battle target') {
  const actual = game._autoPickTarget();
  const label = n => n == null ? String(n) : `${n.npcId} #${n.entityId} at ${n.x},${n.y}`;
  assert.ok(Object.is(actual, expected), `${message} — expected ${label(expected)}, got ${label(actual)}`);
}

function setup() {
  const g = startGame();
  // Two ordinary monsters near the player: one weak and close, one in range further off; and a champion further still.
  const p = g.player;
  const mobs = g.npcs.filter((n) => n.alive && n.attackable && !n.def.boss && !n.champion && !n.ally);
  const place = (n, dx) => { n.x = n.tx = n.homeX = p.x + dx; n.y = n.ty = n.homeY = p.y; n.target = null; return n; };
  const near = place(mobs[0], 2), mid = place(mobs[1], 5), champ = place(mobs[2], 8);
  champ.makeChampion(); champ.hp = champ.maxHp;
  for (const n of g.npcs) if (n !== near && n !== mid && n !== champ && chebyshev(n.x, n.y, p.x, p.y) < 30) n.alive = false;
  for (const n of [near, mid, champ]) n.target = null;
  g._autoChampionOk = () => true;
  return { g, near, mid, champ };
}

test('Nearest picks the closest monster, whatever its level', () => {
  const { g, near } = setup();
  g.autoCfg.priority = false;
  assertTarget(g, near);
});

test('Champions & bosses first goes for the champion, then the rest', () => {
  const { g, near, champ } = setup();
  g.autoCfg.priority = true;
  assertTarget(g, champ);
  champ.alive = false;
  assert.ok(g._autoPickTarget(), 'with no champion, ordinary monsters are fought');
});

test('Champions & bosses only fights nothing else unless attacked, and saves', () => {
  const { g, near, mid, champ } = setup();
  g.autoCfg.priority = 'only';
  g.autoCfg.champions = false;   // "only" overrides the Skip setting
  assertTarget(g, champ);
  champ.alive = false;
  assertTarget(g, null, 'ordinary monsters are left alone');
  mid.target = g.player;
  assertTarget(g, mid, 'one attacking you is still answered');
  saveGame(g);
  const again = new Game(); again.start();
  assert.equal(again.autoCfg.priority, 'only');
});

function normalFirstArena() {
  const g = startGame(), p = g.player;
  const normal = new NPC('goblin', p.x + 8, p.y);
  const champ = new NPC('macaque', p.x - 1, p.y);
  const boss = new NPC('toman_tyrant', p.x + 2, p.y);
  champ.makeChampion();
  g.npcs = [boss, champ, normal];
  g.pathCfg = () => ({ width: g.world.width, height: g.world.height, isBlocked: () => false });
  g._autoChampionOk = () => true;
  g._autoCanBeat = () => true;
  Object.assign(g.autoCfg, { priority: 'normal', champions: false, bosses: false });
  return { g, normal, champ, boss };
}

test('Normal monsters first takes the farther ordinary monster, then falls back to both kinds of elite', () => {
  const { g, normal, champ, boss } = normalFirstArena();
  assertTarget(g, normal);
  normal.alive = false;
  assertTarget(g, boss, 'a nearby eligible boss is fought even with the separate Bosses switch off');
  boss.alive = false;
  assertTarget(g, champ, 'a nearby eligible champion is fought even with the separate Champions switch off');
  champ.alive = false;
  assertTarget(g, null);
});

test('Normal monsters first can use an elite fallback when the route to ordinary monsters is blocked', () => {
  const { g, normal, boss } = normalFirstArena();
  const { x, y } = g.player;
  for (let dx = 9; dx <= 11; dx++) g.npcs.push(new NPC(normal.npcId, x + dx, y));
  // A wall across the test ground separates all four ordinary monsters from the player.
  g.pathCfg = () => ({ width: g.world.width, height: g.world.height,
    isBlocked: (px, py) => px === x + 3 || px < x - 3 || px > x + 12 || Math.abs(py - y) > 2 });
  assertTarget(g, boss, 'a blocked route is not enough to rule out the reachable elite');
});

test('Normal monsters first respects target filters and takes on an unsafe boss only in defence', () => {
  const { g, normal, champ, boss } = normalFirstArena();
  g.autoCfg.target = champ.npcId;
  assertTarget(g, champ, 'the chosen monster type narrows the hunt');
  g.autoCfg.target = null;
  g._autoCanBeat = () => false;
  champ.alive = false;
  normal.alive = false;
  assertTarget(g, null, 'the mode leaves a boss that is too strong alone');
  boss.target = g.player;
  assertTarget(g, boss, 'a boss already fighting you is still answered');
});

test('Normal monsters first and the separate elite switches survive a save', () => {
  const { g } = normalFirstArena();
  saveGame(g);
  const again = new Game(); again.start();
  assert.equal(again.autoCfg.priority, 'normal');
  assert.equal(again.autoCfg.bosses, false);
  assert.equal(again.autoCfg.champions, false);
});
