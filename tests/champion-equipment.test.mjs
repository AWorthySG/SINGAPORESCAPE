import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAMPION_GEAR_DROP_CHANCE, championGearFor } from '../src/data/championGear.js';
import { getItem } from '../src/data/items.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { bulkPicks, salvageWarning } from '../src/game/salvage.js';
import { gearComparison } from '../src/game/gearcomparison.js';

function withRoll(value, fn) {
  const before = Math.random;
  Math.random = () => value;
  try { return fn(); } finally { Math.random = before; }
}

function championLoot(game) {
  const piles = [];
  game._autoLoot = (loot) => piles.push(loot.map((drop) => [...drop]));
  return { piles, special: () => piles.flat().filter(([id]) => getItem(id).championGear) };
}

function started(classId) {
  const game = new Game();
  game.start();
  game.chooseClass(classId);
  return game;
}

function foe(game, id = 'goblin') {
  return withRoll(0.99, () => new NPC(id, game.player.x + 1, game.player.y));
}

test('only a world champion rolls a piece for its level and current combat style', () => {
  const game = started('archer');
  const { piles, special } = championLoot(game);
  const normal = foe(game);
  const boss = foe(game, 'goblin_warchief');
  const champion = foe(game);
  champion.makeChampion();
  withRoll(CHAMPION_GEAR_DROP_CHANCE - 0.001, () => {
    game.rollDrops(normal);
    game.rollDrops(boss);
    for (const flags of [{ temporary: true }, { wave: true }, { _spawnOpts: { tamed: true } }]) {
      game.rollDrops(Object.assign(Object.create(champion), flags));
    }
  });
  assert.deepEqual(special(), []);
  withRoll(CHAMPION_GEAR_DROP_CHANCE, () => game.rollDrops(champion));
  assert.deepEqual(special(), [], 'the roll must fall below the chance');
  const chosen = championGearFor(champion.def.level, 'ranged')[0];
  const highlight = withRoll(CHAMPION_GEAR_DROP_CHANCE - 0.001, () => game.rollDrops(champion));
  assert.equal(piles.at(-1).filter(([id]) => id === 'champion_bones').length, 1);
  assert.equal(special().length, 1, 'one special piece for the whole kill');
  assert.deepEqual(special()[0], [chosen, 1, 'legendary', 'mythic']);
  assert.equal(highlight.title, 'Champion equipment');
});

test('champions use their displayed level even when the original loot tier is lower', () => {
  const game = started('archer');
  const { special } = championLoot(game);
  const champion = foe(game);
  champion.makeChampion();
  for (const [level, slot] of [[44, 'ring'], [45, 'amulet'], [99, 'amulet'], [100, 'cape']]) {
    champion.def = { ...champion.def, tierLevel: 3, level };
    const before = special().length;
    withRoll(CHAMPION_GEAR_DROP_CHANCE - 0.001, () => game.rollDrops(champion));
    assert.equal(special().length, before + 1);
    assert.equal(getItem(special().at(-1)[0]).equip.slot, slot);
  }
});

test('a slayer bonus repeats the regular champion loot and leaves the single equipment roll', () => {
  const game = started('rogue');
  const { piles, special } = championLoot(game);
  const champion = foe(game);
  champion.makeChampion();
  game.onSlayerTask = () => true;
  game.progressSlayer = () => {};
  game.slayerBonus = () => ({ loot: 100 });
  withRoll(0.001, () => game.killNpc(champion));
  assert.equal(piles.length, 2, 'a second helping of ordinary loot');
  assert.equal(special().length, 1, 'one special roll under the same winning random value');
  assert.ok(piles.every((pile) => pile.some(([id]) => id === 'champion_bones')));
});

test('champion equipment applies its monster damage to the matching style and can be compared safely', () => {
  const game = started('swordsman');
  const id = championGearFor(3, 'melee')[0];
  const before = game.equipment.bonuses().mobDmg;
  game.inventory.add(id, 1);
  assert.match(salvageWarning(game, id), /Champion equipment/);
  assert.ok(!bulkPicks(game).some((item) => item.id === id));
  assert.ok(gearComparison(game, id).stats.some((stat) => stat.key === 'mobDmg'));
  game.equipment.set('ring', id);
  assert.equal(game.equipment.bonuses().mobDmg, before + getItem(id).equip.bonuses.mobDmg);
  game.equipment.set('weapon', 'shortbow');
  assert.equal(game.equipment.bonuses().mobDmg, before);
});
