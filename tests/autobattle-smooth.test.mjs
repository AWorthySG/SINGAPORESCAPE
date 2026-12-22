// Auto battle from one fight to the next (src/game/autoflow.js, measured with
// tools/balance/autobattle.mjs): no flip-flopping between a far champion and the
// monster biting you, a half-beaten foe finished first, the next foe lined up and
// then taken, a quick turn to a new attacker, ranged fighters standing their
// ground, nothing chased across water, sleeping / fleeing / pack monsters all
// fought out, and no trips into (or fights in) a region far above you.
import { SEED, seedRandom } from './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { clearSave } from '../src/game/save.js';
import { getNpc } from '../src/data/npcs.js';
import { chebyshev } from '../src/core/utils.js';
import { deadlyAt } from '../src/game/autoflow.js';
import { planTravel } from '../src/game/travel.js';
import { creatureState, isAsleep } from '../src/game/creaturelife.js';
import { buildRelief } from '../src/game/relief.js';
import { TICK_MS } from '../src/config.js';
import { TERRACED_HILL } from './fixtures/terraced-hill.mjs';

function fakeStorage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }

/** A strong character of the given class on an open patch of ground, alone. */
function arena(cls) {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  g.msg = () => {};
  // A flat, starter-level arena in Bukit Timah. A naturally empty 29×25
  // rectangle now lies in late-game territory where auto battle retreats.
  const spot = { x: 48, y: 26 };
  for (let dy = -12; dy <= 12; dy++) for (let dx = -14; dx <= 14; dx++) {
    g.world.baseBlocked[g.world.idx(spot.x + dx, spot.y + dy)] = 0;
  }
  assert.ok(!deadlyAt(g, spot.x, spot.y) && !g.world.zoneAt(spot.x, spot.y)?.wilderness);
  g.npcs = [];
  g._placePlayer(spot.x, spot.y);
  g._autoChampionOk = () => true;
  g.autoCfg.eatAt = 0;   // no eating breaks in these fights
  return { g, p: g.player };
}

/** A monster of your level `dx`, `dy` tiles off that stays put and can't hurt
 *  you (but does come for you when `attacking`). */
function foe(g, dx, dy = 0, { hp = 1e6, attacking = false, id = 'goblin' } = {}) {
  const p = g.player;
  const n = g.spawnNpc(id, p.x + dx, p.y + dy, { wander: 0 });
  // A plain one: a fresh spawn can roll champion (x150 life, and auto battle
  // weighs it differently), and whether it did was down to the dice.
  if (n.champion) { n.champion = false; n.def = getNpc(id); }
  n.def = { ...n.def, level: g.fightLevel(), maxHit: 0, aggressive: false };
  n.hp = n.maxHp = hp;
  n.respawnTicks = 1e9;
  if (attacking) n.target = p;
  return n;
}

const target = (g) => (g.player.action?.type === 'attack' && g.player.action.npc?.alive ? g.player.action.npc : null);

/** Run `ticks` ticks in 100ms frames, noting every change of target. */
function run(g, ticks, onTick) {
  const seen = [];
  let cur = target(g);
  for (let i = 0; i < ticks * 6; i++) {
    g.update(100);
    const t = target(g);
    if (t !== cur) { seen.push(t); cur = t; }
    if (i % 6 === 5 && onTick?.(i / 6) === false) break;
  }
  return seen;
}

test('a half-beaten monster biting you comes before a far champion, with no flip-flop between them', () => {
  for (const cls of ['swordsman', 'wizard']) {
    const { g } = arena(cls);
    const reach = Math.max(1, g.attackRange());
    const biter = foe(g, 1, 0, { hp: 400, attacking: true });
    biter.hp = 150;
    const champ = foe(g, reach + 9, 0);
    champ.makeChampion(); champ.hp = champ.maxHp = 1e6;
    assert.equal(g._autoPickTarget(), biter, `${cls}: the half-beaten one attacking you, in reach`);
    g.toggleAutoBattle(true);
    const seen = run(g, 60, () => biter.alive);
    assert.ok(!biter.alive, `${cls}: the biter was fought out`);
    assert.ok(!seen.includes(champ) || seen.indexOf(champ) === seen.length - 1,
      `${cls}: never off to the champion while the biter lived (${seen.map((n) => n?.name)})`);
  }
});

