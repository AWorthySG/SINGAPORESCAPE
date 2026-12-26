import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PORT_SIGHTS } from '../src/data/portArchitecture.js';
import { buildOverseasWorld } from '../src/data/overseasWorld.js';
import malaysia from '../src/data/travelMalaysia.js';
import indonesia from '../src/data/travelIndonesia.js';
import { World } from '../src/game/world.js';
import { NPC } from '../src/game/npc.js';
import { Renderer } from '../src/render/renderer.js';
import { sameMinimapTerrain } from '../src/render/minimapart.js';
import { visibleDistrictScenery, districtSceneryTiles } from '../src/render/districtscenery.js';
import { heritageLocations } from '../src/render/heritagewalk.js';
import { overseasPlaces } from '../src/ui/overseasAtlas.js';

for (const [country, chart] of [['Malaysia', malaysia], ['Indonesia', indonesia]]) {
  test(country + ' destinations belong to this world and have no Singapore scenery', () => {
    const world = new World();
    world.build(buildOverseasWorld(country, chart));
    const game = { world, player: world.spawnPoint, npcs: world.npcSpawns.map(
      ({ npcId, x, y, wander, opts }) => new NPC(npcId, x, y, wander, opts)) };
    const towns = overseasPlaces(game, 'Towns');
    assert.equal(towns.length, 3);
    const sights = overseasPlaces(game, 'Landmarks');
    assert.equal(sights.length, 36);
    assert.equal(new Set(sights.map(entry => entry.picture.src)).size, 36);
    for (const { at, sight, picture } of sights) {
      assert.equal(world.isBlocked(at.x, at.y), false);
      assert.equal(picture.src.split('?')[0], 'assets/overseas/' + sight.portTown + '/' + sight.sight + '.webp');
    }
    for (const { town, picture } of towns) {
      assert.ok(world.landmarks.some(o => o.overseasTown === town.id && o.def.name === PORT_SIGHTS[town.id].centre[0]));
      assert.equal(picture.src, 'assets/overseas/' + town.id + '.webp');
      assert.equal(world.isBlocked(town.x, town.y), false);
    }
    const bosses = overseasPlaces(game, 'Bosses');
    const monsters = overseasPlaces(game, 'Monsters');
    assert.ok(bosses.length && monsters.length);
    assert.ok(bosses.every(({ at }) => game.npcs.includes(at) && at.def.boss));
    assert.ok(monsters.every(({ at }) => game.npcs.includes(at) && at.def.attackable && !at.def.boss));
    const local = overseasPlaces(game, 'Local finds');
    assert.equal(local.length, 10);
    assert.ok(local.every(entry => entry.picture?.src && entry.obj.def.skill));
    const resources = overseasPlaces(game, 'Resources');
    assert.ok(resources.some(({ obj }) => obj.def.skill === 'fishing'));
    assert.ok(resources.every(({ obj }) => world.objects.includes(obj)));
    assert.deepEqual(visibleDistrictScenery(world, 0, 0, world.width, world.height, ['previous']), []);
    assert.deepEqual(districtSceneryTiles(world), []);
    assert.deepEqual(heritageLocations(world).photos, []);
  });
}

test('atlas points to a ready resource ahead of a nearer depleted one', () => {
  const tree = { x: 1, y: 2, objId: 'tree', def: { name: 'Tree', skill: 'woodcutting' }, depleted: true };
  const other = { ...tree, x: 7, depleted: false };
  const game = { world: { objects: [tree, other] }, player: { x: 2, y: 2 } };
  assert.deepEqual(overseasPlaces(game, 'Resources').map(place => place.obj), [other]);
  tree.depleted = false;
  assert.deepEqual(overseasPlaces(game, 'Resources').map(place => place.obj), [tree]);
});

test('a round trip invalidates the old terrain, including identical coordinates', () => {
  const home = { width: 1, height: 1, terrain: [1] };
  const away = { ...home, country: 'Indonesia' };
  assert.equal(sameMinimapTerrain(home, away), false);
  const terrainCanvas = { chunks: new Map(), order: [] };
  const renderer = { _renderWorld: home, terrainCanvas, _travelForecast: { reset() {} } };
  for (const world of [away, home]) {
    terrainCanvas.chunks.set('0,0', {});
    terrainCanvas.order.push('0,0');
    renderer._travelPreview = renderer._routeArt = {};
    Renderer.prototype._rebindWorld.call(renderer, renderer._renderWorld);
    assert.equal(terrainCanvas.chunks.size, 1);
    Renderer.prototype._rebindWorld.call(renderer, world);
    assert.equal(terrainCanvas.chunks.size, 0);
    assert.deepEqual(terrainCanvas.order, []);
    assert.equal(renderer._travelPreview, null);
    assert.equal(renderer._routeArt, null);
  }
});
