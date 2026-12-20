// A PvP match is fought on its own battleground scene (src/game/pvpScene.js,
// src/ui/pvpScene.js): while it is on the world is paused and safe, and the
// player comes back exactly where they left.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { Game } from '../src/game/game.js';
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NPC } from '../src/game/npc.js';
import { enterPvpScene, leavePvpScene } from '../src/game/pvpScene.js';
import { hasBackgroundWork } from '../src/game/background.js';
import { keyboardBlocked } from '../src/ui/keyboard.js';
import { openPvpScene, sceneTitle } from '../src/ui/pvpScene.js';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

afterEach(() => { delete globalThis.document; });

const fresh = () => {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass('hawker');
  return game;
};

// A goblin beside the player that will hit hard as soon as the world runs.
function brute(game) {
  const foe = new NPC('goblin', game.player.x + 1, game.player.y, 0, {});
  foe.hp = foe.maxHp = 1e6;
  foe.def = { ...foe.def, aggressive: true, maxHit: 3, attackSpeed: 2 };
  foe.target = game.player;
  game.npcs.push(foe);
  return foe;
}

function step(game, ticks) {
  for (let i = 0; i < ticks; i++) game.update(600);
}

test('the world runs, and a monster beside the player lands hits, without a match (control)', () => {
  const game = fresh();
  game.player.hp = game.player.maxHp = 10_000;
  brute(game);
  const tick = game.tickCount;
  step(game, 60);
  assert.ok(game.tickCount > tick, 'world ticks');
  assert.ok(game.player.hp < 10_000, 'the goblin hit the player');
});

test('entering the scene pauses the world: no ticks, no hits, no timers, no background work', () => {
  const game = fresh();
  game.player.hp = game.player.maxHp = 10_000;
  const foe = brute(game);
  game.backgroundEnabled = true;
  assert.equal(hasBackgroundWork(game), true, 'background replay would normally run');
  game.blessedMs = 50_000;   // a timed buff
  const before = { x: game.player.x, y: game.player.y, tick: game.tickCount, playMs: game.playMs, hp: game.player.hp,
    foe: { x: foe.x, y: foe.y } };
  const events = [];
  game.bus.on('pvpscene', (on) => events.push(on));
  const scene = enterPvpScene(game, { practice: true, format: '2v2' });
  assert.equal(game.pvpScene, scene);
  assert.deepEqual(scene.left, { x: before.x, y: before.y, hp: before.hp, alive: true });
  assert.equal(enterPvpScene(game), scene, 'entering twice keeps the one scene');
  assert.equal(hasBackgroundWork(game), false, 'no away replay while the match is on');
  assert.equal(keyboardBlocked({}, game), true, 'world shortcuts are blocked');
  step(game, 200);
  assert.equal(game.tickCount, before.tick, 'no world ticks');
  assert.equal(game.playMs, before.playMs, 'play time stands still');
  assert.equal(game.player.hp, before.hp, 'nothing can hit the player');
  assert.equal(game.blessedMs, 50_000, 'buff timers do not run down');
  assert.deepEqual({ x: foe.x, y: foe.y }, before.foe, 'monsters stay put');
  const left = leavePvpScene(game);
  assert.equal(left, scene);
  assert.equal(game.pvpScene, null);
  assert.equal(leavePvpScene(game), null, 'leaving twice is harmless');
  assert.deepEqual(events, [true, false]);
  assert.deepEqual({ x: game.player.x, y: game.player.y, hp: game.player.hp }, { x: before.x, y: before.y, hp: before.hp });
  assert.equal(keyboardBlocked({}, game), false);
  assert.equal(hasBackgroundWork(game), true);
  step(game, 5);
  assert.ok(game.tickCount > before.tick, 'the world runs again afterwards');
  assert.ok(game.blessedMs < 50_000, 'and its timers with it');
});

