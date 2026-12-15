import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_BY_ID } from '../src/data/abilities.js';
import { getItem } from '../src/data/items.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';

function fight(cls, weapon) {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(cls);
  for (const id of ['attack', 'defence', 'hitpoints', 'magic', 'ranged', 'agility']) {
    game.skills.xp[id] = skillXpForLevel(game.skills, id, 100);
  }
  if (weapon) game.equipment.set('weapon', weapon);
  game.player.hp = game.maxHp();
  game.autoBattle = false;
  const foe = new NPC('rat', game.player.x + 1, game.player.y, 0);
  foe.hp = foe.maxHp = 1e8;
  game.npcs = [foe];
  game.attackNpc(foe, { swingNow: false });
  game.player.attackCooldown = 100;
  game.effects.length = 0;
  return { game, foe };
}

function instantHit(game, foe, activate) {
  const hp = foe.hp;
  assert.ok(game.player.attackCooldown > 0);
  activate();
  assert.ok(foe.hp < hp, 'damage applies in the activating call');
  if (game.jobClass === 'paladin' || game.equipment.isDualWielding() || game.weaponType() === 'claws') {
    assert.ok(game.player.swing > 0, 'weapon motion plays independently of damage');
  } else assert.equal(game.player.swing, 0);
  assert.ok(!game.effects.some(e => e.type === 'projectile'));
  const cues = game.effects.filter(e => e.type === 'classAttack');
  assert.equal(cues.filter(e => e.stage === 'hit').length, 1, 'one impact mark per skill');
  assert.ok(cues.every(e => e.instant && e._showAt === 0), 'class art never holds up a skill');
  const numbers = game.effects.filter(e => e.type === 'hitsplat' && e.entity === foe && e.dmg > 0);
  assert.ok(numbers.length > 0 && numbers.every(e => e._showAt === 0), 'no wait for contact');
  const after = foe.hp;
  game._combatBeat(0);
  assert.equal(foe.hp, after, 'no second hit on the same beat');
}

for (const [cls, id] of [
  ['swordsman', 'riposte'], ['archer', 'arrow_rain'], ['wizard', 'elemental_bolt'],
  ['dancer', 'crack'], ['estate_technician', 'safety_check'],
  ['staff_nurse', 'nurse_first_aid'], ['rogue', 'vanish'],
]) {
  test(`${id} strikes immediately and respects its own cooldown`, () => {
    const { game, foe } = fight(cls);
    const skill = ABILITY_BY_ID[id];
    const ammo = game.equipment.ammo?.qty;
    const hp = game.player.hp = Math.floor(game.maxHp() / 2);
    instantHit(game, foe, () => game.activateAbility(id));
    assert.equal(game.abilityCd[id], skill.cd);
    if (skill.kind === 'heal') assert.ok(game.player.hp > hp);
    if (skill.kind === 'guard' || skill.kind === 'buff') assert.ok(game.abilityActive(id));
    if (cls === 'archer') assert.ok(game.equipment.ammo.qty < ammo);
    const after = foe.hp;
    game.activateAbility(id);
    assert.equal(foe.hp, after);
  });
}

test('a queued basic fires when ready even while the weapon is cooling down', () => {
  const { game, foe } = fight('swordsman');
  game.abilityCd.riposte = 1;
  game.activateAbilityKey('Z');
  assert.equal(game.queuedAbility?.id, 'riposte');
  assert.equal(foe.hp, foe.maxHp);
  game.tickCount++;
  instantHit(game, foe, () => game._tickCombatResources());
  assert.equal(game.queuedAbility, null);
  assert.equal(game.abilityCd.riposte, ABILITY_BY_ID.riposte.cd);
});

test('a manual signature spends energy once and the next normal swing still animates', () => {
  const weapon = 'sig_kranji_buffalo_king_swordsman';
  const { game, foe } = fight('swordsman', weapon);
  const energy = game.specEnergy - getItem(weapon).spec.cost;
  instantHit(game, foe, () => game.toggleSpec(weapon));
  assert.equal(game.specArmed, false);
  assert.equal(game.specEnergy, energy);
  const hp = foe.hp;
  game.player.attackCooldown = 0;
  game._combatBeat(0);
  assert.ok(game.player.swing > 0 && foe.hp < hp);
  assert.equal(game.specEnergy, energy);
});

test('an active shot still needs arrows and a target in range', () => {
  const { game, foe } = fight('archer');
  const ammo = game.equipment.ammo.qty;
  foe.x = game.player.x + game.attackRange() + 1;
  game.activateAbility('quick_volley');
  assert.equal(foe.hp, foe.maxHp);
  assert.equal(game.equipment.ammo.qty, ammo);
  assert.ok(!game.abilityCd.quick_volley);
  foe.x = game.player.x + 1;
  game.equipment.setAmmo(null, 0);
  game.activateAbility('arrow_rain');
  assert.equal(foe.hp, foe.maxHp);
  assert.ok(!game.abilityCd.arrow_rain);
});

test('a skill fires on entering range during recovery, but a stale skill grants no extra attack', () => {
  const { game, foe } = fight('swordsman');
  foe.x = game.player.x + game.attackRange() + 1;
  game.activateAbility('riposte');
  assert.equal(game.armedAbility, 'riposte');
  foe.x = game.player.x + 1;
  instantHit(game, foe, () => game._combatBeat(0));
  const hp = foe.hp;
  game.armedAbility = 'riposte';
  game._combatBeat(0);
  assert.equal(foe.hp, hp);
  assert.equal(game.armedAbility, null);
});

test('a friendly selection does not block a support skill during combat', () => {
  const { game, foe } = fight('rogue');
  game.worldSelection = { kind: 'npc', ref: { ally: true, attackable: false } };
  instantHit(game, foe, () => game.useSkillAt('vanish'));
  assert.ok(game.abilityActive('vanish'));
});
