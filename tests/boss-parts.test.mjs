import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_BOSS_IDS } from '../src/data/npcs.js';
import { ITEMS } from '../src/data/items.js';
import { NPC } from '../src/game/npc.js';
import { Game } from '../src/game/game.js';
import { fakeStorage } from '../tools/balance/common.mjs';
import {
  partPlan, choosePart, strikePart, brokenPierce, softenBlow, blockSignature, finishParts,
  partOutlook, recordRecovery, aimedStrike, directBonus, partVisual, partTotals,
} from '../src/game/bossParts.js';
import { partInfo } from '../src/game/bossPartInfo.js';
import { startMechanic, MECH_EVERY_TICKS } from '../src/game/bossmech.js';

function fight(id = 'boar_king') {
  const npc = new NPC(id, 1, 1);
  npc.hp = npc.maxHp = 100;
  const game = { player: { alive: true, target: npc }, addHitsplat() {}, spawnSparkle() {}, msg() {} };
  // Mirror the game hook: credit the directed attack just before applying HP loss.
  const hit = amount => {
    strikePart(game, npc, amount);
    npc.takeDamage(amount);
  };
  return { game, npc, hit };
}

test('all boss cards offer three distinct targets with real item previews', () => {
  for (const id of ALL_BOSS_IDS) {
    const { game, npc } = fight(id);
    const plan = partPlan(game, npc);
    assert.ok(plan, id);
    assert.equal(new Set(plan.parts.map(part => part.name)).size, 3, id);
    for (const part of plan.parts) assert.ok(ITEMS[part.item], id + ' / ' + part.name);
  }
});

test('part targeting is optional, reversible and limited to two boss breaks', () => {
  const { game, npc, hit } = fight();
  const plan = partPlan(game, npc);
  assert.deepEqual(plan.parts.map(p => p.name), ['Hide', 'Tusks', 'Snout']);
  hit(5);
  choosePart(game, npc, 0);
  hit(24);
  assert.equal(brokenPierce(npc), 0);
  choosePart(game, npc, 0);
  hit(5);
  assert.equal(plan.parts[0].damage, 24);
  choosePart(game, npc, 0);
  hit(1);
  assert.equal(brokenPierce(npc), 12);
  assert.equal(plan.parts[0].effect, '+12% armour pierce');
  assert.equal(plan.active, null);
  choosePart(game, npc, 0);
  assert.equal(plan.active, null);
  choosePart(game, npc, 1);
  hit(20);
  assert.equal(softenBlow(npc, 40, false), 30);
  choosePart(game, npc, 2);
  assert.equal(plan.active, null);
  assert.equal(plan.count, 2);
});

test('an interrupt waits for an actual enrage, then stops exactly one special', () => {
  const { game, npc, hit } = fight();
  npc.def = { ...npc.def, ability: null, mechanic: 'enrage' };
  choosePart(game, npc, 2);
  hit(15);
  assert.equal(blockSignature(game, npc), false);
  hit(50);
  assert.equal(blockSignature(game, npc), true);
  assert.equal(blockSignature(game, npc), false);
});

test('champions have no targets, break effects, visual markers or part loot', () => {
  const { game, npc, hit } = fight('rat');
  npc.makeChampion();
  assert.equal(partInfo('rat', npc.def), null);
  assert.equal(partPlan(game, npc), null);
  for (const i of [0, 1, 2]) choosePart(game, npc, i);
  recordRecovery(game, npc, true);
  assert.equal(aimedStrike(game, npc, true), null);
  assert.equal(partVisual(npc), null);
  assert.equal(partTotals(npc), null);
  assert.equal(brokenPierce(npc), 0);
  assert.equal(directBonus(npc), 0);
  assert.equal(softenBlow(npc, 20), 20);
  assert.equal(blockSignature(game, npc), false);
  hit(npc.hp);
  const loot = [];
  finishParts(game, npc, loot);
  assert.deepEqual(loot, []);
  assert.equal(partVisual(npc), null);
});

test('ordinary foes, duels, summons and wave enemies cannot offer part loot', () => {
  const { game, npc } = fight();
  assert.equal(partPlan(game, new NPC('rat', 1, 1)), null);
  for (const key of ['pvpScene', 'arenaDuel']) assert.equal(partPlan({ ...game, [key]: {} }, npc), null);
  for (const key of ['temporary', 'wave', 'ally', 'arenaGhost']) {
    npc[key] = true;
    assert.equal(partPlan(game, npc), null);
    npc[key] = false;
  }
});

test('heals, indirect hits and overkill cannot be recycled into a part reward', () => {
  const { game, npc, hit } = fight();
  const plan = partPlan(game, npc);
  choosePart(game, npc, 0);
  hit(10);
  npc.hp = 100;
  hit(10);
  assert.equal(plan.parts[0].damage, 10);
  npc.takeDamage(70);
  game.player.target = new NPC('rat', 1, 1);
  hit(10);
  game.player.target = npc;
  hit(1000);
  assert.equal(plan.parts[0].damage, 20);
  const loot = [];
  finishParts(game, npc, loot);
  assert.deepEqual(loot, []);
});

test('a respawn without a loot roll clears old progress and effects', () => {
  const { game, npc, hit } = fight();
  npc.hp = npc.maxHp = npc.def.maxHp;
  choosePart(game, npc, 0);
  hit(Math.ceil(npc.maxHp / 4));
  assert.equal(brokenPierce(npc), 12);
  npc.die();
  npc.respawn();
  assert.equal(brokenPierce(npc), 0);
  assert.equal(partPlan(game, npc).count, 0);
});

