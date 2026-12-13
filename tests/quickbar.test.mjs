// The quick bar (game/quickbar.js, ui/quickbar.js): its default slots, saving
// and loading (older saves have none), what each action calls, the Shift+digit
// keys, and where it sits on a phone.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { Game } from '../src/game/game.js';
import { saveGame, loadGame, suppressSaves } from '../src/game/save.js';
import { QB_ACTIONS, QB_DEFAULT, QB_LATER, QB_SLOTS, quickbarOf, setQuickSlot, loadQuickbar, runQuickAction, bestPotion } from '../src/game/quickbar.js';
import { QuickBar, slotOfKey, QB_ON_SCREEN } from '../src/ui/quickbar.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
const quietUi = () => new Proxy({}, { get: () => () => {} });

test('a new game starts with Bank, Auto battle and the Boss Finder, each on its old key', () => {
  const g = new Game();
  // Next quest step, Eat and Teleport home are no longer defaults: the
  // objective's Go, the food button and the Town button already do them.
  assert.deepEqual(quickbarOf(g), ['bank', null, 'battle', null, null, 'win:bossfinder']);
  assert.equal(QB_DEFAULT.length, QB_SLOTS, 'as long as the bar, so "Back to the defaults" clears the rest');
  for (const k of Object.keys(QB_ON_SCREEN)) assert.ok(!QB_DEFAULT.includes(k) && !QB_LATER.includes(k), `${k} is not handed out`);
  // Every default is a real action, with an icon from the existing art.
  for (const k of QB_DEFAULT.filter(Boolean)) assert.ok(QB_ACTIONS[k]?.icon, k);
});

test('the bar saves and loads; an older save without it gets the defaults', () => {
  globalThis.localStorage = fakeStorage();
  suppressSaves(false);
  const g = new Game();
  setQuickSlot(g, 0, 'win:map');
  setQuickSlot(g, 4, 'go:mining');
  setQuickSlot(g, 5, 'not-an-action');   // unknown keys are refused
  assert.ok(saveGame(g));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.deepEqual(quickbarOf(g2), ['win:map', null, 'battle', null, 'go:mining', null]);

  // An older save: no quickbar field at all.
  const g3 = new Game();
  g3.quickbar = undefined;
  assert.ok(saveGame(g3));
  const g4 = new Game();
  assert.ok(loadGame(g4));
  assert.deepEqual(quickbarOf(g4), QB_DEFAULT);
  // Junk in a save is cleaned, never trusted.
  assert.deepEqual(loadQuickbar(['eat', 42, 'nope']), ['eat', null, null, null, null, null]);
  assert.deepEqual(loadQuickbar('eat'), QB_DEFAULT);
});

test('older gardening shortcuts keep their positions unless the merged action is already on the bar', () => {
  const bar = loadQuickbar(['go:community_gardening', 'bank', null, 'life:community_gardening']);
  assert.deepEqual(bar, ['go:farming', 'bank', null, 'life:farming', null, null]);
  assert.deepEqual(loadQuickbar(bar), bar);
  assert.deepEqual(loadQuickbar(['life:community_gardening', 'life:farming', 'go:farming', 'go:community_gardening']),
    [null, 'life:farming', 'go:farming', null, null, null]);
  assert.equal(QB_ACTIONS['go:farming'].label, 'Go: Community Gardening');
  assert.equal(QB_ACTIONS['life:community_gardening'], undefined);
});

test('the assigned combat potion survives a save and older saves leave it unset', () => {
  globalThis.localStorage = fakeStorage();
  suppressSaves(false);
  const game = new Game();
  game.combatPotionShortcut = 'attack_potion';
  assert.ok(saveGame(game));
  const reloaded = new Game();
  assert.ok(loadGame(reloaded));
  assert.equal(reloaded.combatPotionShortcut, 'attack_potion');
  assert.ok(saveGame(new Game()));
  assert.ok(loadGame(reloaded));
  assert.equal(reloaded.combatPotionShortcut, null);
});

