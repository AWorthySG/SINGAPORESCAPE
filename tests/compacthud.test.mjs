// The compact HUD (src/ui/compacthud.js and styles/compact.css): the rules
// that decide what folds away are pure and checked here; the stylesheet is
// checked as text (no browser in the tests).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { autoHudActivity, autoPauseAction, runAutoPauseAction, lootExcerpt, lifeCardText, CompactHud, LOOT_PEEK_MS } from '../src/ui/compacthud.js';

const css = readFileSync(new URL('../styles/compact.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('the Auto button shows the current job when several modes are enabled', () => {
  const statuses = { battle: 'Fighting Slime', gather: 'Chopping oak', quest: 'A First Day in Kampong Glam' };
  assert.deepEqual(autoHudActivity({}), { mode: null, text: 'Auto' });
  assert.deepEqual(autoHudActivity({ grave: true }), { mode: null, text: 'Auto · Grave' });
  const all = { battle: true, gather: true, quest: true, statuses };
  assert.deepEqual(autoHudActivity({ ...all, gathering: true }), { mode: 'gather', text: 'Chopping oak' });
  assert.deepEqual(autoHudActivity({ ...all, gathering: true, fighting: true }), { mode: 'battle', text: 'Fighting Slime' });
  assert.deepEqual(autoHudActivity(all), { mode: 'quest', text: statuses.quest });
  assert.deepEqual(autoHudActivity({ gather: true, statuses: { gather: 'Need an axe' } }), { mode: 'gather', text: 'Need an axe' });
});

test('Auto surfaces actionable pauses before idle or self-resolving status', () => {
  const ward = { code: 'wards', message: 'Waiting for a protection ward', short: 'Need a ward', item: 'upgrade_ward' };
  const restock = { code: 'depleted', message: 'Waiting for the rock to replenish' };
  const full = { code: 'capacity', message: 'Pack full' };
  const state = { battle: true, gather: true, quest: true, statuses: { battle: 'Fighting Slime' } };
  assert.deepEqual(autoHudActivity({ ...state, pauses: { gather: restock, refine: ward } }), { mode: 'refine', text: 'Need a ward', pause: ward });
  assert.deepEqual(autoHudActivity({ ...state, pauses: { gather: full, refine: ward } }), { mode: 'gather', text: 'Pack full', pause: full });
  assert.deepEqual(autoHudActivity({ ...state, fighting: true, pauses: { gather: full } }), { mode: 'battle', text: 'Fighting Slime' });
  assert.deepEqual(autoPauseAction(ward), { kind: 'item', id: 'upgrade_ward', label: 'Find wards' });
  assert.deepEqual(autoPauseAction({ code: 'tool', tool: 'pickaxe', toolName: 'pickaxe' }), { kind: 'item', id: 'bronze_pickaxe', label: 'Find tool' });
  assert.equal(autoPauseAction(restock), null);

  const calls = [];
  const ui = { game: { goToNearest: (...args) => { calls.push(args); return true; } }, _closeAutoMenu: (focus) => calls.push(focus) };
  runAutoPauseAction(ui, autoPauseAction(full));
  assert.deepEqual(calls, [[['bank_booth'], null, { safe: true }], true]);
});

test('the folded Auto button keeps a short label and exposes the full activity to assistive technology', () => {
  const caption = { textContent: 'Auto' };
  const icon = { dataset: { autoMode: 'gather' }, hidden: true };
  const attributes = {};
  const button = {
    querySelector: () => caption,
    querySelectorAll: () => [icon],
    setAttribute(name, value) { attributes[name] = value; },
    classList: { toggle() {} },
  };
  const elements = { 'game-root': { classList: { toggle() {} } }, 'auto-menu-btn': button };
  const game = { bus: { on() {} }, autoGather: true, play: { grave: {} } };
  const hud = new CompactHud({ game, _autoStatuses: { gather: 'Chopping oak' } });
  globalThis.document = { getElementById: (id) => elements[id] };
  try {
    hud.tick();
    assert.equal(caption.textContent, 'Gather');
    assert.equal(icon.hidden, false);
    assert.match(attributes['aria-label'], /Chopping oak.*Gravestone waiting/);
    hud.ui._autoPauses = { gather: { code: 'capacity', message: 'Pack full' } };
    hud.tick();
    assert.equal(caption.textContent, 'Paused');
    assert.match(attributes['aria-label'], /Auto Gather · Pack full/);
    hud.ui._autoPauses = null;
    game.autoGather = false;
    hud.tick();
    assert.equal(caption.textContent, 'Grave');
    assert.equal(icon.hidden, true);
  } finally {
    delete globalThis.document;
  }
});

