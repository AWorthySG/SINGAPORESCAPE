import assert from 'node:assert/strict';
import { test } from 'node:test';
import { World } from '../src/game/world.js';
import { NPC } from '../src/game/npc.js';
import { NpcIndex } from '../src/game/npcindex.js';
import { removeNpcs } from '../src/game/removeNpcs.js';
import { safeGatherWalk, safeGatherReach, safeRouteCfg, objectsOfKind, releaseGatherBuffers } from '../src/game/whatnext.js';
import { Inventory } from '../src/game/inventory.js';
import { battleFood, healOf } from '../src/game/quickuse.js';
import { bestAmmoIdx, arrowsInBag } from '../src/game/rounds.js';
import { ITEMS } from '../src/data/items.js';

test('a sweep keeps the remaining drops in order, announces once and leaves new arrivals alone', () => {
  const events = [], world = new World({ emit: name => events.push(name) });
  const items = world.groundItems = [1, 2, 3, 4, 5];
  const visited = [];
  world.sweepGroundItems(n => {
    visited.push(n);
    if (n === 1) {
      items.push(6);
      world.sweepGroundItems(() => assert.fail('nested collection'));
    }
    return n % 2;
  });
  assert.equal(world.groundItems, items);
  assert.deepEqual(items, [2, 4, 6]);
  assert.deepEqual(visited, [1, 2, 3, 4, 5]);
  assert.deepEqual(events, ['grounditems']);
  assert.throws(() => world.sweepGroundItems(n => {
    if (n === 4) throw new Error('listener');
    return true;
  }), /listener/);
  assert.deepEqual(items, [4, 6]);
  world.sweepGroundItems(() => true);
  assert.deepEqual(items, []);
});

function actor(id, x, y, family = 'watch') {
  return new NPC(id, x, y, 0, { definition: { name: id, family, noDice: true, maxHp: 10, level: 99,
    aggressive: true, attackable: true, aggroRange: 2 } });
}
function town(width = 120, height = 90) {
  const game = {
    world: { width, height, layout: 'singapore', zoneAt: () => null, isBlocked: () => false },
    playerTile: () => ({x: 10, y: 12}), fightLevel: () => 1, _npcIndex: new NpcIndex([]),
  };
  Object.defineProperty(game, 'npcs', { get: () => game._npcIndex.roster });
  return game;
}

test('a reinforcement keeps its order, changes the danger map and cannot leave a stale tracked target', () => {
  const game = town(), a = actor('guard', 32, 18), b = actor('guard', 50, 12), c = actor('healer', 26, 21);
  game.npcs.push(a, b, c);
  const index = game._npcIndex.sync(), guards = index.kind('guard');
  assert.deepEqual(guards, [a, b]);
  assert.deepEqual(index.kind(null, 'watch'), [a, b, c]);
  const before = safeRouteCfg(game);
  assert.ok(before.isBlocked(32, 18));
  removeNpcs(game, new Set([a]));
  const d = actor('guard', 70, 15);
  game.npcs.push(d);
  const after = safeRouteCfg(game);
  assert.equal(index.kind('guard'), guards);
  assert.deepEqual(guards, [b, d]);
  assert.deepEqual(index.kind(null, 'watch'), [b, c, d]);
  assert.ok(!after.isBlocked(32, 18));
  assert.ok(after.isBlocked(70, 15));
  assert.ok(before.isBlocked(32, 18), 'a new map never mutates an existing route');
  game.npcs.reverse();
  assert.deepEqual(index.sync().kind('guard'), [d, b]);
});

test('danger intervals cover overlaps and clipped edges, including the final row and column', () => {
  const game = town(35, 25);
  for (const [x,y] of [[0,0],[30,22],[34,24],[25,24]]) game.npcs.push(actor('guard', x, y));
  const route = safeRouteCfg(game);
  for (let y=0;y<25;y++) for (let x=0;x<35;x++) {
    const dangerous = game.npcs.some(n => Math.max(Math.abs(x-n.spawnX), Math.abs(y-n.spawnY)) <= n.wander + n.def.aggroRange + 1);
    assert.equal(!!route.isBlocked(x, y), dangerous);
  }
});

