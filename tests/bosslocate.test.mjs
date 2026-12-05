// Bosses easier to locate (src/game/bossfinder.js tracking, src/ui/bossfinderui.js):
// Go tracks the boss until you are there and carries the trip on after a
// fight, the tracker row and minimap marker, the finder's "best for you" line,
// the note as you walk into a region with a lair, and the Boss Finder on the
// default quick bar.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { getNpc } from '../src/data/npcs.js';
import { QB_DEFAULT, QB_LATER } from '../src/game/quickbar.js';
import {
  bossLairs, bossTarget, goToBoss, trackBoss, stopTracking, trackInfo, bossTrackTick, bestBossFor, lairsByRegion,
  bossFinderList, tooStrong, ARRIVE, RESUME_IDLE, RESUME_MAX, ARRIVED_KEEP,
} from '../src/game/bossfinder.js';
import { bossTrackRows, bestBossHTML, regionLairNote, drawBossLairs } from '../src/ui/bossfinderui.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
let shared = null;
function freshGame() {
  if (!shared) {
    globalThis.localStorage = fakeStorage();
    clearSave();
    shared = new Game();
    shared.start();
    shared.chooseStartingStyle('melee');
  }
  const g = shared;
  g.kills = {};
  g.bossRecord = { beat: {}, lost: {} };
  delete g.fightLevel;
  delete g.travelToTile;
  g.autoBattle = false; g.autoQuest = false; g._driving = false; g._aggroAttackers = 0;
  g.bossTrack = null;
  g._worldBoss = null;
  const p = g.player;
  p.alive = true; p.target = null; p.path = []; p.clearAction?.();
  for (const n of bossLairs(g)) if (!n.alive) n.respawn();
  return g;
}

// A boss whose lair is far from the player (so "arrived" never fires by accident).
const farBoss = (g) => bossLairs(g).find((n) => Math.max(Math.abs(n.spawnX - g.player.x), Math.abs(n.spawnY - g.player.y)) > 40).npcId;

test('Go tracks the boss: the tracker row points at it with Stop, and Stop ends it', () => {
  const game = freshGame();
  const id = farBoss(game);
  const went = [];
  game.travelToTile = (t) => { went.push(t); return true; };
  assert.equal(goToBoss(game, id), true);
  assert.deepEqual(went[0], bossTarget(game, id));
  assert.equal(game.bossTrack.id, id);
  const info = trackInfo(game);
  assert.equal(info.name, getNpc(id).name, 'tracked, it shows its real name even before you have met it (owner\'s call)');
  assert.ok(info.dist > ARRIVE);
  assert.equal(info.status.state, 'alive');
  const [row] = bossTrackRows({ game });
  assert.ok(row.includes(`<b>${getNpc(id).name.split(',')[0]}</b>`) && !row.includes('Unknown'), 'the row names it');
  assert.match(row, /trk-boss/);
  assert.match(row, /bt-stop/);
  assert.match(row, new RegExp(`bt-dist">${info.dist}m<`), 'the distance shows (on phones too, as the tracker\'s other pointers: m for tiles)');
  assert.match(row, /trk-arrow/);
  game.kills[id] = 1;
  assert.match(bossTrackRows({ game })[0], new RegExp(getNpc(id).name));
  stopTracking(game);
  assert.equal(trackInfo(game), null);
  assert.deepEqual(bossTrackRows({ game }), []);
  // A trip that can't start leaves nothing tracked.
  game.travelToTile = () => false;
  assert.equal(goToBoss(game, id), false);
  assert.equal(game.bossTrack, null);
});

test('a fight on the way no longer ends the trip: it carries on, unless you steer or auto battle runs', () => {
  const game = freshGame();
  const id = farBoss(game), p = game.player;
  let trips = 0;
  game.travelToTile = () => { trips++; return true; };
  goToBoss(game, id);
  assert.equal(trips, 1);
  // Jumped on the way: the fight takes over, nothing happens yet.
  p.target = { alive: true, npcId: 'rat' };
  assert.equal(bossTrackTick(game), null);
  assert.equal(game.bossTrack.fought, true);
  // The fight is over and you stand idle: after RESUME_IDLE ticks the trip goes on.
  p.target = null;
  let r = null;
  for (let i = 0; i < RESUME_IDLE && !r; i++) r = bossTrackTick(game);
  assert.deepEqual(r, { kind: 'resumed', id });
  assert.equal(trips, 2);
  // Idle without a fight (you stopped on purpose): it leaves you be.
  for (let i = 0; i < 5; i++) assert.equal(bossTrackTick(game), null);
  assert.equal(trips, 2);
  // Auto battle picks its own fights: no carrying on.
  p.target = { alive: true }; bossTrackTick(game); p.target = null;
  game.autoBattle = true;
  for (let i = 0; i < 5; i++) bossTrackTick(game);
  assert.equal(trips, 2);
  game.autoBattle = false;
  // Taking the joystick hands the walking to you for the rest of the trip.
  game._driving = true; bossTrackTick(game); game._driving = false;
  assert.equal(game.bossTrack.auto, false);
  p.target = { alive: true }; bossTrackTick(game); p.target = null;
  for (let i = 0; i < 5; i++) bossTrackTick(game);
  assert.equal(trips, 2);
  assert.ok(game.bossTrack, 'still tracked: the row keeps pointing');
  // At most RESUME_MAX restarts on one trip.
  goToBoss(game, id);
  trips = 0;
  for (let k = 0; k < RESUME_MAX + 3; k++) {
    p.target = { alive: true }; bossTrackTick(game); p.target = null;
    for (let i = 0; i < RESUME_IDLE; i++) bossTrackTick(game);
  }
  assert.equal(trips, RESUME_MAX);
});

