import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visibleDistrictScenery } from '../src/render/districtscenery.js';
import { RAIL_LANDMARKS } from '../src/render/rail/landmarks.js';
import { stationViews } from '../src/render/mrtViews.js';
import { trainView } from '../src/render/rail/trains.js';
import { TERRAIN } from '../src/data/world.js';
import { regionPageHTML } from '../src/ui/regionui.js';
import { regionTagline } from '../src/data/regiontaglines.js';
import { discoveryCategories } from '../src/game/discovery.js';
import { mrtRows } from '../src/data/compendium.js';
import { Game } from '../src/game/game.js';
import { SAVE_KEY } from '../src/config.js';
import { snapshot, loadGame } from '../src/game/save.js';
import { MRT_FARE, MRT_STATION_SIGNS, RAIL_STATIONS } from '../src/data/transport.js';
import { MRT_ROUTES } from '../src/data/mrtNetwork.js';
import { wayfindingInfo } from '../src/game/wayfinding.js';
import { regionInfo } from '../src/game/regioninfo.js';
import { planTravel, MAP_ROUTE_SEARCH_LIMIT } from '../src/game/travel.js';

test('every MRT code and branch leads to one named neighbourhood', () => {
  const names = new Set(), ids = new Set(), codes = new Set(), stories = new Set();
  for (const s of RAIL_STATIONS) {
    assert.ok(!ids.has(s.id) && !names.has(s.name) && !stories.has(s.blurb), s.name);
    assert.ok(s.blurb && s.theme && s.codes.length);
    ids.add(s.id);
    names.add(s.name);
    stories.add(s.blurb);
    for (const code of s.codes) {
      assert.ok(!codes.has(code) && MRT_ROUTES[code.slice(0, 2)].includes(s.id), code);
      codes.add(code);
    }
  }
  assert.equal(RAIL_STATIONS.filter(s => !s.preview).length, 146);
  assert.equal(RAIL_STATIONS.filter(s => s.preview).length, 49);
  for (const [line, last] of Object.entries({ NS: 28, EW: 33, CG: 2, NE: 18, CC: 34, DT: 37, TE: 32,
    JS: 12, JE: 7, JW: 5, CR: 23, CP: 4, DE: 2 })) {
    for (let i = 1; i <= last; i++) if (line !== 'NE' || i !== 2) assert.ok(codes.has(line + i), line + i);
  }
  assert.ok(codes.has('NS3A') && codes.has('TE22A') && codes.has('JS2A'));
});

test('every station has local artwork, a street and the right type of platform', () => {
  assert.deepEqual(Object.keys(RAIL_LANDMARKS).sort(), RAIL_STATIONS.map(s => s.id).sort());
  const designs = new Set(), platforms = { elevated: 0, surface: 0, underground: 0 };
  for (const station of RAIL_STATIONS) {
    const [main, ...row] = stationViews(station);
    assert.equal(main, RAIL_LANDMARKS[station.id]);
    assert.ok(main.label && station.approach && main.street && row.length >= 2, station.name);
    assert.ok([main, ...row].every(scene => typeof scene.draw === 'function'), station.name);
    assert.ok(!designs.has(main.draw), station.name);
    designs.add(main.draw);
    assert.equal(row.includes(trainView(station)), station.platform === 'elevated', station.name);
    if (!station.preview) platforms[station.platform]++;
  }
  assert.deepEqual(platforms, { elevated: 41, surface: 1, underground: 104 });
});