test('the activity card\'s pills show each Auto mode and toggle it with one tap', () => {
  const pills = ['battle', 'gather', 'quest'].map((auto) => {
    const attrs = {}, classes = new Set();
    return { dataset: { auto }, attrs, classes, getAttribute: (n) => attrs[n] ?? null, setAttribute: (n, v) => { attrs[n] = v; },
      classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) } };
  });
  let click;
  const seg = { querySelectorAll: () => pills, addEventListener: (ev, fn) => { if (ev === 'click') click = fn; } };
  const toggled = [];
  const game = { bus: { on() {} }, autoBattle: true, autoGather: true, autoQuest: false,
    toggleAutoBattle: () => toggled.push('battle'), toggleAutoGather: () => toggled.push('gather'), toggleAutoQuest: () => toggled.push('quest') };
  const hud = new CompactHud({ game, _autoStatuses: { battle: 'Fighting Slime', gather: 'Pack full' }, _autoPauses: { gather: { code: 'capacity', message: 'Pack full' } } });
  const elements = { 'game-root': { classList: { toggle() {} } }, 'auto-seg': seg };
  globalThis.document = { getElementById: (id) => elements[id] };
  try {
    hud.tick();
    assert.equal(pills[0].attrs['aria-pressed'], 'true');
    assert.ok(pills[0].classes.has('on') && !pills[0].classes.has('paused'));
    assert.equal(pills[0].attrs.title, 'Auto Battle (T) · Fighting Slime');
    assert.ok(pills[1].classes.has('paused'), 'a paused mode shows it');
    assert.equal(pills[2].attrs['aria-pressed'], 'false');
    assert.equal(pills[2].attrs.title, 'Auto Quest (U) · Off');
    click({ target: { closest: () => pills[2] } });
    click({ target: { closest: () => null } });
    assert.deepEqual(toggled, ['quest'], 'a tap toggles that mode, as its switch in the menu does');
  } finally {
    delete globalThis.document;
  }
  const bar = html.slice(html.indexOf('<div id="ability-bar">'), html.indexOf('class="auto-row"'));
  assert.deepEqual([...bar.matchAll(/data-auto="(\w+)"/g)].map((m) => m[1]), ['battle', 'gather', 'quest'], 'the pills sit by the Auto button');
});

test('the folded log previews pickups and named drops', () => {
  assert.equal(lootExcerpt('You loot: 2 x Copper ore.', 'game'), 'Loot · 2 x Copper ore');
  assert.equal(lootExcerpt('You pick up a Rusty sword.', 'game'), 'Loot · a Rusty sword');
  assert.equal(lootExcerpt('Signature drop! Crown (for Guardian)', 'level'), 'Signature drop! Crown (for Guardian)');
  assert.equal(lootExcerpt('You deal 14 damage.', 'combat'), '');
  assert.equal(lootExcerpt('Talk to Auntie Mei.', 'system'), '');
  assert.equal(lootExcerpt(null), '');
});

test('the open and folded area captions both live with the minimap', () => {
  assert.match(html, /id="minimap-panel"[^>]*>\s*<div id="region-label"/);
  assert.match(html, /id="minimap-dock"[^>]*>\s*<div id="minimap-region"/);
});

test('routine loot is grouped without overriding a named drop or opening the log', () => {
  const handlers = {};
  const classes = new Set(['collapsed']);
  const root = { classList: { toggle() {} } };
  const chat = { classList: { toggle: (name) => classes.add(name) } };
  const peek = {};
  const elements = { 'game-root': root, chatbox: chat, 'chat-head': { querySelector: () => ({ after() {} }) } };
  const game = { bus: { on: (event, fn) => { handlers[event] = fn; } } };
  let t = 0;
  const hud = new CompactHud({ game }, { clock: () => t });
  globalThis.document = { getElementById: (id) => elements[id], createElement: () => peek };
  peek.setAttribute = () => {};
  try {
    handlers.chat({ text: 'You loot: 2 x Copper ore.', cls: 'game' });
    assert.equal(peek.textContent, 'Loot · 2 x Copper ore');
    handlers.chat({ text: 'You deal 14 damage.', cls: 'combat' });
    assert.equal(peek.textContent, 'Loot · 2 x Copper ore');
    t = 500;
    handlers.chat({ text: 'You pick up a Rusty sword.', cls: 'game' });
    assert.equal(peek.textContent, 'Loot · 2 pickups');
    t = 1000;
    handlers.chat({ text: 'Signature drop! Crown (for Guardian)', cls: 'level' });
    t = 1500;
    handlers.chat({ text: 'You loot: 2 x Copper ore.', cls: 'game' });
    assert.equal(peek.textContent, 'Signature drop! Crown (for Guardian)');
    t = 1001 + LOOT_PEEK_MS;
    handlers.tick();
    assert.equal(peek.textContent, 'Loot · 3 pickups');
    t = 1501 + LOOT_PEEK_MS;
    handlers.tick();
    assert.equal(peek.textContent, '');
    assert.deepEqual([...classes], ['collapsed']);
  } finally {
    delete globalThis.document;
  }
});

