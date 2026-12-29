import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ATLAS_INSETS, ATLAS_PLACES, atlasDestination, atlasPoint, atlasRailPlaces, groupAtlasPins } from '../src/ui/atlas.js';
import { MRT_NETWORK } from '../src/data/mrtNetwork.js';
import { GEOGRAPHIC_PLACES, GEOGRAPHIC_PLACE_BY_ID } from '../src/data/geography.js';
import { trainingBand } from '../src/data/trainingBands.js';
import { buildWorld } from '../src/data/world.js';
import { World } from '../src/game/world.js';
import { currentLandmark } from '../src/game/destinations.js';
import { placeEntries } from '../src/game/cmdindex.js';
import { runEntry } from '../src/ui/cmdsearch.js';
import { UI } from '../src/ui/ui.js';
import { showRouteRequest } from '../src/ui/destinationui.js';
import { createTerrainSearch, mapTravelWarning } from '../src/ui/terrainmap.js';

test('the Singapore atlas is north-up and places its islands on the right sides of the mainland', () => {
  const named = (id) => atlasPoint(ATLAS_PLACES.find((place) => place.id === id));
  assert.ok(named('pulau_ubin').left > named('kampong_glam').left);
  assert.ok(named('tuas').left < named('bukit_timah').left);
  assert.ok(named('sungei_buloh').top < named('bukit_timah').top);
  assert.ok(named('sentosa').top > named('chinatown').top);
  assert.ok(named('southern_islands').top > named('sentosa').top);
  assert.ok(named('transit_road').top < named('kampong_glam').top);
  assert.ok(named('transit_road').left < named('punggol').left);
  assert.deepEqual(ATLAS_PLACES, GEOGRAPHIC_PLACES.filter((place) => place.kind !== 'fictional'));
  for (const place of ATLAS_PLACES) {
    const { left, top } = atlasPoint(place);
    assert.ok(left > 0 && left < 100 && top > 0 && top < 100, `${place.label} is inside the atlas`);
  }
});

test('the atlas maps every MRT stop once and resolves its entrance independently of heritage towns', () => {
  const stations = MRT_NETWORK.map((s, i) => ({ ...s, x: i, y: 42 }));
  const world = { stations: [...stations, { id: 'sentosa' }], station: id => stations.find(s => s.id === id),
    heritageTowns: [{ id: 'toa_payoh', name: 'Toa Payoh', x: 2, y: 8 }], zones: [] };
  const places = atlasRailPlaces(world);
  assert.equal(places.length, MRT_NETWORK.length);
  assert.equal(new Set(places.map(p => p.id)).size, MRT_NETWORK.length);
  for (const p of places) {
    const { left, top } = atlasPoint(p);
    assert.ok(left > 0 && left < 100 && top > 0 && top < 100, p.label);
    const arrival = atlasDestination(p, world);
    assert.equal(arrival.station, world.station(p.stationId), p.label);
    assert.equal(arrival.y, 42);
  }
  assert.equal(atlasDestination({ id: 'toa_payoh' }, world).y, 8);
  assert.deepEqual(atlasRailPlaces({ stations: [{ id: 'kampong_glam' }] }), []);
});

test('the painted atlas relief retains the base map size and every destination has art', () => {
  const relief = readFileSync(new URL('../assets/maps/singapore-atlas-relief.webp', import.meta.url));
  assert.equal(relief.toString('ascii', 12, 16), 'VP8X');
  assert.ok(relief[20] & 0x10, 'the relief layer has transparency');
  assert.deepEqual([relief.readUIntLE(24, 3) + 1, relief.readUIntLE(27, 3) + 1], [1200, 800]);
  for (const { id } of GEOGRAPHIC_PLACES) {
    assert.ok(ATLAS_INSETS[id], `${id} has an atlas inset`);
    const { art, caption } = ATLAS_INSETS[id];
    assert.ok(existsSync(new URL(`../${art}`, import.meta.url)), art);
    assert.ok(caption);
  }
  const islands = GEOGRAPHIC_PLACES.filter((p) => p.zone === 'Southern Islands');
  assert.equal(new Set(islands.map((p) => ATLAS_INSETS[p.id].art)).size, islands.length, 'each island shows its own artwork');
});

