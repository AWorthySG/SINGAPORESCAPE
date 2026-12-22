// "The best you can" auto gather, from the Life skills shortcuts (game/quickbar.js
// startLifeSkill, game/whatnext.js, game.js autoGatherBest): the tap takes you to
// the best source you can get to without crossing a region too strong for you or
// coming within reach of a monster that would set on you; what the mode then does
// by itself stays close, uses the MRT when quicker, moves up only when a level opens something
// better, and gives way to whatever you choose yourself. Each test plays out a
// step of the reviews that found where it went wrong.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { captureResumeTask, finishResumeTask } from '../src/game/resumetask.js';
import { captureAwayWork } from '../src/game/save.js';
import { NPC } from '../src/game/npc.js';
import { startLifeSkill, lifeShortcutHint } from '../src/game/quickbar.js';
import { bestGatherPick, bestGatherNode, safeToGather } from '../src/game/whatnext.js';
import { zoneLevel } from '../src/data/world.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { MRT_FARE } from '../src/data/transport.js';
import { fishingPool, FISH_CAST_TICKS } from '../src/data/fishingWaters.js';
import { FISH_SCHOOL } from '../src/game/fishschool.js';
import { findPath } from '../src/engine/pathfinding.js';
import { chebyshev } from '../src/core/utils.js';

const xpAtTier = (tier) => xpForLevel(resourceLevel(tier));
const quietUi = () => new Proxy({}, { get: () => () => {} });
/** A new game that remembers what it says; `calm`: no monster to spoil a long walk. */
function fresh({ calm = true, layout = 'legacy' } = {}) {
  const g = new Game({ layout });
  g.ui = quietUi();
  if (calm) g.npcs = g.npcs.filter((n) => !n.def?.attackable);
  g.said = [];
  const msg = g.msg.bind(g);
  g.msg = (t, c) => { g.said.push(t); return msg(t, c); };
  return g;
}
const GATHER = new Set(['woodcut', 'mine', 'fish', 'hunt']);
const near = (a, b) => chebyshev(a.x, a.y, b.x, b.y);
/** Play on until you stand at a node working it: the node. */
function arrive(g, ticks = 600) {
  for (let i = 0; i < ticks; i++) {
    g.update(600);
    const a = g.player.action;
    if (a && GATHER.has(a.type) && !g.player.isMoving && near(a.obj, g.player) <= 1 && g._autoLife) return a.obj;
  }
  return assert.fail(`never got to work (at ${g.player.x},${g.player.y})`);
}
/** Stand beside `o` (as if you had walked there). */
function placeBeside(g, o) {
  const t = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
    .map(([dx, dy]) => ({ x: o.x + dx, y: o.y + dy })).find((s) => !g.world.isBlocked(s.x, s.y));
  const p = g.player;
  p.stopNow(); p.clearAction();
  p.x = p.tx = t.x; p.y = p.ty = t.y; p.progress = 0; p.moving = false; p.path = [];
}
const playUntil = (g, done, ticks = 300) => { for (let i = 0; i < ticks && !done(); i++) g.update(600); };
/** A trickle of XP from now on, so the levels come one at a time (life skills earn fast). */
const trickle = (g) => { g.skills.timeMult = () => 0.01; };
/** MRT rides so far (a first ride can pay an award, so coins don't tell). */
const rides = (g) => g.said.filter((m) => /^You take the MRT/.test(m)).length;
function onlyStop(g, x, y) {
  const st = { id: 'test_stop', name: 'Test Stop', x, y };
  g.world.stations = [st];
  g.world.station = id => id === st.id ? st : null;
  g.world.ferryLinks = [];
  g.world.setRelief(null);
  return st;
}
const nearestOf = (g, id, from = g.playerTile(), ok = () => true) =>
  g.world.objects.filter((o) => o.objId === id && !o.depleted && ok(o)).sort((a, b) => near(a, from) - near(b, from))[0];
/** Tiles that are safe for you (as the mode judges them, standing where you are now). */
function safeFor(g) {
  const t0 = g.playerTile(), here = g.world.zoneAt(t0.x, t0.y), fight = g.fightLevel();
  return (t) => { const z = g.world.zoneAt(t.x, t.y); return !z || z === here || (!z.wilderness && zoneLevel(z) <= fight + 10); };
}
/** A test of whether tile t lies within reach (and `extra` tiles more) of a monster
 *  that would set on you, any not too weak to bother with you as npc.js decides:
 *  worked out here from the monsters themselves. */
function reachOf(g) {
  const fight = g.fightLevel();
  const foes = g.npcs.filter((n) => n.def.attackable && n.def.aggressive && (n.def.ignoreLevelGate || fight <= n.def.level * 2 + 1));
  return (t, extra = 0) => foes.some((n) => chebyshev(t.x, t.y, n.spawnX, n.spawnY) <= (n.wander || 0) + (n.def.aggroRange || 4) + extra);
}
/** Back to `at` with auto gather off: a fresh start for the next tap. */
function goHome(g, at) {
  const p = g.player;
  p.stopNow(); p.clearAction();
  p.x = p.tx = at.x; p.y = p.ty = at.y; p.progress = 0; p.moving = false; p.path = [];
  g.autoGather = false; g.autoGatherBest = null; g._autoLife = null;
}
/** The middle of a stretch of open land in one region, `hw` tiles either side and
 *  `hh` above and below: room to set out monsters and trees of a test's own. */
function openLand(g, hw, hh) {
  const W = g.world;
  for (let y = hh; y < W.height - hh; y += 3) for (let x = hw; x < W.width - hw; x += 3) {
    const z = W.zoneAt(x, y);
    let ok = !!z && !z.wilderness && !z.instance;
    for (let j = y - hh; ok && j <= y + hh; j++) for (let i = x - hw; ok && i <= x + hw; i++) ok = !W.isBlocked(i, j) && W.zoneAt(i, j) === z;
    if (ok) return { x, y };
  }
  return assert.fail('no open land');
}
/** Every tree in the world felled for good (no timer: it never grows back), so a
 *  test's own trees are the only ones standing. */
const fellAll = (g) => { for (const o of g.world.objects) if (o.objId === 'tree') { o.depleted = true; o.respawnTimer = 0; } };

// A known test course for rank changes. Equal starter pools favour the
// nearer lakes. At tier 15 only the pond gains climbing perch and lemon barb.
// The optional distant tarn first supports the grub when salmon joins trout
// at tier 30. (Since #1183 rarer fish at the same level earn more, so the
// pond's tilapia and gourami outrank a beach's anchovy and sardine from the
// start: the nearer water is now another freshwater one that matches the pond
// fish for fish until tier 15.)
function fishingCourse(g, { far = false } = {}) {
  // Regions take their levels from trainingBands.js: a safe walk to Changi
  // Coast (32–40) passes Jurong Forest (65+) and Marina Bay (94+), within ten
  // levels of a fighter of 85 only.
  if (far) g.fightLevel = () => 85;
  const at = g.playerTile();
  const distant = far && nearestOf(g, 'changi_coast', at, (o) => near(o, at) > 80 && safeToGather(g, o));
  for (const o of g.world.objects.filter((o) => o.def.type === 'fishing')) g.world.removeObject(o);
  const first = g.world.addObject('gardens_lakes', at.x - 1, at.y);
  const next = g.world.addObject('kampong_pond', at.x + 4, at.y);
  if (far) {
    assert.ok(distant);
    g.world.addObject('celestial_tarns', distant.x, distant.y);
  }
  return { first, next };
}

function fishingByMrt(g) {
  // Kranji Farmlands is a level 45–57 district (trainingBands.js): only a
  // fighter within ten levels of it counts it as safe.
  g.fightLevel = () => 40;
  const shore = nearestOf(g, 'sentosa_coast', g.playerTile(), (o) => safeToGather(g, o));
  for (const o of g.world.objects.filter((o) => o.def.type === 'fishing' && o.objId !== 'kranji_reservoir')) g.world.removeObject(o);
  // The second choice is far from the Kranji station, where the first tap
  // takes us. The grub opens up this trout and salmon mix at tier 30.
  g.world.addObject('celestial_tarns', shore.x, shore.y);
}