test('"Bosses & champions first" goes for the champion past a fresh biter, and keeps to it', () => {
  const { g } = arena('swordsman');
  const biter = foe(g, 1, 0, { hp: 1e6, attacking: true });
  const champ = foe(g, 9, 0);
  champ.makeChampion(); champ.hp = champ.maxHp = 1e6;
  assert.equal(g._autoPickTarget(), champ);
  g.toggleAutoBattle(true);
  const seen = run(g, 12);
  assert.ok(!seen.includes(biter), `it never turned back to the biter (${seen.map((n) => n?.name)})`);
  assert.equal(target(g), champ);
});

test('a half-beaten foe in reach is finished before a champion that turns up beside it', () => {
  const { g } = arena('swordsman');
  const cur = foe(g, 1, 0, { hp: 1e6, attacking: true });
  g.toggleAutoBattle(true);
  run(g, 3);
  assert.equal(target(g), cur);
  cur.hp = cur.maxHp * 0.4;
  const champ = foe(g, -1, 0);
  champ.makeChampion(); champ.hp = champ.maxHp = 1e6;
  const seen = run(g, 9);
  assert.ok(!seen.includes(champ), 'it kept on the half-beaten one');
  assert.equal(target(g), cur);
});

test('Normal monsters first hunts locally and keeps fighting a normal monster when a champion appears', (t) => {
  const { g } = arena('swordsman');
  const normal = foe(g, 1, 0);
  const boss = foe(g, -10, 0, { id: 'goblin_warchief' });
  g.autoCfg.priority = 'normal';
  const seek = t.mock.method(g, '_autoSeekBoss', () => true);
  g._autoBossTrip = { npc: boss, until: g.tickCount + 100 };
  g.toggleAutoBattle(true);
  g._autoBattleTick();
  assert.equal(target(g), normal, 'a previous auto boss trip does not block the normal target');
  assert.equal(g._autoBossTrip, null);
  assert.equal(seek.mock.callCount(), 0, 'does not look for a distant boss');

  const champ = foe(g, -1, 0);
  champ.makeChampion(); champ.hp = champ.maxHp = 1e6;
  const seen = run(g, 9);
  assert.ok(!seen.includes(champ));
  assert.equal(target(g), normal, 'the current normal monster stays the target');
});

test('the next foe is lined up as the current one falls, and auto battle turns straight to it', () => {
  const { g, p } = arena('swordsman');
  const first = foe(g, 1, 0, { hp: 2000 });
  const second = foe(g, -2, 0, { hp: 2000 });
  foe(g, 6, 4, { hp: 2000 });
  g.toggleAutoBattle(true);
  g.attackNpc(first);
  let lined = null, killAt = null, swingAt = null;
  const kill = g.killNpc.bind(g);
  g.killNpc = (n, o) => { if (n === first) { lined = g.autoNextFoe; killAt = g.playMs; } return kill(n, o); };
  const swing = g.doPlayerAttack.bind(g);
  g.doPlayerAttack = (n) => { if (killAt != null && swingAt == null) swingAt = g.playMs; return swing(n); };
  run(g, 200, () => !(swingAt != null));
  assert.ok(!first.alive, 'the first one fell');
  assert.equal(lined, second, 'the nearest other foe was lined up before it fell');
  assert.equal(target(g), second, 'and fought next');
  assert.ok((swingAt - killAt) / 600 <= 2, `next swing ${(swingAt - killAt) / 600} ticks after the kill`);
  assert.ok(chebyshev(p.x, p.y, second.x, second.y) <= g.attackRange());
});

test('a new attacker is answered within two ticks while chasing one that is not fighting', () => {
  const { g } = arena('swordsman');
  const far = foe(g, 14, 0);   // the far edge of the open patch: a chase of a few ticks
  g.toggleAutoBattle(true);
  g.attackNpc(far);
  run(g, 1);
  assert.equal(target(g), far, 'off after the far one');
  const biter = foe(g, -1, 0, { attacking: true });
  let took = -1;
  // It keeps at your heels, as an attacker that can keep up would. (Left to its
  // own pace it fell out of reach behind your run, and whether auto battle
  // looked before or after that was down to where in its 0.6s tick the run was.)
  for (let i = 0; i < 6 * 6 && took < 0; i++) {
    if (biter.alive && target(g) !== biter) { biter.x = biter.tx = g.player.x - 1; biter.y = biter.ty = g.player.y; }
    g.update(100);
    if (target(g) === biter) took = Math.floor(i / 6);
  }
  assert.ok(took >= 0 && took <= 2, `turned on the attacker after ${took} ticks`);
});

