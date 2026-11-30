// The immersive HUD (ui/immersivehud.js): after a few quiet seconds of
// exploring the secondary HUD fades (.hud-calm on #game-root), and it comes
// back on a fight, a hit, low life, a window, an important message, a touch
// on the HUD or a key. Headless: a real Game, a fake clock, a stand-in root
// element and document; the CSS is checked as text.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { ImmersiveHud, CALM_AFTER_MS, hudCanCalm, shouldCalm, importantChat, wakesOnKey } from '../src/ui/immersivehud.js';
import { nextTip, markTipSeen, tipText } from '../src/ui/tips.js';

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
function fakeRoot() {
  const cls = new Set();
  return { cls, classList: { toggle: (c, on) => { if (on) cls.add(c); else cls.delete(c); }, contains: (c) => cls.has(c) } };
}
function rig(opts = {}) {
  const g = newGame();
  const clock = { t: 0 }, root = fakeRoot();
  if (g.story) { g.story.scene = null; g.story.queue = []; g.story.scenesOn = false; }   // (a story scene counts as a window)
  const ui = { game: g, modal: null, _touchLayout: { matches: !!opts.touch }, el: {} };
  const hud = new ImmersiveHud(ui, { now: () => clock.t, root });
  const wait = (ms) => { clock.t += ms; g.bus.emit('tick'); };
  return { g, ui, hud, root, clock, wait, calm: () => root.cls.has('hud-calm') };
}

test('the pure rules: calm only when allowed and quiet long enough', () => {
  assert.equal(hudCanCalm({}), true);
  for (const k of ['fighting', 'windowOpen', 'lowHp']) assert.equal(hudCanCalm({ [k]: true }), false, k);
  assert.equal(hudCanCalm({ on: false }), false, 'the switch');
  assert.equal(hudCanCalm({ alive: false }), false, 'dead: the HUD stays');
  assert.equal(shouldCalm({}, CALM_AFTER_MS - 1, 0), false);
  assert.equal(shouldCalm({}, CALM_AFTER_MS, 0), true);
  assert.ok(CALM_AFTER_MS >= 5000 && CALM_AFTER_MS <= 8000, 'about six seconds');
  assert.equal(importantChat({ text: 'Quest complete — X!', cls: 'level' }), true);
  assert.equal(importantChat({ text: 'A rare drop! Dragon scale.', cls: 'game' }), true);
  assert.equal(importantChat({ text: 'You pick up Bones.', cls: 'game' }), false);
  assert.equal(importantChat({ text: 'Golden hours: Woodcutting +50% XP for half a day.', cls: 'level' }), false, 'world news stays quiet');
  assert.equal(importantChat({ text: 'Quest started — Pest Control: slay 8 giant rats.', cls: 'system' }), true);
  assert.equal(wakesOnKey('m'), true);
  assert.equal(wakesOnKey('Escape'), true);
  for (const k of ['w', 'A', 'ArrowUp']) assert.equal(wakesOnKey(k), false, `walking (${k}) isn't reaching for the HUD`);
});

test('quiet exploring fades the HUD after about six seconds; a fight brings it straight back', () => {
  const { g, wait, calm, hud } = rig();
  wait(600);
  assert.equal(calm(), false);
  wait(CALM_AFTER_MS);
  assert.equal(calm(), true, 'faded');
  assert.equal(g.hudCalmed, true, 'the one-time tip may now show');
  // You attack (or are attacked): back at once, and it waits for quiet again.
  g._inCombat = () => true;
  wait(600);
  assert.equal(calm(), false, 'a fight wakes it');
  wait(CALM_AFTER_MS * 2);
  assert.equal(calm(), false, 'stays up all fight');
  g._inCombat = () => false;
  wait(600);
  assert.equal(calm(), false, 'the quiet clock starts when the fight ends');
  wait(CALM_AFTER_MS);
  assert.equal(calm(), true);
  assert.equal(hud.calm, true);
});

test('taking damage, low life, a window, an important message or a level-up wake it', () => {
  const { g, ui, wait, calm } = rig();
  const fade = () => { wait(CALM_AFTER_MS + 600); assert.equal(calm(), true); };
  fade();
  g.bus.emit('hit', { player: true, dmg: 1, maxHp: 100 });
  assert.equal(calm(), false, 'a hit on you');
  fade();
  g.bus.emit('hit', { player: false, dmg: 50, critX: 2 });
  assert.equal(calm(), true, 'your own crit is not a reason');
  g.player.hp = 1; g.bus.emit('hp');
  assert.equal(calm(), false, 'low life');
  wait(CALM_AFTER_MS * 2);
  assert.equal(calm(), false, 'and stays up while low');
  g.player.hp = g.maxHp();
  fade();
  ui.modal = { title: 'Bank' }; wait(600);
  assert.equal(calm(), false, 'a window');
  ui.modal = null;
  fade();
  g.msg('You pick up Bones.');
  assert.equal(calm(), true, 'ordinary chat stays quiet');
  g.msg('Quest complete — Island Provisions!', 'level');
  assert.equal(calm(), false, 'an important message');
  fade();
  g.skills.addXp('cooking', 2000);
  assert.equal(calm(), false, 'a level-up');
  fade();
  g.immersiveHud = false; wait(600);
  assert.equal(calm(), false, 'Settings > Immersive HUD: Off');
});