test('a selected fishing round rotates endless spots and drops an unticked target immediately', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 5, 3);
  const first = g.world.addObject('sentosa_coast', at.x - 1, at.y);
  const second = g.world.addObject('kampong_pond', at.x + 1, at.y);
  goHome(g, at);
  g.inventory.add('small_net', 1);
  // Lures wear out since #1185 (lureWear.js): snappers can bite a grub's tail
  // off, so carry spares for the twenty casts.
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 20);
  g.skills.xp.fishing = xpAtTier(45);
  g.toggleGatherPick([first.objId, second.objId]);
  assert.ok(g.defaultObjectAction(first));
  g.toggleAutoGather();
  // Casts are timed (FISH_CAST_TICKS ticks each) and a turn at a spot is ten
  // landed casts: nine leave you where you are, the tenth moves you on.
  for (let i = 0; i < 20 * FISH_CAST_TICKS && (g.player.action?.pickTicks || 0) < 9; i++) g.resolvePlayerAction();
  assert.equal(g.player.action?.pickTicks, 9);
  assert.equal(g.player.action?.obj, first);
  for (let i = 0; i < 2 * FISH_CAST_TICKS && g.player.action?.obj === first; i++) g.resolvePlayerAction();
  assert.equal(g.player.action?.obj, second);
  g.toggleGatherPick([second.objId]);
  g._autoLifeTick();
  assert.equal(g.player.action?.obj, first);
  assert.equal(rides(g), 0);
});

test('Y keeps the original gathering centre when the only safe path to the next pick uses the MRT', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 12, 3);
  goHome(g, at);
  for (const o of g.world.objects) if (['gold_rock', 'gem_rock'].includes(o.objId)) o.depleted = true;
  const gold = g.world.addObject('gold_rock', at.x - 1, at.y);
  const gem = g.world.addObject('gem_rock', at.x + 9, at.y);
  const stop = onlyStop(g, at.x + 8, at.y);
  const blocked = g.world.isBlocked.bind(g.world);
  g.world.isBlocked = (x, y) => x === at.x + 3 || blocked(x, y);
  g.inventory.add('bronze_pickaxe', 1);
  g.inventory.add('coins', MRT_FARE);
  g.skills.xp.mining = xpAtTier(45);
  g.toggleGatherPick(['gold_rock', 'gem_rock']);
  g.setGatherRange('mining', 10);
  g.toggleAutoGather();
  assert.equal(g.player.action.obj, gold);
  assert.equal(rides(g), 0, 'already beside the first pick');
  gold.oresLeft = 1;
  g.resolvePlayerAction();
  assert.equal(g.player.action.obj, gem);
  assert.equal(rides(g), 1);
  assert.equal(near(stop, g.player), 0);
  assert.deepEqual(g.player.action.gatherArea, { ...at, radius: 10 });
});

test('a saved Gather switch starts its saved round on the first press, keeping its original centre', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 6, 3);
  goHome(g, at);
  fellAll(g);
  const tree = g.world.addObject('tree', at.x + 4, at.y);
  g.inventory.add('bronze_axe', 1);
  g.toggleGatherPick(['tree']);
  const area = { x: at.x + 1, y: at.y, radius: 10 };
  g.autoGather = g._gatherStartPending = true;
  g.resumeTask = { kind: 'gather', skill: 'woodcutting', area };
  assert.equal(g.autoGatherPause().code, 'resume-gather');
  g.toggleAutoGather();
  assert.equal(g.autoGather, true);
  assert.equal(g.resumeTask, null);
  assert.equal(g.player.action.obj, tree);
  assert.deepEqual(g._autoLife.area, area);
  g.toggleAutoGather();
  assert.equal(g.autoGather, false);
});

test('a first Gather press with no picks can start a safe local job with no fare', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 6, 3);
  goHome(g, at);
  const tree = g.world.addObject('tree', at.x + 1, at.y);
  g.inventory.add('bronze_axe', 1);
  const before = g.inventory.count('coins');
  g.toggleAutoGather();
  assert.equal(g.player.action.obj, tree);
  assert.deepEqual(g._autoLife.area, { ...at, radius: 10 });
  assert.equal(g.inventory.count('coins'), before);
});

test('Auto Gather takes over a fight at the selected tree and stops its approach on a second click', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 6, 3);
  goHome(g, at);
  fellAll(g);
  const tree = g.world.addObject('tree', at.x + 4, at.y);
  g.inventory.add('bronze_axe', 1);
  g.autoBattle = true;
  g.player.setAction({ type: 'attack', npc: new NPC('rat', at.x + 1, at.y) });
  g.worldSelection = { kind: 'obj', ref: tree, mouse: true };
  g.toggleAutoGather();
  assert.equal(g.autoBattle, false);
  assert.equal(g.autoGather, true);
  assert.equal(g.player.action.obj, tree);
  assert.ok(g.player.path.length);
  g.toggleAutoGather();
  assert.equal(g.player.action, null);
  assert.equal(g.player.path.length, 0);
});

test('a bounded round rejects a stop just outside the area and retries an affordable ride on the way', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 12, 3);
  goHome(g, at);
  fellAll(g);
  const tree = g.world.addObject('tree', at.x + 10, at.y);
  const stop = onlyStop(g, at.x + 11, at.y);
  g.inventory.add('bronze_axe', 1);
  g.inventory.add('coins', MRT_FARE);
  g.toggleGatherPick(['tree']);
  g.setGatherRange('woodcutting', 10);
  assert.ok(g.startGatherPicks('woodcutting'));
  assert.equal(g.player.action.obj, tree);
  assert.ok(g.player.path.length);
  assert.equal(rides(g), 0);
  stop.x = at.x + 9;
  g.inventory.remove('coins', g.inventory.count('coins'));
  assert.ok(g.startGatherPicks('woodcutting'));
  assert.equal(rides(g), 0);
  g.inventory.add('coins', MRT_FARE);
  g._autoMrtUpgrade();
  assert.equal(rides(g), 1);
  assert.equal(g.player.action.obj, tree);
  assert.equal(g.player.path.length, 0);
});

test('manual repeats and the best-source shortcut choose a farther tree with a shorter MRT approach', () => {
  for (const best of [false, true]) {
    const g = fresh({ layout: 'singapore' });
    const at = openLand(g, 12, 3);
    goHome(g, at);
    fellAll(g);
    g.world.addObject('tree', at.x - 4, at.y);
    const tree = g.world.addObject('tree', at.x + 10, at.y);
    onlyStop(g, at.x + 9, at.y);
    g.inventory.add('bronze_axe', 1);
    g.inventory.add('coins', MRT_FARE);
    if (best) assert.ok(g.startBestGathering('woodcutting'));
    else { g._startGatheringJob('tree'); g._autoLifeTick(); }
    assert.equal(rides(g), 1);
    assert.equal(g.player.action.obj, tree);
    assert.equal(!!g.player.action.best, best);
  }
});

test('a fresh Gold and Gem round starts at the closest pick and follows the safe detour to the other', () => {
  const g = fresh({ layout: 'singapore' });
  g.world.stations = [];
  const at = openLand(g, 8, 4);
  goHome(g, at);
  g.world.setRelief(null);
  for (const o of g.world.objects) if (['gem_rock', 'gold_rock'].includes(o.objId)) o.depleted = true;
  const gold = g.world.addObject('gold_rock', at.x - 1, at.y);
  const gem = g.world.addObject('gem_rock', at.x + 6, at.y);
  for (let dy = -2; dy <= 2; dy++) g.world.addObject('tin_rock', at.x + 2, at.y + dy);
  g.inventory.add('bronze_pickaxe', 1);
  g.skills.xp.mining = xpAtTier(45);
  g._rememberGather('tin_rock');
  g.toggleGatherPick(['gem_rock', 'gold_rock']);
  g.toggleAutoGather();
  assert.equal(g.player.action?.obj, gold);
  gold.oresLeft = 1;
  g.resolvePlayerAction();
  assert.equal(g.player.action?.obj, gem);
  assert.ok(g.player.path.some((p) => p.x === at.x + 2 && Math.abs(p.y - at.y) >= 3));
  assert.ok(g.player.path.every((p) => !g.world.isBlocked(p.x, p.y)));
  assert.equal(near(g.player.path.at(-1), gem), 1);
  assert.equal(rides(g), 0);
  g.toggleGatherPick(['gem_rock']);
  assert.equal(g.player.action, null);
  assert.equal(g.player.path.length, 0);
  g._autoLifeTick();
  assert.equal(g.player.action, null, 'wait for Gold instead of taking the unselected Tin');
  gold.depleted = false;
  g._autoLifeTick();
  assert.equal(g.player.action?.obj, gold);
});