test('ranged fighters hold their ground while foes are in reach', () => {
  for (const cls of ['ranger', 'wizard']) {
    const { g, p } = arena(cls);
    const foes = [foe(g, 4, 0, { hp: 300 }), foe(g, -5, 2, { hp: 300 }), foe(g, 2, -6, { hp: 300 })];
    const x0 = p.x, y0 = p.y;
    let moved = 0;
    g.toggleAutoBattle(true);
    run(g, 150, () => { moved = Math.max(moved, chebyshev(p.x, p.y, x0, y0)); return foes.some((n) => n.alive); });
    assert.ok(foes.every((n) => !n.alive), `${cls}: all shot down`);
    assert.ok(moved <= 1, `${cls}: stood its ground (moved ${moved})`);
  }
});

test('steering stops an ongoing ranged Auto Battle and lets the player retreat under attack', () => {
  const { g, p } = arena('archer');
  const pursuer = foe(g, 2, 0, { attacking: true });
  pursuer.tick = () => {};   // Keep the enemy engaged until the fixture ends its pursuit.
  p.autoRetaliate = true;
  g.toggleAutoBattle(true);
  g.update(16);
  assert.equal(target(g), pursuer, 'starts with a real ranged attack action');
  assert.ok(g.attackRange() > 1);

  g.setMoveInput(-1, 0);
  g.update(16);
  assert.equal(g.autoBattle, false);
  assert.equal(p.target, null);
  assert.equal(p.action, null, 'the bow stops firing at its former Auto Battle target');
  assert.equal(pursuer.target, p, 'manual movement does not reset enemy aggro');
  g.resolveNpcAttack(pursuer);
  assert.equal(p.action, null, 'retaliation does not take over while steering');

  g.setMoveInput(0, 0);
  g.update(TICK_MS);
  g.resolveNpcAttack(pursuer);
  assert.equal(g.autoBattle, false);
  assert.equal(p.action, null, 'the same pursuer cannot restart the fight after release');
  assert.equal(p.autoRetaliate, true, 'the saved retaliation option stays enabled');

  pursuer.target = null;
  g.update(TICK_MS);
  assert.equal(g._shouldRetaliate(), true, 'ordinary retaliation returns once pursuit has ended');

  g.toggleAutoBattle(true);
  g.update(16);
  assert.equal(target(g), pursuer);
  g.setMoveInput(-1, 0);
  g.setMoveInput(0, 0);
  assert.equal(g.autoBattle, false, 'even a direction pressed and released between frames stops it');
  assert.equal(g.attackNpc(pursuer, { swingNow: false }), true, 'an explicit attack is still available');
  g.setMoveInput(-1, 0);
  g.update(16);
  assert.equal(target(g), pursuer, 'steering still allows kiting with a manually chosen ranged attack');
});

test('movement that cannot be accepted leaves Auto Battle on', () => {
  const { g } = arena('archer');
  g.toggleAutoBattle(true);
  g.update(16);
  assert.equal(g.autoBattle, true, 'neutral movement input');
  g.setMoveInput(0.05, 0.05);
  g.update(16);
  assert.equal(g.autoBattle, true, 'joystick dead zone');

  // (A press is honoured the moment it lands, even between frames, so the
  // root or stun is in place before the direction is pressed.)
  for (const status of ['playerRoot', 'playerStun']) {
    g[status] = 1;
    g.setMoveInput(-1, 0);
    g.update(16);
    assert.equal(g.autoBattle, true, status);
    g.setMoveInput(0, 0);
    g[status] = 0;
  }
  g.setMoveInput(-1, 0);
  g.update(16);
  assert.equal(g.autoBattle, false, 'the held direction switches it off once movement is accepted');
});

test('a successful manual walk switches off Auto Battle while automatic travel leaves it on', () => {
  const { g } = arena('archer');
  const at = g.playerTile();
  const destination = { x: at.x + 3, y: at.y };
  g.toggleAutoBattle(true);
  assert.equal(g.walkTo({ x: -1, y: -1 }), false);
  assert.equal(g.autoBattle, true, 'a rejected route leaves Auto Battle on');
  assert.equal(g._autoRun(() => g.walkTo(destination)), true);
  assert.equal(g.autoBattle, true, 'walks started by automation leave Auto Battle on');

  for (const method of ['walkTo', 'walkToFar']) {
    g.toggleAutoBattle(true);
    assert.equal(g[method](destination), true);
    assert.equal(g.autoBattle, false, method);
  }
});