test('leaving puts the player back on the tile they left, and lets go of held input', () => {
  const game = fresh();
  const at = { x: game.player.x, y: game.player.y };
  game.attackHeld = true;
  game.player.stick = { x: 1, y: 0 };
  enterPvpScene(game, {});
  assert.equal(game.attackHeld, false);
  assert.equal(game.player.stick, null);
  game.player.x += 3;   // something outside the tick nudged the player
  leavePvpScene(game);
  assert.deepEqual({ x: game.player.x, y: game.player.y }, at);
});

test('the scene toggles the HUD flag and the world together (headless DOM)', () => {
  const classes = new Set();
  const root = { isConnected: true, classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)), contains: (c) => classes.has(c) } };
  globalThis.document = { getElementById: (id) => (id === 'game-root' ? root : null) };
  const game = fresh();
  let awake = 0;
  const ui = { game, noteActivity: () => awake++ };
  const scene = openPvpScene(ui, { practice: true, format: 'ffa4' });
  assert.equal(ui.pvpScene, scene);
  assert.ok(game.pvpScene, 'the world is paused');
  assert.ok(classes.has('pvp-scene'), '#game-root.pvp-scene hides the world HUD');
  assert.equal(openPvpScene(ui, {}), scene, 'one scene at a time');
  scene.awake();
  assert.equal(awake, 1, 'a running match keeps the page awake');
  let after = 0;
  scene.close(() => after++);
  assert.equal(after, 1);
  assert.equal(game.pvpScene, null, 'the world runs again');
  assert.equal(classes.has('pvp-scene'), false, 'the world HUD is back');
  assert.equal(ui.pvpScene, null);
  scene.close(() => after++);
  assert.equal(after, 1, 'closing twice runs nothing');
});

test('the travel card names the map and the match', () => {
  assert.deepEqual(sceneTitle({ practice: true, format: '2v2', map: 'battleground' }), { place: 'Kampong Glam estate', line: 'Practice · 2 vs 2' });
  assert.deepEqual(sceneTitle({ format: '1v1', map: 'court' }), { place: 'Waterfront green', line: 'Live · 1 vs 1' });
});

test('the scene sheet is linked and hides the world and its HUD under the flag', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('styles/pvp-scene.css') > html.indexOf('styles/live-board.css'), 'loads after the board sheet');
  const css = read('styles/pvp-scene.css');
  assert.match(css, /#game-root\.pvp-scene > :not\(#pvp-scene\) \{ visibility: hidden; \}/);
  // The board's controls keep their look on the scene as in the window.
  const board = read('styles/live-board.css');
  assert.match(board, /#game-root :is\(#modal-body, #pvp-scene\) \.lb-skill \{/);
  assert.match(board, /#game-root :is\(#modal-body, #pvp-scene\) \.lb-foot button \{/);
});

test('main.js stops updating and drawing the world during a match', () => {
  const main = read('src/main.js');
  assert.match(main, /if \(game\.pvpScene\) \{ lastUpdate = lastWorldAt = null; return; \}/);
  assert.match(main, /game\.story\.scene\?\.paused \|\| game\.pvpScene\) return false;/);
  assert.match(main, /game\.bus\.on\('pvpscene'/);
});

test('the lobby moves a starting match to the scene and comes back to the lobby or the world', () => {
  const lobby = read('src/ui/liveLobby.js');
  assert.match(lobby, /stage = scene\.open\(\{ practice, format: room\.format \|\| picks\.format/);
  assert.match(lobby, /scene\.closeWindow\?\.\(\)/);
  assert.match(lobby, /leaving\.close\(\(\) => scene\.back\(text\)\)/);
  assert.match(lobby, /button\('Return to the world', home, true\)/);
  const arena = read('src/ui/arenaui.js');
  assert.match(arena, /open: \(info\) => openPvpScene\(ui, info\)/);
  assert.match(arena, /back: \(text\) => openArena\(ui, lobbyTab, text, picks\)/);
});