test('a bar saved before the Boss Finder was a default gets it once, in its first empty slot', () => {
  globalThis.localStorage = fakeStorage();
  suppressSaves(false);
  // The Boss Finder is on a new game's bar too. The Arena (#919) only joins
  // saved bars with a free slot. Teleport home no longer joins at all: the
  // dock doesn't draw it (the Town button does the same).
  assert.ok(QB_LATER.every((k) => QB_ACTIONS[k]));
  assert.ok(!QB_LATER.includes('home'));
  assert.ok(QB_LATER.filter((k) => k !== 'win:arena').every((k) => QB_DEFAULT.includes(k)));
  const older = (bar) => {   // a save from before: its own bar, no quickbarSeen
    const g = new Game();
    g.quickbar = bar; g.quickbarSeen = undefined;
    assert.ok(saveGame(g));
    const g2 = new Game();
    assert.ok(loadGame(g2));
    return g2;
  };
  const g = older(['bank', null, 'battle', 'eat', null, null]);
  assert.deepEqual(quickbarOf(g), ['bank', 'win:bossfinder', 'battle', 'eat', 'win:arena', null]);
  let ran = 0;
  g.teleports = { start: (where) => { ran++; assert.equal(where, 'town'); } };
  runQuickAction(g, 'home');
  assert.equal(ran, 1, 'a saved Teleport home slot still starts the town teleport, like K and the Town button');
  // Taken off again, it stays off through a save and load.
  setQuickSlot(g, 1, null);
  assert.ok(saveGame(g));
  const g3 = new Game();
  assert.ok(loadGame(g3));
  assert.deepEqual(quickbarOf(g3), ['bank', null, 'battle', 'eat', 'win:arena', null]);
  // A full bar is left as the player made it; one that already has it is unchanged.
  const full = ['bank', 'quest', 'battle', 'eat', 'potion', 'equip'];
  assert.deepEqual(quickbarOf(older(full.slice())), full);
  const has = ['home', 'quest', 'win:arena', null, null, 'win:bossfinder'];
  assert.deepEqual(quickbarOf(older(has.slice())), has);
  // Only Home there: the Boss Finder and the Arena (later defaults too) take the first gaps.
  assert.deepEqual(quickbarOf(older(['home', 'quest', null, null, null, null])), ['home', 'quest', 'win:bossfinder', 'win:arena', null, null]);
});