test('Gold and Gem stay centred on the start across harvests, waits and saved resumes', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 14, 4);
  goHome(g, at);
  g.world.setRelief(null);
  for (const o of g.world.objects) if (['gold_rock', 'gem_rock'].includes(o.objId)) o.depleted = true;
  const gold = g.world.addObject('gold_rock', at.x - 1, at.y);
  const gem = g.world.addObject('gem_rock', at.x + 9, at.y);
  const outside = g.world.addObject('gold_rock', at.x + 13, at.y);
  g.inventory.add('bronze_pickaxe', 1);
  g.skills.xp.mining = xpAtTier(45);
  g.toggleGatherPick(['gold_rock', 'gem_rock']);
  g.setGatherRange('mining', 10);
  assert.equal(g.gatherRange('woodcutting'), 20);
  const area = { ...at, radius: 10 };
  g.world.stations = []; // exercise the walking-only route here
  assert.ok(g.startGatheringFromGuide('mining'));
  assert.equal(g.player.action.obj, gold);
  gold.oresLeft = gem.oresLeft = 1;
  g.resolvePlayerAction();
  assert.equal(g.player.action.obj, gem);
  const end = g.player.path.at(-1);
  g.player.stopNow();
  g.player.x = g.player.tx = end.x;
  g.player.y = g.player.ty = end.y;
  assert.ok(near(g.player, outside) <= 10, 'the next Gold is close to Gem but beyond the original boundary');
  assert.deepEqual(captureResumeTask(g).area, area);
  g.resolvePlayerAction();
  g._autoLifeTick();
  assert.equal(g.player.action, null);
  assert.deepEqual(g._autoLife.area, area);
  g.awayEnabled = g.backgroundEnabled = true;
  g.jobClass = 'swordsman';
  assert.deepEqual(captureAwayWork(g).area, area);
  g.resumeTask = captureResumeTask(g);
  g._autoLife = null;
  assert.ok(finishResumeTask(g, true));
  assert.equal(g.player.action, null, 'still waiting despite a ready Gold just beyond the boundary');
  gold.depleted = false;
  g._autoLifeTick();
  assert.equal(g.player.action.obj, gold);
  assert.deepEqual(g.player.action.gatherArea, area);
  assert.equal(outside.depleted, false);
});

test('a local route cannot detour beyond the boundary to reach a rock inside it', () => {
  const g = fresh({ layout: 'singapore' });
  g.world.stations = [];
  const zone = g.world.zoneAt(g.player.x, g.player.y);
  const at = { x: 80, y: 80 };
  goHome(g, at);
  g.world.setRelief(null);
  g.world.zoneAt = () => zone;
  g.world.isBlocked = (x, y) => x === at.x + 2 && Math.abs(y - at.y) <= 10;
  for (const o of g.world.objects) if (o.objId === 'gem_rock') o.depleted = true;
  const gem = g.world.addObject('gem_rock', at.x + 5, at.y);
  g.inventory.add('bronze_pickaxe', 1);
  g.skills.xp.mining = xpAtTier(45);
  g.toggleGatherPick(['gem_rock']);
  g.setGatherRange('mining', 10);
  assert.equal(g.startGatherPicks('mining'), false);
  assert.equal(g.player.isMoving, false);
  g.setGatherRange('mining', 20);
  assert.ok(g.startGatherPicks('mining'));
  assert.equal(g.player.action.obj, gem);
  assert.ok(g.player.path.some((p) => near(at, p) > 10));
  assert.ok(g.player.path.every((p) => near(at, p) <= 20));
  g.setGatherRange('mining', 10);
  assert.equal(g.player.action, null);
  assert.equal(g.player.isMoving, false);
});

test('Anywhere still prefers a Gem returning before a long walk', () => {
  const g = fresh({ layout: 'singapore' });
  g.world.stations = [];
  const at = openLand(g, 5, 3);
  goHome(g, at);
  // A fixed strip of open land isolates the restock decision from the map.
  const dir = at.x < g.world.width / 2 ? 1 : -1;
  const zone = g.world.zoneAt(at.x, at.y);
  g.world.zoneAt = () => zone;
  g.world.setRelief(null);
  g.world.isBlocked = (x, y) => y !== at.y || (x - at.x) * dir < 0 || (x - at.x) * dir > 48;
  for (const o of g.world.objects) if (['gem_rock', 'gold_rock'].includes(o.objId)) o.depleted = true;
  const gold = g.world.addObject('gold_rock', at.x, at.y - 1);
  const gem = g.world.addObject('gem_rock', at.x, at.y + 1);
  gem.depleted = true;
  const far = g.world.addObject('gem_rock', at.x + 49 * dir, at.y);
  g.inventory.add('bronze_pickaxe', 1);
  g.skills.xp.mining = xpAtTier(45);
  g.toggleGatherPick(['gold_rock', 'gem_rock']);
  g.setGatherRange('mining', 0);
  g._startGatheringJob('gold_rock', { picks: 'mining' });
  assert.equal(g._nextGatherNode('gold_rock'), far, 'a distant ready Gem is reachable');
  gem.respawnTimer = 2;
  assert.equal(g._nextGatherNode('gold_rock'), gold);
  gem.respawnTimer = 0;
  gem.depleted = false;
  assert.equal(g._nextGatherNode('gold_rock'), gem);
});

test('unticking the destination of a Mining transfer cancels its arrival and updates the saved pick', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 5, 3);
  goHome(g, at);
  for (const o of g.world.objects) if (['gold_rock', 'gem_rock'].includes(o.objId)) o.depleted = true;
  const gold = g.world.addObject('gold_rock', at.x - 4, at.y);
  const gem = g.world.addObject('gem_rock', at.x + 4, at.y);
  g.inventory.add('bronze_pickaxe', 1);
  g.skills.xp.mining = xpAtTier(45);
  g.toggleGatherPick(['gold_rock', 'gem_rock']);
  g.setGatherRange('mining', 0);
  onlyStop(g, gem.x - 1, gem.y);
  g.inventory.add('coins', MRT_FARE);
  const zone = g.world.zoneAt(at.x, at.y), wilderness = { ...zone, wilderness: true };
  g.world.zoneAt = (x, y) => x === at.x && y === at.y ? wilderness : zone;
  assert.ok(g.startGatherPicks('mining'));
  assert.equal(g.player.action?.type, 'travelboard');
  const resume = g.player.action.resume;
  g.toggleGatherPick(['gem_rock']);
  assert.equal(resume(), false);
  assert.equal(rides(g), 0);
  assert.equal(g.activeRoute, null);
  assert.equal(g.player.action, null);
  assert.equal(g._autoLife.objId, 'gold_rock');
  assert.equal(g.lastGatherObjId, 'gold_rock');
  g._autoLifeTick();
  assert.equal(g.player.action?.obj, gold);
});

test('Anywhere permits a ready pick beyond 30 tiles without a fare when its local cluster is depleted', () => {
  const g = fresh({ layout: 'singapore' });
  g.fightLevel = () => 1000;
  const at = openLand(g, 5, 3);
  goHome(g, at);
  const first = g.world.addObject('copper_rock', at.x - 1, at.y);
  g.world.addObject('copper_rock', at.x + 1, at.y);
  g.world.addObject('tin_rock', at.x + 2, at.y);
  g.world.addObject('iron_rock', at.x + 3, at.y);
  for (const o of g.world.objects) {
    if (o.objId === 'tin_rock' || (o.objId === 'iron_rock' && near(at, o) <= 30)) o.depleted = true;
  }
  g.inventory.add('bronze_pickaxe', 1);
  g.skills.xp.mining = xpAtTier(30);
  g.toggleGatherPick(['copper_rock', 'tin_rock', 'iron_rock']);
  g.inventory.remove('coins', g.inventory.count('coins'));
  g.setGatherRange('mining', 0);
  g.toggleAutoGather(true);
  first.oresLeft = 1;
  assert.ok(g.defaultObjectAction(first));
  g.resolvePlayerAction();
  const next = g.player.action?.obj;
  assert.equal(next?.objId, 'iron_rock');
  assert.ok(near(at, next) > 30 && safeToGather(g, next));
  assert.equal(rides(g), 0);
});

test('plain auto woodcutting skips the nearest unsafe tree after felling one', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 10, 3);
  fellAll(g);
  const first = g.world.addObject('tree', at.x - 1, at.y);
  const unsafe = g.world.addObject('tree', at.x + 4, at.y);
  const next = g.world.addObject('tree', at.x - 8, at.y);
  g.npcs.push(new NPC('dire_goblin', at.x + 8, at.y, 1));
  goHome(g, at);
  assert.ok(near(unsafe, at) < near(next, at));
  assert.equal(safeToGather(g, unsafe), false);
  assert.equal(safeToGather(g, next), true);
  g.inventory.add('bronze_axe', 1);
  trickle(g);
  first.logsLeft = 1;
  g.toggleAutoGather(true);
  assert.ok(g.defaultObjectAction(first));
  g.resolvePlayerAction();

  assert.equal(first.depleted, true);
  assert.equal(g.player.action?.obj, next);
  const dangerous = reachOf(g);
  assert.ok(g.player.path.length && g.player.path.every((tile) => !dangerous(tile)));
});

