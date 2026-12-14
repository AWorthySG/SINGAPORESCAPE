import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMBAT_BEAT_MS } from '../src/config.js';
import { CLASSES, starterWeapon } from '../src/data/classes.js';
import { classSpell } from '../src/data/magic.js';
import { Game } from '../src/game/game.js';
import { autoAttackPower, pacedAttackBeats } from '../src/game/attackPace.js';
import { baseAttackSeconds, swingBeats } from '../src/game/gear.js';

test('haste still improves the attack rate and slower hits preserve basic damage per second', () => {
  let last = 0;
  for (const raw of [.002, .03, .1, .25, .35, .5, .799, .8, .801, 1, 2, 4]) {
    const paced = pacedAttackBeats(raw);
    assert.ok(paced > last && paced >= raw * 2);
    assert.ok((paced - raw) * COMBAT_BEAT_MS >= 240 - 1e-9);
    assert.ok(Math.abs(autoAttackPower(raw) / paced - 1 / raw) < 1e-9);
    last = paced;
  }
});

test('every class preview and in-game attack include recovery after weapon and spell speed', () => {
  for (const { id, style } of CLASSES) {
    const weapon = starterWeapon(id);
    const game = Object.assign(Object.create(Game.prototype), {
      jobClass: id, player: {}, equipment: { weaponSpeed: () => swingBeats(weapon) },
      combatMode: () => style, buffMod: () => 0, agilityAttackSpeed: () => 0, perkMods: () => ({}),
    });
    const spell = style === 'magic' ? classSpell(id) : null;
    const raw = game.rawAttackInterval(spell);
    assert.equal(game.rawAttackInterval(spell, 'melee'), swingBeats(weapon), 'spells cannot change a melee comparison');
    const beats = game.attackInterval(spell);
    assert.equal(beats, pacedAttackBeats(raw), id);
    assert.equal(baseAttackSeconds(weapon, id), beats * COMBAT_BEAT_MS / 1000, id);
    game.buffMod = () => 100;
    assert.ok(game.attackInterval(spell) < beats, id);
    assert.equal(game.rawAttackInterval(spell), raw / 2, id);
  }
});
