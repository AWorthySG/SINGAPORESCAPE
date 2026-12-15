import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshGame } from '../tools/balance/common.mjs';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { Equipment, EQUIP_SLOTS } from '../src/game/equipment.js';
import { currentDps, fullyUpgradedScore, gearScore } from '../src/game/gearscore.js';
import { enchantPool, enchantValue, MAX_ENCHANTS } from '../src/game/mastery.js';
import { MAX_REFINE } from '../src/game/refine.js';
import { ISLAND_TRADES } from '../src/data/islandTrades.js';

function hero(cls, level, weapon, quality = null) {
  const game = freshGame(cls);
  for (const skill of Object.keys(game.skills.xp)) game.skills.xp[skill] = skillXpForLevel(game.skills, skill, level);
  for (const slot of EQUIP_SLOTS) game.equipment.clearSlot(slot);
  game.inventory.clear();
  game.equipment.set('weapon', weapon, quality);
  return game;
}

// Wear the copy in an independent equipment state and score full loadouts.
// The oracle never shares a max-hit calculation between enchant combinations.
function exhaustiveScore(game, slot, id, q, copy = 'main') {
  const view = Object.create(game), equipment = new Equipment();
  equipment.load(game.equipment.serialize());
  equipment.extra = game.equipment.extra;
  view.equipment = equipment;
  view.enchanting = Object.assign(Object.create(game.enchanting), { game: view, _fx: null });
  equipment.set(slot, id, q);
  equipment.refineMap(copy)[id] = MAX_REFINE;

  const pool = enchantPool(id).map(stat => ({ stat, value: enchantValue(id, stat) }));
  let combinations = [[]];
  for (let count = 0; count < MAX_ENCHANTS; count++) {
    combinations = combinations.flatMap(indices => pool.map((_, index) => [...indices, index]));
  }
  let best = -Infinity, bestRepeated = -Infinity;
  for (const indices of combinations) {
    // Enumerate combinations with replacement without scoring permutations.
    if (indices.some((index, i) => i > 0 && indices[i - 1] > index)) continue;
    equipment.enchantMap(copy)[id] = indices.map(index => pool[index]);
    const score = gearScore(view, slot, id, q);
    best = Math.max(best, score);
    if (indices.every(index => index === indices[0])) bestRepeated = Math.max(bestRepeated, score);
  }
  return { best, bestRepeated };
}

test('fully upgraded score finds a mixed enchant configuration for a shortbow', () => {
  // (Level 45: since the Ranged crit perks became damage (#832) and arrows
  // multiply a bow's damage instead of adding to it, whether a mix or one
  // repeated line scores best swings from level to level; at 40 a mix wins,
  // which is what this fixture needs. It was 45 before combat skills got
  // their own XP curve (#1134), which moved the swing.)
  const game = hero('archer', 40, 'willow_shortbow', 'epic');
  // Keep this fixture's training bonuses fixed so it still exercises a mixed allocation.
  for (const { id } of ISLAND_TRADES) game.skills.xp[id] = skillXpForLevel(game.skills, id, 1);
  game.inventory.add('iron_arrow', 20);
  const candidate = 'oak_shortbow', q = 'fine';
  const worn = game.equipment.serialize();
  const oracle = exhaustiveScore(game, 'weapon', candidate, q);
  assert.ok(oracle.best > oracle.bestRepeated, 'the fixture rewards a mixed allocation over all repeated lines');
  assert.equal(fullyUpgradedScore(game, 'weapon', candidate, q), oracle.best);
  assert.equal(fullyUpgradedScore(game, 'weapon', candidate, q), oracle.best, 'the cached result matches too');
  assert.deepEqual(game.equipment.serialize(), worn, 'an untouched candidate gains no upgrade records');
});

test('forming a twin uses its off-hand upgrade record while every real record is restored', () => {
  const game = hero('rogue', 99, 'rune_dagger', 'legendary');
  const id = 'rune_dagger', q = 'epic', eq = game.equipment;
  eq.set('shield', 'adamant_dagger', 'superior');
  game.inventory.add(id, 1, q);
  eq.refines[id] = 2;
  eq.offRefines[id] = 7;
  eq.enchants[id] = [{ stat: 'haste', value: enchantValue(id, 'haste') }];
  eq.offEnchants[id] = [{ stat: 'crit', value: enchantValue(id, 'crit') }];
  eq.setMastery(id, 80_000);
  game.enchanting.glyphs[id] = [{ k: 'gale', t: 2, e: 0 }];
  const wornPower = game.enchanting.power(), wornDps = currentDps(game);
  const before = {
    gear: eq.serialize(),
    inventory: game.inventory.serialize(),
    glyphs: game.enchanting.serialize(),
    main: eq.bonuses('main'),
    off: eq.bonuses('off'),
  };
  let events = 0;
  game.bus.on('equipment', () => events++);

  const oracle = exhaustiveScore(game, 'shield', id, q, 'off');
  const wrongCopy = exhaustiveScore(game, 'shield', id, q, 'main');
  assert.notEqual(oracle.best, wrongCopy.best, 'the two upgrade records affect different strikes');
  assert.equal(fullyUpgradedScore(game, 'shield', id, q), oracle.best);
  assert.equal(fullyUpgradedScore(game, 'shield', id, q), oracle.best);

  assert.deepEqual(eq.serialize(), before.gear);
  assert.deepEqual(game.inventory.serialize(), before.inventory);
  assert.deepEqual(game.enchanting.serialize(), before.glyphs);
  assert.deepEqual(eq.bonuses('main'), before.main);
  assert.deepEqual(eq.bonuses('off'), before.off);
  assert.equal(game.enchanting.power(), wornPower);
  assert.equal(currentDps(game), wornDps);
  assert.equal(events, 0);
});

test('the potential cache follows the magic loadout when another slot changes in the same tick', () => {
  const game = hero('sorcerer', 130, 'obsidian_wand', 'epic');
  game.inventory.add('air_rune', 20);
  game.inventory.add('mind_rune', 20);
  const id = 'jade_wand', quality = 'superior';
  const before = fullyUpgradedScore(game, 'weapon', id, quality);
  assert.equal(before, exhaustiveScore(game, 'weapon', id, quality).best);

  game.equipment.set('amulet', 'occult_necklace', 'mythic');
  const after = fullyUpgradedScore(game, 'weapon', id, quality);
  assert.ok(after > before);
  assert.equal(after, exhaustiveScore(game, 'weapon', id, quality).best);
});