test('the atlas resolves station destinations through the runtime terrain and keeps walking destinations', () => {
  const world = new World();
  world.build(buildWorld(), { forward: (x, y) => ({ x: x + 1, y: y + 2 }) });
  const town = GEOGRAPHIC_PLACE_BY_ID.transit_road;
  const station = world.station(town.stationId);
  assert.deepEqual(atlasDestination(town, world), { x: station.x, y: station.y, label: `${station.name} MRT`, station });
  const wilderness = GEOGRAPHIC_PLACE_BY_ID.wilderness;
  const arrival = world.authoredTile(wilderness.landing);
  assert.deepEqual(atlasDestination(wilderness, world), { ...arrival, label: wilderness.label });
});

test('neighbourhoods use each layout’s arrival squares for the atlas, terrain, Go and Map', () => {
  const region = { name: 'Singapore', x0: 0, x1: 99, y0: 0, y1: 60 };
  const towns = [['tiong_bahru', 'Tiong Bahru'], ['joo_chiat', 'Joo Chiat'], ['toa_payoh', 'Toa Payoh']];
  for (const y of [12, 38]) {
    const heritageTowns = towns.map(([id, name], i) => {
      const x = 10 + 20 * i;
      return { id, name, x, y, x0: x - 4, x1: x + 4, y0: y - 2, y1: y + 2 };
    });
    const world = {
      zones: [region], zoneAt: () => region, heritageTowns, stations: [], mapHeight: 61, inBounds: () => true,
      objects: heritageTowns.map(({ x }) => ({ x: x - 1, y, objId: 'bank_booth', def: { type: 'bank', name: 'Bank' } })),
    };
    const game = { world, player: { x: 0, y, alive: true }, npcs: [], msg() {},
      travelToTile: (tile, { label }) => ({ ...tile, label }) };
    const label = { classList: { toggle() {} } };
    const ui = { game, el: { minimapRegion: label }, openWorldMap: (pin) => pin };
    const find = createTerrainSearch(game);
    for (const { id, name, x } of heritageTowns) {
      const target = { x, y, label: name };
      const arrival = atlasDestination({ id }, world);
      assert.deepEqual(arrival, { ...target, f: 'town' });
      assert.ok(existsSync(new URL(`../${ATLAS_INSETS[id].art}`, import.meta.url)));
      assert.deepEqual(find(name)[0].marker, arrival, 'town centre before nearby services');
      assert.equal(find(name + ' bank')[0].marker.x, x - 1);
      const entry = placeEntries(game).find((e) => e.label === name);
      assert.deepEqual(runEntry(ui, entry), target);
      assert.deepEqual(runEntry(ui, entry, true), target);
      game.player.x = x;
      UI.prototype.setRegion.call(ui, region.name);
      assert.equal(label.textContent, name);
      assert.deepEqual(currentLandmark(game), target);
      assert.equal(world.zoneAt(x, y), region);
      game.player.x = 0;
      UI.prototype.setRegion.call(ui, region.name);
      assert.equal(label.textContent, region.name);
    }
    assert.equal(find('Singapore bank').length, 3, 'the parent region still finds its services');
  }
});

test('ferry destinations show the arrival pier and boarding point instead of an MRT button', () => {
  const ubin = GEOGRAPHIC_PLACE_BY_ID.pulau_ubin;
  const link = {
    id: 'changi-ubin',
    from: { x: 250, y: 60, name: 'Changi Point Ferry Terminal', placeId: 'changi' },
    to: { x: 240, y: 42, name: 'Pulau Ubin', placeId: ubin.id },
  };
  const world = { zones: [], station: () => ({ x: 5, y: 8 }), ferryLinks: [link] };
  assert.deepEqual(atlasDestination(ubin, world), { x: 240, y: 42, label: 'Pulau Ubin', ferry: link });
});