test('on a phone, the open menu sheet or log keeps it up (on a desktop they are always out)', () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const chat = { classList: { contains: (c) => c === 'collapsed' } };
  globalThis.document = { getElementById: (id) => (id === 'chatbox' ? chat : null) };
  try {
    const { ui, wait, calm } = rig({ touch: true });
    const sheet = new Set(['collapsed']);
    ui.el.sidepanel = { classList: { contains: (c) => sheet.has(c) } };
    wait(CALM_AFTER_MS + 600);
    assert.equal(calm(), true);
    sheet.delete('collapsed'); wait(600);
    assert.equal(calm(), false, 'the menu sheet is open');
    sheet.add('collapsed');
    ui._touchLayout.matches = false; sheet.delete('collapsed');
    wait(CALM_AFTER_MS + 600);
    assert.equal(calm(), true, 'a desktop side panel is always out');
  } finally {
    if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document;
  }
});

test('a tap on a faded button wakes the HUD and still reaches the button; the world and joystick do not wake it', () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const on = {};
  globalThis.document = { getElementById: () => null, addEventListener(t, fn, capture) { (on[t] ||= []).push({ fn, capture }); } };
  try {
    const { wait, calm } = rig();
    assert.ok(on.pointerdown?.every((l) => l.capture), 'listens in the capture phase, ahead of the button');
    const fire = (type, ev) => { for (const l of on[type] || []) l.fn(ev); };
    // An event that must not be stopped or cancelled: the button still does its job.
    const ev = (target, extra = {}) => ({ target, ...extra, preventDefault() { throw new Error('cancelled the tap'); }, stopPropagation() { throw new Error('stopped the tap'); }, stopImmediatePropagation() { throw new Error('stopped the tap'); } });
    const button = { id: 'quick-slot', closest: () => null };
    wait(CALM_AFTER_MS + 600);
    assert.equal(calm(), true);
    fire('pointerdown', ev({ id: 'game-canvas', closest: () => null }));
    assert.equal(calm(), true, 'tapping the world is playing');
    fire('pointerdown', ev({ id: '', closest: (s) => (s === '#joystick' ? {} : null) }));
    assert.equal(calm(), true, 'so is the joystick');
    fire('keydown', ev(null, { key: 'w' }));
    assert.equal(calm(), true, 'and walking with the keys');
    assert.doesNotThrow(() => fire('pointerdown', ev(button)));
    assert.equal(calm(), false, 'a faded button wakes it, and the tap goes on to the button');
    wait(CALM_AFTER_MS + 600);
    fire('keydown', ev(null, { key: 'm' }));
    assert.equal(calm(), false, 'any other key');
    wait(CALM_AFTER_MS + 600);
    fire('pointerover', ev({ id: 'quickbar', closest: (s) => (s === '#game-root' ? {} : null) }, { pointerType: 'mouse' }));
    assert.equal(calm(), false, 'pointing at it with a mouse');
  } finally {
    if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document;
  }
});

test('the CSS fades only the secondary HUD, and never blocks taps', () => {
  const css = readFileSync(new URL('../styles/hud-information.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]*\.hud-calm[^{}]*)\{([^}]*)\}/g)];
  assert.ok(rules.length > 0);
  const sel = rules.map((r) => r[1]).join(' '), body = rules.map((r) => r[2]).join(' ');
  for (const id of ['#quickbar', '#quest-tracker', '#chatbox', '#xp-hud', '#minimap-dock']) assert.ok(sel.includes(id), `${id} fades`);
  for (const id of ['#hp-bar', '#joystick', '#attack-btn', '#interact-btn', '#minimap-canvas', '#minimap-panel', '#boss-bar']) assert.ok(!sel.includes(id), `${id} stays`);
  assert.doesNotMatch(body, /pointer-events|display|visibility/, 'faded parts stay tappable');
  assert.match(css, /@keyframes hud-calm-fade \{ from \{ opacity: 1; \} to \{ opacity: var\(--hud-calm-op, \.2\); \} \}/);
});

test('the first fade shows a one-time tip on how to bring it back', () => {
  const g = newGame();
  g.tickCount = 10;
  g.cine.title = null;   // (tips wait for the arrival title card)
  markTipSeen(g, 'move');
  assert.notEqual(nextTip(g), 'calm');
  g.hudCalmed = true;
  assert.equal(nextTip(g), 'calm');
  markTipSeen(g, 'calm');
  assert.notEqual(nextTip(g), 'calm', 'once only');
  assert.match(tipText('calm', true), /Tap/);
  assert.match(tipText('calm', false), /Point at/);
});
