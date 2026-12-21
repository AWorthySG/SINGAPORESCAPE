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
} from '../src/game/bossParts.js';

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

test('champions allow one break and only spend the block on a damaging heavy blow', () => {
  const { game, npc, hit } = fight('rat');
  npc.makeChampion();
  const plan = partPlan(game, npc);
  choosePart(game, npc, 2);
  hit(plan.parts[2].need);
  assert.equal(softenBlow(npc, 10, false), 10);
  assert.equal(softenBlow(npc, 0, true), 0);
  assert.equal(softenBlow(npc, 20, true), 0);
  assert.equal(softenBlow(npc, 20, true), 20);
  choosePart(game, npc, 0);
  assert.equal(plan.active, null);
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
