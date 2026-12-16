import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshGame } from '../tools/balance/common.mjs';
import { GLYPH_TIERS, glyphId } from '../src/data/enchanting.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { baseGearGame, currentDps, dpsWith } from '../src/game/gearscore.js';
import { currentSpell } from '../src/game/statsheet.js';

function hero(cls, weapon) {
  const game = freshGame(cls);
  for (const skill of Object.keys(game.skills.xp)) game.skills.xp[skill] = skillXpForLevel(game.skills, skill, 120);
  // Enchanting enough to bind the tier IV glyphs below (spaced resource levels).
  game.skills.xp.enchanting = skillXpForLevel(game.skills, 'enchanting', GLYPH_TIERS[3].level);
  for (const slot of EQUIP_SLOTS) game.equipment.clearSlot(slot);
  game.inventory.clear();
  game.equipment.set('weapon', weapon);
  return game;
}

function bind(game, id, kind, socket = null) {
  const glyph = glyphId(kind, 4);
  game.inventory.add(glyph, 1);
  assert.ok(game.enchanting.bind(id, glyph, socket));
}

test('trying on a glyph-bound candidate uses its glyph and preserves warm or cold worn power', () => {
  const game = hero('swordsman', 'bronze_sword');
  const candidate = 'iron_sword';
  game.inventory.add(candidate, 1);
  const plain = dpsWith(game, 'weapon', candidate);
  const base = dpsWith(baseGearGame(game), 'weapon', candidate);
  bind(game, candidate, 'gale');
  const cold = dpsWith(game, 'weapon', candidate);
  assert.ok(cold > plain);
  assert.equal(game.enchanting.power().gale, undefined, 'a speculative swap never grants a glyph to the worn sword');

  const worn = game.enchanting.power();
  assert.equal(dpsWith(game, 'weapon', candidate), cold, 'a warmed cache still measures the candidate');
  assert.equal(game.enchanting.power(), worn);
  assert.equal(dpsWith(baseGearGame(game), 'weapon', candidate), base, 'base comparison leaves glyphs out');

  game.equipItem(game.inventory.slots.findIndex(slot => slot?.id === candidate));
  assert.equal(currentDps(game), cold, 'the same-tick equip agrees with the preview');
  assert.ok(game.enchanting.power().gale > 0);
});

test('binding and replacing an equipped glyph changes its DPS estimate within the same tick', () => {
  const game = hero('swordsman', 'bronze_sword');
  const plain = currentDps(game);
  bind(game, 'bronze_sword', 'sunder');
  const sunder = currentDps(game);
  assert.ok(sunder > plain, 'Sunder pierces the scored target armour');

  bind(game, 'bronze_sword', 'gale', 0);
  const gale = currentDps(game);
  assert.equal(game.enchanting.power().sunder, undefined, 'the first socket was replaced');
  assert.ok(gale > plain);
  assert.notEqual(gale, sunder);
  game.tickCount++;
  assert.equal(currentDps(game), gale);
});

test('DPS uses the current arrow identity and loaded round within the same tick', () => {
  const archer = hero('archer', 'magic_shortbow');
  archer.equipment.setAmmo(null, 0);   // (a new Archer's arrows are loaded: these are drawn from the pack)
  archer.inventory.add('bronze_arrow', 5);
  const slot = archer._bestAmmoIdx(), bronzeArrows = currentDps(archer);
  archer.inventory.removeAt(slot, 5);
  archer.inventory.add('rune_arrow', 5);
  assert.equal(archer._bestAmmoIdx(), slot, 'the new arrows occupy the same pack slot');
  const runeArrows = currentDps(archer);
  assert.ok(runeArrows > bronzeArrows);
  archer.tickCount++;
  assert.equal(currentDps(archer), runeArrows);

  const sniper = hero('sniper', 'rune_rifle');
  sniper.equipment.setAmmo('bronze_rounds', 5);
  const bronzeRounds = currentDps(sniper);
  sniper.equipment.setAmmo('rune_rounds', 5);
  const runeRounds = currentDps(sniper);
  assert.ok(runeRounds > bronzeRounds);
  sniper.tickCount++;
  assert.equal(currentDps(sniper), runeRounds);
});

test('DPS tracks the available spell after a same-tick rune change with the selected spell unchanged', () => {
  const game = hero('wizard', 'staff');
  game.player.spell = 'fire_strike';
  game.inventory.add('air_rune', 5);
  game.inventory.add('mind_rune', 5);
  assert.equal(currentSpell(game).id, 'wind_strike');
  const fallback = currentDps(game);
  game.inventory.add('fire_rune', 5);
  assert.equal(currentSpell(game).id, 'fire_strike');
  const selected = currentDps(game);
  assert.notEqual(selected, fallback, 'the actual spell changes even though the selected one remains Fire');
  game.tickCount++;
  assert.equal(currentDps(game), selected);
});