test('an interrupted Auto Quest hunt waits until Auto Quest is turned on again', (t) => {
  const { g } = arena('archer');
  g.autoQuestPick = () => 'pest_control';
  g.questGuide = () => ({ kind: 'hunt', text: 'Defeat a rat', target: 'rat' });
  const questTravel = t.mock.method(g, 'questTravel', () => { g.toggleAutoBattle(true); return true; });
  g.toggleAutoQuest(true);
  g._autoQuestTick();
  assert.equal(questTravel.mock.callCount(), 1);
  assert.equal(g.autoBattle, true);

  g.setMoveInput(-1, 0);
  g.update(16);
  g.setMoveInput(0, 0);
  g.update(16);
  g._autoQuestTick();
  assert.equal(g.autoQuest, true, 'Auto Quest stays enabled');
  assert.equal(g.autoBattle, false);
  assert.equal(questTravel.mock.callCount(), 1, 'the interrupted hunt does not restart');
  assert.match(g.autoQuestStatus(), /Hunt paused/);

  g.toggleAutoQuest(false);
  g.toggleAutoQuest(true);
  g._autoQuestTick();
  assert.equal(questTravel.mock.callCount(), 2, 'the explicit restart can hunt again');
});

test('a monster across water is never chased', () => {
  const { g, p } = arena('swordsman');
  const moated = foe(g, 6, 0);
  // Ring it with water.
  const W = g.world;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) === 2) W.baseBlocked[W.idx(moated.x + dx, moated.y + dy)] = 1;
  }
  const near = foe(g, -4, 3, { hp: 300 });
  assert.equal(g._autoPickTarget(), near, 'the reachable one, though further off');
  near.alive = false;
  assert.equal(g._autoPickTarget(), null, 'and nothing once only the moated one is left');
  g.toggleAutoBattle(true);
  const x0 = p.x;
  run(g, 20);
  assert.ok(Math.abs(p.x - x0) <= 1, 'it did not walk off towards it');
});

test('Auto Battle keeps the chase route when a moving foe stays in reach of its last tile', () => {
  const { g, p } = arena('swordsman');
  const n = foe(g, 10, 0);
  g.autoBattle = true;
  g.attackNpc(n);
  const route = p.path;
  assert.ok(route.length);
  n.x = n.tx = n.x - 1;
  g.resolvePlayerAction();
  assert.equal(p.path, route, 'no new path or mid-step reversal');
});

test('Auto Battle takes a safe approach around a pending strike when there is room', () => {
  const { g, p } = arena('swordsman');
  const n = foe(g, 9, 0);
  g.autoBattle = true;
  g.hazards.push({ cx: p.x + 4, cy: p.y, r: 2, npc: n });
  g.attackNpc(n);
  const route = [g.playerTile(), ...p.path];
  assert.ok(p.isMoving, 'found a route around the marker');
  assert.ok(route.every((tile) => !g.hazardAt(tile.x, tile.y)));
  assert.ok(chebyshev(route.at(-1).x, route.at(-1).y, n.x, n.y) <= g.attackRange());
});

test('a melee dodge holds safe ground until the boss marker clears, then resumes the same fight', () => {
  const { g, p } = arena('swordsman');
  const boss = foe(g, 1, 0);
  boss.def = { ...boss.def, boss: true };
  boss.tick = () => {};
  g.autoCfg.abilities = false;
  g.toggleAutoBattle(true);
  g.attackNpc(boss);
  g.hazards.push({ cx: boss.x, cy: boss.y, r: g.attackRange() + 1, npc: boss,
    kind: 'blast', fireTick: g.tickCount + 20 });
  let safe = null;
  run(g, 18, () => {
    assert.equal(target(g), boss);
    if (!safe && !p.isMoving && !g.hazardAt(p.x, p.y)) safe = { x: p.x, y: p.y };
    if (safe) {
      assert.ok(!p.isMoving, 'does not walk back into the marker');
      assert.deepEqual(g.playerTile(), safe);
    }
  });
  assert.ok(safe, 'the dodge got out of the marker');
  const hp = boss.hp;
  run(g, 16);
  assert.equal(target(g), boss);
  assert.ok(boss.hp < hp, 'attacks resume when the marker clears');
});