test('each action calls the game method its own button uses', () => {
  const g = new Game();
  const calls = [];
  const spy = (name, ret = true) => (...a) => { calls.push([name, ...a]); return ret; };
  Object.assign(g, {
    goToNearest: spy('goToNearest'), goToObject: spy('goToObject'), questTravel: spy('questTravel'),
    toggleAutoBattle: spy('toggleAutoBattle'), toggleAutoGather: spy('toggleAutoGather'), toggleAutoQuest: spy('toggleAutoQuest'),
    equipBest: spy('equipBest', 1), eatItem: spy('eatItem'), drinkPotion: spy('drinkPotion'),
  });
  g.teleports = { start: spy('teleport') };
  const ui = { showPanelView: spy('showPanelView'), openWorldMap: spy('openWorldMap'), openBestiary: spy('openBestiary'),
    openMastery: spy('openMastery'), openOfferingShrine: spy('openOfferingShrine'), openCompendium: spy('openCompendium'), openImproveGear: spy('openImproveGear') };
  const last = () => calls.at(-1);

  runQuickAction(g, 'bank', ui); assert.deepEqual(last(), ['goToNearest', ['bank_booth']]);
  runQuickAction(g, 'home', ui); assert.deepEqual(last(), ['teleport', 'town']);
  runQuickAction(g, 'grave', ui); assert.deepEqual(last(), ['teleport', 'grave']);
  runQuickAction(g, 'quest', ui); assert.equal(last()[0], 'questTravel', 'the journal\'s Go on the next quest');
  runQuickAction(g, 'battle', ui); assert.equal(last()[0], 'toggleAutoBattle');
  runQuickAction(g, 'gather', ui); assert.equal(last()[0], 'toggleAutoGather');
  runQuickAction(g, 'autoquest', ui); assert.equal(last()[0], 'toggleAutoQuest');
  runQuickAction(g, 'equip', ui); assert.equal(last()[0], 'equipBest');

  // Eat: the quick-use pick (the F key's), so food that fits the wound.
  g.inventory.add('cooked_chicken', 2);
  g.player.hp = 1;
  runQuickAction(g, 'eat', ui); assert.equal(last()[0], 'eatItem');
  // Potions: the strongest buff not already running, then healing when hurt.
  g.inventory.add('attack_potion', 1);
  g.inventory.add('strength_potion', 1);
  assert.equal(bestPotion(g).id, 'strength_potion');
  g.potions.strength_potion = 60000;
  assert.equal(bestPotion(g).id, 'attack_potion', 'a buff already running is skipped');
  runQuickAction(g, 'potion', ui); assert.equal(last()[0], 'drinkPotion');

  // Windows: panel views light their tab; the rest open their own window.
  runQuickAction(g, 'win:skills', ui); assert.deepEqual(last(), ['showPanelView', 'skills']);
  runQuickAction(g, 'win:prayer', ui); assert.deepEqual(last(), ['showPanelView', 'prayer']);
  runQuickAction(g, 'win:map', ui); assert.equal(last()[0], 'openWorldMap');
  runQuickAction(g, 'win:codex', ui); assert.equal(last()[0], 'openBestiary');
  runQuickAction(g, 'win:mastery', ui); assert.equal(last()[0], 'openMastery');
  runQuickAction(g, 'win:improve', ui); assert.equal(last()[0], 'openImproveGear', 'every safe upgrade on worn gear (smartgearui.js)');
  runQuickAction(g, 'win:compendium', ui); assert.equal(last()[0], 'openCompendium');
  runQuickAction(g, 'win:shrine', ui); assert.deepEqual(last(), ['goToNearest', ['shrine']], 'walk to a public monument');

  // Skilling spots: the skill guide's Go (a workstation, or the best source you can work).
  runQuickAction(g, 'go:smithing', ui); assert.deepEqual(last(), ['goToNearest', ['furnace', 'anvil']]);
  g.inventory.add('bronze_axe', 1);
  runQuickAction(g, 'go:woodcutting', ui); assert.equal(last()[0], 'goToObject');
  assert.equal(last()[1].objId, 'tree', 'the plain tree a new character can chop');

  const monument = g.world.objects.find((o) => o.objId === 'shrine');
  g.player.x = monument.x + 1; g.player.y = monument.y;
  runQuickAction(g, 'win:shrine', ui);
  assert.equal(last()[0], 'openOfferingShrine', 'a saved offering shortcut still opens item offerings directly');

  assert.equal(runQuickAction(g, 'nope', ui), false);
});

test('the real actions work end to end on a headless game', () => {
  const g = new Game();
  g.ui = quietUi();
  runQuickAction(g, 'battle');
  assert.equal(g.autoBattle, true);
  runQuickAction(g, 'battle');
  assert.equal(g.autoBattle, false);
  g.inventory.add('cooked_chicken', 1);
  g.player.hp = 1;
  runQuickAction(g, 'eat');
  assert.ok(g.player.hp > 1, 'ate');
  assert.ok(runQuickAction(g, 'bank'), 'heads for a bank');
  assert.ok(g.player.isMoving || g.player.action, 'on the way');
});

