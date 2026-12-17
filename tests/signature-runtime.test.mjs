import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { getItem } from '../src/data/items.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { upgradeSlots } from '../src/game/bestpick.js';
import { startMechanic } from '../src/game/bossmech.js';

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
  // Eternal weapons need Combat 300 beside Attack 300.
  for (const k of ['attack', 'strength', 'defence', 'hitpoints', 'ranged', 'magic', 'prayer']) game.skills.xp[k] = skillXpForLevel(game.skills, k, 300);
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

test('Auto Battle uses a signature on a real attack and spends its exact energy cost', () => {
  const id = 'sig_kranji_buffalo_king_swordsman', { spec } = getItem(id);
  const game = ready('swordsman', id), target = foe(game, 1, 'demon_lord');
  target.hp = target.maxHp = 1e5;
  target.target = game.player;
  game.npcs = [target]; game.nearbyNpcs = () => [target];   // (area hits read the NPC index)
  const used = [];
  game.bus.on('chat', ({ text }) => { if (text === `Special attack: ${spec.name}!`) used.push(text); });
  game.attackNpc(target);
  assert.equal(game.specEnergy, 100, 'manual combat still waits for the player to arm a Special');
  assert.equal(used.length, 0);

  game.toggleAutoBattle(true);
  game.specEnergy = spec.cost - 1;
  game.player.attackCooldown = 0;
  game._combatBeat();
  assert.equal(game.specEnergy, spec.cost - 1);
  assert.equal(used.length, 0);

  startMechanic(game, target);
  assert.equal(target.mech?.type, 'cast');
  game.specEnergy++;
  game.player.attackCooldown = 0;
  game._combatBeat();
  assert.equal(game.specEnergy, 0);
  assert.equal(game.specArmed, false);
  assert.equal(used.length, 1);
  assert.equal(target.mech, null, 'the automatic Special interrupts using the normal combat rules');
});

test('a manually armed Special goes first, then Auto Battle can use an off-hand signature', () => {
  const off = 'sig_spider_queen', main = 'dragon_scimitar';
  const game = ready('corsair', main), target = foe(game);
  target.hp = target.maxHp = 1e5;
  game.equipment.set('shield', off);
  game.toggleAutoBattle(true);
  const used = [];
  game.bus.on('chat', ({ text }) => { if (text.startsWith('Special attack: ')) used.push(text); });
  game.toggleSpec(main);
  game.attackNpc(target);
  assert.equal(game.specEnergy, 100 - getItem(main).spec.cost);
  assert.deepEqual(used, [`Special attack: ${getItem(main).spec.name}!`]);

  game.specEnergy = getItem(off).spec.cost;
  game.player.attackCooldown = 0;
  game._combatBeat();
  assert.equal(game.specEnergy, 0);
  assert.equal(used[1], `Special attack: ${getItem(off).spec.name}!`);
  assert.equal(game.selectedWeaponSpecial().weaponId, main, 'automation preserves the manual selection');

  game.equipment.set('shield', 'bronze_scimitar');
  game.specEnergy = 100;
  game.player.attackCooldown = 0;
  game._combatBeat();
  assert.equal(game.specEnergy, 100 - getItem(main).spec.cost, 'the ordinary main-hand Special fires automatically');
  assert.equal(used[2], `Special attack: ${getItem(main).spec.name}!`);
});

test('ordinary dual-wield Specials alternate and share energy even when one costs more', () => {
  const main = 'dragon_scimitar', off = 'cursed_cutlass';
  const mainSpec = getItem(main).spec, offSpec = getItem(off).spec;
  const game = ready('corsair', main), target = foe(game);
  target.hp = target.maxHp = 1e5;
  game.equipment.set('shield', off);
  game.npcs = [target]; game.nearbyNpcs = () => [target];   // (area hits read the NPC index)
  const used = [];
  game.bus.on('chat', ({ text }) => { if (text.startsWith('Special attack: ')) used.push(text); });

  assert.deepEqual(game.weaponSpecials().map(({ weaponId }) => weaponId), [main, off]);
  game.attackNpc(target);
  assert.equal(game.specEnergy, 100, 'manual combat waits for an armed Special');
  game.toggleAutoBattle(true);

  const attackWith = (energy) => {
    game.specEnergy = energy;
    game.player.attackCooldown = 0;
    game._combatBeat();
    return game.specEnergy;
  };
  assert.equal(attackWith(mainSpec.cost), 0, 'the main-hand Special is affordable');
  assert.equal(attackWith(offSpec.cost - 1), offSpec.cost - 1, 'the cheaper Special leaves energy for the off hand');
  assert.equal(attackWith(offSpec.cost), 0, 'the ordinary off-hand Special fires at its cost');
  assert.equal(attackWith(mainSpec.cost), 0, 'the main hand gets the next turn');
  assert.deepEqual(used, [mainSpec, offSpec, mainSpec].map(({ name }) => `Special attack: ${name}!`));
});