test('map travel starts through the route planner and only dismisses the map when it succeeds', () => {
  const calls = [];
  let canTravel = false;
  const game = {
    player: { alive: true },
    world: { inBounds: () => true },
    travelToTile(tile, destination) { calls.push({ ...tile, label: destination.label }); return canTravel; },
    mrtFromMap(id) { calls.push(id); return canTravel; },
  };
  const ui = { game, modal: {}, closeModal() { this.modal = null; calls.push('close'); } };
  const st = { x: 28, y: 14, station: { id: 'chinatown' }, label: 'Chinatown' };
  assert.equal(UI.prototype.startMapTravel.call(ui, st), false);
  assert.notEqual(ui.modal, null);
  canTravel = true;
  assert.equal(UI.prototype.startMapTravel.call(ui, st), true);
  ui.modal = {};
  assert.equal(UI.prototype.startMapTravel.call(ui, st, true), true);
  const point = { x: 28, y: 14, label: 'Chinatown' };
  assert.deepEqual(calls, [point, point, 'close', 'chinatown', 'close']);
  assert.deepEqual(game.destinations.recents, [point]);
});

test('the atlas and terrain warn about Wilderness and compare local levels to fight level', () => {
  const peaks = { name: 'The Celestial Peaks', lo: 360, hi: 450 };
  const game = { world: { zoneAt: (x) => x === 1 ? { wilderness: true } : peaks },
    fightLevel: () => 10, skills: { combatLevel: () => 9 } };
  assert.equal(mapTravelWarning(game, { x: 1, y: 2 }), 'Wilderness');
  assert.equal(mapTravelWarning(game, { x: 2, y: 2 }), `Monsters Lv ${trainingBand(peaks).label} · Your fight level 10`);
  game.fightLevel = () => trainingBand(peaks).lo;
  assert.equal(mapTravelWarning(game, { x: 2, y: 2 }), '');
});

test('the map displays route feedback before searching and cancels a closed map request', (t) => {
  const schedule = globalThis.requestAnimationFrame;
  const frames = [];
  globalThis.requestAnimationFrame = (callback) => frames.push(callback);
  t.after(() => {
    if (schedule) globalThis.requestAnimationFrame = schedule;
    else delete globalThis.requestAnimationFrame;
  });
  const body = {};
  let closed = false, attempts = 0;
  const status = { hidden: true, isConnected: true, textContent: '',
    closest: (selector) => selector === '#modal-body' ? body : closed ? {} : null };
  const start = () => { attempts++; return false; };
  showRouteRequest(status, start);
  assert.equal(status.textContent, 'Finding route…');
  assert.equal(status.hidden, false);
  frames.shift()();
  assert.equal(attempts, 0, 'one frame is reserved for the acknowledgement');
  frames.shift()();
  assert.equal(attempts, 1);
  assert.match(status.textContent, /Could not start travel/u);
  showRouteRequest(status, () => assert.fail('the earlier destination must be replaced'));
  showRouteRequest(status, start);
  for (let i = 0; i < 4; i++) frames.shift()();
  assert.equal(attempts, 2);
  showRouteRequest(status, start);
  closed = true;
  frames.shift()();
  frames.shift()();
  assert.equal(attempts, 2);
});

test('atlas clusters keep the selected point and split with zoom without hiding a chain of stops', () => {
  const order = [20, 48, 78, 202].map(x => ({ x, y: 30, p: { label: 'Stop ' + x } }));
  const frame = { width: 200, height: 100, left: 0, top: 0, scale: 1 };
  const small = groupAtlasPins(order, frame, 44);
  assert.equal(small.length, 2);
  assert.equal(small[0].p, order[0].p);
  assert.deepEqual(small[0].members, [order[0].p, order[1].p]);
  assert.deepEqual(small[1].members, [order[2].p]);
  const large = groupAtlasPins(order, { ...frame, scale: 2 }, 44);
  assert.deepEqual(large.map(point => point.members.length), [1, 1, 1]);
  assert.equal(large[2].sx, 156);
});