test('plain auto woodcutting waits quietly for an axe and resumes when you get one', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 3, 3);
  fellAll(g);
  const tree = g.world.addObject('tree', at.x + 1, at.y);
  goHome(g, at);
  g.inventory.clear();
  assert.equal(g.hasTool('axe'), false);
  g.toggleAutoGather(true);
  assert.ok(g.defaultObjectAction(tree));
  g.resolvePlayerAction();
  const messages = g.said.length;
  assert.equal(g.player.action, null);
  assert.equal(g.autoGatherStatus(), 'Need an axe');

  for (let i = 0; i < 3; i++) {
    g._autoLifeTick();
    assert.equal(g.player.action, null);
  }
  assert.equal(g.said.length, messages);
  g.inventory.add('bronze_axe', 1);
  g._autoLifeTick();
  assert.equal(g.player.action?.obj, tree);
});

test('Auto Gather distinguishes a full pack from a reachable rock that is replenishing', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 3, 3);
  const kind = 'copper_rock';
  for (const o of g.world.objects) if (o.objId === kind) o.depleted = true;
  const rock = g.world.addObject(kind, at.x + 1, at.y);
  rock.depleted = true;
  goHome(g, at);
  g.inventory.clear();
  g.inventory.add('bronze_pickaxe', 1);
  g._startGatheringJob(kind);
  g._autoLifeTick();
  assert.equal(g.autoGatherPause()?.code, 'depleted');
  assert.equal(g.autoGatherStatus(), 'Waiting for the rock to replenish');

  g.inventory.freeSlots = () => 0;  // a constrained pack, unlike the ordinary unlimited inventory
  g._autoLifeTick();
  assert.equal(g.autoGatherPause()?.code, 'capacity');
  assert.equal(g.autoGatherStatus(), 'Pack full');
  g.ui = { modal: { kind: 'bank' } };
  g.inventory.freeSlots = () => Infinity;
  rock.depleted = false;
  g._autoLifeTick();
  assert.equal(g.player.action, null, 'gathering must wait while the bank is open');
});

test('woodcutting guide Start uses its selected trees and gives them priority over combat', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 3, 3);
  fellAll(g);
  const tree = g.world.addObject('tree', at.x - 2, at.y);
  g.world.addObject('copper_rock', at.x + 1, at.y);
  goHome(g, at);
  g.inventory.add('bronze_axe', 1);
  g.inventory.add('bronze_pickaxe', 1);
  g.toggleGatherPick(['copper_rock']);
  g.toggleGatherPick(['tree']);
  g.autoBattle = true;
  g.autoQuest = true;

  assert.equal(g.startGatheringFromGuide('woodcutting'), true);
  assert.equal(g.player.action?.obj, tree);
  assert.equal(g.autoGather, true);
  assert.equal(g.autoBattle, false);
  assert.equal(g.autoQuest, false);
  assert.equal(g._nextGatherNode('tree', tree), null, 'the checked rock is not part of the woodcutting loop');
  assert.equal(g.gatherPicks.has('copper_rock'), true, 'the Mining selection is still saved');
});

test('woodcutting guide Start with only Mining picks starts the best safe Woodcutting source', () => {
  const g = fresh();
  g.inventory.add('bronze_axe', 1);
  g.inventory.add('bronze_pickaxe', 1);
  g.toggleGatherPick(['copper_rock']);
  assert.equal(g.startGatheringFromGuide('woodcutting'), true);
  assert.equal(g.player.action?.obj?.objId, 'tree');
  assert.equal(g.autoGatherBest, 'woodcutting');
  assert.equal(g.gatherPicks.has('copper_rock'), true);
});

test('chopping a different tree ends the guide round and continues only that kind', () => {
  const g = fresh({ layout: 'singapore' });
  const at = openLand(g, 5, 3);
  fellAll(g);
  for (const o of g.world.objects) if (o.objId === 'oak') { o.depleted = true; o.respawnTimer = 0; }
  const tree = g.world.addObject('tree', at.x - 2, at.y);
  const oak = g.world.addObject('oak', at.x + 1, at.y);
  const nextOak = g.world.addObject('oak', at.x + 4, at.y);
  goHome(g, at);
  g.inventory.add('bronze_axe', 1);
  g.skills.xp.woodcutting = xpAtTier(30);
  g.toggleGatherPick(['tree']);
  assert.ok(g.startGatheringFromGuide('woodcutting'));
  assert.equal(g.player.action?.obj, tree);

  placeBeside(g, oak);
  oak.logsLeft = 1;
  assert.ok(g.defaultObjectAction(oak));
  g.resolvePlayerAction();
  assert.equal(oak.depleted, true);
  assert.equal(g.player.action?.obj, nextOak, 'goes to another oak over the checked tree still standing nearby');
  assert.equal(g.gatherPicks.has('tree'), true, 'keeps the guide preference for next time');

  g.toggleGatherPick(['oak']);
  g.clearGatherPicks();
  assert.equal(g._autoLife?.objId, 'oak', 'editing saved picks keeps the manual kind');
  nextOak.depleted = true;
  g.player.stopNow(); g.player.clearAction();
  g._autoLifeTick();
  assert.equal(g.player.action, null, 'waits until an oak regrows');
  assert.equal(tree.depleted, false);
});

test('the tap keeps out of danger: regions far above you, and the reach of any monster that would set on you', () => {
  // Restrict this route test to Changi Coast, where a direct walk can
  // cross Tekong Badlands and Gardens by the Bay.
  const c = fresh();
  for (const o of c.world.objects.filter((o) => o.def.type === 'fishing' && o.objId !== 'changi_coast')) c.world.removeObject(o);
  c.inventory.add('fishing_rod', 1); c.inventory.add('soft_grub_lure', 1);
  // Regions take their levels from trainingBands.js now: the walk east to
  // Changi Coast (32–40) skirts Jurong Forest (65+) and Marina Bay (94+), which
  // a fighter of 19 is kept out of. At 85 those are safe while the 210+ and
  // 310+ regions on the direct walk stay danger.
  c.fightLevel = () => 85;
  const start = c.playerTile(), safe = safeFor(c);
  c.skills.xp.fishing = xpAtTier(46);
  assert.ok(startLifeSkill(c, 'fishing'));
  const spot = c.player.action.obj;
  assert.equal(spot.objId, 'changi_coast');
  assert.equal(c.world.zoneAt(spot.x, spot.y).name, 'Changi Coast');
  assert.ok(c.player.path.length > 200, `a long walk (${c.player.path.length} steps)`);
  assert.ok(c.player.path.every(safe), 'every step of it keeps out of danger');
  // The danger the walk keeps out of is real: Gardens by the Bay and Tekong
  // Badlands count as unsafe. (A plain shortest walk used to cut through them,
  // but which of several equally short walks A* picks shifts whenever something
  // on the way moves, such as Kampong Glam's plaza props, so that is no test.)
  const unsafeIn = (name) => { const W = c.world; for (let y = 0; y < W.height; y += 2) for (let x = 0; x < W.width; x += 2) if (W.zoneAt(x, y)?.name === name && !W.isBlocked(x, y) && !safe({ x, y })) return true; return false; };
  assert.ok(unsafeIn('Gardens by the Bay') && unsafeIn('Tekong Badlands'), 'the regions on the way are danger to a level 85');
  const plain = findPath(c.pathCfg(), start, spot, { reachAdjacent: true, maxNodes: 150000 });
  assert.ok(plain.length && c.player.path.length <= plain.length * 1.6, 'and keeping out of it costs a sensible detour at most');
  // With the monsters about, a region's level says little: Sentosa Beach counts
  // as level 0, yet its sea snakes (level 81) set on a new fighter, who never
  // fights back while fishing, and an AFK fisher there died within a minute. The
  // tap goes to the best catch out of reach of every monster that would set on
  // you, on a walk that never comes within it.
  const g = fresh({ calm: false });
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1);
  const home = g.playerTile(), reach = reachOf(g);
  const clear = () => !reach(g.player.action.obj, 1) && g.player.path.every((t) => !reach(t));
  g.skills.xp.fishing = xpAtTier(46);
  assert.ok(startLifeSkill(g, 'fishing'));
  assert.ok(fishingPool(g, g.player.action.obj.def).length >= 2);
  assert.ok(clear(), 'out of every such monster\'s reach, there and on the way');
  assert.ok(g.world.objects.some((o) => o.def.water && reach(o)), 'other banks lie within reach');
  // The MRT fare opens up distant waters. Check the destination and walk too.
  goHome(g, home);
  g.skills.xp.fishing = xpAtTier(25);
  g.inventory.add('coins', 100);
  assert.ok(startLifeSkill(g, 'fishing'));
  assert.ok(fishingPool(g, g.player.action.obj.def).length >= 2);
  assert.ok(clear());
  assert.equal(g.autoGatherBest, 'fishing', "the tap's own ride keeps the mode on");
  // A monster left far behind still after you: the MRT won't take you, and the
  // tap walks to the best it can reach on foot instead, never through danger.
  goHome(g, home);
  const stale = g.npcs.find((n) => n.alive && n.def.attackable && near(n, home) > 100);
  stale.target = g.player;
  const before = rides(g);
  assert.ok(startLifeSkill(g, 'fishing'));
  assert.equal(rides(g), before, 'no ride');
  assert.ok(clear());
  stale.target = null;
});

