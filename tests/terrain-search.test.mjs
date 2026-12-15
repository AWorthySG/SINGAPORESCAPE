import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OBJECTS } from '../src/data/objects.js';
import { siteLevel } from '../src/data/fishingWaters.js';
import { NPCS } from '../src/data/npcs.js';
import { MRT_NETWORK } from '../src/data/mrtNetwork.js';
import { Game } from '../src/game/game.js';
import { bestSpotsFor } from '../src/game/skillguide.js';
import { createTerrainSearch, mapTrainingTarget, mapTravelWarning } from '../src/ui/terrainmap.js';

const node = (objId, x, y = 0) => ({ objId, x, y, def: OBJECTS[objId] });
function mapGame(objects) {
  const zones = [
    { name: 'Jurong Forest', x0: 0, y0: 0, x1: 39, y1: 30 },
    { name: 'Changi Coast', x0: 40, y0: 0, x1: 69, y1: 30 },
    { name: 'The Wilderness', x0: 70, y0: 0, x1: 99, y1: 30, wilderness: true },
  ];
  return {
    world: {
      objects, zones, stations: [{ name: 'Changi', id: 'changi', x: 45, y: 1 }],
      ferryLinks: [{ from: { name: 'Changi Pier', x: 46, y: 2 }, to: { name: 'St John’s Island', x: 2, y: 1 } }],
      groves: [{ name: 'Golden Grove', cx: 49, cy: 13 }],
      zoneAt: (x) => zones.find((z) => z.x0 <= x && x <= z.x1),
      objectAt: (x, y) => objects.find((o) => o.x === x && o.y === y),
    },
    player: { x: 0, y: 0 }, skills: { level: () => 1 }, fightLevel: () => 1,
    npcs: [{ name: 'Merchant', def: { shop: true }, spawnX: 7, spawnY: 8 }],
    hasTool: () => true, inventory: { canAdd: () => 1 },
  };
}

test('terrain search reaches every spot beyond the nearby picker and matches yield, district and skill together', () => {
  const remote = node('iron_rock', 43, 3);
  const objects = [...Array.from({ length: 21 }, (_, i) => node('copper_rock', i + 1)), remote,
    { ...node('iron_rock', 41), worldEvent: true }, node('tree', 9, 5)];
  const game = mapGame(objects), find = createTerrainSearch(game);
  assert.equal(find('rocks').length, 22);
  assert.equal(find('ore').length, 22, 'ore does not match the district word Forest');
  const [iron] = find(' CHANGI   iron-ore mining ');
  assert.equal(iron.marker.obj, remote, 'select the real object for Go, not a copy or a spent event');
  assert.equal(iron.district, 'Changi Coast');
  assert.equal(iron.distance, 43);
  assert.match(iron.needs, /Mining 60/);
  assert.match(iron.needs, /pickaxe/);
  assert.equal(iron.unavailable, true);
  assert.deepEqual(find('   '), []);
  assert.deepEqual(find('oak logs'), []);
});

test('Community Gardening maps both seed plots and shared beds and shows the crop in a plot', () => {
  const plot = node('farm_patch', 1), bed = node('coffee_garden', 3);
  const find = createTerrainSearch(mapGame([plot, bed]));
  assert.deepEqual(find('community gardening').map((r) => r.marker.obj), [plot, bed]);
  assert.equal(find('shared beds coffee')[0].marker.f, find('seed plots')[0].marker.f);
  assert.match(find('farming')[0].needs, /Plant a seed/);
  plot.crop = 'chilli';
  plot.growLeft = 30;
  assert.match(find('chilli')[0].needs, /Growing · 18s left/);
  plot.growLeft = 0;
  assert.match(find('chilli')[0].needs, /Ready to harvest/);
  assert.match(find('sugarcane')[0].needs, /No seed needed/);
});