test('Shift+1 to Shift+6 pick the slots (plain digits belong to the panel views)', () => {
  assert.equal(slotOfKey({ code: 'Digit1', shiftKey: true }), 0);
  assert.equal(slotOfKey({ code: 'Digit6', shiftKey: true }), 5);
  assert.equal(slotOfKey({ code: 'Digit7', shiftKey: true }), -1, 'only as many keys as slots');
  assert.equal(slotOfKey({ code: 'Digit1', shiftKey: false }), -1, 'a plain 1 is the Bag tab');
  assert.equal(slotOfKey({ code: 'Digit1', shiftKey: true, ctrlKey: true }), -1);

});

test('headless: the bar subscribes to its events and draws nothing without a DOM', () => {
  const on = {};
  const game = new Game();
  game.bus = { on: (ev, fn) => { (on[ev] ||= []).push(fn); }, emit() {} };
  const ui = { game };
  const bar = new QuickBar(ui);
  for (const ev of ['quickbar', 'autobattle', 'autogather', 'autoquest']) assert.ok(on[ev]?.length, `listens for ${ev}`);
  assert.ok(!on.inventory, 'no slot draws from the bag any more (Eat, which showed the food, is left off)');
  assert.doesNotThrow(() => on.quickbar[0]());
  assert.equal(typeof ui.openCompendium, 'function', 'gives the UI a Compendium opener');
  assert.ok(bar);
});

test('editing a slot updates the preview without moving other slots or their custom keys', () => {
  const game = new Game();
  game.quickbar = ['bank', 'quest', 'battle', 'eat', null, 'win:bossfinder'];
  game.quickbarSeen = QB_LATER.slice();
  game.shortcutBindings = { 'Shift+1': 'Shift+Z', 'Shift+4': 'Shift+X' };
  game.primaryQuestId = 'life_skills';
  game.quests.life_skills = { state: 'active', stage: 1 };
  let change, reset, focused = false;
  const slot = { dataset: { slot: '3' }, value: 'eat', addEventListener: (_, fn) => { change = fn; }, focus: () => { focused = true; } };
  const button = { addEventListener: (_, fn) => { reset = fn; } };
  const body = { innerHTML: '', querySelectorAll: () => [slot], querySelector: (sel) => sel === '.qb-reset' ? button : slot };
  const questLabel = { textContent: '' };
  const ui = {
    game, el: { modalBody: { querySelectorAll: () => [questLabel] } },
    openModal(title, draw) { this.modal = { title }; draw(body); },
  };
  const bar = new QuickBar(ui);
  const preview = () => body.innerHTML.split('<div class="modal-hint">')[0];
  bar.openEdit();
  const [visible, hidden] = preview().split('Shortcut only · 3');
  assert.match(visible, /Visible on bar · 2/);
  assert.match(visible, /Nearest bank<\/span><kbd>⇧Z<\/kbd>/);
  assert.match(visible, /Boss Finder<\/span><kbd>⇧6<\/kbd>/);
  assert.match(hidden, /Next quest step · Trades of the Island/);
  assert.match(hidden, /Auto battle<\/span><kbd>⇧3<\/kbd>/);
  assert.match(hidden, /Eat best food<\/span><kbd>⇧X<\/kbd>/);
  assert.doesNotMatch(preview(), /⇧5/);
  game.bus.emit('primaryquest');
  assert.equal(questLabel.textContent, 'Next quest step · Trades of the Island');
  game.quests.life_skills.state = 'done';
  game.bus.emit('quest', 'life_skills');
  assert.equal(questLabel.textContent, 'Next quest step');
  slot.value = 'potion';
  change();
  assert.equal(game.quickbar[3], 'potion');
  assert.ok(focused);
  assert.match(preview(), /Visible on bar · 3[^]*Drink best potion<\/span><kbd>⇧X<\/kbd>[^]*Shortcut only · 2/);
  assert.doesNotMatch(preview(), /Eat best food/);
  assert.doesNotMatch(preview(), /Trades of the Island/);
  reset();
  assert.deepEqual(game.quickbar, QB_DEFAULT);
  assert.match(preview(), /Nearest bank<\/span><kbd>⇧Z<\/kbd>/);
  assert.deepEqual(game.shortcutBindings, { 'Shift+1': 'Shift+Z', 'Shift+4': 'Shift+X' });
});

