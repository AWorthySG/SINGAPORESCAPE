import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY, TICK_MS } from '../src/config.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { EventBus } from '../src/core/events.js';
import { findPath, findTravelRoute } from '../src/engine/pathfinding.js';
import { equippedWeaponAppearance, readAppearance } from '../src/game/appearance.js';
import { claimTrophy, readTrophyExchange, recordTrophyClear, selectTrophy, spareTrophies, TROPHY_CLEARS_PER_CREDIT, trophyHuntProgress, trophyPool, trophyState, turnInTrophy } from '../src/game/bossexchange.js';
import { hasFieldRecord, recordAgilityLap, recordFishHaul, toggleRecordDisplay } from '../src/game/fieldrecords.js';
import { fieldForecast, gatherRaincaps, syncFieldSites } from '../src/game/fieldweather.js';
import { Game } from '../src/game/game.js';
import { Inventory } from '../src/game/inventory.js';
import { loadGame, snapshot } from '../src/game/save.js';
import { gatherSources } from '../src/game/skillguide.js';
import { addTripStop, goTripStop, previewTrip, updateTripArrival } from '../src/game/tripplanner.js';
import { WEATHER_SLOT_MS } from '../src/render/weather.js';
import { readTouchLayouts } from '../src/ui/touchlayout.js';

test('route details include the walk to MRT boarding and the walk after arriving', () => {
  const cfg = { width: 13, height: 1, isBlocked: () => false };
  const start = { x: 0, y: 0 }, end = { x: 12, y: 0 };
  const station = { id: 'test', name: 'Test station' };
  const route = findTravelRoute(cfg, start, [end], {
    stations: [{ station, arrival: { x: 10, y: 0 } }], canBoardMrtAt: (x) => x === 1, details: true,
  });
  assert.deepEqual(route.legs, [{ kind: 'walk', tiles: 1 }, { kind: 'mrt', name: station.name }, { kind: 'walk', tiles: 2 }]);
  assert.deepEqual(route.boarding, { x: 1, y: 0 });
  assert.equal(findTravelRoute(cfg, start, [end]).legs, undefined);
});

test('scaled lair wins at double level earn three trophy clears and keep leftover progress', () => {
  const boss = 'jago_rooster_king', bus = new EventBus();
  const game = { bus, kills: { [boss]: 1 }, world: { npcSpawns: [{ npcId: boss, x: 5, y: 8 }] }, msg() {} };
  const lair = { npcId: boss, alive: true, spawnX: 5, spawnY: 8, def: { boss: true, attackable: true, level: 10 } };
  const state = trophyState(game, boss);
  lair.def.scaledTo = 20;
  recordTrophyClear(game, lair);
  assert.equal(state.huntClears, 1, 'only an opted-in scaled rematch qualifies');
  lair._bossRematchLevel = lair.def.scaledTo = 19;
  recordTrophyClear(game, lair);
  assert.equal(state.huntClears, 2);
  lair._bossRematchLevel = lair.def.scaledTo = 20;
  for (const flags of [{ wave: true }, { temporary: true }, { worldBoss: true }, { spawnX: 6 }]) {
    assert.equal(recordTrophyClear(game, { ...lair, ...flags }), false);
  }
  for (let i = 0; i < 5; i++) recordTrophyClear(game, lair);
  assert.equal(state.credit, 1);
  assert.equal(state.huntClears, 2);
  assert.deepEqual(readTrophyExchange(game.trophyExchange)[boss], state);
  for (let i = 0; i < 10; i++) recordTrophyClear(game, lair);
  assert.equal(trophyHuntProgress(state).remaining, 0);
  assert.equal(state.huntClears, 2);
});

