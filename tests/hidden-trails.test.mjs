import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { TRAILS, TRAIL_SETS, trailArt } from '../src/data/hiddenTrails.js';
import { ITEMS } from '../src/data/items.js';
import { Inventory } from '../src/game/inventory.js';
import { Gathering, GATHER_FUN } from '../src/game/gathering.js';
import { EventBus } from '../src/core/events.js';
import { FIRST_TRAIL, TRAIL_LIMIT, TRAIL_BOOST, TRAIL_XP, discoverTrail,
  followTrail, helpVisitor, meetTraveller, readTrails, trailProgress, useTrailSet } from '../src/game/hiddenTrails.js';
import { itemArtSrc } from '../src/render/icons.js';

function traveller() {
  const bus = new EventBus();
  const game = { bus, playMs: 0, tickCount: 0, inventory: new Inventory(bus), effects: [], msg() {},
    isNight: () => false, _inCombat: () => false,
    player: { alive: true, isMoving: true, renderCenter: () => ({ x: 42, y: 42 }) } };
  game.gathering = new Gathering(game);
  return game;
}

test('a dry streak guarantees visits, prefers new trails and preserves repeat finds during Auto', () => {
  const g = traveller();
  g.autoGather = g.backgroundProgress = true;
  const state = g.gathering.trails;
  for (const [skill, set] of Object.entries(TRAIL_SETS)) {
    const work = () => discoverTrail(g, skill, { x: 4, y: 5 }, () => .99);
    for (let i = 1; i < FIRST_TRAIL; i++) assert.equal(work(), undefined);
    assert.ok(work());
    for (let i = 0; i < TRAIL_LIMIT * 3; i++) work();
    assert.ok(set.every(t => trailProgress(state, t).found));
    assert.equal(set.reduce((n, t) => n + trailProgress(state, t).pending, 0), 4);
  }
  assert.equal(g.effects.length, 0);
});

test('a picked path and the original visitor survive reload and cannot pay out twice', () => {
  const game = traveller();
  const t = discoverTrail(game, 'woodcutting', { x: 3, y: 1 }, () => 0);
  assert.equal(t.id, 'orchard');
  assert.ok(followTrail(game, 'sunbird', 0));
  const snapshot = game.gathering.serialize();
  const next = traveller();
  next.isNight = () => true;
  next.gathering.load(snapshot);
  assert.equal(followTrail(next, 'sunbird', 1), false);
  assert.equal(helpVisitor(next, 'prism', 'sunbird', 0), null);
  assert.equal(helpVisitor(next, 'orchard', 'sunbird', 8), null);
  assert.equal(helpVisitor(next, 'orchard', 'sunbird', 0).keepsakes, 2);
  assert.equal(helpVisitor(next, 'orchard', 'sunbird', 0), null);
  assert.equal(next.inventory.count('sunwood'), 2);
  assert.equal(snapshot.trails.guests.sunbird.pending, 1);
  assert.equal(meetTraveller(next).id, 'squirrel');
  assert.equal(meetTraveller(next), undefined);
  assert.ok(followTrail(next, 'squirrel', 0));
  assert.equal(helpVisitor(next, 'orchard', 'squirrel', 1).keepsakes, 1);
  assert.equal(meetTraveller(next), undefined);
  assert.equal(trailProgress(next.gathering.trails, t).met, 2);
});

test('a set spends only matching keepsakes and its bonus ticks down only for the relevant skill', () => {
  const previous = GATHER_FUN.on;
  GATHER_FUN.on = true;
  try {
    const game = traveller(), skill = 'mining';
    assert.equal(useTrailSet(game, skill), false);
    for (const t of TRAIL_SETS.mining) game.inventory.add(t.item, 2);
    assert.ok(useTrailSet(game, skill));
    assert.equal(useTrailSet(game, skill), false);
    for (const t of TRAIL_SETS.mining) assert.equal(game.inventory.count(t.item), 1);
    discoverTrail(game, 'woodcutting', {}, () => .3);
    assert.equal(game.gathering.trails.tracks.mining.boost, TRAIL_BOOST);
    for (let i = 0; i < TRAIL_BOOST; i++) {
      assert.equal(game.gathering.xpMult(skill), TRAIL_XP);
      discoverTrail(game, skill, {}, () => .3);
    }
    assert.equal(game.gathering.xpMult(skill), 1);
    const bad = readTrails({ tracks: { mining: { boost: -8 } }, guests: { cat: { pending: -1, path: 1 } } });
    assert.deepEqual(bad, readTrails());
  } finally { GATHER_FUN.on = previous; }
});

test('every place, discovery, meeting and keepsake has individual artwork and valid rewards', () => {
  const art = new Set();
  function add(file) {
    const bytes = readFileSync(new URL('../' + file, import.meta.url));
    const hash = createHash('sha256').update(bytes).digest('hex');
    assert.ok(!art.has(hash), file);
    art.add(hash);
  }
  for (const t of TRAILS) {
    add(trailArt('find', t.id));
    add(trailArt('place', t.id));
    add(itemArtSrc(t.item).split('?')[0]);
    for (const guest of t.guests) {
      add(trailArt('guest', guest.id));
      for (const [, id, qty] of guest.actions) assert.ok(ITEMS[id] && qty > 0, id);
    }
  }
  assert.equal(art.size, 30);
});