test('the gathering card names the skill, the target and what you are doing', () => {
  const yew = { skill: 'woodcutting', name: 'Woodcutting', target: 'Yew tree' };
  assert.deepEqual(lifeCardText(yew), { skill: 'woodcutting', name: 'Woodcutting', target: 'Yew tree', status: 'Chopping…', label: 'Woodcutting · Yew tree' });
  assert.equal(lifeCardText(yew, { walking: true }).status, 'Walking…', 'on the way to the tree');
  assert.equal(lifeCardText(yew, { acting: false }).status, 'Waiting…', 'Auto Gather between nodes');
  assert.equal(lifeCardText({ skill: 'mining', name: 'Mining', target: 'Tin rock' }).status, 'Mining…');
  const none = lifeCardText({ skill: 'agility', name: 'Agility' });
  assert.equal(none.target, 'Agility', 'no target: the skill fills the big line');
  assert.equal(none.label, 'Agility');
  // The markup: the Life skills card keeps its name for screen readers, and
  // the styles scope the cream cards to the gathering state.
  assert.match(html, /<button type="button" id="life-choose" title="Choose a life skill" aria-label="Life skills">/);
  const vitals = readFileSync(new URL('../styles/vitals.css', import.meta.url), 'utf8');
  assert.match(vitals, /#game-root\.life-active #centre-hud #hp-bar \{[^}]*display: grid;/, 'HP is a card while gathering');
  assert.match(vitals, /#game-root\.life-active #ability-bar #auto-menu-btn,/, 'Auto joins the cards only while gathering');
});

test('headless: the compact HUD subscribes and its tick is harmless without a DOM', () => {
  const on = {};
  const game = { bus: { on: (ev, fn) => { (on[ev] ||= []).push(fn); } } };
  const hud = new CompactHud({ game });
  for (const ev of ['tick', 'chat', 'autobattle', 'autogather', 'autoquest']) assert.ok(on[ev]?.length, `listens for ${ev}`);
  assert.doesNotThrow(() => { on.tick[0](); on.chat[0]({ text: 'hi', cls: 'game' }); });
  assert.ok(hud);
});

test('the HUD information styles load after responsive layout and keep the base hit areas', () => {
  const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(links.indexOf('styles/compact.css') < links.indexOf('styles/hud-touch.css'));
  assert.ok(links.indexOf('styles/hud-touch.css') < links.indexOf('styles/hud-information.css'));
  const info = readFileSync(new URL('../styles/hud-information.css', import.meta.url), 'utf8');
  const bare = (css + info).replace(/\/\*[\s\S]*?\*\//g, '');
  let depth = 0;
  for (const ch of bare) { if (ch === '{') depth++; else if (ch === '}') { depth--; assert.ok(depth >= 0); } }
  assert.equal(depth, 0, 'every { is closed');
  assert.match(css, /@media \(pointer: coarse\) \{\s*#quickbar \.qb-pop \{ display: none; \}/, 'the quick actions fold on phones and tablets');
  // Smaller visuals, never smaller than a 44px target on a phone.
  const phone = css.slice(css.indexOf('@media (pointer: coarse) and (max-width: 540px) {'));
  for (const [, v] of phone.matchAll(/--(?:atk|sk): (\d+)px/g)) assert.ok(Number(v) >= 44, `${v}px stays a finger target`);
  assert.match(css, /#interact-btn\.idle \{ display: none; \}/);
  assert.match(css, /#game-root\.calm\.adr-empty #adrenaline \{ display: none; \}/);
  // A mouse gets the Auto button too, and the card opens from it.
  assert.match(css, /@media \(hover: hover\) and \(pointer: fine\) \{[^]*#auto-menu-btn \{[^}]*display: flex;/);
  assert.match(css, /#ability-bar\.auto-open \.auto-row \{ display: flex; \}/);
});
