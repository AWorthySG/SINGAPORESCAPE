import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY, TICK_MS } from '../src/config.js';
import { findPath, findTravelRoute } from '../src/engine/pathfinding.js';
import { readAppearance, visibleAppearance } from '../src/game/appearance.js';
import { claimTrophy, selectTrophy, spareTrophies, trophyPool, trophyState, turnInTrophy } from '../src/game/bossexchange.js';
import { hasFieldRecord, recordAgilityLap, recordFishHaul, toggleRecordDisplay } from '../src/game/fieldrecords.js';
import { fieldForecast, gatherRaincaps, syncFieldSites } from '../src/game/fieldweather.js';
import { Game } from '../src/game/game.js';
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
  game.appearance = readAppearance({ head: 'bronze_helm', cape: 'batik_cape', weapon: 'bronze_dagger', dye: 'pandan' });
  assert.deepEqual({ ...game.equipment.slots }, before);
  assert.equal(game.appearance.weapon, 'bronze_dagger', 'legacy weapon looks remain valid save data');
  assert.equal(visibleAppearance(game).weapon, undefined, 'the held item comes from equipment');
  assert.deepEqual([visibleAppearance(game).head, visibleAppearance(game).cape, visibleAppearance(game).dye.id],
    ['bronze_helm', 'batik_cape', 'pandan']);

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