test('all Singapore stops accept rides to distinct, walkable entrances and remember visits', () => {
  const game = new Game({ layout: 'singapore' });
  game.chooseClass('rogue');
  const w = game.world;
  game.inventory.add('coins', 20000);
  const places = new Set(), component = w._walkComponent(w.spawnPoint);
  const issues = [];
  for (const stop of RAIL_STATIONS) {
    const { id, codes, name } = stop;
    const s = w.station(id);
    assert.ok(s && w.stations.includes(s), id);
    const obj = w.objectAt(s.x, s.y), z = w.zoneAt(s.x, s.y);
    if (places.has(w.idx(s.x, s.y)) || w.isBlocked(s.x, s.y) || w._walkComponent(s) !== component ||
        z?.name !== name || obj?.stationId !== id || obj?.def.type !== 'transport') {
      issues.push([id, s.x, s.y, z?.name, obj?.objId]);
    }
    places.add(w.idx(s.x, s.y));
    assert.equal(wayfindingInfo(w, obj).station.name, name);
    assert.deepEqual(MRT_STATION_SIGNS[id].badges.map(b => b.code), codes);
    assert.ok(game.mrtFromMap(id), id);
    assert.equal(game.player.x, s.x);
    assert.equal(game.player.y, s.y);
    if (!game.stationsFound.has(id) || !game.zonesVisited.has(name)) issues.push(['visit', id]);
  }
  assert.deepEqual(issues, []);
  assert.equal(places.size, 195);
  assert.equal(w.zones.filter(z => z.mrt).length, 192);
  assert.equal(new Set(w.stations.map(s => s.id)).size, w.stations.length);
  for (const id of ['pulau_ubin', 'coney', 'southern_islands']) assert.ok(!w.stations.includes(w.station(id)));
  for (const [id, name] of [['mayflower', 'Mayflower'], ['ang_mo_kio', 'Ang Mo Kio']]) {
    const st = w.station(id), info = regionInfo(game, name);
    assert.deepEqual(info.go, { x: st.x, y: st.y });
    assert.ok(game.foodCounters.some(o => w.zoneAt(o.x, o.y)?.name === name));
    const before = game.inventory.count('coins');
    assert.ok(game.travelTo(id));
    assert.equal(game.currentZoneName, name);
    assert.equal(game.inventory.count('coins'), before - MRT_FARE);
  }
  assert.ok(game.achievements.has('ang_mo_kio_trail'));
  assert.ok(discoveryCategories(game).find(c => c.id === 'mrt').done);
  assert.ok(mrtRows(game).some(([name, codes]) => name === 'Ang Mo Kio' && codes.includes('NS16')));
  assert.match(regionPageHTML(game, 'Mayflower'), /Kebun Baru/);
  assert.match(regionPageHTML(game, 'Mayflower'), /Mayflower Market &amp; Food Centre.*Ang Mo Kio Ave 4/);
  assert.match(regionPageHTML(game, 'Ang Mo Kio'), /AMK Hub.*Ang Mo Kio Ave 8/);
  assert.match(regionTagline('Ang Mo Kio'), /tomato/);
  const data = JSON.stringify(snapshot(game));
  game.stationsFound.clear();
  globalThis.localStorage = { getItem: key => key === SAVE_KEY ? data : null, setItem() {}, removeItem() {} };
  assert.ok(loadGame(game));
  for (const s of RAIL_STATIONS) assert.ok(game.stationsFound.has(s.id), s.name);
  const coins = game.inventory.count('coins');
  game.inventory.remove('coins', coins);
  assert.equal(game.travelTo('mayflower'), false);
  assert.equal(game.currentZoneName, 'Ang Mo Kio');
  game.inventory.add('coins', coins);
  for (const target of [w.station('mayflower'), w.station('pulau_ubin'), w.station('celestial_peaks'), w.station('rift_outpost')]) {
    const trip = planTravel(game, [target], { details: true, maxNodes: MAP_ROUTE_SEARCH_LIMIT });
    assert.ok(trip, target.name);
    if (target.access === 'ferry') assert.ok(trip.legs.some(l => l.kind === 'ferry'));
  }
});

test('rail districts have room for their landmarks and keep the walking paths clear', () => {
  const game = new Game({ layout: 'singapore' }), w = game.world;
  const places = visibleDistrictScenery(w, 0, 0, w.width, w.height, [], game.npcs);
  const byStation = new Map(places.filter(p => p.stationId).map(p => [p.stationId, p]));
  for (const id of ['ang_mo_kio', 'mayflower']) {
    assert.ok(byStation.has(id), id + ' has a street view beside the station');
  }
  assert.notEqual(byStation.get('ang_mo_kio').design, byStation.get('mayflower').design);
  for (const [id, place] of byStation) {
    const stop = w.station(id);
    assert.equal(w.zoneAt(place.x, place.y)?.name, stop.name);
    for (let x = place.x - place.span; x <= place.x + place.span; x++) {
      for (let y = place.y; y > place.y - place.above; y--) {
        assert.equal(w.objectAt(x, y), null, id + ' keeps the landing and objects clear');
        assert.ok(![TERRAIN.PATH, TERRAIN.WATER, TERRAIN.WOOD].includes(w.terrainAt(x, y)), id);
      }
    }
  }
  assert.deepEqual(RAIL_STATIONS.filter(s => byStation.get(s.id)?.design !== RAIL_LANDMARKS[s.id]).map(s => s.name), []);
  assert.ok(places.some(p => p.streetName === 'Ang Mo Kio Ave 4'));
  assert.ok(places.some(p => p.streetName === 'Ang Mo Kio Ave 8'));
  const signs = new Map(places.filter(p => p.streetName).map(p => [p.district, p.streetName]));
  assert.deepEqual(RAIL_STATIONS.filter(s => signs.get(s.name) !== s.approach).map(s => s.name), []);
  const st = w.station('mayflower');
  game._placePlayer(st.x + 1, st.y + 1);
  game.updateRegion();
  assert.ok(game.stationsFound.has('mayflower'), 'walking into the plaza counts too');
});
