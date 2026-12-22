import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_BY_ID } from '../src/data/abilities.js';
import { CLASSES } from '../src/data/classes.js';
import { getItem } from '../src/data/items.js';
import { spellsFor } from '../src/data/magic.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { Game, SHORTBOW_ARROWS } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { TICK_MS } from '../src/config.js';
import { heroAnimFrame, projectileRelease } from '../src/render/heroanim.js';
import { shotContactMs } from '../src/render/fxdepth.js';
import { Renderer } from '../src/render/renderer.js';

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

// Cooldowns scale with Haste (#1205), so compare with the game's own timing.
const cdTicks = (game, ab) => game.abilityTiming(ab).cdMs / TICK_MS;

function instantHit(game, foe, activate) {
  const hp = foe.hp;
  assert.ok(game.player.attackCooldown > 0);
  activate();
  assert.ok(foe.hp < hp, 'damage applies in the activating call');
  assert.ok(game.player.swing > 0, 'weapon motion plays independently of damage');
  assert.ok(game.player.swingAbility, 'the pose retains the skill identity');
  const shots = game.effects.filter(e => e.type === 'projectile');
  if (game.weaponType() === 'shortbow') {
    assert.equal(shots.length, SHORTBOW_ARROWS, 'one visual spread for the multi-hit cast');
    assert.ok(shots.every(e => e.kind === 'arrow' && e.ammo && e.attackSerial === game.player.attackSerial));
  } else if (game.combatMode() === 'magic') {
    assert.equal(shots.length, 1);
    assert.ok(shots[0].skillFlight && shots[0].ability === game.player.swingAbility);
  } else assert.equal(shots.length, 0);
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
    assert.equal(game.abilityCd[id], cdTicks(game, skill));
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
  // Cooldowns run on the frame clock now (#1205): the queued skill fires
  // the moment its cooldown runs out.
  instantHit(game, foe, () => game._advanceSkillClocks(TICK_MS));
  assert.equal(game.queuedAbility, null);
  assert.equal(game.abilityCd.riposte, cdTicks(game, ABILITY_BY_ID.riposte));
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
  assert.equal(foe.hp, hp, 'the special still owns the hands');
  game._advanceSkillClocks(game._attackMotion.ms);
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
  assert.ok(!game.effects.some(e => e.type === 'projectile'));
  assert.ok(!game.abilityCd.quick_volley);
  foe.x = game.player.x + 1;
  game.equipment.setAmmo(null, 0);
  game.activateAbility('arrow_rain');
  assert.equal(foe.hp, foe.maxHp);
  assert.ok(!game.abilityCd.arrow_rain);
  assert.ok(!game.effects.some(e => e.type === 'projectile'));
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
  game._advanceSkillClocks(game._attackMotion.ms);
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

// Check the whole action bar, including skills that open a heal or buff
// with an attack. A pure support, such as Focused Draw, has no release.
const skillFlights = {
  merchant: 'coin', archer: 'arrow', ranger: 'arrow', pistoler: 'bullet', sniper: 'bullet', ninja: 'shadowVolley',
  fisher: 'rod_hook', ns_regular: 'bullet', firefighter: 'water_jet', wildlife_rescuer: 'rescue_mesh',
  social_influencer: 'ring_flash', startup_founder: 'pitch_deck', mrt_controller: 'platform_signal',
  carpark_attendant: 'parking_coupon', event_photographer: 'camera_flash',
  wizard: 'bolt', sorcerer: 'bolt', priest: 'bolt', zealot: 'bolt', tailor: 'sewing_needle',
  tuition_teacher: 'quiz_paper', staff_nurse: 'treatment_pack', florist: 'flower_petals',
  financial_advisor: 'pitch_slip', middle_manager: 'laser_dot', kopitiam_barista: 'bolt',
  wedding_emcee: 'bolt', bubble_tea_barista: 'bolt', karaoke_host: 'bolt',
};
for (const { id, style } of CLASSES) {
  if (style !== 'ranged' && style !== 'magic') continue;
  test(`${id} releases its own projectile on each damaging active skill`, () => {
    const { game, foe } = fight(id);
    if (id === 'merchant') game.inventory.add('coins', 1000000);
    const spells = style === 'magic' && spellsFor(id);
    const view = Object.assign(Object.create(Renderer.prototype), { game });
    for (const [i, skill] of game.currentAbilities().entries()) {
      game.effects.length = 0;
      game.player.attackCooldown = 100;
      const spell = spells && spells[i % spells.length];
      if (spell) {
        game.player.spell = spell.id;
        for (const [rune, n] of Object.entries(spell.runes)) game.inventory.add(rune, n);
      }
      const runes = game.inventory.count('mind_rune');
      const before = foe.hp;
      game.activateAbility(skill.id);
      if (style === 'magic' && skill.key === 'X' && skill.kind === 'attack') {
        assert.equal(game.casting?.id, skill.id);
        assert.equal(foe.hp, before);
        assert.equal(game.inventory.count('mind_rune'), runes);
        game._advanceSkillClocks(game.casting.remaining);
      }
      assert.equal(game.casting, null, skill.id);
      assert.ok(game.abilityCd[skill.id] > 0, skill.id);
      const shots = game.effects.filter(e => e.type === 'shadowVolley' || (e.type === 'projectile' && e.fromCaster));
      if (skill.kind !== 'attack' && !skill.strike) {
        assert.equal(shots.length, 0, skill.id);
        assert.equal(foe.hp, before, skill.id);
        assert.ok(game.effects.some(e => e.type === 'classAttack' && e.stage === 'support' && e.skillId === skill.id), skill.id);
        assert.equal(game.inventory.count('mind_rune'), runes, skill.id);
        continue;
      }
      assert.ok(foe.hp < before, skill.id);
      assert.ok(shots.length, skill.id);
      if (skill.id === 'section_burst') assert.equal(shots[0].burst, 3);
      if (skill.id === 'bullet_hell') assert.equal(shots.reduce((n, shot) => n + shot.burst, 0), 8);
      const now = (i + 1) * 1000;
      heroAnimFrame(game, now);
      view._holdForStrike(now);
      for (const shot of shots) {
        assert.equal(shot.type === 'shadowVolley' ? shot.type : shot.kind, skillFlights[id], skill.id);
        if (spell) {
          assert.ok(shot.skillFlight && shot.ability === skill.id, skill.id);
          assert.equal(shot.el, spell.element, skill.id);
          const impact = game.effects.find(e => e.type === 'classAttack' && e.stage === 'hit' && e.shot === shot);
          assert.equal(impact?._showAt, shot._showAt + shotContactMs(shot), skill.id);
        }
        const release = projectileRelease(game, shot);
        assert.ok(release?.time > now, skill.id);
        assert.equal(shot._showAt, release.time + (shot.shotDelay || 0), skill.id);
        assert.ok(shot.maxLife > (shot.contact || 0), skill.id);
      }
      view._holdForStrike(Math.max(...shots.map(shot => shot._showAt)));
      assert.ok(shots.every(shot => shot._launched), skill.id);
      if (spell) assert.equal(game.inventory.count('mind_rune'), runes - spell.runes.mind_rune, skill.id);
    }
  });
}

test('ranged skills use the equipped arrows or a single fan of stars', () => {
  for (const [cls, weapon, skill] of [
    ['archer', 'oak_shortbow', 'quick_volley'],
    ['ninja', 'iron_shuriken', 'shadow_stars'],
  ]) {
    const { game, foe } = fight(cls, weapon);
    game.equipment.set('shield', null);
    if (cls === 'archer') game.equipment.setAmmo('steel_arrow', 100);
    game.activateAbility(skill);
    assert.ok(foe.hp < foe.maxHp);
    if (cls === 'ninja') {
      const shots = game.effects.filter(e => e.type === 'shadowVolley');
      assert.equal(shots.length, 1);
      assert.equal(shots[0].skill, skill);
      continue;
    }
    assert.ok(!game.effects.some(e => e.type === 'shadowVolley'));
    const shot = game.effects.find(e => e.type === 'projectile' && e.fromCaster);
    assert.ok(shot, skill);
    assert.equal(shot.kind, 'arrow');
    assert.equal(shot.ammo, 'steel_arrow');
  }
});

test('a Priest shows the spell affordable at release, even after switching orbs', () => {
  const { game } = fight('priest', 'iron_orb');
  game.inventory.slots.fill(null);
  game.inventory.add('air_rune', 2);
  game.inventory.add('mind_rune', 2);
  game.player.spell = 'judgement_strike';
  game.activateAbility('holy_light');
  const shot = game.effects.find(e => e.type === 'projectile');
  game.equipment.set('weapon', 'bronze_orb');
  assert.ok(shot?.skillFlight && !shot.censer);
  assert.equal(shot.el, 'radiance');
  assert.equal(game.inventory.count('mind_rune'), 1);
});

test('active spells keep their caster effects and suppress both layers during background progress', () => {
  for (const [id, skill, element, effect] of [
    ['priest', 'holy_light', 'grace', 'ward'], ['zealot', 'searing_swing', 'bloodprice', 'bloodprice'],
  ]) {
    const { game, foe } = fight(id);
    const spell = spellsFor(id).find(s => s.element === element);
    game.player.spell = spell.id;
    for (const [rune, n] of Object.entries(spell.runes)) game.inventory.add(rune, n * 2);
    game.activateAbility(skill);
    assert.ok(game.effects.some(e => e.type === 'classfx' && e.kind === effect && e.instant), effect);
    assert.ok(game.effects.some(e => e.type === 'projectile' && e.el === element), element);

    const hp = foe.hp;
    game.backgroundProgress = true;
    game.effects.length = 0;
    game.player.ward = game.abilityCd[skill] = 0;
    game.activateAbility(skill);
    assert.ok(foe.hp < hp);
    assert.ok(!game.effects.some(e => e.type === 'projectile' || e.type === 'classfx'));
  }
});