test('a monster that would set on you walls off its reach; one too weak to bother with you does not', () => {
  const g = fresh();
  g.inventory.add('bronze_axe', 1);
  const tree = bestGatherPick(g, 'woodcutting').obj;
  // A dire goblin (level 15) by that tree would set on a fighting level 19 (npc.js:
  // anyone up to twice its level and one): the tap takes you to another tree, and
  // the walk there keeps out of its reach.
  const gob = new NPC('dire_goblin', tree.x + 1, tree.y, 3);
  g.npcs.push(gob);
  const reach = (t, extra = 0) => chebyshev(t.x, t.y, gob.spawnX, gob.spawnY) <= gob.wander + gob.def.aggroRange + extra;
  assert.ok(!reach(g.playerTile()));
  assert.ok(startLifeSkill(g, 'woodcutting'));
  const other = g.player.action.obj;
  assert.equal(other.objId, 'tree');
  assert.ok(other !== tree && !reach(other, 1), `another tree (${other.x},${other.y}), out of its reach`);
  assert.ok(g.player.path.every((t) => !reach(t)));
  // A wild goblin (level 7) leaves a fighting level 19 be: the tree is as good as ever.
  g.npcs = g.npcs.filter((n) => n !== gob);
  g.npcs.push(new NPC('wild_goblin', tree.x + 1, tree.y, 3));
  assert.equal(bestGatherPick(g, 'woodcutting').obj, tree);
});

test("in a monster's reach already (or on its edge, beside a node), the way on goes no nearer its home, and into no other's reach", () => {
  // The real world: woodcutting at the bamboo by 37,33 in Bukit Timah, worked
  // from 36,32, out of every monster's aggro reach but on the edge of a feral
  // fruit bat's (the danger grid's extra tile). Standing there let the next walk
  // through every reach close by: when the bamboo was cut down, the walk to the
  // next one went 14 steps through the bat's reach, 3 tiles from its roost.
  const g = fresh({ calm: false });
  g.inventory.add('bronze_axe', 1);
  g.skills.xp.woodcutting = xpAtTier(8);
  // At the old fixture's fight level of 19 the local level 3–6 bats now
  // leave you alone. Test the danger grid while they still attack.
  g.fightLevel = () => 5;
  const reach = reachOf(g), bamboo = g.world.objectAt(37, 33);
  assert.equal(bamboo?.objId, 'bamboo');
  goHome(g, { x: 36, y: 32 });
  assert.ok(!reach(g.playerTile()) && reach(g.playerTile(), 1), 'out of reach, on the edge of one');
  g.autoGather = true; g.autoGatherBest = 'woodcutting'; g._autoLife = { kind: 'gather', objId: 'bamboo' };
  bamboo.depleted = true;
  g._autoGatherNext({}, bamboo);
  assert.ok(g.player.path.every((t) => !reach(t)), `no step within reach (${g.player.path.filter((t) => reach(t)).length} were)`);

  // A goblin's home 3 tiles off (you walked in yourself): the tap walks you round
  // it to the tree beyond, never nearer. It used to walk you over its home.
  const h = fresh();
  h.inventory.add('bronze_axe', 1);
  const c = openLand(h, 20, 8);
  fellAll(h);
  const gob = new NPC('dire_goblin', c.x, c.y, 1);   // reach: wander 1 + aggro 4 (and the grid's extra tile)
  h.npcs.push(gob);
  const tree = h.world.addObject('tree', c.x + 9, c.y);
  goHome(h, { x: c.x - 3, y: c.y });
  assert.ok(startLifeSkill(h, 'woodcutting'));
  assert.equal(h.player.action.obj, tree);
  assert.ok(h.player.path.every((t) => near(t, gob) >= 3), `${Math.min(...h.player.path.map((t) => near(t, gob)))} tiles from its home at the nearest`);

  // On the edge of one goblin's reach beside a tree, with a second goblin between
  // you and the next tree: the walk goes round the second, never into its reach.
  const k = fresh();
  k.inventory.add('bronze_axe', 1);
  const o = openLand(k, 20, 8), at = { x: o.x + 6, y: o.y };
  fellAll(k);
  const a = new NPC('dire_goblin', at.x + 6, at.y, 1), b = new NPC('dire_goblin', at.x - 9, at.y, 1);
  k.npcs.push(a, b);
  const felled = k.world.addObject('tree', at.x - 1, at.y), next = k.world.addObject('tree', at.x - 18, at.y);
  goHome(k, at);
  k.autoGather = true; k.autoGatherBest = 'woodcutting'; k._autoLife = { kind: 'gather', objId: 'tree' };
  felled.depleted = true;
  k._autoGatherNext({}, felled);
  assert.equal(k.player.action?.obj, next);
  const into = (t) => near(t, b) <= b.wander + b.def.aggroRange;
  assert.ok(k.player.path.every((t) => !into(t) && near(t, a) >= near(at, a)), `${k.player.path.filter(into).length} steps within the second goblin's reach`);
});

test("the mode's own move up keeps out of every monster's reach too", () => {
  const g = fresh({ calm: false });
  const { next } = fishingCourse(g);
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1);
  g.skills.xp.fishing = xpAtTier(14);
  trickle(g);
  assert.ok(startLifeSkill(g, 'fishing'));
  arrive(g);
  // A second pond of the same kind beside an aggressive monster must be skipped.
  const { x, y } = g.playerTile();
  g.world.addObject(next.objId, x - 12, y);
  g.npcs.push(new NPC('dire_goblin', x - 12, y, 0));
  const reach = reachOf(g);
  g.skills.xp.fishing = xpAtTier(15) - 1;
  playUntil(g, () => g.player.action?.obj === next, 100);
  const run = g.player.action?.obj;
  assert.equal(run, next, 'moved up to the safe pond');
  assert.ok(!reach(run, 1) && g.player.path.every((t) => !reach(t)), 'one out of their reach, by a walk that keeps out of it');
  assert.equal(g.autoGatherBest, 'fishing');
});

test("standing on a spent trap doesn't stop the Hunter shortcut: it takes you to the nearest ready one", () => {
  const g = fresh();
  g.inventory.add('hunting_snare', 1);
  const spent = nearestOf(g, 'bird_snare');
  g.player.x = g.player.tx = spent.x; g.player.y = g.player.ty = spent.y;   // a trap's tile can be stood on
  spent.depleted = true;
  const pick = bestGatherPick(g, 'hunter');
  assert.ok(pick, 'it used to give up: "There\'s nothing for Hunter I can take you to right now"');
  assert.equal(pick.obj.objId, 'bird_snare');
  assert.ok(pick.obj !== spent && !pick.obj.depleted);
  assert.notEqual(lifeShortcutHint(g, 'hunter'), 'Nothing at your level yet');
  assert.ok(startLifeSkill(g, 'hunter'));
  assert.equal(g.player.action.obj, pick.obj);
});

test("walled in by monsters' reach, the shortcut says so and what would help, not that there's nothing at your level", () => {
  // Four goblins about you, each home 3 tiles off: every step from here goes
  // nearer one of them. The grid said "Nothing at your level yet", and the tap
  // "There's nothing for Woodcutting I can take you to", with trees all round.
  const g = fresh();
  g.inventory.add('bronze_axe', 1);
  const c = openLand(g, 20, 8);
  for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) g.npcs.push(new NPC('dire_goblin', c.x + dx, c.y + dy, 1));
  goHome(g, c);
  assert.equal(lifeShortcutHint(g, 'woodcutting'), 'None safe to reach from here');
  assert.equal(startLifeSkill(g, 'woodcutting'), false);
  assert.equal(g.said.at(-1), "There's no safe way from here to anywhere you can train Woodcutting: move away from the monsters about you, or carry 30 coins for the MRT.");
  // With the fare, the MRT takes you clear of them.
  g.inventory.add('coins', 100);
  assert.match(lifeShortcutHint(g, 'woodcutting'), /^Tree \(lvl 1\)$/);
  assert.ok(startLifeSkill(g, 'woodcutting'));
  assert.equal(rides(g), 1);
  // With nothing you can work at all (no axe), it's still "nothing".
  const h = fresh();
  assert.equal(lifeShortcutHint(h, 'woodcutting'), 'Nothing at your level yet');
  assert.equal(startLifeSkill(h, 'woodcutting'), false);
  assert.equal(h.said.at(-1), "There's nothing for Woodcutting I can take you to right now.");
});