test('a chosen trophy is guaranteed through registered lair clears and can only be claimed once', () => {
  const boss = 'kelong_king_crab';
  const [, target] = trophyPool(boss);
  const bus = new EventBus();
  const game = { bus, inventory: new Inventory(bus), kills: { [boss]: 1 },
    world: { npcSpawns: [{ npcId: boss, x: 5, y: 8 }] }, msg() {} };
  const lair = { npcId: boss, alive: true, spawnX: 5, spawnY: 8, def: { boss: true, fixed: true, attackable: true } };
  assert.ok(selectTrophy(game, boss, target));
  for (const other of [{ worldBoss: true }, { wave: true }, { temporary: true }, { rqFoe: 'quest' }, { spawnY: 9 }, { alive: false }]) {
    assert.equal(recordTrophyClear(game, { ...lair, ...other }), false);
  }
  for (let i = 1; i < TROPHY_CLEARS_PER_CREDIT; i++) assert.ok(recordTrophyClear(game, lair));
  game.trophyExchange = readTrophyExchange(game.trophyExchange);
  const state = trophyState(game, boss);
  assert.equal(state.huntClears, TROPHY_CLEARS_PER_CREDIT - 1);
  assert.ok(recordTrophyClear(game, lair));
  assert.equal(state.credit, 1);
  const { remaining } = trophyHuntProgress(state);
  for (let i = 0; i < remaining; i++) assert.ok(recordTrophyClear(game, lair));
  assert.equal(game.inventory.count(target), 0, 'progress does not pay an extra drop');
  let extraClaim;
  bus.on('inventory', () => { extraClaim = claimTrophy(game, boss); });
  assert.ok(claimTrophy(game, boss));
  assert.equal(extraClaim, false, 'inventory listeners see the spent credits');
  assert.equal(game.inventory.count(target), 1);
  assert.equal(state.credit, 0);
});

test('retired lair trophy credits and partial clears transfer to the original boss', () => {
  const boss = 'kelong_king_crab', old = 'lair_kelong_king_crab';
  const [target, other] = trophyPool(boss);
  assert.deepEqual(trophyPool(old), []);
  const data = { credit: 2, huntClears: 12, target: fieldGearId(target) };
  const game = { kills: { [old]: 1 }, trophyExchange: readTrophyExchange({ [old]: data }) };
  assert.deepEqual(trophyState(game, boss), { credit: 2, huntClears: 12, target });
  const active = { credit: 1, huntClears: 4, target: other };
  const both = { [boss]: { credit: 4, huntClears: 1, target: other } };
  assert.deepEqual(readTrophyExchange({ [old]: data, [boss]: active }), both);
  assert.deepEqual(readTrophyExchange({ [boss]: active, [old]: data }), both);
  assert.deepEqual(readTrophyExchange(both), both);
});

