import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TERRAIN } from '../src/data/world.js';
import { getNpc } from '../src/data/npcs.js';
import { MECH_FIRST_TICKS, tickBossMechanics } from '../src/game/bossmech.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';

// The water is row zero. Row one is a continuous walkable bank.
function coast() {
  const width = 16, height = 12;
  const terrain = new Uint8Array(width * height).fill(TERRAIN.WATER, 0, width);
  const grid = new Uint8Array(terrain.length).fill(1, 0, width);
  const edges = new Uint8Array(terrain.length);
  const inBounds = (x, y) => x >= 0 && y >= 0 && x < width && y < height;
  const isBlocked = (x, y) => !inBounds(x, y) || !!grid[y * width + x];
  const cfg = { width, height, grid, edges, isBlocked };
  return {
    world: { width, height, terrain, inBounds, isBlocked }, pathCfg: () => cfg,
    player: { x: 7, y: 2, alive: true }, tickCount: 1, fightLevel: () => 1,
    hits: 0, resolveNpcAttack() { this.hits++; },
  };
}

const steps = (n) => [n.stepTile(), ...n.path];

test('a provoked boss answers attacks from inland without chasing passive bystanders', () => {
  for (const distance of [2, 7]) {
    const g = coast(), n = new NPC('sentosa_megalodon', 2, 1, 3, { aggressive: true }, true);
    n.def.aggroRange = 8;
    g.player.x = n.x;
    g.player.y = n.y + distance;
    g.nearbyNpcs = () => [n];
    let hazards = 0;
    g.bossHazard = () => hazards++;
    n.aoeCooldown = 0;
    n._combatAI(g);
    assert.equal(n.target, null);
    assert.equal(hazards, 0);
    n.takeDamage(1);
    n.target = g.player;
    n._combatAI(g);
    tickBossMechanics(g);
    assert.equal(n.target, g.player);
    assert.equal(n.isMoving, false);
    assert.equal(g.hits, 0, 'no melee hit at range');
    assert.equal(hazards, 1);
    assert.equal(n._mechCd, MECH_FIRST_TICKS - 1, 'mechanic countdown still advances');
    g.player.x = 15;
    n._combatAI(g);
    assert.equal(n.target, null, 'the player can still escape');
  }
});

test('a roaming sea boss needs a walkable bank route to the player, even on the same island', () => {
  const g = coast(), { width, edges } = g.pathCfg();
  Object.assign(g.player, { x: 2, y: 1 });
  Object.assign(g.world, {
    terrainAt: (x, y) => g.world.terrain[y * width + x],
    zoneAt: () => ({ name: 'Sentosa Beach' }), _walkComponent: () => 1,
  });
  Object.assign(g, {
    _autoCanBeat: ({ def }) => def === getNpc('sentosa_megalodon'), _worldBossTooNearTown: () => false,
    spawnNpc: (id, x, y, { wander }) => new NPC(id, x, y, wander, {}),
    msg() {}, banner() {}, addShake() {}, bus: { emit() {} },
  });
  const random = Math.random;
  try {
    Math.random = () => 0; // always try (10, 1)
    edges[width + 6] = 1;
    edges[width + 7] = 2;
    assert.equal(Game.prototype.spawnWorldBoss.call(g), null, 'the cliff cuts the bank in two');
    edges.fill(0);
    assert.equal(Game.prototype.spawnWorldBoss.call(g)?.npcId, 'sentosa_megalodon');
  } finally { Math.random = random; }
});

test('sharks, named foes and bosses can reach melee range along the bank', () => {
  for (const [id, overworld, flags] of [
    ['reef_shark', true, {}], ['mythic_reef_shark', false, { rqFoe: 'jerung' }],
    ['sentosa_megalodon', false, {}], ['sentosa_kraken', false, { worldBoss: true }],
  ]) {
    const g = coast(), n = new NPC(id, 2, 1, 3, {}, overworld);
    Object.assign(n, flags, { target: g.player });
    n._combatAI(g);
    assert.ok(n.isMoving && steps(n).every((s) => s.y === 1), id);
    n.update(15000);
    n._combatAI(g);
    assert.equal(g.hits, 1, id);
    g.player.y = 3;
    n._combatAI(g);
    assert.equal(n.target, null, id);
    assert.ok(n.isMoving && steps(n).every((s) => s.y === 1), id);
  }
});

test('a wall or cliff cannot force an inland detour while wandering, chasing or returning', () => {
  for (const obstacle of ['wall', 'cliff']) {
    const g = coast(), n = new NPC('reef_shark', 2, 1, 3, {}, true);
    const { width, grid, edges } = g.pathCfg();
    if (obstacle === 'wall') grid[width + 3] = 1;
    else { edges[width + 3] = 1; edges[width + 4] = 2; }
    n.wanderCooldown = 0;
    const random = Math.random, rolls = [0.5, 0.99, 0.5]; // pick (5, 1) beyond the obstruction
    try { Math.random = () => rolls.shift(); n._wanderAI(g); } finally { Math.random = random; }
    assert.equal(n.isMoving, false);
    n.target = g.player;
    n.lastTargetTile = { ...g.player };
    g._aggroAttackers = 1;
    n._combatAI(g);
    assert.equal(n.target, null);
    assert.equal(g._aggroAttackers, 0);
    assert.ok(n.aggroRetry > 0);
    n.tx = n.x = 5;
    n._returnHome(g);
    assert.equal(n.isMoving, false);
  }
});

test('a shark ignores inland targets and can recover from forced displacement', () => {
  const g = coast(), n = new NPC('wild_reef_shark', 5, 1, 3, { aggressive: true }, true);
  g.player.y = 3;
  n._combatAI(g);
  assert.equal(n.target, null);
  assert.equal(n.aggroRetry, 0, 'no failed chase needed');
  g.player.y = 2;
  n._combatAI(g);
  assert.equal(n.target, g.player);
  n.stopNow();
  n.y = n.ty = 5;
  n._combatAI(g);
  assert.equal(n.target, null);
  n.update(15000);
  assert.deepEqual(n.stepTile(), { x: 5, y: 1 });
});

test('fleeing prey respect the wider beach, while land and scripted actors share the normal grid', () => {
  const g = coast(), crab = new NPC('hermit_crab', 6, 3, 3, {}, true);
  crab.target = g.player;
  crab.hp = 1;
  crab.tick(g);
  assert.ok(crab.isMoving && steps(crab).every((s) => s.y <= 3));
  const land = new NPC('goblin', 3, 2, 3, {}, true);
  assert.equal(land.movementCfg(g), g.pathCfg());
  for (const flag of ['temporary', 'ally', 'wave', 'worldEvent']) {
    const n = new NPC('toman_snakehead', 2, 1, 3, {}, true);
    n[flag] = true;
    assert.equal(n.movementCfg(g), g.pathCfg(), flag);
  }
});