test('materials pay only on defeat, once per broken part, even after repeated calls', () => {
  const { game, npc, hit } = fight();
  const loot = [];
  choosePart(game, npc, 0);
  hit(25);
  finishParts(game, npc, loot);
  assert.deepEqual(loot, []);
  choosePart(game, npc, 1);
  hit(75);
  finishParts(game, npc, loot);
  finishParts(game, npc, loot);
  assert.deepEqual(loot, [['earth_rune', 1, 'rare'], ['big_bones', 1, 'rare']]);
});

test('recovery, counter and follow-up progress use just the strongest active boost', () => {
  const { game, npc, hit } = fight();
  game.tickCount = 7;
  game.playMs = 500;
  const plan = partPlan(game, npc);
  choosePart(game, npc, 0);
  recordRecovery(game, npc, true);
  assert.equal(partOutlook(game, npc, plan).parts[0].seconds, 1.8);
  hit(5);
  assert.equal(npc.hp, 95);
  assert.equal(plan.parts[0].damage, 10);
  game.tickCount = 10;
  assert.equal(partOutlook(game, npc, plan).parts[0].boost, 1);
  hit(15);
  assert.equal(partOutlook(game, npc, plan).followSeconds, 4.8);
  choosePart(game, npc, 1);
  hit(3);
  assert.equal(plan.parts[1].damage, 4.5);
  game.armedCounter = { foe: npc, cls: game.jobClass, until: 1500 };
  assert.equal(partOutlook(game, npc, plan).parts[1].boost, 3);
  assert.equal(aimedStrike(game, npc, false).boost, 1.5, 'off hand cannot spend the counter');
  const counter = aimedStrike(game, npc, true);
  game.armedCounter = null;
  strikePart(game, npc, 2, counter);
  npc.takeDamage(2);
  assert.equal(plan.parts[1].damage, 10.5);
  game.playMs += 4800;
  assert.equal(partOutlook(game, npc, plan).parts[1].boost, 1);
  hit(10);
  assert.equal(plan.combo.name, 'Off balance');
  assert.equal(brokenPierce(npc), 20);
  assert.equal(plan.parts[0].effect, '+20% armour pierce');
  assert.match(plan.combo.effect, /^\+20% total armour pierce/);
  assert.equal(npc.stunTicks, 4);
});

test('breaking a charging weapon stops the swing while other bosses keep their wind-up', () => {
  const { game, npc, hit } = fight();
  const other = new NPC('boar_king', 1, 1);
  Object.assign(game.player, { x: 1, y: 2 });
  for (const n of [npc, other]) Object.assign(n, { target: game.player, windup: 1, attackCooldown: 1 });
  choosePart(game, npc, 1);
  hit(10);
  assert.equal(npc.windup, 0);
  assert.ok(npc.attackCooldown >= 3);
  assert.equal(other.windup, 1);
  assert.equal(softenBlow(npc, 100, true), 75);
  assert.equal(softenBlow(other, 100, true), 100);
});

test('a source break during a live cast spends its one interrupt through normal cast cleanup', () => {
  const { game, npc, hit } = fight('reservoir_serpent');
  Object.assign(game, { tickCount: 10, bus: { emit() {} }, hazards: [] });
  Object.assign(game.player, { x: 1, y: 2 });
  npc.target = game.player;
  const cast = startMechanic(game, npc);
  assert.equal(cast.type, 'cast');
  choosePart(game, npc, 2);
  const plan = partPlan(game, npc);
  assert.equal(partOutlook(game, npc, plan).parts[2].reason, 'Casting');
  hit(8);
  assert.equal(plan.spent, true);
  assert.equal(npc.mech, null);
  assert.equal(game._mechActive.size, 0);
  assert.equal(npc._mechCd, MECH_EVERY_TICKS);
  assert.equal(blockSignature(game, npc), false);
});

test('either break order grants the same lasting pair effects and no free third break', () => {
  for (const [first, second, damage, taken] of [[0, 2, 12, 100], [2, 0, 12, 100], [1, 2, 0, 60], [2, 1, 0, 60]]) {
    const { game, npc, hit } = fight();
    const plan = partPlan(game, npc);
    game.playMs = 0;
    for (const i of [first, second]) {
      choosePart(game, npc, i);
      hit(plan.parts[i].need);
      game.playMs += 6000;
    }
    assert.equal(directBonus(npc), damage);
    assert.equal(softenBlow(npc, 100, false), taken);
    choosePart(game, npc, 3 - first - second);
    assert.equal(plan.active, null);
    assert.equal(plan.count, 2);
    assert.equal(partOutlook(game, npc, plan).followSeconds, 0);
    npc.respawn();
    assert.equal(directBonus(npc), 0);
    assert.equal(softenBlow(npc, 100, false), 100);
  }
});

test('Slayer bonus rolls leave the part reward for the main loot roll', () => {
  globalThis.localStorage = fakeStorage();
  const game = new Game();
  game.start();
  game.chooseClass('rogue');
  game.ui = new Proxy({}, { get: () => () => {} });
  const npc = new NPC('boar_king', game.player.x, game.player.y);
  game.player.target = npc;
  choosePart(game, npc, 0);
  strikePart(game, npc, npc.hp);
  npc.takeDamage(npc.hp);
  let loot;
  game._autoLoot = rolled => { loot = rolled; };
  game.rollDrops(npc, true, { bonusLoot: true });
  assert.equal(brokenPierce(npc), 12);
  game.rollDrops(npc, true);
  assert.equal(brokenPierce(npc), 0);
  assert.ok(loot.some(([id, qty, rarity]) => id === 'earth_rune' && qty === 1 && rarity === 'rare'));
});
