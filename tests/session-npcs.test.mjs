import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { NpcIndex } from '../src/game/npcindex.js';
import { clearMechanic } from '../src/game/bossmech.js';

const foe = (x, y = 40) => new NPC('goblin', x, y, 0, { aggressive: false });

test('summons leave together without disturbing resident records, attackers or order', () => {
  const p = {}, first = foe(40), a = foe(41), b = foe(42), c = foe(43), last = foe(44);
  const index = new NpcIndex([first, a, b, c, last]).sync();
  const kept = index.records.get(first);
  for (const n of [a, b, c]) { n.temporary = true; n.target = p; }
  b.ally = true;
  assert.equal(index.liveAddCount(), 2);
  const before = index.actionNpcs(40, 40, 3);
  a.die(); c.alive = false;
  index.removeDeadTemporaries();
  assert.equal(index.sync().records.get(first), kept);
  assert.equal(index.liveAddCount(), 0);
  assert.equal(index.attackerCount(p), 1);
  assert.deepEqual(index.alliedNpcs(), [b]);
  assert.deepEqual(index.roster, [first, b, last]);
  assert.deepEqual(index.actionNpcs(40, 40, 3), [first, b, last]);
  assert.equal(before.length, 5, 'an in-progress action keeps its original iteration order');
  a.alive = true; a.target = p; a.x = 39;
  assert.equal(index.attackerCount(p), 1, 'a removed summon cannot rejoin the index by moving');
  index.roster.push(a);
  assert.equal(index.sync().liveAddCount(), 1);
  assert.deepEqual(index.around(40, 40, 10), [first, b, last, a]);
  b.ally = false;
  assert.equal(index.liveAddCount(), 2);
  const g = { player: { target: a }, _npcIndex: index };
  clearMechanic(g, { mech: { adds: [a, b, c] } });
  assert.equal(g.player.target, null);
  assert.deepEqual(index.roster, [first, last]);
  assert.equal(index.sync().records.get(first), kept);
});

test('each surviving wave monster stays visible as earlier ones die', () => {
  const resident = foe(200), wave = [foe(32), foe(50), foe(39), foe(44)];
  for (const n of wave) n.wave = n.temporary = true;
  const index = new NpcIndex([resident, ...wave]).sync();
  for (const dead of [wave[1], wave[0], wave[2]]) {
    dead.die();
    index.removeDeadTemporaries();
    const nearby = index.sync().around(40, 40, 12);
    assert.deepEqual(nearby.map(n => n.entityId), wave.filter(n => n.alive).map(n => n.entityId));
  }
});

test('tick and frame boxes cache different radii, with live ally and movement changes', () => {
  const a = foe(86), b = foe(87), far = foe(250);
  const index = new NpcIndex([a, b, far]).sync();
  const tick = () => index.frameNpcs(40, 40, 46, index.around(40, 40, 60), 'tickBox');
  const initial = tick();
  assert.deepEqual(initial, [a]);
  assert.deepEqual(index.frameNpcs(40, 40, 48, index.around(40, 40, 60)), [a, b]);
  assert.equal(tick(), initial);
  a.x = 87; b.x = 86; far.ally = true;
  assert.deepEqual(tick(), [b, far]);
  far.ally = false;
  assert.deepEqual(tick(), [b]);
});

test('Auto Battle preserves roster ties across cells and uses the right distance for each hunt', () => {
  const earlier = foe(64), later = foe(16), diagonal = foe(62, 62);
  const index = new NpcIndex([earlier, later, diagonal]).sync();
  const live = n => n.alive;
  assert.equal(index.nearest(40, 40, live), earlier);
  assert.equal(index.nearest(40, 40, live, 22), diagonal);
  assert.equal(index.nearest(40, 40, live, 21), null);
  earlier.die();
  assert.equal(index.nearest(40, 40, live), later);
  diagonal.x = 40; diagonal.y = 41;
  assert.equal(index.nearest(40, 40, live), diagonal);
  const visitor = { x: 40, y: 40, alive: true };
  index.roster.push(visitor);
  assert.equal(index.sync().nearest(40, 40, live), visitor);
  visitor.x = 300;
  assert.equal(index.nearest(40, 40, live), diagonal);
});

test('a short-range spread picks tied targets in spawn order with a live range filter', () => {
  const first = foe(48), target = foe(47), second = foe(46), distant = foe(72);
  const g = Object.assign(Object.create(Game.prototype), {
    _npcIndex: new NpcIndex([first, target, second, distant]),
    player: { x: 40, y: 40 },
    _aoeSpares: () => false,
    nearbyNpcs: () => assert.fail('a short spread should only need the action neighbourhood'),
  });
  assert.deepEqual(g._shortbowFan(target, 2), [first, second]);
  first.x = 73; distant.x = 48;
  assert.deepEqual(g._shortbowFan(target, 2), [second, distant]);
});

test('the monster timer samples only foreground ticks', () => {
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const game = new Game();
  game.ui = new Proxy({}, { get: () => () => {} });
  game.start(); game.chooseClass('swordsman');
  const samples = [];
  game.performanceStats = { monster: ms => samples.push(ms) };
  game.doTick();
  game.backgroundProgress = true;
  game.doTick();
  assert.equal(samples.length, 1);
  assert.ok(Number.isFinite(samples[0]) && samples[0] >= 0);
});
