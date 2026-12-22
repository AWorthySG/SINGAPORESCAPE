import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { MRT_FARE } from '../src/data/transport.js';
import { findTravelRoute } from '../src/engine/pathfinding.js';
import { planTravel } from '../src/game/travel.js';

// A short chase down an open street with a station near the foe.
function street() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: key => store.delete(key),
  };
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  const stop = { id: 'kampong_glam', name: 'Kampong Glam', x: 56, y: 55 };
  const home = g.world.zoneAt(g.player.x, g.player.y);
  g.world.stations = [stop];
  g.world.station = id => id === stop.id ? stop : null;
  g.stationsFound.add(stop.id);
  g.world.zoneAt = () => home;
  g.world.ferryLinks = [];
  g.world.isBlocked = () => false;
  g.pathCfg = () => ({ width: 72, height: 70, isBlocked: g.world.isBlocked });
  g._placePlayer(48, 55);
  g.attackRange = () => 1;
  g.player.attackCooldown = 10;
  const foe = new NPC('rat', 60, 55, 0, {});
  foe.def = { ...foe.def, level: 1 };
  g.npcs = [foe];
  g.inventory.add('coins', 2 * MRT_FARE);
  g.autoBattle = true;
  g.autoCfg.target = 'rat';
  return { g, foe, stop, coins: () => g.inventory.count('coins') };
}

test('a local Auto Battle chase takes one shorter ride and keeps its chosen foe', () => {
  const { g, foe, stop, coins } = street(), before = coins();
  g._autoRun(() => g._engageAutoPick());
  assert.equal(g.player.x, stop.x);
  assert.equal(g.player.action?.npc, foe);
  assert.equal(g.player.path.at(-1)?.x, foe.x - 1);
  g._autoRun(() => g._autoMrtUpgrade());
  assert.equal(coins(), before - MRT_FARE);
});

test('a short automatic chase can upgrade when its fare or clearance becomes available', () => {
  for (const blocker of ['fare', 'attacker']) {
    const { g, foe, stop, coins } = street();
    if (blocker === 'fare') g.inventory.remove('coins', coins());
    else foe.target = g.player;
    g._autoRun(() => g._engageAutoPick());
    assert.equal(g.player.x, 48);
    assert.ok(g.player.path.length > 0 && g.player.path.length < 40);
    if (blocker === 'fare') g.inventory.add('coins', 2 * MRT_FARE);
    else foe.target = null;
    const before = coins();
    g._autoRun(() => { g._autoMrtUpgrade(); g._autoMrtUpgrade(); });
    assert.equal(g.player.x, stop.x);
    assert.equal(g.player.action?.npc, foe);
    assert.equal(coins(), before - MRT_FARE);
  }
});

test('manual attacks and enemies already within weapon reach spend no fare', () => {
  const { g, foe, coins } = street(), before = coins();
  g.attackNpc(foe);
  g._autoRun(() => g._autoMrtUpgrade());
  assert.equal(g.player.x, 48);
  g._placePlayer(foe.x - 1, foe.y);
  g._autoRun(() => g._attackAutoPick(foe));
  assert.equal(coins(), before);
});

test('an automated local walk considers the train but honours restricted stops', () => {
  const { g, foe, stop } = street();
  const options = { walkLimit: 30, preferFastTravel: false };
  assert.equal(planTravel(g, [foe], options).st, undefined);
  g._autoRun(() => {
    assert.equal(planTravel(g, [foe], options).st, stop);
    assert.equal(planTravel(g, [foe], { ...options, canUseStation: at => at.x < stop.x }).st, undefined);
  });
});

test('an MRT tie can avoid a ferry, but never charges for an equal walk alone', () => {
  const cfg = { width: 15, height: 4, isBlocked: () => false };
  const start = { x: 1, y: 1 }, goal = { x: 12, y: 1 };
  const station = { name: 'Pier' };
  const stations = [{ station, arrival: { x: 11, y: 1 } }];
  const landing = { x: 2, y: 1 };
  const ferries = [{ landing, arrival: goal }];
  assert.equal(findTravelRoute(cfg, start, [goal], { stations, ferries }).ferry, landing);
  assert.equal(findTravelRoute(cfg, start, [goal], { stations, ferries, preferMrt: true }).st, station);
  assert.equal(findTravelRoute(cfg, start, [{ x: 6, y: 1 }], { stations, preferMrt: true }).st, undefined);
});
