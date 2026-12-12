import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleGameShortcut, openKeyboardControls } from '../src/ui/keyboard.js';
import { CLASS_TECHNIQUE_SHORTCUT, PANEL_SHORTCUTS } from '../src/data/keyboard.js';
import { UI } from '../src/ui/ui.js';
import { Game } from '../src/game/game.js';

function fixture() {
  const calls = [];
  const record = (name) => (...args) => calls.push([name, ...args]);
  const game = {
    attackNearest: record('attack'), nextTarget: record('target'),
    interact: record('interact'), activateAbilityKey: record('ability'),
    goToNearest: record('go'), toggleAutoBattle: record('auto battle'),
    equipBest: record('equip best'),
    toggleSpec: record('special'),
    cancelManualTravel: record('cancel route'),
    player: { alive: true }, potions: {}, inventory: { slots: [] },
    drinkPotion: record('drink potion'), msg: record('message'),
    prayerBurst: record('burst'), questTravel: record('quest'),
    quests: { rq_kampong_glam: { state: 'active' } },
    questGuide: (id) => ({ kind: id === 'rq_kampong_glam' ? 'talk' : 'none' }),
    play: {}, tickCount: 10,
  };
  const ui = {
    showPanelView: record('panel'), openLifeSkills: record('life'),
    openGearShortcut: record('gear'),
    openWorldMap: record('map'), openLocalMap: record('local map'),
    openBossFinder: record('bosses'), openImproveGear: record('improve'), toggleMenu: record('side panel'),
    quickBar: { tap: record('slot') },
    closeModal() { calls.push(['close']); this.modal = null; },
  };
  const press = (key, options) => {
    const event = { key, preventDefault() { this.defaultPrevented = true; }, ...options };
    const handled = handleGameShortcut(event, game, ui);
    assert.equal(!!event.defaultPrevented, handled || !!options?.defaultPrevented);
    return handled;
  };
  return { game, ui, calls, press };
}

test('every numbered shortcut opens the named view, including the inventory after Gear', () => {
  const { calls, press } = fixture();
  const views = ['equipment', 'inventory', 'skills', 'combat', 'quests', 'settings', 'prayer', 'stats', 'story', 'achievements'];
  for (const view of views) assert.equal(press(PANEL_SHORTCUTS[view]), true);
  assert.deepEqual(calls, views.map((view) => ['panel', view]));
});

test('quick actions, combat and Shift slots route to the same actions as the HUD', () => {
  const { game, calls, press } = fixture();
  press('N');
  press('j');
  press('E', { shiftKey: true });
  press('Q', { shiftKey: true });
  press('G', { shiftKey: true });
  press('Q');
  press('l');
  press('Tab');
  press('E');
  press('Z');
  press('C');
  press('Z', { shiftKey: true });
  press('^', { code: 'Digit6', shiftKey: true });
  assert.deepEqual(calls, [
    ['go', ['bank_booth']], ['quest', 'rq_kampong_glam'],
    ['go', ['bank_booth']], ['quest', 'rq_kampong_glam'], ['life'], ['special'], ['burst'], ['target'], ['interact'],
    ['ability', 'z'], ['ability', 'c'], ['ability', CLASS_TECHNIQUE_SHORTCUT], ['slot', 5],
  ]);
  assert.equal(game.play.handsOnTick, 10);
});

test('Shift+B equips the best gear once per press and plain B still uses the fifth ability', () => {
  const { calls, press } = fixture();
  assert.equal(press('B', { shiftKey: true }), true);
  assert.equal(press('B', { shiftKey: true, repeat: true }), false);
  assert.equal(press('B', { shiftKey: true, target: { tagName: 'INPUT' } }), false);
  assert.equal(press('B', { shiftKey: true, ctrlKey: true }), false);
  assert.equal(press('b'), true);
  assert.deepEqual(calls, [['equip best'], ['ability', 'b']]);
});