test('visited stops, cosmetic gear, boss credits and personal records survive a save', () => {
  const game = new Game({ layout: 'singapore' });
  game.chooseClass('rogue');
  const tile = game.playerTile();
  assert.ok(addTripStop(game, { ...tile, label: 'Town Bank' }));
  assert.equal(addTripStop(game, { ...tile, label: 'Duplicate' }), false);
  assert.equal(addTripStop(game, { x: -1, y: tile.y }), false);
  assert.deepEqual(previewTrip(game), [[]]);
  assert.ok(goTripStop(game, 0));
  updateTripArrival(game);
  assert.equal(game.tripStops[0].done, true);

  const before = { ...game.equipment.slots };
  const savedLook = { head: 'bronze_helm', cape: 'batik_cape', weapon: 'iron_dagger', dye: 'pandan' };
  game.appearance = readAppearance(savedLook);
  assert.deepEqual({ ...game.equipment.slots }, before);
  assert.deepEqual(game.appearance, savedLook);
  assert.equal(equippedWeaponAppearance(game.equipment).weaponId, before.weapon);

  const boss = 'kelong_king_crab', [duplicate, reward] = trophyPool(boss);
  assert.ok(duplicate && reward);
  game.inventory.add(duplicate, 5);
  assert.equal(turnInTrophy(game, boss, duplicate), false, 'a first clear unlocks the exchange');
  game.kills[boss] = 1;
  assert.ok(selectTrophy(game, boss, reward));
  assert.equal(selectTrophy(game, boss, 'bronze_helm'), false);
  assert.equal(claimTrophy(game, boss), false);
  for (let i = 0; i < 4; i++) assert.ok(turnInTrophy(game, boss, duplicate));
  assert.equal(spareTrophies(game, duplicate), 0);
  assert.equal(turnInTrophy(game, boss, duplicate), false);
  assert.ok(claimTrophy(game, boss));
  assert.equal(game.inventory.count(duplicate), 1);
  assert.equal(game.inventory.count(reward), 1);

  assert.ok(recordFishHaul(game, 'raw_dragon_arowana', 11));
  assert.equal(recordFishHaul(game, 'raw_anchovy', 4), false);
  game.tickCount = 19;
  assert.ok(recordAgilityLap(game, '3,4', 10, tile));
  assert.equal(recordAgilityLap(game, '3,4', 4, tile), false);
  game.hawker.bestStreak = 9;
  assert.ok(hasFieldRecord(game, 'hawker'));
  assert.ok(toggleRecordDisplay(game, 'fishing'));
  assert.ok(toggleRecordDisplay(game, 'hawker'));

  const raw = JSON.stringify(snapshot(game));
  const oldStorage = globalThis.localStorage;
  globalThis.localStorage = { getItem: (key) => key === SAVE_KEY ? raw : null };
  try {
    const loaded = new Game({ layout: 'singapore' });
    assert.ok(loadGame(loaded));
    assert.deepEqual(loaded.tripStops, [{ ...tile, label: 'Town Bank', done: true }]);
    assert.deepEqual(loaded.appearance, game.appearance);
    assert.deepEqual(equippedWeaponAppearance(loaded.equipment), equippedWeaponAppearance(game.equipment));
    assert.deepEqual(trophyState(loaded, boss), { credit: 1, target: reward });
    assert.equal(loaded.fieldRecords.fish.qty, 11);
    assert.equal(loaded.fieldRecords.laps['3,4'].ms, Math.round(9 * TICK_MS));
    assert.deepEqual(loaded.fieldRecords.display, ['fishing', 'hawker']);
  } finally {
    if (oldStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = oldStorage;
  }
});

test('raincaps grow for one harvest after rain and the tide changes the walking route', () => {
  const game = new Game({ layout: 'singapore' });
  const { raincapPatch, tidalRoute: route } = game.world;
  const poses = [];
  game.bus.on('skillpose', (event) => poses.push(event));
  assert.ok(raincapPatch);
  assert.ok(gatherSources().some((source) => source.gives.some(({ id }) => id === 'raincap_mushroom')));
  assert.equal(gatherRaincaps(game), false);
  const postRain = Array.from({ length: 50 }, (_, i) => i * WEATHER_SLOT_MS).find((ms) => fieldForecast(ms).damp);
  assert.ok(postRain > 0);
  game.playMs = postRain;
  assert.ok(gatherRaincaps(game));
  assert.equal(gatherRaincaps(game), false);
  assert.equal(game.inventory.count('raincap_mushroom'), 3);
  assert.deepEqual(poses, [{ id: 'forage', prop: 'raincap_mushroom', target: raincapPatch }]);

  syncFieldSites(game, 0);
  assert.equal(route.open, true);
  const shortcut = findPath(game.pathCfg(), route.start, route.end);
  assert.equal(shortcut.length, route.tiles.length + 1);
  syncFieldSites(game, 81000, route.tiles[0]);
  assert.equal(route.open, true, 'a player already crossing can finish');
  syncFieldSites(game, 81000);
  assert.equal(route.open, false);
  const dryPath = findPath(game.pathCfg(), route.start, route.end);
  assert.ok(dryPath.length > shortcut.length);
  assert.ok(route.tiles.every(({ x, y }) => game.world.isBlocked(x, y)));
});

test('touch placement and sizes are bounded independently for each orientation', () => {
  const layouts = readTouchLayouts({
    portrait: { stick: { x: -9, y: 113, size: 110 } },
    landscape: { quick: { x: 34.8, y: 72, size: 900 } },
    desktop: { quick: {} },
  });
  assert.deepEqual(layouts.portrait.stick, { x: 0, y: 100, size: 110 });
  assert.deepEqual(layouts.landscape.quick, { x: 35, y: 72, size: 68 });
  assert.equal(layouts.landscape.stick.size, 88);
  assert.equal(layouts.desktop, undefined);
});
