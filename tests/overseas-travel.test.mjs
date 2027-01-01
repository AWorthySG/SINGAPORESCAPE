import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { buildOverseasWorld } from '../src/data/overseasWorld.js';
import Malaysia from '../src/data/travelMalaysia.js';
import Indonesia from '../src/data/travelIndonesia.js';
import { TOWN_RAIDS } from '../src/data/townRaids.js';
import { entryIssue } from '../src/game/expeditions.js';
import { prepareCountry, changeCountry } from '../src/game/overseasTravel.js';
import { snapshot, restoreSnapshot } from '../src/game/save.js';

function traveller() {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass('knight');
  game.ui = new Proxy({}, { get: () => () => {} });
  return game;
}

test('changing country swaps the active roster, grid, town raids and local cooldowns together', () => {
  const g = traveller();
  const singapore = g.world, npcs = g.npcs, player = g.player;
  const from = { x: player.x, y: player.y };
  const width = g.pathCfg().width;
  const lap = g._agilityLap;
  lap.add('home');
  for (const [country, chart] of Object.entries({ Malaysia, Indonesia })) {
    const scene = prepareCountry(g, buildOverseasWorld(country, chart));
    const raids = TOWN_RAIDS.filter(r => r.country === country);
    assert.ok(entryIssue(g, raids[0], 0));
    const homeTowns = g._worldBossTowns();
    g._autoTop = -1;
    g._autoTopFor = false;
    g.npcsOfKind('rat');
    assert.equal(changeCountry(g, scene), true);
    assert.ok(g._autoBandLo(false) >= 0);
    assert.notEqual(g._worldBossTowns(), homeTowns);
    assert.equal(g._singapore._npcIndex.byId, null);
    assert.ok(!g._agilityLap.has('home'));
    g._agilityLap.add(country);
    assert.equal(g.player, player);
    assert.equal(g.world.country, country);
    assert.equal(g.pathCfg().width, scene.world.width);
    assert.notEqual(g.npcs, npcs);
    assert.equal(entryIssue(g, raids[0], 0), '');
    assert.ok(entryIssue(g, raids[1], 0));
    const tree = g.world.objects.find(o => o.objId === 'tree');
    tree.depleted = 5;
    g.doTick();
    assert.equal(tree.depleted, 4);
    assert.ok(g.walkTo(g.world.towns[1]));
    assert.ok(player.path.length);
    assert.ok(changeCountry(g));
    assert.equal(player.path.length, 0);
    assert.equal(g.world, singapore);
    assert.equal(g.pathCfg().width, width);
    assert.equal(g.npcs, npcs);
    assert.equal(g._agilityLap, lap);
    assert.ok(!lap.has(country));
    assert.deepEqual({ x: player.x, y: player.y }, from);
    g.doTick();
    assert.equal(tree.depleted, 4);
    assert.ok(changeCountry(g, g._overseasScenes[country]));
    assert.ok(g._agilityLap.has(country));
    assert.ok(g.world.objects.includes(tree));
    assert.equal(tree.depleted, 4);
    assert.ok(changeCountry(g));
  }
});

test('saving abroad keeps Singapore coordinates and grave separate from the foreign visit', () => {
  const g = traveller();
  const home = { x: g.player.x, y: g.player.y };
  g.play.grave = { ...home, coins: 8, items: [], left: 180 };
  changeCountry(g, prepareCountry(g, buildOverseasWorld('Malaysia', Malaysia)));
  assert.equal(g.play.grave, null);
  const { x, y } = g.world.towns[1];
  Object.assign(g.player, { x, y });
  g.play.grave = { x, y, coins: 10, items: [], left: 80 };
  g.overseasQuests.melaka = { cleared: 0, active: true, count: 1, step: 0 };
  g.inventory.add('coins', 42);
  const data = snapshot(g);
  assert.equal(data.player.x, home.x);
  assert.equal(data.player.y, home.y);
  assert.equal(data.play.grave.coins, 8);
  assert.equal(data.awayWork, undefined);
  assert.equal(data.resumeTask, undefined);
  const loaded = traveller();
  assert.ok(restoreSnapshot(loaded, data));
  assert.equal(loaded.world.country, null);
  assert.equal(loaded.inventory.count('coins'), g.inventory.count('coins'));
  assert.equal(loaded.overseasQuests.melaka.count, 1);
  changeCountry(loaded, prepareCountry(loaded, buildOverseasWorld('Malaysia', Malaysia)));
  assert.deepEqual({ x: loaded.player.x, y: loaded.player.y }, { x, y });
  assert.equal(loaded.play.grave.coins, 10);
  changeCountry(loaded);
  assert.equal(loaded.play.grave.coins, 8);
});
