import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { getNpc } from '../src/data/npcs.js';
import { deadlyAt } from '../src/game/autoflow.js';
import { TICK_MS } from '../src/config.js';

// Use a real open lane so movement, routing, ammo and attack recovery all run.
function lane(t, cls) {
  const previous = globalThis.localStorage, saves = new Map();
  globalThis.localStorage = { getItem: k => saves.get(k) ?? null, setItem: (k, v) => saves.set(k, v),
    removeItem: k => saves.delete(k) };
  t.after(() => { globalThis.localStorage = previous; });
  const g = new Game();
  g.start();
  g.chooseClass(cls);
  g.npcs = [];
  Object.assign(g.autoCfg, { abilities: false, eatAt: 0 });
  const span = g.attackRange() + 4, world = g.world;
  for (let y = 1; y < world.height - 1; y++) {
    let clear = 0;
    for (let x = 1; x < world.width - 1; x++) {
      const zone = world.zoneAt(x, y);
      if (!zone || zone.wilderness || zone.instance || deadlyAt(g, x, y) || world.isBlocked(x, y)
          || world.cliffEdges?.[world.idx(x, y)]) clear = 0;
      else if (++clear >= 2 * span + 1) {
        g._placePlayer(x - span, y);
        return g;
      }
    }
  }
  assert.fail('No open lane for ranged combat');
}

function target(g, offset, id = 'goblin') {
  const n = g.spawnNpc(id, g.player.x + offset, g.player.y, { wander: 0 });
  n.def = { ...getNpc(id), level: g.fightLevel(), aggressive: false, maxHit: 0 };
  n.champion = false;
  n.hp = n.maxHp = 1e9;
  n.tick = () => {}; // Only the scripted one-tile movements below move these targets.
  return n;
}

function observe(g) {
  const p = g.player, attack = g.doPlayerAttack.bind(g);
  const result = { shots: [], steps: 0, reversals: 0 };
  g.doPlayerAttack = npc => { result.shots.push(npc); return attack(npc); };
  let lastX = p.tx, direction = 0;
  result.advance = ticks => {
    for (let i = 0; i < ticks * 6; i++) {
      g.update(TICK_MS / 6);
      const dx = Math.sign(p.tx - lastX);
      if (!dx) continue;
      if (direction && dx !== direction) result.reversals++;
      direction = dx;
      lastX = p.tx;
      result.steps++;
    }
  };
  return result;
}

for (const cls of ['ranger', 'wizard']) {
  test(cls + ' keeps firing when targets alternate across the edge of reach', t => {
    const g = lane(t, cls), p = g.player, range = g.attackRange();
    const west = target(g, -range), east = target(g, range + 1);
    const trace = observe(g);
    g.toggleAutoBattle(true);
    for (let turn = 0; turn < 8; turn++) {
      west.target = east.target = null;
      west.x = west.tx = p.x - range - (turn % 2);
      east.x = east.tx = p.x + range + (1 - turn % 2);
      trace.advance(3);
    }
    assert.ok(trace.shots.length >= 3, 'multiple attacks fired through normal cooldowns');
    assert.equal(trace.reversals, 0, 'the player never paced between the two targets');
    assert.ok(trace.steps <= 1, 'one eligible target was always in reach');
  });
}

test('Nearest opens fire before walking one tile to an enemy beyond range', t => {
  const g = lane(t, 'ranger');
  g.autoCfg.priority = false;
  const near = target(g, -4);
  target(g, g.attackRange() + 1);
  const trace = observe(g);
  g.toggleAutoBattle(true);
  trace.advance(3);
  assert.equal(trace.shots[0], near);
  assert.equal(trace.steps, 0);
});

test('a chosen species still warrants a walk past an idle, unrelated target', t => {
  const g = lane(t, 'wizard');
  target(g, -3, 'rat');
  const chosen = target(g, g.attackRange() + 2);
  g.autoCfg.target = chosen.npcId;
  const trace = observe(g);
  g.toggleAutoBattle(true);
  trace.advance(8);
  assert.ok(trace.shots.length > 0);
  assert.ok(trace.shots.every(n => n === chosen));
});

test('a committed step into firing range does not mark the target unreachable', t => {
  const g = lane(t, 'ranger'), p = g.player;
  const foe = target(g, g.attackRange() + 1);
  const trace = observe(g);
  p.setPath([{ x: p.x + 1, y: p.y }], true);
  assert.equal(p.moving, true);
  g.toggleAutoBattle(true);
  g._autoBattleTick();
  assert.ok(!g._autoSkip.has(foe.entityId));
  trace.advance(4);
  assert.equal(trace.shots[0], foe);
  assert.equal(trace.reversals, 0);
});
