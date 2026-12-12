import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game/game.js';
import { readDestination, readDestinations, rememberDestination, routeLeg, setFavourite, FAVOURITE_LIMIT, RECENT_LIMIT } from '../src/game/destinations.js';
import { readBankKit, restockKit } from '../src/game/bankkits.js';
import { applyLoadout, captureLoadout, inspectLoadout } from '../src/game/loadouts.js';
import { CLASS_TECHNIQUE_SHORTCUT, keyOwner, readShortcutBindings, setShortcutBinding, resetShortcutBindings, shortcutLabel } from '../src/data/keyboard.js';
import { loadGame, saveGame, suppressSaves } from '../src/game/save.js';

test('favourites and recents keep valid distinct points in their respective limits', () => {
  const game = { world: { inBounds: (x, y) => x >= 0 && y >= 0 && x < 50 && y < 50 } };
  const point = (x) => ({ x, y: 10, label: `Pin ${x}` });
  assert.equal(readDestination(game.world, point(-1)), null);
  assert.equal(readDestination(game.world, { ...point(1), boss: 'unknown' }).boss, undefined);
  const retired = { ...point(2), boss: 'lair_boar_king' }, active = { ...point(3), boss: 'boar_king' };
  assert.deepEqual(readDestinations(game.world, { favourites: [retired, active], recents: [retired] }), {
    favourites: [point(2), active], recents: [point(2)],
  });
  for (let i = 0; i < FAVOURITE_LIMIT; i++) assert.ok(setFavourite(game, point(i)));
  assert.equal(setFavourite(game, point(FAVOURITE_LIMIT)), false);
  assert.ok(setFavourite(game, point(0)), 'the same pin toggles off');
  for (let i = 0; i < 10; i++) rememberDestination(game, point(i));
  rememberDestination(game, point(6));
  assert.equal(game.destinations.recents.length, RECENT_LIMIT);
  assert.deepEqual(game.destinations.recents.map(({ x }) => x), [6, 9, 8, 7, 5]);
  assert.deepEqual(readDestinations(game.world, game.destinations), game.destinations);
});

test('route description follows the pending leg and clearing movement retires it', () => {
  const ferry = { x: 5, y: 7, destination: { name: 'Pulau Ubin' } };
  const world = { ferryLinks: [{ from: { x: 5, y: 7, name: 'Changi Point' }, to: {} }] };
  assert.equal(routeLeg({ ferry, path: [{}] }, world), 'Walk to Changi Point → Ferry to Pulau Ubin');
  assert.equal(routeLeg({ ferry, path: [] }, world), 'Ferry to Pulau Ubin');
  assert.equal(routeLeg({ boarding: {}, st: { name: 'Chinatown' } }, { zoneAt: () => null }), 'Walk to MRT access → MRT to Chinatown');
  assert.equal(routeLeg({}, world), 'Walking');
  const game = new Game();
  game._startWalk([{ x: game.player.x + 2, y: game.player.y }]);
  game.activeRoute = { label: 'Bank', leg: 'Walking', path: game.player.path };
  assert.equal(game.routeInfo().label, 'Bank');
  assert.equal(game.cancelManualTravel(), true);
  assert.equal(game.routeInfo(), null);
});

test('bank kits top up to targets and report shortages without depositing excess', () => {
  const game = new Game();
  const kit = readBankKit({ name: ' Supper ', items: [{ id: 'cooked_chicken', qty: 20 }, { id: 'attack_potion', qty: 3 }, { id: 'nonsense', qty: 1 }] });
  game.inventory.add('cooked_chicken', 11);
  game.inventory.add('attack_potion', 4);
  game.bank.deposit('cooked_chicken', 6);
  assert.deepEqual(restockKit(game, kit), { moved: 6, missing: [{ id: 'cooked_chicken', qty: 3 }] });
  game.bank.deposit('cooked_chicken', 9);
  assert.deepEqual(restockKit(game, kit), { moved: 3, missing: [] });
  assert.deepEqual(restockKit(game, kit), { moved: 0, missing: [] });
  assert.equal(game.inventory.count('attack_potion'), 4);
  assert.equal(game.bank.count('cooked_chicken'), 6);
});