test('by itself the mode stays close: a better source far away is only told about, once; a ride you choose ends it', () => {
  const g = fresh();
  fishingByMrt(g);
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1);
  g.inventory.add('coins', 100);
  g.skills.xp.fishing = xpAtTier(25);
  trickle(g);
  assert.ok(startLifeSkill(g, 'fishing'));
  const spot = arrive(g);
  assert.equal(spot.objId, 'kranji_reservoir');
  assert.equal(rides(g), 1);
  const at = g.playerTile();
  g.skills.xp.fishing = xpAtTier(30) - 1;
  playUntil(g, () => g.skills.level('fishing') >= resourceLevel(30));
  assert.equal(g.skills.level('fishing'), resourceLevel(30));
  playUntil(g, () => false, 20);
  assert.equal(rides(g), 1, 'no MRT ride');
  assert.equal(g.player.action?.obj, spot, 'still fishing in Kranji');
  assert.ok(near(g.playerTile(), at) <= 1, 'where it was');
  assert.equal(g.said.filter((m) => /Better catches now at Celestial Peaks tarns/.test(m)).length, 1);
  assert.equal(g.autoGatherStatus(), 'Best Fishing: Kranji Reservoir');
  // You ride home yourself (the world map): that ends the mode, which used to
  // ride you straight back. Plain auto gather carries on where you land, as it
  // always has.
  assert.ok(g.mrtFromMap('kampong_glam'));
  assert.equal(g.autoGatherBest, null);
  assert.equal(g._autoLife?.objId, spot.objId);
  const home = g.playerTile();
  playUntil(g, () => false, 20);
  assert.equal(rides(g), 2, 'no ride back');
  assert.ok(near(g.playerTile(), home) <= 30, 'it stays about the station');
});

test('a level-up that opens nothing new leaves you be', () => {
  const g = fresh();
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1);
  g.skills.xp.fishing = xpAtTier(25);
  trickle(g);
  assert.ok(startLifeSkill(g, 'fishing'));
  const spot = arrive(g);
  assert.ok(fishingPool(g, spot.def).length >= 2);
  const at = g.playerTile();
  // The next level opens nothing. The mode used to try to move up
  // at every level-up whenever you weren't on the very best source anywhere.
  const next = resourceLevel(25) + 1;
  g.skills.xp.fishing = xpForLevel(next) - 1;
  playUntil(g, () => g.skills.level('fishing') >= next);
  assert.equal(g.skills.level('fishing'), next);
  playUntil(g, () => false, 10);
  assert.equal(g.player.action?.obj, spot, 'still on the same spot');
  assert.ok(near(g.playerTile(), at) <= 1);
  assert.ok(!g.said.some((m) => /moves up|Better catches/.test(m)), 'and nothing said');
  assert.equal(g.autoGatherBest, 'fishing');
});

test('a level-up on a world event node (the meteorite, a rare shoal) keeps you there', () => {
  const g = fresh();
  g.inventory.add('bronze_pickaxe', 1);
  g.skills.xp.mining = xpAtTier(14);   // iron opens at tier 15
  assert.ok(startLifeSkill(g, 'mining'));
  const met = g.worldEvents.start('meteor', { region: 'Bukit Timah' }).objs[0];
  placeBeside(g, met);
  g.defaultObjectAction(met);   // you mine it yourself
  trickle(g);
  g.skills.xp.mining = xpAtTier(15) - 1;
  playUntil(g, () => g.skills.level('mining') >= resourceLevel(15), 30);
  assert.equal(g.skills.level('mining'), resourceLevel(15));
  playUntil(g, () => false, 10);
  assert.equal(g.player.action?.obj, met, 'still mining the meteorite');
  assert.equal(g.autoGatherBest, null, 'a node you chose yourself ends "the best you can"');
  assert.ok(!g.said.some((m) => /moves up/.test(m)));
  g.worldEvents.end(false);

  // A rare shoal by MacRitchie Reservoir with the mode itself on it. Perch
  // join the same reservoir at tier 15. Nobody should be moved off the shoal.
  const h = fresh();
  h.inventory.add('fishing_rod', 1); h.inventory.add('soft_grub_lure', 1); h.inventory.add('small_net', 1);
  h.skills.xp.fishing = xpAtTier(14);
  trickle(h);
  assert.ok(startLifeSkill(h, 'fishing'));
  const shoal = h.worldEvents.start('shoal', { region: 'MacRitchie Reservoir' }).objs[0];
  placeBeside(h, shoal);
  assert.ok(h._gatherAt(shoal), "the mode's own pick");
  h.skills.xp.fishing = xpAtTier(15) - 1;
  playUntil(h, () => h.skills.level('fishing') >= resourceLevel(15), 60);
  assert.equal(h.skills.level('fishing'), resourceLevel(15));
  h.skills.timeMult = () => 0;   // no more levels: the shoal's double XP brings one every few ticks, and a move up waits for them to settle
  playUntil(h, () => false, 10);
  assert.equal(h.player.action?.obj, shoal, 'still fishing the shoal');
  assert.equal(h.autoGatherBest, 'fishing', 'in the mode');
  assert.ok(bestGatherNode(h, 'fishing'), 'a permanent bank is close by');
  assert.ok(!h.said.some((m) => /moves up/.test(m)));
});

test('a level-up never moves the mode itself off a world event node, though a better one is a few steps away', () => {
  const g = fresh();
  const { first, next } = fishingCourse(g);
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1);
  g.skills.xp.fishing = xpAtTier(14);
  trickle(g);
  assert.ok(startLifeSkill(g, 'fishing'));
  const pool = arrive(g);
  assert.equal(pool, first);
  pool.worldEvent = true;
  g.skills.xp.fishing = xpAtTier(15) - 1;
  playUntil(g, () => g.skills.level('fishing') >= resourceLevel(15), 60);
  assert.equal(g.skills.level('fishing'), resourceLevel(15));
  playUntil(g, () => false, 10);
  assert.equal(g.player.action?.obj, pool, 'still at the event node');
  assert.equal(g.autoGatherBest, 'fishing');
  assert.equal(bestGatherNode(g, 'fishing'), next, 'the pond it would have walked you to');
});

test('a world event that ends leaves auto gather at work unless you were at its node, and the HUD never shows a mode that has stopped', () => {
  // Waiting for the trees about you to grow back when a grove of their kind ends
  // far off: the job went with it (it was dropped by kind), and neither the mode
  // nor plain auto gather ever started again, the HUD still saying "Best Woodcutting".
  for (const best of [true, false]) {
    const g = fresh();
    g.inventory.add('bronze_axe', 1);
    g.skills.timeMult = () => 0;   // Woodcutting 1 throughout: ordinary trees are your best, and the grove's
    if (best) assert.ok(startLifeSkill(g, 'woodcutting'));
    else { g.toggleAutoGather(true); assert.ok(g.goToObject(nearestOf(g, 'tree'))); }
    arrive(g);
    const p = g.playerTile(), about = g.world.objects.filter((o) => o.objId === 'tree' && near(o, p) <= 60);
    for (const o of about) { o.depleted = true; o.respawnTimer = 0; }
    g.player.clearAction();
    playUntil(g, () => false, 3);
    const grove = g.worldEvents.start('grove', { region: 'Bukit Timah' }).objs[0];
    assert.ok(grove.objId === 'tree' && near(grove, p) > 1);
    g.worldEvents.end(false, 'time');
    for (const o of about) o.depleted = false;   // they grow back
    playUntil(g, () => g.player.action, 30);
    assert.equal(g.player.action?.obj?.objId, 'tree', best ? 'the mode chops on' : 'plain auto gather chops on');
    // (An ordinary tree may be a street palm, which keeps its own name.)
    const held = g.player.action.obj.def.name;
    assert.equal(g.autoGatherStatus(), best ? `Best Woodcutting: ${held}` : `Chopping ${held.toLowerCase()}`);
  }
  // The mode on a rare shoal (as a school leads it there) when the event ends: it
  // fishes on at a pool of its own. It used to stop there for good.
  const h = fresh();
  h.inventory.add('fishing_rod', 1); h.inventory.add('soft_grub_lure', 1); h.inventory.add('small_net', 1);
  h.skills.xp.fishing = xpAtTier(14);
  h.skills.timeMult = () => 0;
  assert.ok(startLifeSkill(h, 'fishing'));
  const spot = arrive(h);
  const shoal = h.worldEvents.start('shoal', { region: h.world.zoneAt(spot.x, spot.y).name }).objs[0];
  assert.equal(shoal.objId, spot.objId, 'a shoal of the kind the mode is on');
  placeBeside(h, shoal);
  assert.ok(h._gatherAt(shoal));
  playUntil(h, () => false, 3);
  h.worldEvents.end(false, 'time');
  playUntil(h, () => h.player.action, 30);
  assert.equal(h.player.action?.obj?.objId, spot.objId);
  assert.equal(h.autoGatherBest, 'fishing');
  // Plain auto gather beside the meteorite between swings, when it crumbles away:
  // it stops there, as it always has.
  const k = fresh();
  k.inventory.add('bronze_pickaxe', 1);
  const met = k.worldEvents.start('meteor', { region: 'Bukit Timah' }).objs[0];
  placeBeside(k, met);
  k.toggleAutoGather(true);
  k.defaultObjectAction(met);
  playUntil(k, () => k._autoLife, 30);
  k.player.clearAction();
  k.worldEvents.end(false, 'time');
  assert.equal(k._autoLife, null);
  assert.equal(k.autoGatherStatus(), 'Pick a gathering node');
  // A shortcut follows saved picks. Clearing the last pick stops the round.
  const m = fresh();
  m.inventory.add('bronze_axe', 1);
  m.gatherPicks.add('tree');
  assert.ok(startLifeSkill(m, 'woodcutting'));
  assert.equal(m._autoLife?.picks, 'woodcutting');
  m.clearGatherPicks();
  assert.equal(m._autoLife, null);
  assert.equal(m.player.action, null);
  assert.equal(m.autoGatherStatus(), 'Pick a gathering node');
});

