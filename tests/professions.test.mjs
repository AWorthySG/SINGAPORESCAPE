import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES, starterWeapon, equivalentWeapon, canWield } from '../src/data/classes.js';
import { PROFESSIONS } from '../src/data/professions.js';
import { ITEMS } from '../src/data/items.js';
import { itemSources } from '../src/game/skillguide.js';
import { trophyPool } from '../src/game/bossexchange.js';
import { NPC } from '../src/game/npc.js';
import { Game } from '../src/game/game.js';
import { loadGame, saveGame } from '../src/game/save.js';
import { beginProfessionStrike, professionHit, professionPoints, tickProfession } from '../src/game/professionCombat.js';

const fresh = (id) => {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(id);
  return game;
};
const dummy = (game, id = 'goblin') => {
  const foe = new NPC(id, game.player.x + 1, game.player.y, 0, {});
  foe.hp = foe.maxHp = 1000000;
  return foe;
};

for (const { id, style, weapon, secondary } of PROFESSIONS) {
  test(`${id} has a playable starter kit and Auto Battle spends its resource`, () => {
    const g = fresh(id), foe = dummy(g);
    const base = starterWeapon(id);
    assert.equal(CLASSES.length, 30);
    assert.equal(g.equipment.get('weapon'), base);
    assert.equal(g.combatMode(), style);
    assert.equal(ITEMS[equivalentWeapon('rune_sword', weapon)].equip.weaponType, weapon);
    assert.ok(canWield(id, secondary));
    const ability = (key) => g.currentAbilities().find((a) => a.key === key);
    for (const key of ['Z', 'X', 'C', 'B']) assert.equal(ability(key).cls, id);
    g.player.action = { type: 'attack', npc: foe };
    const initialHp = foe.hp;
    const arrows = g.inventory.count('bronze_arrow');
    for (let i = 0; i < 3; i++) {
      g.activateAbility(ability('Z').id);
      g.doPlayerAttack(foe);
      g.tickCount += 2;
      g.abilityCd[ability('Z').id] = 0;
    }
    assert.ok(foe.hp < initialHp, 'landed basic attacks');
    assert.ok(professionPoints(g) >= 3, 'built resource on live attacks');
    assert.equal(g.inventory.count('bronze_arrow'), arrows, 'casting rods need no arrows');
    g.adrenaline = 50;
    g.autoCfg.abilities = true;
    g._autoSkills(foe);
    assert.ok(g.abilityCd[ability('X').id] > 0, 'auto rotation used the threshold');
    assert.ok(professionPoints(g) < 3, 'using the threshold spent the saved resource');
    if (id === 'tailor') assert.ok(foe.sunder > 0.1, 'stitches enhanced the armour break');
    if (id === 'fisher') assert.ok(g.effects.some((e) => e.kind === 'rod_hook'));
  });
}

test('Fisher and Tailor cannot carry target-bound points to a new foe', () => {
  const bus = { emit() {} };
  const first = { alive: true, hp: 15 }, second = { alive: true, hp: 15 };
  for (const jobClass of ['fisher', 'tailor']) {
    const g = { jobClass, tickCount: 1, bus };
    beginProfessionStrike(g, first, null);
    professionHit(g, first);
    professionHit(g, first);
    assert.equal(professionPoints(g), 1, 'second hit of the same swing is ignored');
    assert.equal(professionPoints(g, second), 0, 'Auto Battle cannot use the first foe’s points for the second');
    beginProfessionStrike(g, second, null);
    assert.equal(professionPoints(g), 0);
    professionHit(g, second);
    second.hp = 0;
    assert.equal(professionPoints(g), 0, 'defeated targets lose the resource');
    second.hp = 15;
  }
});

test('Delivery Rider movement adds Momentum between attacks against the same foe', () => {
  const g = { jobClass: 'delivery_rider', tickCount: 1, player: { x: 10, y: 10 }, bus: { emit() {} } };
  const npc = {};
  beginProfessionStrike(g, npc, null);
  professionHit(g, npc);
  g.tickCount++; g.player.x++;
  beginProfessionStrike(g, npc, null);
  professionHit(g, npc);
  assert.equal(professionPoints(g), 3);
  g.tickCount += 20;
  tickProfession(g);
  assert.equal(professionPoints(g), 0);
});

test('Civil Servant gains Resolve when a heavy blow meets a guard', () => {
  const g = fresh('civil_servant'), foe = dummy(g);
  g.activateAbility('service_counter');
  g.resolveNpcAttack(foe, { heavy: true });
  assert.equal(professionPoints(g), 2);
  g.resolveNpcAttack(foe, { heavy: true });
  assert.equal(professionPoints(g), 2, 'no extra Resolve from the same tick');
});

test('saves keep the profession and its gear without saving temporary points', () => {
  const values = new Map();
  globalThis.localStorage = { getItem: (k) => values.get(k), setItem: (k, v) => values.set(k, v), removeItem: (k) => values.delete(k) };
  try {
    const g = fresh('hawker');
    const foe = dummy(g);
    beginProfessionStrike(g, foe, null);
    professionHit(g, foe);
    saveGame(g);
    const restored = new Game({ wildTrees: false });
    assert.ok(loadGame(restored));
    assert.equal(restored.jobClass, 'hawker');
    assert.equal(restored.equipment.get('weapon'), 'bronze_wok');
    assert.equal(professionPoints(restored), 0);
    restored.chooseClass('civil_servant');
    assert.equal(restored.jobClass, 'hawker', 'class still cannot be re-picked');
  } finally { delete globalThis.localStorage; }
});


test('profession signatures roll for their owner and stay available through the Trophy Exchange', () => {
  const boss = 'chilli_crab', item = 'sig_chilli_crab_hawker';
  const g = fresh('hawker'), foe = dummy(g, boss);
  let loot = [];
  g._autoLoot = (items) => { loot = items; };
  const rng = Math.random;
  try {
    Math.random = () => 0.01;
    g.rollDrops(foe);
    assert.ok(loot.some(([id]) => id === item));
    g.jobClass = 'rogue';
    g.rollDrops(foe);
    assert.ok(!loot.some(([id]) => id === item));
  } finally { Math.random = rng; }
  assert.ok(itemSources(item).some((s) => s.signature && s.npcId === boss && s.classId === 'hawker'));
  assert.ok(trophyPool(boss).includes(item));
});
