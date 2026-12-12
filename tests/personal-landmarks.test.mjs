import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SAVE_KEY } from '../src/config.js';
import { geographicTile } from '../src/data/worldlayout.js';
import { currentLandmark, LANDMARK_LIMIT, LANDMARK_NAME_LIMIT, readLandmarks, removeLandmark, saveLandmark } from '../src/game/destinations.js';
import { Game } from '../src/game/game.js';
import { clearSave, loadGame, saveGame, snapshot } from '../src/game/save.js';
import { mountLandmarkControls } from '../src/ui/destinationui.js';
import { createTerrainSearch, mapTravelWarning } from '../src/ui/terrainmap.js';
import { UI } from '../src/ui/ui.js';

function mapGame() {
  const wild = { name: 'The Wilderness', x0: 0, x1: 99, y0: 0, y1: 39, wilderness: true };
  return {
    player: { x: 12, y: 3, tx: 15, ty: 4, moving: true, alive: true },
    world: {
      mapHeight: 40, height: 60, inBounds: (x, y) => x >= 0 && y >= 0 && x < 100 && y < 60,
      zones: [wild], zoneAt: (x) => x === 99 ? { instance: true } : wild,
      stations: [], objects: [],
    },
    npcs: [],
  };
}

test('Mark my position captures the tile underfoot before typing, then supports rename and removal', (t) => {
  const element = () => ({
    children: [], append(...nodes) { this.children.push(...nodes); },
    setAttribute() {}, classList: { add() {} }, focus() {}, select() {},
  });
  const old = globalThis.document;
  globalThis.document = { createElement: element };
  t.after(() => { if (old) globalThis.document = old; else delete globalThis.document; });
  const game = mapGame(), header = element();
  let selection;
  const controls = mountLandmarkControls(header, game, (target) => { selection = target; });
  const [row, form] = header.children;
  const mark = row.children[0], name = form.children[0].children[1];
  assert.equal(mark.textContent, 'Mark my position');
  mark.onclick();
  assert.equal(form.hidden, false);
  assert.equal(name.value, 'The Wilderness');
  game.player.x = 20;
  name.value = '  River   bend  ';
  form.onsubmit({ preventDefault() {} });
  assert.deepEqual(selection, { x: 12, y: 3, f: 'landmark', label: 'River bend' });
  assert.equal(game.saveSoon, true);
  controls.edit(selection);
  name.value = '河边';
  form.onsubmit({ preventDefault() {} });
  assert.deepEqual(game.personalLandmarks, [{ x: 12, y: 3, label: '河边' }]);
  game.saveSoon = false;
  controls.remove(selection);
  assert.equal(selection, null);
  assert.deepEqual(game.personalLandmarks, []);
  assert.equal(game.saveSoon, true);
});

test('landmarks are searchable plain tiles with normal danger warnings and confirmed route fares', () => {
  const game = mapGame(), point = { ...currentLandmark(game), label: '河边 River' };
  saveLandmark(game, { ...point, boss: 'merlion', eventId: 12, station: {} });
  game.player.x = 17;
  const [result] = createTerrainSearch(game)('河边 river');
  assert.deepEqual(result.marker, { ...point, f: 'landmark' });
  assert.equal(result.distance, 5);
  assert.equal(mapTravelWarning(game, result.marker), 'Wilderness');
  let route;
  game.travelToTile = (tile, marker, fare) => { route = { tile, marker, fare }; return true; };
  const ui = { game, modal: {}, closeModal() { this.modal = null; } };
  assert.equal(UI.prototype.startMapTravel.call(ui, result.marker, false, 0), true);
  assert.deepEqual(route, { tile: { x: 12, y: 3 }, marker: result.marker, fare: 0 });
  assert.equal(ui.modal, null);
});

test('instance and invalid pins are excluded, and a full list allows renaming without evicting another tile', () => {
  const game = mapGame(), p = currentLandmark(game);
  game.waves = { active: true };
  assert.equal(currentLandmark(game), null);
  assert.deepEqual(readLandmarks(game.world, [null, {}, { ...p, x: 99 }, { ...p, y: 40 },
    { ...p, x: -1 }, { ...p, x: 1.25 }, { ...p, label: ' ' }, p, p]), [p]);
  game.waves.active = false;
  for (let x = 0; x < LANDMARK_LIMIT; x++) assert.ok(saveLandmark(game, { ...p, x }));
  assert.equal(saveLandmark(game, { ...p, x: LANDMARK_LIMIT }), null);
  const changed = saveLandmark(game, { ...p, label: 'a'.repeat(100) });
  assert.equal(changed.label.length, LANDMARK_NAME_LIMIT);
  assert.deepEqual(currentLandmark(game), changed);
  assert.equal(game.personalLandmarks.length, LANDMARK_LIMIT);
  assert.equal(game.destinations, undefined);
});

test('pins follow a character to Singapore once, and older saves or a reset have no pins', () => {
  const data = new Map();
  globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  const old = new Game({ layout: 'legacy' });
  old.start();
  const point = saveLandmark(old, { ...currentLandmark(old), label: 'Home' });
  assert.ok(saveGame(old));
  const game = new Game({ layout: 'singapore' });
  assert.ok(loadGame(game));
  const expected = { ...geographicTile(point.x, point.y), label: 'Home' };
  assert.deepEqual(game.personalLandmarks, [expected]);
  assert.ok(saveGame(game));
  assert.ok(loadGame(game));
  assert.deepEqual(game.personalLandmarks, [expected]);
  assert.ok(removeLandmark(game, expected));
  assert.equal(snapshot(game).personalLandmarks, undefined);
  assert.ok(saveGame(game));
  saveLandmark(game, expected);
  assert.ok(loadGame(game));
  assert.deepEqual(game.personalLandmarks, []);
  clearSave();
  assert.equal(data.has(SAVE_KEY), false);
});