test('a node you choose yourself ends the mode (Interact, a Go, steering, a ride, the map, a teleport, auto gather off); your own tap on its kind does not', () => {
  const g = fresh();
  g.inventory.add('bronze_axe', 1);
  g.skills.xp.woodcutting = xpAtTier(42) - 1;   // mangrove (tier 40) is the best; tier 42 opens nothing
  assert.ok(startLifeSkill(g, 'woodcutting'));
  const mangrove = g.player.action.obj;
  assert.equal(mangrove.objId, 'mangrove');
  // Your own tap on a mangrove (back to work after a fight, say) carries on in the
  // mode: it used to end it, and auto gather then dropped to whatever tree stood nearest.
  g.player.clearAction();
  g.defaultObjectAction(mangrove);
  playUntil(g, () => g.player.action?.obj === mangrove && g._autoLife && !g.player.isMoving);
  assert.equal(g.autoGatherBest, 'woodcutting');
  assert.ok(g.player.action.best, "the mode's own again");
  assert.equal(g.autoGatherStatus(), 'Best Woodcutting: Mangrove tree');
  // Interact on an oak instead: at the next level-up you used to be walked off to the mangroves.
  const oak = nearestOf(g, 'oak');
  placeBeside(g, oak);
  g.defaultObjectAction(oak);
  playUntil(g, () => g.skills.level('woodcutting') >= resourceLevel(42));
  playUntil(g, () => false, 5);
  assert.equal(g.autoGatherBest, null);
  assert.equal(g.player.action?.obj?.objId, 'oak', 'still at the oaks: plain auto gather from here');
  assert.equal(g.autoGatherStatus(), 'Chopping oak tree');
  assert.ok(!g.said.some((m) => /moves up|is open now/.test(m)));
  // A skill guide's (or the world map's) Go to an oak.
  assert.ok(startLifeSkill(g, 'woodcutting'));
  const other = nearestOf(g, 'oak', g.playerTile(), (o) => o !== oak);
  assert.ok(g.goToObject(other));
  assert.equal(g.autoGatherBest, 'woodcutting', 'on the way there it still stands...');
  playUntil(g, () => g.autoGatherBest === null);
  assert.equal(g.autoGatherBest, null, '...and ends at the first swing');
  assert.equal(g.player.action?.obj, other);
  // Steering.
  assert.ok(startLifeSkill(g, 'woodcutting'));
  g.setMoveInput(1, 0); g.update(50); g.setMoveInput(0, 0); g.update(50);
  assert.equal(g.autoGatherBest, null);
  // A ride you choose (a station's gates).
  assert.ok(startLifeSkill(g, 'woodcutting'));
  g.inventory.add('coins', 30);
  assert.ok(g.travelTo('chinatown'));
  assert.equal(g.autoGatherBest, null);
  // A tap on the ground, the map's Travel, a teleport: the HUD used to go on
  // saying "Best Woodcutting" with the loop long gone.
  assert.ok(startLifeSkill(g, 'woodcutting'));
  g.walkTo({ x: g.player.x, y: g.player.y + 1 });
  assert.equal(g.autoGatherBest, null);
  assert.ok(startLifeSkill(g, 'woodcutting'));
  g.travelToTile({ x: g.player.x + 3, y: g.player.y });
  assert.equal(g.autoGatherBest, null);
  assert.ok(startLifeSkill(g, 'woodcutting'));
  assert.ok(g.teleports.start('town'));
  assert.equal(g.autoGatherBest, null);
  g.teleports.interrupt('');
  // A farming tap: farming's loop takes over auto gather's, and the HUD went on
  // saying "Best Woodcutting" while you farmed.
  assert.ok(startLifeSkill(g, 'woodcutting'));
  g.inventory.add('chilli_seed', 1);
  assert.ok(startLifeSkill(g, 'farming'));
  playUntil(g, () => g._autoLife?.kind === 'farm', 300);
  assert.equal(g.autoGatherBest, null);
  assert.equal(g.autoGatherStatus(), 'Tending plots');
  // Switching auto gather off ends it. Editing guide picks keeps it running.
  assert.ok(startLifeSkill(g, 'woodcutting'));
  g.toggleAutoGather(false);
  assert.equal(g.autoGatherBest, null);
  assert.ok(startLifeSkill(g, 'woodcutting'));
  g.toggleGatherPick(['oak']);
  assert.equal(g.autoGatherBest, 'woodcutting');
  g.clearGatherPicks();
  assert.equal(g.autoGatherBest, 'woodcutting');
});

test('death ends the mode: plain auto gather carries on near where you wake, never back where you fell', () => {
  const g = fresh();
  g.inventory.add('bronze_axe', 1);
  g.inventory.add('coins', 100);
  g.skills.xp.woodcutting = xpAtTier(75);   // magic trees, up in Bukit Timah
  assert.ok(startLifeSkill(g, 'woodcutting'));
  const tree = arrive(g);
  assert.equal(tree.objId, 'magic_tree');
  assert.ok(near(tree, g.world.respawnPoint) > 30, 'the tree stands beyond the town gathering range');
  const faresBeforeDeath = rides(g);
  g.playerDeath();
  assert.equal(g.autoGatherBest, null, 'it used to walk (or ride) you straight back to where you fell');
  playUntil(g, () => g.player.alive, 30);
  const woke = g.playerTile();
  playUntil(g, () => false, 30);
  assert.equal(rides(g), faresBeforeDeath);
  assert.ok(near(g.playerTile(), woke) <= 30, 'about the town (as plain auto gather always has)');
  assert.notEqual(g.player.action?.obj?.objId, 'magic_tree', 'not back at the magic trees');
});

test('a tap switches auto quest off; while you have it on again, the mode starts no trips (it decides where you go)', () => {
  const g = fresh();
  fishingByMrt(g);
  g.inventory.add('bronze_axe', 1);
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1);
  g.inventory.add('coins', 100);
  // With auto quest on, a tap rode you off to fish and auto quest rode you straight
  // back for its next step: a Life skills shortcut switches it off, as it does auto battle.
  g.skills.xp.fishing = xpAtTier(25);
  g.toggleAutoQuest(true);
  assert.ok(startLifeSkill(g, 'fishing'));
  assert.equal(g.autoQuest, false);
  assert.ok(g.said.includes('Auto quest off: you went to train Fishing.'));
  const spot = g.player.action.obj;
  playUntil(g, () => false, 5);
  assert.equal(g.player.action?.obj, spot, 'still on the way there');
  assert.equal(rides(g), 1, 'one ride, no ride back');
  goHome(g, { x: 58, y: 55 });
  trickle(g);   // (ordinary trees stay the best)
  assert.ok(startLifeSkill(g, 'woodcutting'));
  const tree = arrive(g);
  g.toggleAutoQuest(true);
  // The tree is felled: auto gather would walk on to the next one...
  tree.depleted = true;
  g.player.clearAction();
  g._autoGatherNext({}, tree);
  g._autoLifeTick();
  assert.ok(!g.player.action && !g.player.isMoving, '...but auto quest has the say');
  // With auto quest off again, on to the next tree.
  g.toggleAutoQuest(false);
  g._autoLifeTick();
  assert.equal(g.player.action?.obj?.objId, 'tree');
  assert.notEqual(g.player.action.obj, tree);
  assert.ok(g.player.action.best, "the mode's own pick");
});