test('ranged and magic weapon Specials save their energy until an automatic attack has ammunition', () => {
  for (const [cls, id, supplies, projectile] of [
    ['archer', 'sig_lion_of_light', ['iron_arrow'], 'arrows'],
    ['archer', 'yew_shortbow', ['iron_arrow'], 'arrows'],
    ['wizard', 'sig_kranji_buffalo_king', ['air_rune', 'mind_rune'], 'bolt'],
    ['wizard', 'mystic_staff', ['air_rune', 'mind_rune'], 'bolt'],
  ]) {
    const game = ready(cls, id), target = foe(game);
    target.hp = target.maxHp = 1e5;
    game.skills.xp.magic = skillXpForLevel(game.skills, 'magic', 10);
    game.inventory.slots.fill(null);
    game.npcs = [target]; game.nearbyNpcs = () => [target];   // (area hits read the NPC index)
    game.toggleAutoBattle(true);
    game.attackNpc(target);
    assert.equal(game.specEnergy, 100, cls);
    assert.equal(target.hp, target.maxHp, cls);

    for (const item of supplies) game.inventory.add(item, 20);
    game.player.attackCooldown = 0;
    game.attackNpc(target);
    assert.equal(game.specEnergy, 100 - getItem(id).spec.cost, cls);
    // Specials land at once, independently of any visible flight.
    assert.ok(game.effects.some((e) => e.type === 'classAttack' && e.stage === 'hit' && e.motif === projectile), cls);
    const kind = cls === 'archer' ? 'arrow' : 'bolt';
    assert.ok(game.effects.some(e => e.type === 'projectile' && e.kind === kind && e.skillFlight), cls);
    assert.ok(target.hp < target.maxHp, cls);
    assert.equal(game.specArmed, false, cls);
  }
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
  game.npcs = [target]; game.nearbyNpcs = () => [target];   // (area hits read the NPC index)
  game.toggleSpec(id);
  game.doPlayerAttack(target);
  assert.equal(game.specEnergy, 100 - getItem(id).spec.cost);
  // The Special's arrows land at once. Each hit contributes one number.
  const arrows = game.effects.filter((e) => e.type === 'hitsplat' && e.dmg > 0);
  assert.ok(arrows.length >= 3, 'the normal shortbow spread still fires');
  assert.equal(target.wounds?.holyfire?.length, 1);
  game.doPlayerAttack(target);
  assert.equal(target.wounds.holyfire.length, 1, 'ordinary shots add no signature wound');
});

test('a Signature cast waits for normal runes and spends Special energy on one spell', () => {
  const id = 'sig_kranji_buffalo_king';
  const game = ready('wizard', id);
  const target = foe(game);
  game.npcs = [target]; game.nearbyNpcs = () => [target];   // (area hits read the NPC index)
  game.inventory.slots.fill(null);
  game.toggleSpec(id);
  game.doPlayerAttack(target);
  assert.equal(game.specEnergy, 100);
  assert.equal(game.specArmed, true);
  assert.equal(target.hp, target.maxHp);
  assert.ok(!game.effects.some(e => e.type === 'projectile'));

  game.skills.xp.magic = skillXpForLevel(game.skills, 'magic', 10);
  game.inventory.add('air_rune', 20);
  game.inventory.add('mind_rune', 20);
  game.doPlayerAttack(target);
  assert.equal(game.specEnergy, 100 - getItem(id).spec.cost);
  assert.equal(game.specArmed, false);
  assert.equal(game.effects.filter((e) => e.type === 'classAttack' && e.stage === 'hit' && e.motif === 'bolt').length, 1, 'one spell lands at once');
  assert.equal(game.effects.filter(e => e.type === 'projectile' && e.kind === 'bolt' && e.skillFlight).length, 1);
  assert.equal(game.inventory.count('mind_rune'), 19);
  assert.ok(target.hp < target.maxHp);
});

test('a Dancer Signature cracks the primary target without stunning its ricochet', () => {
  const id = 'sig_tualang_treant_dancer';
  const game = ready('dancer', id);
  const target = foe(game), other = foe(game, 2);
  target.maxHp = target.hp = other.maxHp = other.hp = 1e5;
  target.windup = other.windup = 1;
  game.npcs = [target, other]; game.nearbyNpcs = () => [target, other];   // (area hits read the NPC index)
  game.toggleSpec(id);
  game.doPlayerAttack(target);
  assert.equal(target.windup, 0);
  assert.ok(target.attackCooldown >= getItem(id).spec.stun * 2);
  assert.ok(target.sunder > 0);
  assert.ok(other.hp < other.maxHp, 'the normal ricochet still lands');
  assert.equal(other.windup, 1);

  game.toggleAutoBattle(true);
  game.specEnergy = 100;
  game.player.attackCooldown = 0;
  game.attackNpc(target);
  assert.equal(game.specEnergy, 100 - getItem(id).spec.cost, 'the signature lash triggers automatically');
  game.equipment.set('weapon', 'dragon_whip');
  game.specEnergy = 100;
  game.player.attackCooldown = 0;
  game._combatBeat();
  assert.equal(game.specEnergy, 100 - getItem('dragon_whip').spec.cost, 'the ordinary whip Special triggers too');
});

test('overlapping class and signature areas hit each foe once with their applicable share', () => {
  const game = ready('gladiator', 'sig_typhoon_mother');
  const target = foe(game), near = foe(game, 2), far = foe(game, 3), boss = foe(game, 3, 'goblin_warchief');
  near.target = far.target = game.player;
  game.npcs = [target, near, far, boss]; game.nearbyNpcs = () => [target, near, far, boss];   // (area hits read the NPC index)
  game._abAoe = 1;
  game._sigAoe = 2;
  game._abilityAoe(target, 100, 'melee', 80);
  assert.equal(near.hp, 100, 'class ability deals full damage');
  assert.equal(far.hp, 164, 'signature deals 45% of main-hand damage');
  assert.equal(boss.hp, 200, 'a neutral boss stays out of the fight');
});