test('loadouts reserve quality-matched off-hand copies and preserve item upgrades', () => {
  const game = new Game();
  game.equipment.set('weapon', 'bronze_dagger', 'fine');
  game.equipment.set('shield', 'bronze_dagger');
  game.equipment.refines.bronze_dagger = 4;
  game.equipment.offRefines.bronze_dagger = 2;
  game.activePrayers = new Set(['thick_skin']);
  const kit = captureLoadout(game, 'Twin blades');
  game.unequip('weapon');
  game.unequip('shield');
  game.deposit('bronze_dagger', 1, 'fine');
  game.activePrayers.clear();
  assert.deepEqual(inspectLoadout(game, kit).entries.map(({ slot, state }) => [slot, state]), [['weapon', 'In bank'], ['shield', 'Ready']]);
  assert.equal(applyLoadout(game, kit), false);
  assert.equal(game.inventory.count('bronze_dagger'), 1);
  assert.equal(game.activePrayers.size, 0);
  game.withdraw('bronze_dagger', 1, 'fine');
  assert.equal(applyLoadout(game, kit), true);
  assert.equal(game.equipment.qualityIn('weapon'), 'fine');
  assert.equal(game.equipment.copyIn('shield'), 'off');
  assert.equal(game.equipment.refineLevel('bronze_dagger'), 4);
  assert.equal(game.equipment.refineLevel('bronze_dagger', 'off'), 2);
  assert.deepEqual([...game.activePrayers], ['thick_skin']);
  assert.equal(game.inventory.count('bronze_dagger'), 0);
});

test('shortcut bindings report conflicts, support freed keys, and restore defaults', () => {
  const game = {};
  assert.match(setShortcutBinding(game, 'Shift+M', 'F'), /already assigned/);
  assert.match(setShortcutBinding(game, 'Shift+M', 'W'), /reserved/);
  assert.match(setShortcutBinding(game, 'Shift+L', 'A'), /reserved|quantity/);
  assert.equal(setShortcutBinding(game, 'Shift+M', 'Shift+J'), '');
  assert.equal(setShortcutBinding(game, 'Shift+I', 'Shift+M'), '');
  assert.equal(keyOwner(game.shortcutBindings, 'Shift+M'), 'Shift+I');
  assert.equal(keyOwner(game.shortcutBindings, 'Shift+J'), 'Shift+M');
  assert.deepEqual(readShortcutBindings(game.shortcutBindings), game.shortcutBindings);
  assert.deepEqual(readShortcutBindings({ 'Shift+I': 'F', 'Shift+M': 'F' }), {});
  const legacy = readShortcutBindings({ 'Shift+M': CLASS_TECHNIQUE_SHORTCUT });
  assert.deepEqual(legacy, { 'Shift+M': CLASS_TECHNIQUE_SHORTCUT });
  assert.equal(keyOwner(legacy, CLASS_TECHNIQUE_SHORTCUT), 'Shift+M');
  assert.equal(shortcutLabel(legacy, CLASS_TECHNIQUE_SHORTCUT), '');
  resetShortcutBindings(game);
  assert.equal(keyOwner(game.shortcutBindings, 'Shift+M'), 'Shift+M');
});

test('optional preferences round-trip with player saves', () => {
  const storage = new Map();
  globalThis.localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) };
  suppressSaves(false);
  const game = new Game();
  setFavourite(game, { ...game.playerTile(), label: 'Home' });
  game.loadouts = [captureLoadout(game, 'Start')];
  game.bankKits = [readBankKit({ name: 'Food', items: [{ id: 'cooked_chicken', qty: 20 }] })];
  setShortcutBinding(game, 'Shift+M', 'Shift+J');
  assert.ok(saveGame(game));
  const restored = new Game();
  assert.ok(loadGame(restored));
  for (const key of ['loadouts', 'bankKits', 'destinations', 'shortcutBindings']) {
    assert.deepEqual(restored[key], game[key], key);
  }
});
