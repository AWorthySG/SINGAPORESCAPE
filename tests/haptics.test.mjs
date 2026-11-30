// Vibration on the big moments (ui/haptics.js): which bus event buzzes which
// pattern, the rate limit, the Settings switch, and a silent no-op where the
// browser can't vibrate (iPhone Safari, headless). A fake navigator and clock.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { saveGame, clearSave, snapshot } from '../src/game/save.js';
import { SAVE_KEY } from '../src/config.js';
import { Haptics, hapticFor, vibrator, HAPTIC_PATTERNS, HAPTIC_GAP_MS } from '../src/ui/haptics.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}
function fakeNav() { const buzzes = []; return { buzzes, vibrate(p) { buzzes.push(p); return true; } }; }
function rig(g = { bus: null }) {
  const nav = fakeNav(); const clock = { t: 1000 };
  const h = new Haptics(g, { nav, now: () => clock.t });
  return { h, nav, clock };
}

test('each moment maps to its own pattern', () => {
  assert.equal(hapticFor('hit', { player: false, dmg: 30, critX: 2 }), 'crit', 'a crit you land');
  assert.equal(hapticFor('hit', { player: false, dmg: 30, critX: 0 }), null, 'a plain hit of yours is quiet');
  assert.equal(hapticFor('hit', { player: true, dmg: 21, maxHp: 100 }), 'hurt', 'a hit over a fifth of your life');
  assert.equal(hapticFor('hit', { player: true, dmg: 19, maxHp: 100 }), null, 'a small hit on you is quiet');
  assert.equal(hapticFor('kill', { boss: true }), 'kill');
  assert.equal(hapticFor('kill', { champion: true }), 'kill');
  assert.equal(hapticFor('kill', { boss: false, champion: false }), null, 'an ordinary kill is quiet');
  assert.equal(hapticFor('levelup', { skill: 'attack', level: 5 }), 'levelup');
  assert.equal(hapticFor('chat', { text: 'Quest complete — Pest Control! 600 coins.', cls: 'level' }), 'quest');
  assert.equal(hapticFor('chat', { text: 'You pick up Bones.', cls: 'game' }), null);
  assert.equal(hapticFor('sfx', 'hurt:heavy'), 'slam', 'a boss slam / signature move thumps');
  assert.equal(hapticFor('sfx', 'hurt:melee'), null);
  // Patterns get stronger with the moment: the thump is the longest single pulse.
  assert.ok(HAPTIC_PATTERNS.slam[0] > HAPTIC_PATTERNS.hurt && HAPTIC_PATTERNS.hurt > HAPTIC_PATTERNS.crit);
  assert.equal(HAPTIC_PATTERNS.kill.length, 3, 'two pulses and the gap between');
});

test('rate limit: one buzz per 250ms, though a stronger one may cut in', () => {
  const { h, nav, clock } = rig({ vibration: true });
  assert.equal(h.play('crit'), true);
  clock.t += 100;
  assert.equal(h.play('crit'), false, 'too soon');
  assert.equal(h.play('slam'), true, 'a heavy thump cuts in on a light tick');
  clock.t += 100;
  assert.equal(h.play('hurt'), false, 'nothing weaker straight after');
  clock.t += HAPTIC_GAP_MS;
  assert.equal(h.play('hurt'), true, 'after the gap');
  assert.deepEqual(nav.buzzes, [HAPTIC_PATTERNS.crit, HAPTIC_PATTERNS.slam, HAPTIC_PATTERNS.hurt]);
});

test('busy auto battle drops the small ones; the switch turns it all off', () => {
  const g = { vibration: true, autoBattle: true };
  const { h, nav, clock } = rig(g);
  assert.equal(h.play('crit'), false, 'no crit ticks during auto battle');
  assert.equal(h.play('kill'), true, 'a boss kill still buzzes');
  clock.t += 1000;
  g.vibration = false;
  assert.equal(h.play('levelup'), false, 'Vibration: Off');
  assert.equal(nav.buzzes.length, 1);
});

test('no navigator.vibrate (iPhone, headless) or a throwing one: silently nothing', () => {
  assert.equal(vibrator({}), null);
  assert.equal(vibrator(null), null);
  const quiet = new Haptics({ vibration: true }, { nav: {} });
  assert.equal(quiet.supported, false);
  assert.equal(quiet.play('slam'), false);
  const cross = new Haptics({ vibration: true }, { nav: { vibrate() { throw new Error('blocked'); } } });
  assert.equal(cross.play('slam'), false, 'a browser that throws is caught');
  // The default (headless node: no navigator.vibrate) builds and plays without a fuss.
  const plain = new Haptics({ vibration: true });
  assert.doesNotThrow(() => plain.play('quest'));
});

test('in a real game: crits, big hits, heavy blows, boss kills, level-ups and quests buzz', () => {
  const g = newGame();
  const { h, nav, clock } = rig(g);
  h.attach();
  const last = () => nav.buzzes[nav.buzzes.length - 1];
  const step = () => { clock.t += 1000; };
  const npc = g.npcs.find((n) => n.def.attackable && !n.def.boss);
  npc.hp = npc.maxHp = 1e6;
  g.addHitsplat(npc, 50, { critX: 2 });
  assert.equal(last(), HAPTIC_PATTERNS.crit, 'your crit');
  step();
  const n = nav.buzzes.length;
  g.addHitsplat(npc, 50, {});
  g.addHitsplat(g.player, 1, {});
  assert.equal(nav.buzzes.length, n, 'plain hits and scratches stay quiet');
  g.addHitsplat(g.player, Math.ceil(g.maxHp() * 0.25), {});
  assert.equal(last(), HAPTIC_PATTERNS.hurt, 'a big hit on you');
  step();
  g.player.autoRetaliate = false;
  g.player.hp = g.maxHp();
  g.resolveNpcAttack(npc, { heavy: true });
  assert.equal(last(), HAPTIC_PATTERNS.slam, 'a heavy blow thumps');
  step();
  const boss = g.npcs.find((x) => x.def.boss);
  g.killNpc(boss);
  assert.equal(last(), HAPTIC_PATTERNS.kill, 'a boss falls');
  step();
  g.skills.addXp('cooking', 2000);
  assert.equal(last(), HAPTIC_PATTERNS.levelup, 'a level-up');
  step();
  g.msg('Quest complete — Island Provisions! Coins, Cooking and Fishing XP.', 'level');
  assert.equal(last(), HAPTIC_PATTERNS.quest, 'a finished quest');
});

test('Settings > Vibration and Immersive HUD: on by default and for older saves, kept across a reload', () => {
  const g = newGame();
  assert.equal(g.vibration, true);
  assert.equal(g.immersiveHud, true);
  g.vibration = false; g.immersiveHud = false;
  saveGame(g);
  const again = new Game(); again.start();
  assert.equal(again.vibration, false);
  assert.equal(again.immersiveHud, false);
  // A save from before the switches existed: both on (the owner wants them on).
  const data = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete data.settings.vibration; delete data.settings.immersiveHud;
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  const old = new Game(); old.start();
  assert.equal(old.vibration, true);
  assert.equal(old.immersiveHud, true);
  assert.equal(snapshot(old).settings.vibration, true);
});
