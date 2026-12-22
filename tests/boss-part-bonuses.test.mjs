import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_BOSS_IDS, FIELD_BOSS_IDS, getNpc } from '../src/data/npcs.js';
import { bossPartBonuses } from '../src/data/bossPartBonuses.js';
import { NPC } from '../src/game/npc.js';
import { partTotals, choosePart, strikePart, softenBlow, directBonus } from '../src/game/bossParts.js';

test('every boss and field lair has a distinct set of three break bonuses', () => {
  const seen = new Map();
  for (const id of [...ALL_BOSS_IDS, ...FIELD_BOSS_IDS]) {
    const bonuses = bossPartBonuses(id, getNpc(id));
    assert.ok(bonuses?.every(b => b.text), id);
    assert.equal(new Set(bonuses).size, 3, id);
    const key = bonuses.map(b => b.text).join('|');
    assert.ok(!seen.has(key), id + ' repeats ' + seen.get(key));
    seen.set(key, id);
  }
});

function fight(id) {
  const npc = new NPC(id, 1, 1);
  npc.hp = npc.maxHp = 100;
  const game = { player: { alive: true, target: npc, x: 1, y: 2 }, addHitsplat() {}, spawnSparkle() {}, msg() {} };
  function hit(i, amount) {
    choosePart(game, npc, i);
    strikePart(game, npc, amount);
    npc.takeDamage(amount);
  }
  return { npc, game, hit };
}

test('a broken pincer softens two landed blows without spending charges on previews', () => {
  const { npc, hit } = fight('chilli_crab');
  hit(1, 20);
  assert.equal(softenBlow(npc, 0, false), 0);
  for (let i = 0; i < 2; i++) {
    assert.equal(partTotals(npc).reduction, 49);
    assert.equal(softenBlow(npc, 100, false), 51);
  }
  assert.equal(softenBlow(npc, 100, false), 75);
  npc.respawn();
  assert.equal(partTotals(npc), null);
});

test('a lair source rewards different positioning and retains the same pair bonus', () => {
  const { npc, hit, game } = fight('lair_reservoir_serpent');
  hit(2, 15);
  hit(0, 25);
  assert.equal(directBonus(npc), 12 + 6);
  game.player.y++;
  assert.equal(directBonus(npc), 12 + 8);
  const normal = fight('reservoir_serpent');
  normal.hit(2, 15);
  assert.equal(directBonus(normal.npc), 0);
  normal.npc.takeDamage(45);
  assert.equal(directBonus(normal.npc), 9);
});
