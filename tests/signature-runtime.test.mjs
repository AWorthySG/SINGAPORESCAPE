import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { getItem } from '../src/data/items.js';
import { xpForLevel } from '../src/data/xp.js';
import { upgradeSlots } from '../src/game/bestpick.js';

function ready(classId, weapon) {
  const game = new Game();
  game.chooseClass(classId);
  game.equipment.set('weapon', weapon);
  game.player.hp = game.maxHp();
  return game;
}

function foe(game, dx = 1, id = 'rat') {
  const npc = new NPC(id, game.player.x + dx, game.player.y, 0);
  npc.maxHp = npc.hp = 200;
  return npc;
}

test('Equip best can wear a class signature off-hand and make its Special available', () => {
  const id = 'sig_spider_queen';
  const game = ready('corsair', 'eternal_scimitar');
  game.skills.xp.attack = xpForLevel(200);
  game.equipment.set('shield', 'bronze_scimitar');
  game.inventory.add(id, 1);
  assert.deepEqual([...upgradeSlots(game)], ['shield']);
  assert.equal(game.equipBest(), 1);
  assert.equal(game.equipment.get('weapon'), 'eternal_scimitar');
  assert.equal(game.equipment.get('shield'), id);
  assert.ok(game.weaponSpecials().some((spec) => spec.weaponId === id && spec.hand === 'off'));
  assert.equal(game.equipBest(), 0);
});

test('an off-hand signature can be reused from Q and cancels when its weapon is changed', () => {
  const id = 'sig_spider_queen';
  const game = ready('corsair', 'dragon_scimitar');
  game.equipment.set('shield', id);
  assert.deepEqual(game.weaponSpecials().map(({ weaponId, hand }) => [weaponId, hand]), [
    ['dragon_scimitar', 'main'], [id, 'off'],
  ]);
  game.toggleSpec(id);
  assert.equal(game.selectedWeaponSpecial().weaponId, id);
  const energy = game.specEnergy;
  assert.equal(game._takeSpec(), getItem(id).spec);
  assert.equal(game.specEnergy, energy - getItem(id).spec.cost);
  assert.equal(game.specArmed, false);
  assert.equal(game.selectedWeaponSpecial().weaponId, id);

  game.specEnergy = 100;
  game.toggleSpec();
  assert.equal(game.specArmed, true);
  game.equipment.set('shield', 'bronze_scimitar');
  assert.equal(game.specArmed, false);
  assert.equal(game.selectedWeaponSpecial().weaponId, 'dragon_scimitar');
  assert.equal(game._takeSpec(), null);
  assert.equal(game.specEnergy, 100);

  game.equipment.set('weapon', id);
  game.equipment.set('shield', id);
  assert.deepEqual(game.weaponSpecials().map(({ hand }) => hand), ['main']);
  game.toggleSpec(id);
  game.jobClass = 'rogue';
  assert.equal(game.weaponSpecials().length, 0);
  assert.equal(game._takeSpec(), null);
  assert.equal(game.specEnergy, 100);
});

test('the off-hand passive affects that hand only and uses the live target', () => {
  const game = ready('corsair', 'dragon_scimitar');
  game.equipment.set('shield', 'sig_spider_queen');
  const target = foe(game);
  const before = game._offensiveMods(target, 'melee');
  assert.equal(game.signatureBonus(target, 'off'), null);
  target.target = game.player;
  const engaged = game._offensiveMods(target, 'melee');
  const bonus = game.signatureBonus(target, 'off');
  assert.ok(bonus.damage > 0 && bonus.pierce > 0);
  assert.equal(game.signatureBonus(target, 'main'), null);
  assert.equal(engaged.dmgM, before.dmgM);
  assert.ok(engaged.off.dmgM > before.off.dmgM);
});

test('a shortbow Signature applies its wound once across a multi-arrow spread', () => {
  const id = 'sig_lion_of_light';
  const game = ready('archer', id);
  game.inventory.add('iron_arrow', 25);
  const target = foe(game);
  target.maxHp = target.hp = 1e5;
  game.nearbyNpcs = () => [target];
  game.toggleSpec(id);
  game.doPlayerAttack(target);
  assert.equal(game.specEnergy, 100 - getItem(id).spec.cost);
  const arrows = game.effects.filter((e) => e.type === 'projectile' && e.kind === 'arrow');
  assert.ok(arrows.length >= 3, 'the normal shortbow spread still fires');
  assert.equal(target.wounds?.holyfire?.length, 1);
  game.doPlayerAttack(target);
  assert.equal(target.wounds.holyfire.length, 1, 'ordinary shots add no signature wound');
});

test('a Signature cast waits for normal runes and spends Special energy on one spell', () => {
  const id = 'sig_kranji_buffalo_king';
  const game = ready('wizard', id);
  const target = foe(game);
  game.nearbyNpcs = () => [target];
  game.inventory.slots.fill(null);
  game.toggleSpec(id);
  game.doPlayerAttack(target);
  assert.equal(game.specEnergy, 100);
  assert.equal(game.specArmed, true);
  assert.equal(target.hp, target.maxHp);

  game.skills.xp.magic = xpForLevel(10);
  game.inventory.add('air_rune', 20);
  game.inventory.add('mind_rune', 20);
  game.doPlayerAttack(target);
  assert.equal(game.specEnergy, 100 - getItem(id).spec.cost);
  assert.equal(game.specArmed, false);
  assert.equal(game.effects.filter((e) => e.type === 'projectile' && e.kind === 'bolt').length, 1);
});

test('a Dancer Signature cracks the primary target without stunning its ricochet', () => {
  const id = 'sig_tualang_treant_dancer';
  const game = ready('dancer', id);
  const target = foe(game), other = foe(game, 2);
  target.maxHp = target.hp = other.maxHp = other.hp = 1e5;
  target.windup = other.windup = 1;
  game.nearbyNpcs = () => [target, other];
  game.toggleSpec(id);
  game.doPlayerAttack(target);
  assert.equal(target.windup, 0);
  assert.ok(target.attackCooldown >= getItem(id).spec.stun * 2);
  assert.ok(target.sunder > 0);
  assert.ok(other.hp < other.maxHp, 'the normal ricochet still lands');
  assert.equal(other.windup, 1);
});

test('overlapping class and signature areas hit each foe once with their applicable share', () => {
  const game = ready('gladiator', 'sig_typhoon_mother');
  const target = foe(game), near = foe(game, 2), far = foe(game, 3), boss = foe(game, 3, 'goblin_warchief');
  near.target = far.target = game.player;
  game.nearbyNpcs = () => [target, near, far, boss];
  game._abAoe = 1;
  game._sigAoe = 2;
  game._abilityAoe(target, 100, 'melee', 80);
  assert.equal(near.hp, 100, 'class ability deals full damage');
  assert.equal(far.hp, 164, 'signature deals 45% of main-hand damage');
  assert.equal(boss.hp, 200, 'a neutral boss stays out of the fight');
});