test('arriving says so and keeps the lair marked until you take the boss on, walk away or time passes', () => {
  const game = freshGame();
  const id = farBoss(game), p = game.player;
  game.travelToTile = () => true;
  trackBoss(game, id, { x: p.x + ARRIVE + 3, y: p.y });
  assert.equal(bossTrackTick(game), null, 'not there yet');
  game.bossTrack.x = p.x + ARRIVE;
  assert.deepEqual(bossTrackTick(game), { kind: 'arrived', id });
  assert.ok(game.bossTrack, 'still marked once there');
  assert.match(bossTrackRows({ game })[0], /here/);
  assert.equal(bossTrackTick(game), null, 'arrives once');
  // Taking the boss on ends it.
  p.target = { alive: true, npcId: id };
  bossTrackTick(game);
  assert.equal(game.bossTrack, null);
  p.target = null;
  // Walking well away ends it.
  trackBoss(game, id, { x: p.x + 2, y: p.y });
  bossTrackTick(game);
  game.bossTrack.x = p.x + ARRIVE * 4 + 1;
  bossTrackTick(game);
  assert.equal(game.bossTrack, null);
  // And so does waiting longer than ARRIVED_KEEP.
  trackBoss(game, id, { x: p.x + 2, y: p.y });
  bossTrackTick(game);
  game.tickCount += ARRIVED_KEEP + 1;
  bossTrackTick(game);
  assert.equal(game.bossTrack, null);
  // Dying stops tracking.
  trackBoss(game, id);
  p.alive = false;
  bossTrackTick(game);
  assert.equal(game.bossTrack, null);
  p.alive = true;
});

test('a roaming World Boss is followed as it moves', () => {
  const game = freshGame();
  const id = bossLairs(game)[0].npcId, p = game.player;
  game.travelToTile = () => true;
  game._worldBoss = { alive: true, npcId: id, x: p.x + 30, y: p.y, name: 'World Boss' };
  goToBoss(game, id);
  game._worldBoss.x = p.x + 20;
  bossTrackTick(game);
  assert.equal(game.bossTrack.x, p.x + 20);
  assert.equal(trackInfo(game).status.state, 'roaming');
  game._worldBoss = null;
});

test('the finder leads with the best boss for you, or the first one and when it becomes fair', () => {
  const game = freshGame();
  game.fightLevel = () => 3;
  const low = bestBossFor(game);
  assert.equal(low.fair, false);
  const lowest = Math.min(...bossFinderList(game).map((e) => e.level));
  assert.equal(low.entry.level, lowest);
  assert.ok(!tooStrong(lowest, low.fairAt) && tooStrong(lowest, low.fairAt - 1), 'fairAt is the first fight level it is fair at');
  const html = bestBossHTML(game, low);
  assert.match(html, /Every boss is above you/);
  assert.match(html, new RegExp(`fight level ${low.fairAt}`));
  assert.match(html, /data-act="go"/);
  assert.match(html, /data-act="map"/);
  assert.match(html, new RegExp(`data-id="${low.entry.id}"`));
  // A strong fighter who has beaten a boss: that one is a good match, and offered.
  game.fightLevel = () => 400;
  const beaten = bossFinderList(game).find((e) => !tooStrong(e.level, 400));
  game.bossRecord.beat[beaten.id] = true;
  const hi = bestBossFor(game);
  assert.equal(hi.fair, true);
  assert.equal(hi.entry.diff, 'good');
  assert.match(bestBossHTML(game, hi), /Best for you now/);
  assert.equal(bestBossHTML(game, null), '');
});

test('each lair belongs to one region, worked out once, and walking into one names its bosses', () => {
  const game = freshGame();
  const by = lairsByRegion(game);
  assert.equal(lairsByRegion(game), by, 'cached');
  const all = [...by.values()].flat();
  const named = bossLairs(game).filter((n) => game.world.zoneAt(n.spawnX ?? n.x, n.spawnY ?? n.y)?.name);
  assert.equal(all.length, named.length, 'every lair that stands in a region');
  assert.ok(all.length >= bossLairs(game).length - 2);
  assert.equal(new Set(all).size, all.length, 'each once');
  const [region, lairs] = [...by.entries()][0];
  const note = regionLairNote(game, region);
  assert.match(note, /Boss lairs? here/);
  assert.match(note, /an unknown boss/);
  assert.match(note, new RegExp(`data-act="bossregion:${region}"`));
  const id = lairs[0].npcId;
  game.kills[id] = 1;
  assert.match(regionLairNote(game, region), new RegExp(getNpc(id).name));
  const without = game.world.zones.map((z) => z.name).find((n) => !by.has(n));
  if (without) assert.equal(regionLairNote(game, without), null);
});