test('one big haul moves you up to the best source close by, and one line says where a tap takes you for better', () => {
  const g = fresh();
  const { first, next } = fishingCourse(g, { far: true });
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1); g.inventory.add('small_net', 1);
  trickle(g);
  assert.ok(startLifeSkill(g, 'fishing'));
  const shoal = arrive(g);
  assert.equal(shoal, first);
  // All intervening level events are delivered together for a large haul.
  g.skills.xp.fishing = xpAtTier(30);
  for (let l = resourceLevel(14) + 1; l <= resourceLevel(30); l++) g.bus.emit('levelup', { skill: 'fishing', level: l });
  playUntil(g, () => g.player.action?.obj === next, 15);
  assert.equal(g.player.action?.obj, next);
  const news = g.said.filter((m) => /moves up|Better catches/.test(m));
  assert.equal(news.length, 1);
  assert.match(news[0], /moves up to Kampong Glam stocked pond\. Better catches now at Celestial Peaks tarns/);
});

test("a new character's run of levels brings one move up, within half a minute, not a line at each", () => {
  const g = fresh();
  const { first: start, next } = fishingCourse(g);
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1); g.inventory.add('small_net', 1);
  let first = null;
  g.bus.on('levelup', () => { first ??= g.tickCount; });
  assert.ok(startLifeSkill(g, 'fishing'));
  // Fishing levels come every tick or two at first: the mode waits for them to
  // settle, but never more than 30 seconds (50 ticks). The destination depends
  // on the best nearby fish unlocked by that run of levels.
  assert.equal(g.player.action?.obj, start);
  // New species unlock within existing waters. Simulate several unlocks
  // per tick without depending on starter XP multipliers.
  g.skills.timeMult = () => 0;
  for (let l = 2; l <= resourceLevel(15); l++) {
    g.skills.xp.fishing = xpForLevel(l);
    g.bus.emit('levelup', { skill: 'fishing', level: l });
    if (!(l % 3)) g.update(600);
  }
  playUntil(g, () => g.player.action?.obj !== start, 30);
  assert.equal(g.player.action?.obj, next);
  assert.ok(fishingPool(g, next.def).some((c) => c.level > 1));
  assert.equal(next, bestGatherNode(g, 'fishing'));
  assert.ok(g.tickCount - first <= 51, `moved up ${g.tickCount - first} ticks after the first level`);
  assert.equal(g.said.filter((m) => /moves up|Better catches/.test(m)).length, 1);
});

test('the mode waits for a school of fish passing its spot to swim off before it moves up', () => {
  const g = fresh();
  const { first, next } = fishingCourse(g);
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1);
  g.skills.xp.fishing = xpAtTier(14);
  trickle(g);
  assert.ok(startLifeSkill(g, 'fishing'));
  const pool = arrive(g);
  assert.equal(pool, first);
  // Tier 15 opens the perch pools a few steps away: the catch that brought it
  // used to walk you off the school there and then. (A school stays about 20–40
  // seconds, so it arrives with the level only one catch away.)
  g.skills.xp.fishing = xpAtTier(15) - 1;
  // Schools are off in tests/seed.mjs, and a school does nothing while they
  // are off: on for this one, with no other school coming by.
  FISH_SCHOOL.on = true;
  g.fishSchools.nextAt = Infinity;
  g.fishSchools.rand = () => 0.99;   // it stays its full time
  g.fishSchools.spawn(pool);
  playUntil(g, () => g.skills.level('fishing') >= resourceLevel(15), 60);
  playUntil(g, () => false, 10);
  assert.ok(g.fishSchools.at(pool), 'the school is still there');
  assert.equal(g.player.action?.obj, pool, 'and so are you');
  // Once it has swum off, you move up.
  playUntil(g, () => !g.fishSchools.at(pool), 100);
  playUntil(g, () => g.player.action?.obj !== pool, 15);
  assert.equal(g.player.action?.obj, next);
  assert.ok(g.said.some((m) => /^Auto gather moves up to /.test(m)));
});

test("best spots you can't reach safely neither stall the mode nor bring news of them", () => {
  const g = fresh();
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1);
  g.skills.xp.fishing = xpAtTier(14);
  trickle(g);
  const { first: spot, next } = fishingCourse(g);
  g.world.removeObject(next);
  const danger = g.world.addObject(next.objId, next.x + 14, next.y);
  g.npcs.push(new NPC('dire_goblin', danger.x, danger.y, 0));
  assert.ok(!safeToGather(g, danger));
  assert.ok(startLifeSkill(g, 'fishing'));
  assert.equal(g.player.action.obj, spot);
  // Climbing perch unlock exclusively in the unsafe pond.
  g.skills.xp.fishing = xpAtTier(15) - 1;
  playUntil(g, () => g.skills.level('fishing') >= resourceLevel(15), 100);
  playUntil(g, () => false, 10);
  assert.equal(g.player.action?.obj, spot);
  assert.ok(!g.said.some((m) => /Better catches|moves up/.test(m)));
  // After an interruption (a fight, the bank) you keep fishing here.
  g.player.clearAction();
  playUntil(g, () => g.player.action, 3);
  assert.equal(g.player.action?.obj, spot);
  assert.equal(bestGatherNode(g, 'fishing'), spot);
});

test('a school is followed only somewhere safe', () => {
  const g = fresh();
  const { first } = fishingCourse(g);
  g.inventory.add('fishing_rod', 1); g.inventory.add('soft_grub_lure', 1);
  g.skills.xp.fishing = xpAtTier(14);
  assert.ok(startLifeSkill(g, 'fishing'));
  const pool = arrive(g);
  assert.equal(pool, first);
  const other = g.world.addObject(pool.objId, pool.x + 10, pool.y);
  FISH_SCHOOL.on = true;   // (off in tests/seed.mjs) with no school but these two
  g.fishSchools.nextAt = Infinity;
  g.fishSchools.rand = () => 0.99;
  // A monster that would set on you by the other pool: auto gather used to follow
  // a school there all the same, by a plain walk.
  const gob = new NPC('dire_goblin', other.x + 1, other.y, 3);
  g.npcs.push(gob);
  g.fishSchools.spawn(other);
  assert.equal(g.player.action?.obj, pool, 'it stays put');
  g.fishSchools.leave(g.fishSchools.at(other));
  // Without the monster, it follows, and the pick is still the mode's own.
  g.npcs = g.npcs.filter((n) => n !== gob);
  g.fishSchools.spawn(other);
  assert.equal(g.player.action?.obj, other);
  assert.ok(g.player.action.best);
  assert.ok(g.said.includes('Auto gather follows the school.'));
});

test('back over a border you crossed a moment ago is no news, but stepping out of the Wilderness always is', () => {
  const g = fresh(), W = g.world;
  /** Two walkable tiles side by side in two regions, the second the Wilderness or not. */
  const border = (wild) => {
    for (let y = 1; y < W.height; y++) for (let x = 1; x < W.width - 1; x++) {
      const a = W.zoneAt(x, y), b = W.zoneAt(x + 1, y);
      if (a && b && a !== b && !a.wilderness && !a.instance && !b.instance && !!b.wilderness === wild
        && !W.isBlocked(x, y) && !W.isBlocked(x + 1, y)) return [{ x, y, name: a.name }, { x: x + 1, y, name: b.name }];
    }
    return assert.fail('no border');
  };
  const step = (t) => { goHome(g, t); for (let i = 0; i < 3; i++) g.update(600); };
  const told = (name) => g.said.filter((m) => m.startsWith(`You enter ${name}`)).length;
  // Auto gather's traps either side of a border told you both regions' names
  // hundreds of times an hour: each is said once a minute at most.
  const [a, b] = border(false);
  step(a);
  g.said.length = 0;
  step(b); step(a); step(b); step(a);
  assert.deepEqual([told(a.name), told(b.name)], [0, 1]);
  // Into the Wilderness and straight back out: the way out was kept quiet too,
  // and that line is all that tells you you've left it (no safe healing there).
  const [c, d] = border(true);
  step(c);
  g.said.length = 0;
  step(d);
  assert.ok(g.said.some((m) => m.startsWith('You enter the Wilderness')));
  step(c);
  assert.equal(told(c.name), 1, `"You enter ${c.name}" on the way out`);
});