test('nearest usable first rechecks tools, levels, regrowth and distance without reopening the map', () => {
  // Waters are fished by rod with the tackle in your bag (#1083, #1086): the
  // Celestial Peaks tarns open to a grub only at a high Fishing level.
  const tarn = node('celestial_tarns', 1), farther = node('kampong_pond', 3, 9), nearer = node('kampong_pond', 5, 3);
  const game = mapGame([tarn, farther, nearer]);
  game.fishingTackle = 'grub';
  let grubs = 1;
  game.inventory.count = (id) => (id === 'soft_grub_lure' ? grubs : 0);
  const tarnLevel = siteLevel(OBJECTS.celestial_tarns, 'grub');
  assert.ok(tarnLevel > 1);
  const find = createTerrainSearch(game);
  assert.deepEqual(find('fish').map((r) => r.marker.obj), [nearer, farther, tarn]);
  assert.match(find('fish').at(-1).needs, new RegExp(`Fishing ${tarnLevel}`));
  const trout = OBJECTS.kampong_pond.catches.find((c) => c.id === 'raw_trout').level;
  assert.match(find('raw trout').find((r) => r.marker.obj === nearer).blocked, new RegExp(`Raw trout needs Fishing ${trout}`));
  game.skills.level = () => tarnLevel;
  game.hasTool = (tag) => tag !== 'rod';
  assert.match(find('trout')[0].blocked, /fishing rod/);
  assert.ok(find('fish').every((r) => r.unavailable), 'no rod, no water');
  game.hasTool = () => true;
  assert.equal(find('fish')[0].marker.obj, tarn);
  game.player.y = 10;
  assert.equal(find('fish')[0].marker.obj, farther);
  grubs = 0;
  assert.ok(find('fish').every((r) => r.unavailable), 'no grub in the bag, no water');
  const oak = node('oak', 2), other = node('oak', 8);
  const trees = mapGame([oak, other]);
  trees.skills.level = () => oak.def.level;
  const grove = createTerrainSearch(trees);
  oak.depleted = true;
  assert.equal(grove('oak logs')[0].marker.obj, other);
  oak.depleted = false;
  assert.equal(grove('oak logs')[0].marker.obj, oak);
});

test('forage fibres, trap drops and dig catches use the guide’s item and tool rules', () => {
  const game = mapGame([node('mint_verge', 3), node('bird_snare', 6), node('kampong_ruins', 9)]);
  game.hasTool = () => false;
  const find = createTerrainSearch(game);
  assert.equal(find('paper reed')[0].marker.f, 'forage');
  assert.match(find('feather')[0].blocked, /hunting snare/);
  const [site] = find('pottery shard');
  assert.equal(site.unavailable, false);
  assert.match(site.needs, /Archaeology 1/);
  assert.doesNotMatch(site.needs, /trowel/);
});

test('search keeps crossing destinations, station actions and district warnings independently of map layers', () => {
  const game = mapGame([node('bank_booth', 48), node('anvil', 73)]);
  game.npcs.push({ npcId: 'chilli_crab', def: NPCS.chilli_crab, name: NPCS.chilli_crab.name, x: 50, y: 2, alive: true });
  const find = createTerrainSearch(game);
  assert.equal(find('changi bank')[0].marker.f, 'bank');
  assert.equal(find('shops')[0].marker.label, 'Merchant');
  assert.equal(find('changi mrt')[0].marker.station.id, 'changi');
  const [boss] = find('chilli crab');
  assert.equal(boss.marker.boss, 'chilli_crab');
  assert.equal(boss.unavailable, true, 'even a boss beyond your level can still be previewed');
  assert.ok(find("st john's ferry").some(({ marker }) => marker.crossing === game.world.ferryLinks[0].to));
  assert.equal(find('golden grove')[0].marker.x, 49);
  assert.ok(find('changi coast').some(({ marker }) => marker.label === 'Changi Coast'));
  const [workshop] = find('wilderness smithing');
  assert.equal(mapTravelWarning(game, workshop.marker), 'Wilderness');
});

test('the map finds MRT districts, interchange codes and old signs without duplicate zone results', () => {
  const game = mapGame([]);
  // Put prefix matches such as TE10 closer to the player than TE1.
  game.world.stations = MRT_NETWORK.map(s => ({ ...s, x: s.id === 'woodlands_north' ? 30 : 10, y: 6 }));
  game.world.zones.push({ name: 'Mayflower', x0: 10, x1: 12, y0: 4, y1: 6, mrt: true });
  const find = createTerrainSearch(game);
  for (const [query, id] of [['TE1', 'woodlands_north'], ['te 6', 'mayflower'], ['NS16', 'ang_mo_kio'], ['CR11', 'ang_mo_kio'],
    ['Ang Mo Kio MRT', 'ang_mo_kio'], ['AMK', 'ang_mo_kio'], ['CE1', 'bayfront'], ['CE2', 'marina_bay']]) {
    assert.equal(find(query)[0]?.marker.station?.id, id, query);
  }
  assert.deepEqual(find('Mayflower').map(r => r.marker.station?.id), ['mayflower']);
});

test('Find training previews a real spawn in the recommended region without starting travel', () => {
  const game = new Game();
  game.travelToTile = () => assert.fail('the player must choose to travel');
  for (const level of [1, 35, 450, 4000]) {
    game.fightLevel = () => level;
    const target = mapTrainingTarget(game);
    const [spot] = bestSpotsFor(game, level, 1);
    assert.ok(target, `training target for level ${level}`);
    const { x, y } = target;
    const region = game.world.zoneAt(x, y);
    assert.equal(target.label, spot.region);
    assert.equal(region.name, spot.region);
    assert.ok(!region.wilderness && !game.world.isBlocked(x, y));
    assert.ok(game.npcs.some(n => n.spawnX === x && n.spawnY === y && !n.def.boss && spot.near.includes(n.npcId)));
  }
});