test('on the dock: the tools and the slots are groups of their own, and nothing already on screen is drawn twice', () => {
  const game = new Game();
  game.bus = { on() {}, emit() {} };
  game.quickbar = ['bank', 'quest', 'battle', 'eat', 'home', 'autoquest'];
  // A second bar: the old default, which a saved game keeps.
  const oldDefault = new Game();
  oldDefault.bus = { on() {}, emit() {} };
  oldDefault.quickbar = ['bank', 'quest', 'battle', 'eat', 'home', 'win:bossfinder'];
  const el = { classList: { contains: () => false, toggle() {} }, setAttribute() {}, addEventListener() {}, querySelector: () => null, contains: () => false, innerHTML: '' };
  const centre = { querySelector: () => ({ before() {} }) };
  globalThis.document = { getElementById: (id) => (id === 'centre-hud' ? centre : null), createElement: () => el, addEventListener() {}, activeElement: null };
  try {
    new QuickBar({ game });
    const html = el.innerHTML;
    assert.match(html, /class="qb-btn qb-more"/, 'touch and narrow windows still fold them behind ⋯');
    const tools = html.slice(html.indexOf('class="qb-tools"'), html.indexOf('class="qb-slots"'));
    for (const id of ['qb-search', 'qb-life', 'qb-shortcuts']) assert.ok(tools.includes(`id="${id}"`), `${id} is a tool`);
    assert.match(tools, /class="qb-btn qb-edit"/, 'the pencil joins the tools');
    const slots = html.slice(html.indexOf('class="qb-slots"'));
    assert.deepEqual([...slots.matchAll(/data-action="([^"]+)"/g)].map((m) => m[1]), ['bank'],
      'Auto battle and Auto quest are on the card; Next quest, Eat and Teleport home are on screen already');
    assert.match(slots, /data-slot="0"[^]*?⇧1<\/kbd>/, 'each slot keeps its own key');
    assert.match(slots, /--qb-cols: 1/, 'one slot: one column');
    new QuickBar({ game: oldDefault });
    const old = el.innerHTML.slice(el.innerHTML.indexOf('class="qb-slots"'));
    assert.deepEqual([...old.matchAll(/data-action="([^"]+)"/g)].map((m) => m[1]), ['bank', 'win:bossfinder'], 'the old default bar: Bank and the Boss Finder');
    assert.match(old, /data-slot="5"[^]*?⇧6<\/kbd>/, 'the Boss Finder keeps Shift+6');
    assert.doesNotMatch(old, /<button[^>]*><\/button>/, 'no empty boxes where the hidden slots were');
    // The edit window can still pick them, and says where they already are.
    const body = { innerHTML: '', querySelectorAll: () => [], querySelector: () => ({ addEventListener() {} }) };
    new QuickBar({ game: oldDefault, openModal: (title, draw) => draw(body) }).openEdit();
    assert.match(body.innerHTML, /<option value="eat" selected>/, 'Eat is still a choice');
    assert.match(body.innerHTML, /Already on screen as the food button[^<]*⇧4 still runs it/);
    assert.match(body.innerHTML, /Already on screen as the Town button under the map/);
    assert.match(body.innerHTML, /Already on screen as the objective card's Go/);
  } finally {
    delete globalThis.document;
  }
  // The hidden slots still run from their keys (keyboard.js taps the saved bar).
  new QuickBar({ game }).tap(2);
  assert.equal(game.autoBattle, true, 'Shift+3 still toggles Auto battle');
  const calls = [];
  game.questTravel = (id) => { calls.push(['quest', id]); return true; };
  game.teleports = { start: (where) => calls.push(['teleport', where]) };
  game.inventory.add('cooked_chicken', 1);
  game.player.hp = 1;
  const bar = new QuickBar({ game });
  bar.tap(1); bar.tap(3); bar.tap(4);
  assert.equal(calls[0]?.[0], 'quest', 'Shift+2 still runs Next quest step');
  assert.ok(game.player.hp > 1, 'Shift+4 still eats');
  assert.deepEqual(calls[1], ['teleport', 'town'], 'Shift+5 still teleports home');
  const dock = readFileSync(new URL('../styles/dock.css', import.meta.url), 'utf8');
  assert.match(dock, /#game-root #centre-hud #quickbar \.qb-slots \{[^}]*grid-area: d-qs;/, 'the slots stand beside the activity card');
  assert.match(dock, /#game-root #centre-hud #quickbar \.qb-tools \{[^}]*grid-area: d-more;/, 'the tools take the old ⋯ place');
  assert.match(dock, /#game-root #centre-hud #quickbar \.qb-more \{ display: none; \}/, 'no ⋯ on the wide dock');
  assert.match(dock, /#quickbar \.qb-pop :is\(\.qb-tools, \.qb-slots\) \{ display: contents; \}/, 'behind ⋯ the groups make one grid');
});

test('phone layout: a column under the Bag button that stops short of Interact; desktop: above the action bar', () => {
  const css = readFileSync(new URL('../styles/qol.css', import.meta.url), 'utf8');
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let depth = 0;
  for (const ch of bare) { if (ch === '{') depth++; else if (ch === '}') { depth--; assert.ok(depth >= 0); } }
  assert.equal(depth, 0, 'every { is closed');
  assert.match(css, /#quickbar \.qb-more \{ display: grid;/, 'desktop and touch players can open the quick actions');
  const desk = /#quickbar \{([^}]*)\}/.exec(css)[1];
  // Desktop: centred, above the action bar (its top sits ~120px up with the adrenaline bar showing).
  assert.match(desk, /left: 50%/);
  assert.ok(Number(/bottom: (\d+)px/.exec(desk)[1]) >= 125, 'clear of the action bar');
  const at = css.indexOf('@media (pointer: coarse) and (max-width: 540px), (pointer: coarse) and (max-height: 500px) {', css.indexOf('Quick bar'));
  assert.ok(at > 0, 'a phone block');
  const phone = css.slice(at);
  const rule = /#quickbar \{([^}]*)\}/.exec(phone)[1];
  // On a 390x844 phone (measured with Playwright): the folded Bag button ends
  // at y=254, Interact starts at y=583 (261px from the bottom), the minimap
  // and HP orb end by y=184, and the screen's right edge is x=390.
  const top = Number(/top: (\d+)px/.exec(rule)[1]);
  assert.ok(top >= 254 + 6, 'starts under the Bag button');
  const reserve = Number(/max-height: calc\(100dvh - \d+px - (\d+)px\)/.exec(rule)[1]);
  assert.ok(reserve >= 261, 'wraps to a second column before reaching Interact, Attack or the joystick');
  assert.match(rule, /flex-direction: column/);
  assert.match(rule, /flex-wrap: wrap-reverse/, 'a second column grows leftwards, away from the edge');
  const btn = Number(/#quickbar \.qb-btn \{ width: (\d+)px/.exec(phone)[1]);
  assert.ok(btn >= 44, 'finger-sized');
  // A short bar (search, four slots, the pencil) is one column on an 844px
  // phone; a full one wraps into a second column rather than run on down.
  assert.ok(5 * (btn + 6) + 32 <= 844 - top - reserve, 'a short bar is one column');
  assert.ok(8 * (btn + 6) + 32 > 844 - top - reserve, 'a full bar wraps');
  // The chat, the Auto button and the joystick are on the left and bottom: the bar is right-aligned.
  assert.match(rule, /right: calc\(13px/);
  assert.match(rule, /left: auto/);
});