test('an explicit species overrides elite-only on the map just as it does in local combat', (t) => {
  const { g } = arena('swordsman');
  g.autoBattle = true;
  Object.assign(g.autoCfg, { priority: 'only', target: 'rat' });
  t.mock.method(g, '_autoPickTarget', () => null);
  const search = t.mock.method(g, '_autoHeadToLevel', () => true);
  g._engageAutoPick();
  assert.equal(search.mock.callCount(), 1);
  g.autoCfg.target = null;
  g._engageAutoPick();
  assert.equal(search.mock.callCount(), 1, 'a real elite-only hunt still excludes ordinary monsters');
});

test('a selected monster type also filters travel to the next fight', (t) => {
  const { g } = arena('swordsman');
  g.fightLevel = () => 20;
  g._autoBandLo = () => 10;
  g.autoBattle = true;
  g.autoCfg.priority = 'normal';
  g.autoCfg.target = 'rat';
  foe(g, 8, 0);
  const travel = t.mock.method(g, 'travelToTile', () => true);
  g._autoBattleTick();
  assert.equal(travel.mock.callCount(), 0, 'the goblin does not draw Auto Battle away');
  const rat = foe(g, 8, 3, { id: 'rat' });
  assert.equal(g._autoHeadToLevel(), true);
  assert.deepEqual(travel.mock.calls[0].arguments[0], { x: rat.x, y: rat.y });
});

test('a skipped attacker is left at a distance and answered when it comes in reach', () => {
  const { g, p } = arena('swordsman');
  const n = foe(g, 8, 0, { attacking: true });
  g._autoSkip.set(n.entityId, g.tickCount + 40);
  assert.equal(g._autoPickTarget(), null);
  n.x = n.tx = p.x + 1;
  assert.equal(g._autoPickTarget(), n);
});

test('at night auto battle fights sleeping monsters, finishes fleeing prey and answers pack kin', () => {
  const { g } = arena('swordsman');
  g.playMs = 0;   // midnight
  const p = g.player;
  const mk = (id, dx, dy, hp) => {
    const n = new NPC(id, p.x + dx, p.y + dy, 0, {});
    n.def = { ...n.def, level: Math.max(1, Math.floor(g.fightLevel() * 0.8)), maxHit: 0, aggressive: id !== 'chicken' };
    n.hp = n.maxHp = hp; n.respawnTicks = 1e9; n.wander = 0;
    g.npcs.push(n);
    return n;
  };
  const sleeper = mk('wild_stray_dog', 5, 0, 400);
  sleeper.tick(g); creatureState(sleeper).sleepy = true;
  for (let i = 0; i < 120 && !isAsleep(sleeper); i++) { sleeper.target = null; g._aggroAttackers = 0; g.update(600); }
  assert.ok(isAsleep(sleeper), 'one dog dozed off');
  const hen = mk('chicken', -4, 0, 600);
  const kin = [mk('wild_stray_dog', 7, 2, 400), mk('wild_stray_dog', 7, -2, 400)];
  for (const n of kin) n.tick(g);
  const all = [sleeper, hen, ...kin];
  const downed = new Set();
  const kill = g.killNpc.bind(g);
  g.killNpc = (n, o) => { downed.add(n); return kill(n, o); };
  g.toggleAutoBattle(true);
  run(g, 400, () => all.some((n) => !downed.has(n)));
  assert.ok(p.alive);
  assert.ok(downed.has(sleeper), 'the sleeping dog was fought (sleepers are fair game)');
  assert.ok(downed.has(hen), 'the hen was finished off, bolt and all');
  assert.ok(kin.every((n) => downed.has(n)), 'and the pack too');
});

test('auto trips never head into a region far above you, and one found there walks back out', () => {
  const { g, p } = arena('swordsman');
  const deadly = g.world.zones.find((z) => z.name === 'Southern Islands');
  assert.ok(deadly && deadlyAt(g, 105, 250), 'the Southern Islands are far above a new character');
  // A trip auto battle or auto quest plans itself won't go there...
  const goal = { x: 105, y: 250 };
  assert.ok(planTravel(g, [goal]), 'you can still go there yourself');
  g.autoQuest = true;
  assert.equal(g._autoRun(() => planTravel(g, [goal])), null, 'but auto quest won\'t take you');
  g.autoQuest = false;
  // ...and a character set down there heads straight back out. (The monsters
  // round it are cleared, so the walk out itself is what is tested.)
  let at = null;
  for (let r = 0; r < 20 && !at; r++) for (let dx = -r; dx <= r && !at; dx++) if (!g.world.isBlocked(105 + dx, 250 + r) && deadlyAt(g, 105 + dx, 250 + r)) at = { x: 105 + dx, y: 250 + r };
  g._placePlayer(at.x, at.y);
  g.npcs = g.npcs.filter((n) => chebyshev(n.x, n.y, at.x, at.y) > 40);
  g.toggleAutoBattle(true);
  let out = -1;
  run(g, 300, (t) => { if (!deadlyAt(g, p.x, p.y)) { out = t; return false; } });
  assert.ok(out >= 0, `it walked out (still at ${p.x},${p.y})`);
});