test('the minimap marks dead lairs and points at the tracked boss from the rim', () => {
  const game = freshGame();
  const calls = [];
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => calls.push([k, ...a])), set: (o, k, v) => { o[k] = v; return true; } });
  const p = game.player, id = farBoss(game);
  // Nothing tracked: no marker (and no badge art headlessly).
  drawBossLairs(ctx, game, 160, 160, p.x, p.y, 20, 4, 66);
  assert.equal(calls.filter((c) => c[0] === 'rotate').length, 0);
  // Off the edge: an arrow on the rim, turned towards it.
  trackBoss(game, id, { x: p.x + 100, y: p.y });
  drawBossLairs(ctx, game, 160, 160, p.x, p.y, 20, 4, 66);
  assert.ok(calls.some((c) => c[0] === 'rotate' && Math.abs(c[1]) < 1e-9), 'points east');
  // In view: a ring on the lair.
  calls.length = 0;
  trackBoss(game, id, { x: p.x + 5, y: p.y });
  drawBossLairs(ctx, game, 160, 160, p.x, p.y, 20, 4, 66);
  assert.ok(calls.some((c) => c[0] === 'arc' && Math.abs(c[1] - (80 + 20)) < 1e-9));
  stopTracking(game);
});

test('the Boss Finder is on the quick bar by default, and older bars get it once', () => {
  assert.ok(QB_DEFAULT.includes('win:bossfinder'));
  assert.ok(QB_LATER.includes('win:bossfinder'));
});

function singaporeGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game({ layout: 'singapore' });
  game.start();
  game.chooseClass('swordsman');
  return game;
}

test('Go keeps the chosen route while Auto Battle and Auto Quest are on, even after an encounter', (t) => {
  const game = singaporeGame();
  const p = game.player, id = 'goblin_warchief';
  const attacker = game.npcs.find((n) => n.npcId === 'chicken' && n.alive);
  const chooseFoe = t.mock.method(game, '_autoPickTarget', () => attacker);
  const chooseQuest = t.mock.method(game, 'autoQuestPick', () => null);
  assert.equal(goToBoss(game, id), true);
  const path = p.path;
  assert.ok(path.length > 0);

  game.autoBattle = true;
  game._autoBattleTick();
  assert.equal(chooseFoe.mock.callCount(), 0);
  assert.equal(p.path, path);
  assert.equal(p.action, null);
  game.autoQuest = true;
  game._autoQuestTick();
  assert.equal(chooseQuest.mock.callCount(), 0);

  const spot = game._nearestFree(p.x + 1, p.y);
  const rat = game.spawnNpc('rat', spot.x, spot.y, { temporary: true, wander: 0 });
  // Let the encounter finish before the tracker gets a tick.
  const strike = t.mock.method(game, 'doPlayerAttack', (foe) => { foe.die(); p.clearAction(); });
  p.attackCooldown = 1;
  game.attackNpc(rat);
  game._combatBeat();
  p.stopNow();
  assert.equal(strike.mock.callCount(), 1);
  assert.equal(p.action, null);
  for (let tick = 1; tick < RESUME_IDLE; tick++) {
    game._autoBattleTick();
    assert.equal(bossTrackTick(game), null);
  }
  assert.deepEqual(bossTrackTick(game), { kind: 'resumed', id });
  assert.equal(game.routeInfo()?.boss, id);
  assert.ok(p.path.length > 0);
  assert.equal(game.autoBattle, true);
  assert.equal(game.autoQuest, true);

  assert.equal(game.cancelManualTravel(), true);
  assert.equal(game.bossTrack, null);
  game._autoQuestTick();
  assert.equal(chooseQuest.mock.callCount(), 1, 'automation runs again when the route is cancelled');
});

test('the Goblin Warchief route reaches its lair and the game tick records arrival without a UI', (t) => {
  const game = singaporeGame();
  const id = 'goblin_warchief', p = game.player;
  const changes = [];
  t.after(game.bus.on('bosstrack', (change) => changes.push(change)));
  assert.equal(goToBoss(game, id), true);
  // The route from the nearest MRT stop must follow the stairs in Bukit Timah.
  for (let frame = 0; frame < 1200 && p.isMoving; frame++) p.update(16);
  assert.deepEqual(game.playerTile(), bossTarget(game, id));
  game.doTick();
  game.doTick();
  assert.deepEqual(changes, [{ kind: 'arrived', id }]);
});