test('gear shortcuts open the two gear windows and can switch between them', () => {
  const { calls, press, ui } = fixture();
  const target = { tagName: 'BUTTON' };
  assert.equal(press('R', { shiftKey: true, target }), true);
  ui.modal = { gearUpgrade() {} };
  assert.equal(press('X', { shiftKey: true, target }), true);
  assert.equal(press('x'), false, 'abilities stay blocked by a gear window');
  assert.equal(press('X', { shiftKey: true, target: { tagName: 'INPUT' } }), false);
  ui.modal = { kind: 'shop' };
  assert.equal(press('R', { shiftKey: true }), false);
  assert.deepEqual(calls, [['gear', 'refine', target], ['gear', 'enchant', target]]);
});

test('Sacrifice Gear opens from mastery and scopes quantity shortcuts to its own dialog', () => {
  const { game, ui, calls, press } = fixture();
  const target = { closest: () => null };
  ui.modal = { gearOverview: true };
  assert.ok(press('C', { shiftKey: true, target }));
  assert.deepEqual(calls.pop(), ['gear', 'sacrifice', target]);
  game.shortcutBindings = { 'Shift+C': 'Shift+V' };
  assert.equal(press('C', { shiftKey: true, target }), false);
  assert.ok(press('V', { shiftKey: true, target }));
  assert.deepEqual(calls.pop(), ['gear', 'sacrifice', target]);
  ui.modal = { kind: 'salvage', sacrificeShortcut: (key, control) => {
    if (key !== '1' && key !== 'a' && key !== 'enter') return false;
    calls.push([key === 'enter' ? 'confirm' : 'preview', key, control]);
    return true;
  } };
  assert.ok(press('1', { target }));
  assert.ok(press('a', { target }));
  assert.ok(press('Enter', { target }));
  assert.ok(press('Enter', { target, repeat: true }), 'held Enter is intercepted before it can click a new button');
  assert.equal(press('a', { target, repeat: true }), false);
  assert.deepEqual(calls, [['preview', '1', target], ['preview', 'a', target], ['confirm', 'enter', target]]);
});

test('gear shortcuts preserve the selected copy and use the weapon from the world', () => {
  const calls = [];
  const cell = (slot) => ({ closest: () => ({ dataset: { slot } }) });
  const bag = { dataset: {} };
  const ui = {
    _invCells: [bag],
    game: {
      inventory: { slotAt: (i) => i === 0 ? { id: 'bronze_helm', q: 'fine' } : null },
      equipment: {
        get: (slot) => ['weapon', 'shield'].includes(slot) ? 'bronze_dagger' : null,
        copyIn: (slot) => slot === 'shield' ? 'off' : 'main', twinWorn: () => true,
      },
    },
    openRefine: (...args) => calls.push(['refine', ...args]),
    openEnchant: (...args) => calls.push(['enchant', ...args]),
  };
  const open = UI.prototype.openGearShortcut.bind(ui);
  open('enchant', cell('shield'));
  open('refine', { closest: () => bag });
  open('refine');
  ui.modal = { gearUpgrade: () => ({ kind: 'enchant', id: 'bronze_dagger', copy: 'off', quality: 'epic' }) };
  open('refine');
  assert.deepEqual(calls, [
    ['enchant', 'bronze_dagger', null, 'off', undefined], ['refine', 'bronze_helm', 'main', 'fine'],
    ['refine', 'bronze_dagger', 'main', undefined], ['refine', 'bronze_dagger', 'off', 'epic'],
  ]);
});

test('map, Boss Finder and gear shortcuts preserve the unmodified keys', () => {
  const { calls, press } = fixture();
  for (const key of ['M', 'T', 'I']) {
    assert.equal(press(key, { shiftKey: true }), true);
    assert.equal(press(key.toLowerCase()), true);
  }
  assert.deepEqual(calls, [['local map'], ['map'], ['bosses'], ['auto battle'], ['improve'], ['side panel']]);
});

test('Shift+F uses only the assigned combat potion, once, if its group is inactive', () => {
  const { game, calls, press } = fixture();
  game.inventory.slots = [{ id: 'super_strength' }, { id: 'attack_potion' }];
  assert.equal(press('F', { shiftKey: true }), true);
  assert.match(calls.at(-1)[1], /Choose a combat potion/);
  game.combatPotionShortcut = 'attack_potion';
  assert.equal(press('F', { shiftKey: true }), true);
  assert.deepEqual(calls.at(-1), ['drink potion', 1]);
  assert.equal(press('F', { shiftKey: true, repeat: true }), false);
  game.potions.super_attack = 60000;
  press('F', { shiftKey: true });
  assert.match(calls.at(-1)[1], /already active/);
  game.inventory.slots.pop();
  press('F', { shiftKey: true });
  assert.match(calls.at(-1)[1], /no attack potion in your pack/);
  assert.deepEqual(calls.filter(([type]) => type === 'drink potion'), [['drink potion', 1]]);
});