test('regression: an unattended new Archer on auto quest + auto battle stays out of regions far above it', () => {
  // With this seed a fresh ranged start used to ride the MRT to Tuas Docklands
  // (monsters level 1739+) for coal at combat level 57, run in circles from an
  // Eternal Wraith, then out through the Southern Islands (691+).
  seedRandom(2);
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle('ranged');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.toggleAutoBattle(true); g.toggleAutoQuest(true);
  const p = g.player;
  let inDeadly = null;
  for (let i = 0; i < 900 && p.alive; i++) {
    g.update(600);
    if (!inDeadly && deadlyAt(g, p.x, p.y)) inDeadly = { tick: g.tickCount, x: p.x, y: p.y, zone: g.world.zoneAt(p.x, p.y)?.name };
  }
  seedRandom(SEED);
  assert.ok(p.alive, 'still alive');
  assert.equal(inDeadly, null, `never set foot in a region far above it (${JSON.stringify(inDeadly)})`);
});

test('on a raised test hill auto battle never steps up or down a cliff', async () => {
  const { edgeOpen } = await import('../src/engine/pathfinding.js');
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game({ layout: 'singapore', wildTrees: false }); g.start(); g.chooseClass('swordsman');
  g.world.setRelief(buildRelief(g.world, TERRACED_HILL));
  g.ui = new Proxy({}, { get: () => () => {} });
  g.msg = () => {}; g.autoCfg.eatAt = 0; g.npcs = [];
  const p = g.player;
  const W = g.world, E = W.cliffEdges;
  assert.ok(W.relief?.regions.length && E, 'the fixture has terraces');
  // A walkable tile on a cliff's edge, with open ground about it.
  let at = null;
  for (let i = 0; i < E.length && !at; i++) {
    if (!E[i]) continue;
    const x = i % W.width, y = Math.floor(i / W.width);
    if (W.isBlocked(x, y) || deadlyAt(g, x, y) || W.zoneAt(x, y)?.wilderness) continue;
    let open = 0;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (!W.isBlocked(x + dx, y + dy)) open++;
    if (open >= 60) at = { x, y };
  }
  assert.ok(at, 'a cliff edge to fight beside');
  g._placePlayer(at.x, at.y);
  const foes = [];
  for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3], [4, 4], [-4, -4]]) {
    if (!W.isBlocked(at.x + dx, at.y + dy)) foes.push(foe(g, dx, dy, { hp: 200 }));
  }
  // Count each one's deaths as they happen: a goblin left lying comes back (at
  // full goblin life), so whether one lay dead at the very last tick was luck.
  const downed = new Set();
  const kill = g.killNpc.bind(g);
  g.killNpc = (n, ...rest) => { downed.add(n); return kill(n, ...rest); };
  g.toggleAutoBattle(true);
  let tx = p.tx, ty = p.ty, bad = [];
  for (let i = 0; i < 150 * 6; i++) {
    const fx = p.x, fy = p.y;
    g.update(100);
    // Each new step the hero sets off on must be one the cliffs allow.
    if (p.tx !== tx || p.ty !== ty) {
      const sx = p.moving ? p.x : fx, sy = p.moving ? p.y : fy;
      const dx = Math.sign(p.tx - sx), dy = Math.sign(p.ty - sy);
      if ((dx || dy) && !edgeOpen(E, W.width, sy * W.width + sx, dx, dy)) bad.push(`${sx},${sy}->${p.tx},${p.ty}`);
      tx = p.tx; ty = p.ty;
    }
  }
  assert.deepEqual(bad, [], 'no step crossed a cliff');
  assert.ok(foes.some((n) => downed.has(n)), 'and it still fought');
});