test('a short gather walk stops locally, extends round walls and resets only after movement or terrain changes', () => {
  const game = town();
  let probes = 0;
  game.world.isBlocked = (x, y) => { probes++; return x === 15 && y !== 19; };
  const near = { x: 13, y: 12 }, far = { x: 18, y: 12 };
  const reachable = safeGatherReach(game);
  assert.ok(reachable(near));
  assert.ok(probes < 60);
  assert.deepEqual(safeGatherWalk(game, near), [{x:11,y:12}, {x:12,y:12}]);
  const route = safeGatherWalk(game, far);
  assert.ok(route.some(p => p.x === 15 && p.y === 19));
  assert.ok(route.every(p => p.x !== 15 || p.y === 19));
  assert.equal(safeGatherWalk(game, far, { x: 14, y: 12, radius: 5 }), null);
  assert.ok(reachable(far), 'a different gathering area must not corrupt a borrowed walk');
  game.playerTile = () => ({ x: 16, y: 12 });
  assert.deepEqual(safeGatherWalk(game, far), [{x:17,y:12}]);
  game.world.isBlocked = (x, y) => x === 17;
  assert.equal(safeGatherWalk(game, far), null);
  assert.deepEqual(safeGatherWalk(game, { x: 15, y: 12 }), []);
});

test('late-game stacks use live slot order and keep pistol and rifle ammunition separate', () => {
  const bag = new Inventory(null, 600);
  for (const [i, id, qty] of [[3,'bronze_arrow',2], [202,'rune_arrow',8], [207,'rune_arrow',7],
      [403,'bronze_pistol_rounds',4], [509,'bronze_rounds',9]]) bag.slots[i] = {id, qty};
  assert.equal(arrowsInBag(bag), 17);
  assert.equal(bestAmmoIdx(bag,'arrow'), 202);
  assert.equal(bestAmmoIdx(bag,'rifle'), 509);
  assert.equal(bestAmmoIdx(bag,'pistol'), 403);
  bag.slots[202].id = 'coins';
  assert.equal(arrowsInBag(bag), 9);
  assert.equal(bestAmmoIdx(bag,'arrow'), 207);
});

test('scaled dishes, potions and Fasting respect the automatic food rules', () => {
  const inventory = new Inventory(null, 600);
  const game = { player:{hp:9900}, maxHp:()=>10000, inventory };
  const meal = Object.keys(ITEMS).find(id => ITEMS[id].heal && ITEMS[id].healPct >= .05);
  assert.ok(meal);
  inventory.slots[3] = {id:meal, qty:2};
  inventory.slots[4] = {id:'healing_potion', qty:5};
  inventory.slots[452] = {id:'kaya_toast', qty:3};
  assert.equal(battleFood(game).combat, 452);
  assert.equal(battleFood(game).rest, 452);
  assert.equal(battleFood(game).reserve, 2 * healOf(game, meal) + 3 * healOf(game,'kaya_toast'));
  game.player.hp = 1;
  assert.equal(battleFood(game).combat, 3);
  game.waves = { blocksFood: () => true };
  assert.deepEqual(battleFood(game), {combat:-1, rest:-1, reserve:0});
});

test('resource lookups preserve order, track depletion and reset on a same-size event swap or departure', () => {
  const first={objId:'tree'}, next={objId:'tree'}, stone={objId:'rock'};
  const world={objects:[first,stone,next],_objRev:12};
  const trees=objectsOfKind(world,'tree');
  assert.deepEqual(trees,[first,next]);
  first.depleted=true;
  assert.equal(objectsOfKind(world,'tree')[0].depleted,true);
  world.objects[0]={objId:'fire'};
  world._objRev++;
  assert.deepEqual(objectsOfKind(world,'tree'),[next]);
  const rocks=objectsOfKind(world,'rock');
  releaseGatherBuffers(world);
  assert.notEqual(objectsOfKind(world,'rock'),rocks);
  assert.deepEqual(objectsOfKind(world,'rock'),[stone]);
});
