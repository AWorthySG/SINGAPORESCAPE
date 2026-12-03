import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { shotLift } from '../src/render/airdepth.js';

test('a crossbow shot keeps its bolt appearance if the hero switches to a bow', () => {
  const game = new Game();
  game.start();
  game.chooseClass('archer');
  const from = game.player.renderCenter();
  const target = { renderCenter: () => ({ x: from.x + 100, y: from.y }) };

  game.equipment.set('weapon', 'iron_crossbow');
  game._projectile(target, '#fff', game._shotKind({ weaponType: game.weaponType() }));
  const bolt = game.effects.at(-1);

  game.equipment.set('weapon', 'shortbow');
  game._projectile(target, '#fff', game._shotKind({ weaponType: game.weaponType() }));
  const arrow = game.effects.at(-1);

  assert.equal(bolt.crossbow, true);
  assert.equal(arrow.crossbow, false);
  assert.equal(bolt.kind, arrow.kind);
  assert.equal(bolt.life, arrow.life, 'both use the existing physical shot clock');
  assert.ok(shotLift(bolt, 0.5) < shotLift(arrow, 0.5));
});

test('thrown projectiles remember the exact item and which hand threw it', () => {
  const game = new Game();
  game.start();
  game.chooseClass('ninja');
  const from = game.player.renderCenter();
  const target = { renderCenter: () => ({ x: from.x + 100, y: from.y }) };
  game.equipment.set('weapon', 'iron_shuriken');
  game.equipment.set('shield', 'steel_shuriken');
  game._projectile(target, '#fff', 'shuriken');
  assert.equal(game.effects.at(-1).thrown, 'iron_shuriken');
  game._hand = 'off';
  game._projectile(target, '#fff', 'shuriken');
  assert.equal(game.effects.at(-1).thrown, 'steel_shuriken');
  game._hand = null;
  game.equipment.set('weapon', 'iron_chakram');
  game._projectile(target, '#fff', 'shuriken');
  assert.equal(game.effects.at(-1).thrown, 'iron_chakram');
});