test('bank hotkeys stay inside the bank and leave text, other dialogs and menus alone', () => {
  const { calls, ui, press } = fixture();
  const item = { tagName: 'BUTTON' };
  ui.modal = { kind: 'bank', bankShortcut(key, target) {
    if (key !== 'shift+l' && (key !== 'x' || target !== item)) return false;
    calls.push([key, target]);
    return true;
  } };
  assert.equal(press('L', { shiftKey: true }), true);
  assert.equal(press('x'), false);
  assert.equal(press('x', { target: item }), true);
  assert.equal(press('L', { shiftKey: true, target: { tagName: 'INPUT' } }), false);
  ui._cardOpen = true;
  assert.equal(press('L', { shiftKey: true }), false);
  ui._cardOpen = false;
  ui.modal.kind = 'shop';
  assert.equal(press('L', { shiftKey: true }), false);
  assert.deepEqual(calls, [['shift+l', undefined], ['x', item]]);
});

test('Esc closes a window before cancelling travel and leaves text fields alone', () => {
  const { calls, ui, press } = fixture();
  ui.modal = {};
  assert.equal(press('Escape'), true);
  assert.deepEqual(calls, [['close']]);
  assert.equal(press('Escape', { target: { tagName: 'INPUT' } }), false);
  assert.equal(press('Escape'), true);
  assert.deepEqual(calls, [['close'], ['cancel route']]);
});

test('cancelling travel stops manual walking and ferry legs without cancelling combat or auto routes', () => {
  const game = new Game();
  const route = [{ x: game.player.x + 1, y: game.player.y }];
  game._autoRun(() => game._startWalk(route));
  assert.equal(game.cancelManualTravel(), false, 'auto route');
  game._startWalk(route);
  game.player.setAction({ type: 'attack' });
  assert.equal(game.cancelManualTravel(), false, 'combat');
  game.player.stopNow();
  game._startWalk(route);
  assert.equal(game.cancelManualTravel(), true, 'manual route on its last step');
  assert.equal(game.player.path.length, 0);
  assert.equal(game.cancelManualTravel(), false, 'the same route can only be cancelled once');
  // A landing beside you, with the far pier a real one names. (The route marker
  // names the crossing and keeps the trip's final goal, as a planned trip carries both.)
  const landing = { x: game.player.x + 3, y: game.player.y, destination: { name: 'Pulau Ubin', x: game.player.x + 9, y: game.player.y } };
  assert.equal(game._followTravel({ ferry: landing, path: [...route, landing], goal: landing }, () => {}, () => {}), true);
  assert.equal(game.player.action.type, 'ferry');
  assert.equal(game.cancelManualTravel(), true, 'manual ferry leg');
  assert.equal(game.player.action, null);
});

test('browser modifiers, held keys, text fields and native focus keep their own behaviour', () => {
  const { calls, press } = fixture();
  const control = { closest: (selector) => selector.includes('button') ? {} : null };
  assert.equal(press('G', { metaKey: true }), false);
  assert.equal(press('N', { ctrlKey: true }), false);
  assert.equal(press('F', { altKey: true }), false);
  assert.equal(press('t', { repeat: true }), false);
  assert.equal(press('2', { defaultPrevented: true }), false);
  assert.equal(press('e', { isComposing: true }), false);
  assert.equal(press('1', { target: { tagName: 'SELECT' } }), false);
  assert.equal(press('n', { target: { tagName: 'INPUT' } }), false);
  assert.equal(press('Tab', { shiftKey: true }), false);
  assert.equal(press('Tab', { target: control }), false);
  assert.equal(press(' ', { shiftKey: true }), false);
  assert.equal(press(' ', { repeat: true }), false);
  assert.equal(press(' ', { target: { tagName: 'INPUT' } }), false);
  assert.equal(press(' ', { target: control }), false);
  assert.deepEqual(calls, []);
});

test('Space interacts with the world and preserves the attack across retargeting', () => {
  const { game, calls, press } = fixture();
  assert.equal(press(' '), true);
  assert.deepEqual(calls, [['interact']]);

  const npc = { alive: true };
  game.player.action = { type: 'attack', npc };
  game.tickCount++;
  assert.equal(press(' '), true);
  assert.equal(game.play.handsOnTick, 10);

  npc.alive = false;
  game.autoBattle = game._autoRetarget = true;
  assert.equal(press(' '), true);
  assert.deepEqual(calls, [['interact']]);
  assert.equal(press('E'), true, 'E remains an explicit interaction');

  game._autoRetarget = false;
  assert.equal(press(' '), true, 'idle Auto Battle leaves Space available');
  assert.deepEqual(calls, [['interact'], ['interact'], ['interact']]);
});

test('a foreground window keeps game keys quiet and Escape closes just the top window', () => {
  const { calls, ui, press } = fixture();
  ui.modal = { kind: 'shop' };
  assert.equal(press('1'), false);
  assert.equal(press('!', { code: 'Digit1', shiftKey: true }), false);
  assert.equal(press('t'), false);
  assert.equal(press(' '), false);
  assert.equal(press('Escape', { target: { tagName: 'INPUT' } }), true);
  assert.equal(press('t'), true);
  assert.deepEqual(calls, [['close'], ['auto battle']]);
});

test('Tab loops through visible controls in the foreground dialog, including search', () => {
  const { ui, press } = fixture();
  const ownerDocument = {};
  const control = ({ hidden = false, disabled = false } = {}) => ({
    tabIndex: 0, matches: () => disabled, getClientRects: () => hidden ? [] : [{}], closest: () => null,
    focus() { ownerDocument.activeElement = this; },
  });
  const [first, middle, last] = [control(), control(), control()];
  const window = { ownerDocument, querySelectorAll: () => [first, control({ hidden: true }), middle, last, control({ disabled: true })] };
  ui.el = { modalWindow: window };
  ui.modal = {};
  first.focus();
  assert.equal(press('Tab', { shiftKey: true }), true);
  assert.equal(ownerDocument.activeElement, last);
  assert.equal(press('Tab', { repeat: true }), true);
  assert.equal(ownerDocument.activeElement, first);
  middle.focus();
  assert.equal(press('Tab'), false, 'the browser moves through interior controls');
  ownerDocument.activeElement = null;
  assert.equal(press('Tab'), true, 'a redraw cannot send focus behind the dialog');
  assert.equal(ownerDocument.activeElement, first);

  const searchInput = control();
  ui.cmdSearch = { isOpen: () => true, el: { querySelector: () => ({ ownerDocument, querySelectorAll: () => [searchInput] }) } };
  assert.equal(press('Tab'), true);
  assert.equal(ownerDocument.activeElement, searchInput);
});

test('the keyboard reference shows the actual panel and action shortcuts', () => {
  const body = {};
  const ui = { openModal(title, render) { assert.equal(title, 'Keyboard controls'); render(body); } };
  openKeyboardControls(ui);
  assert.match(body.innerHTML, /Gear<\/dt><dd><kbd>6<\/kbd>/);
  assert.match(body.innerHTML, /Choose a quantity on a focused shop item/);
  assert.match(body.innerHTML, /Equip best in slot<\/dt><dd><kbd>Shift\+B<\/kbd>/);
  assert.match(body.innerHTML, /Open Refine for focused gear or your weapon<\/dt><dd><kbd>Shift\+R<\/kbd>/);
  assert.match(body.innerHTML, /Open Enchant for focused gear or your weapon<\/dt><dd><kbd>Shift\+X<\/kbd>/);
  assert.match(body.innerHTML, /Open Life skills<\/dt><dd><kbd>Shift\+G<\/kbd>/);
  assert.match(body.innerHTML, /Find a shortcut/);
  assert.match(body.innerHTML, /Deposit loot.*<kbd>Shift\+L<\/kbd>/);
  assert.match(body.innerHTML, /Custom quick bar slots<\/dt><dd><kbd>Shift\+1–6<\/kbd>/);
});
