// The Property Agent (Strength) and the Middle Manager (Intelligence): kits,
// signature weapons and life skills like the other professions, and the
// mechanics behind the jokes (Urgency and the other buyers, Viewing by
// Appointment, the action items, Circle Back, Offline, Delegation and the asides).
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
// The game first: it settles an import cycle (salvage.js / compendium.js) that
// otherwise trips when a data module is the first thing loaded.
import { Game } from '../src/game/game.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NPC } from '../src/game/npc.js';
import { ARMOUR_FAMILY, CLASSES, canWield, starterWeapon } from '../src/data/classes.js';
import { ABILITY_BY_ID } from '../src/data/abilities.js';
import { CLASS_EQUIPMENT } from '../src/data/classEquipment.js';
import { CLASS_PASSIVES } from '../src/data/classPassives.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { CRAFT } from '../src/data/crafting.js';
import { ITEMS } from '../src/data/items.js';
import { getNpc } from '../src/data/npcs.js';
import { ELEMENTS, spellsFor } from '../src/data/magic.js';
import { classRows } from '../src/data/compendium.js';
import { specialtyRate } from '../src/game/lifespecialties.js';
import { weaponClipId } from '../src/render/heroanim.js';
import { PROFESSION_MAX, PROFESSION_RESOURCE, professionPoints } from '../src/game/professionCombat.js';
import * as ClassEl from '../src/game/classelements.js';

const fresh = (id) => {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(id);
  return game;
};
const dummy = (game, dx = 1, dy = 0, id = 'goblin') => {
  const foe = new NPC(id, game.player.x + dx, game.player.y + dy, 0, {});
  foe.hp = foe.maxHp = 1000000;
  foe.def = { ...foe.def, aggressive: false, maxHit: 0 };
  return foe;
};
const splats = (game) => {
  const texts = [];
  const original = game.addHitsplat.bind(game);
  game.addHitsplat = (entity, dmg, opts = {}) => { if (opts.text) texts.push(opts.text); return original(entity, dmg, opts); };
  return texts;
};
const art = (path) => existsSync(fileURLToPath(new URL(`../${path}`, import.meta.url)));
// A Middle Manager who can cast every action item.
const manager = () => {
  const g = fresh('middle_manager');
  g.skills.xp.magic = 2e6;
  for (const rune of ['air_rune', 'mind_rune', 'water_rune', 'earth_rune', 'nature_rune']) g.inventory.add(rune, 200);
  g.player.spellAuto = false;
  return g;
};

for (const [id, type, armour, stat, clip, specialty, resource] of [
  ['property_agent', 'open_house_sign', 'leather', 'Strength', 'sign_slam', 'fire-brick', 'Urgency'],
  ['middle_manager', 'laser_pointer', 'robes', 'Intelligence', 'pointer_flick', 'blend-tea', 'Agenda'],
]) {
  test(`${id}: a full kit, signatures from a starter boss to an ascended one, and its life skill`, () => {
    const cls = CLASSES.find((c) => c.id === id);
    assert.ok(cls, 'a playable class');
    assert.equal(PROFESSION_RESOURCE[id], resource);
    assert.equal(starterWeapon(id), `bronze_${type}`);
    assert.equal(ARMOUR_FAMILY[id], armour);
    assert.equal(new Map(classRows().map(([name, damageStat]) => [name, damageStat])).get(cls.name), stat);
    assert.equal(weaponClipId(type), clip);
    assert.ok(CRAFT.some(({ result }) => result === `eternal_${type}`), 'craftable up to eternal');
    assert.equal(ITEMS[`aworthy_${type}`].equip.weaponType, type);
    assert.ok(CLASSES.every((c) => canWield(c.id, type) === (c.id === id)), 'only this class wields it');
    const sigs = Object.values(ITEMS).filter((it) => it.signature?.classId === id);
    assert.ok(sigs.length >= 6);
    assert.equal(sigs.filter(({ signature }) => signature.ascended).length, 1, 'one ascended signature');
    assert.ok(sigs.some(({ signature }) => getNpc(signature.boss).starter));
    assert.equal(specialtyRate({ jobClass: id }, specialty), 1.25);
    // Two ranks of class gear, each with its joke.
    const gear = CLASS_EQUIPMENT.filter((g) => g.classId === id);
    assert.equal(gear.length, 2);
    for (const g of gear) assert.match(ITEMS[g.id].examine, id === 'property_agent' ? /never actually seen/ : /Okayest/);
    // Every sticker and the hero art the registries expect.
    for (const it of [...sigs.map((s) => s.id), `bronze_${type}`, `eternal_${type}`, `aworthy_${type}`, ...gear.map((g) => g.id)]) {
      assert.ok(art(`assets/icons/item-${it}.webp`), it);
    }
    for (const ab of Object.values(ABILITY_BY_ID).filter((a) => a.cls === id)) assert.ok(art(`assets/icons/ability-${ab.art || ab.id}.webp`), ab.id);
    for (const path of [`creatures/hero/${id}`, `creatures/hero/mascot/${id}`, `creatures/hero/mascot/${id}-back`]) assert.ok(art(`assets/${path}.webp`), path);
  });
}

test('starter weapons carry their own line, and the passives keep their jokes', () => {
  assert.match(ITEMS.bronze_open_house_sign.examine, /“Open House Sunday” sticker curls/);
  assert.match(ITEMS.bronze_laser_pointer.examine, /^Battery included\. Slides not\./);
  assert.doesNotMatch(ITEMS.iron_laser_pointer.examine, /Slides not/, 'only the starter one');
  const names = (id) => CLASS_PASSIVES[id].map((p) => p.name);
  assert.ok(names('property_agent').includes('Very Near MRT') && names('property_agent').includes('Below Valuation'));
  assert.match(CLASS_PASSIVES.property_agent.find((p) => p.name === 'Very Near MRT').desc, /25-minute walk/);
  assert.ok(CLASS_PASSIVES.property_agent.find((p) => p.name === 'Very Near MRT').mods.extra > 0, 'the MRT gets you an extra swing now and then');
  assert.ok(CLASS_PASSIVES.middle_manager.find((p) => p.name === 'Delegation').mods.extra > 0);
  assert.match(ABILITY_BY_ID.viewing_by_appointment.desc, /ten minutes late/);
});

test('Property Agent: swings build Urgency, and only a full meter brings the other buyers in', () => {
  const g = fresh('property_agent'), target = dummy(g, 1), other = dummy(g, 3);
  g.npcs = [target, other];
  other.target = g.player;
  g.player.action = { type: 'attack', npc: target };
  g.activateAbility('rare_unit');
  assert.ok(target.hp < target.maxHp);
  assert.equal(professionPoints(g), 2, 'a swing and Rare Unit: two Urgency');
  // Four Urgency: the deal is closed with the target alone (the other foe is two tiles off, past the cleave).
  g.tickCount += 2;
  g.professionCombat.points = PROFESSION_MAX - 1;
  g.adrenaline = 100;
  g.activateAbility('many_interested_parties');
  assert.equal(other.hp, other.maxHp, 'no other buyers below a full meter');
  // A full meter: the other buyers turn up.
  g.tickCount += 2;
  g.abilityCd = {};
  g.professionCombat.points = PROFESSION_MAX;
  g.adrenaline = 100;
  const texts = splats(g);
  g.activateAbility('many_interested_parties');
  assert.ok(other.hp < other.maxHp, 'the foe two tiles away is hit too');
  assert.ok(texts.includes('Other buyers interested!'));
  assert.ok(professionPoints(g) <= 1, 'the Urgency is spent (the hit itself adds one back)');
});

test('Viewing by Appointment guards; Close the Deal spends Urgency on a big finisher', () => {
  const g = fresh('property_agent'), target = dummy(g, 1);
  g.npcs = [target];
  g.player.action = { type: 'attack', npc: target };
  g.activateAbility('viewing_by_appointment');
  assert.ok(g.braceTicks > 0, 'braced');
  assert.ok(ABILITY_BY_ID.close_the_deal.dmgMul >= 2.8 && ABILITY_BY_ID.close_the_deal.professionSpend > 0);
});

test('Middle Manager: action items of its own, a laser dot, and an Agenda that builds', () => {
  const g = manager(), a = dummy(g, 3);
  g.npcs = [a];
  assert.deepEqual(spellsFor('middle_manager').map((s) => s.element), ['quicksync', 'lastemail', 'circleback', 'offline']);
  for (const el of ['quicksync', 'lastemail', 'circleback', 'offline']) assert.ok(ELEMENTS[el].effect && art(`assets/icons/spell-${el}_strike.webp`), el);
  g.player.spell = 'quicksync_strike';
  g.doPlayerAttack(a);
  assert.ok(a.hp < a.maxHp);
  assert.ok(g.effects.some((e) => e.kind === 'laser_dot'), 'a red dot flies');
  g.tickCount += 2;
  g.doPlayerAttack(a);
  assert.equal(professionPoints(g), 2, 'two casts, two Agenda');
  // Quick Sync casts faster; Per My Last Email pierces armour.
  assert.ok(g.attackInterval(spellsFor('middle_manager')[0]) < g.attackInterval(spellsFor('middle_manager')[1]));
  assert.ok(ELEMENTS.lastemail.pierce > ELEMENTS.fineprint.pierce);
  // Synergy deals its damage as soon as the dot is queued.
  g.tickCount += 2;
  g.adrenaline = 100;
  g.player.action = { type: 'attack', npc: a };
  const before = a.hp;
  g.effects.length = 0;
  g.activateAbility('synergy');
  if (g.casting) g._advanceSkillClocks(g.casting.remaining);   // Synergy is cast first (#1205)
  assert.ok(a.hp < before);
  const shot = g.effects.find(e => e.type === 'projectile' && e.skillFlight);
  assert.equal(shot?.kind, 'laser_dot');
  assert.equal(shot.ability, 'synergy');
});

test('ordinary casts of Let’s Circle Back land a share of the hit again three ticks later', () => {
  const g = manager(), target = dummy(g, 3), texts = splats(g);
  g.npcs = [target];
  g.player.spell = 'circleback_strike';
  g.doPlayerAttack(target);
  const after = target.hp;
  assert.ok(after < target.maxHp);
  g.tickCount += 2;
  ClassEl.tick(g);
  assert.equal(target.hp, after, 'not yet');
  g.tickCount += 1;
  ClassEl.tick(g);
  assert.ok(target.hp < after, 'circled back');
  assert.ok(texts.includes('Circling back!'));
  g.tickCount += 5;
  const later = target.hp;
  ClassEl.tick(g);
  assert.equal(target.hp, later, 'only once');
});

test('Synergy resolves Circle Back immediately without advancing or duplicating an ordinary cast', (t) => {
  const g = manager(), target = dummy(g, 3);
  g.npcs = [target];
  g.player.spell = 'circleback_strike';
  g.player.action = { type: 'attack', npc: target };
  t.mock.method(g, '_critHit', (dmg) => ({ dmg, crit: false }));
  g.doPlayerAttack(target);
  const [ordinary] = g._followUps;
  const before = target.hp;
  const damage = t.mock.method(g, '_damageFoeFromAttack');
  g.activateAbility('synergy');
  if (g.casting) g._advanceSkillClocks(g.casting.remaining);   // Synergy is cast first (#1205)
  const hits = damage.mock.calls.map(({ arguments: args }) => args[1]);
  assert.equal(hits.length, 2);
  assert.equal(hits[1], Math.max(1, Math.round(hits[0] * ELEMENTS.circleback.circleBack.share)));
  assert.equal(before - target.hp, hits[0] + hits[1]);
  assert.deepEqual(g._followUps, [ordinary]);
  const after = target.hp;
  g.tickCount = ordinary.at;
  ClassEl.tick(g);
  assert.equal(after - target.hp, ordinary.dmg);
  g.tickCount += 5;
  ClassEl.tick(g);
  assert.equal(damage.mock.callCount(), 3, 'only the ordinary cast generated a delayed hit');
});

test('Let’s Take This Offline puts a foe in a meeting, then not again for a while', () => {
  const g = manager(), target = dummy(g, 3), texts = splats(g);
  g.npcs = [target];
  g.player.spell = 'offline_strike';
  g.doPlayerAttack(target);
  assert.ok(target.stunTicks > 0, 'stunned');
  assert.ok(texts.includes('In a meeting'));
  target.stunTicks = 0;
  g.tickCount += 2;
  g.doPlayerAttack(target);
  assert.equal(target.stunTicks, 0, 'still booked up');
  g.tickCount += ELEMENTS.offline.offline.every;
  g.doPlayerAttack(target);
  assert.ok(target.stunTicks > 0, 'free again');
});

test('Low-Hanging Fruit does more to a wounded foe; Out of Office shows its auto-reply', (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  const hit = (life) => {
    const g = manager(), foe = dummy(g, 3);
    g.npcs = [foe];
    foe.hp = Math.round(foe.maxHp * life);
    g.player.spell = 'quicksync_strike';
    g.player.action = { type: 'attack', npc: foe };
    const before = foe.hp;
    g.activateAbility('low_hanging_fruit');
    return before - foe.hp;
  };
  assert.ok(hit(0.2) > hit(1) * 1.1, 'more on a foe under 35% life');
  const g = manager(), texts = splats(g);
  g.activateAbility('out_of_office');
  assert.ok(texts.includes('Out of office'));
  assert.ok(g.abilityActive('out_of_office'), 'the buff is up (every skill buff runs side by side now)');
  assert.ok(g.buffMod('reduce') >= 0.3);
});

test('Delegation: now and then a hit lands that someone else did', (t) => {
  const g = manager(), foe = dummy(g, 3), texts = splats(g), log = [];
  g.npcs = [foe];
  g.skills.xp.magic = skillXpForLevel(g.skills, 'magic', 100);
  const msg = g.msg.bind(g);
  g.msg = (text, kind) => { log.push(text); return msg(text, kind); };
  t.mock.method(Math, 'random', () => 0);   // every roll comes up: the extra hit lands
  g.player.spell = 'quicksync_strike';
  g.doPlayerAttack(foe);
  assert.ok(texts.includes('Delegated!'));
  assert.ok(log.some((l) => /You take the credit/.test(l)));
});

test('asides: an opener for a new foe, a sale or a closed action item on each kill', () => {
  for (const [id, line, kill, boss] of [
    ['property_agent', 'Boss, this one very rare, you better decide fast.', 'SOLD! (commission applies)', 'SOLD above asking!'],
    ['middle_manager', 'Quick one, have you got five minutes?', 'Action item closed ✔', 'Great teamwork, everyone (credit: me)'],
  ]) {
    const g = id === 'middle_manager' ? manager() : fresh(id), log = [], texts = splats(g);
    const msg = g.msg.bind(g);
    g.msg = (text, kind) => { log.push(text); return msg(text, kind); };
    const foe = dummy(g, id === 'middle_manager' ? 3 : 1);
    g.npcs = [foe];
    g.player.spell = 'quicksync_strike';
    g.doPlayerAttack(foe);
    assert.ok(log.includes(`You: “${line}”`), `${id} opens with its line`);
    foe.hp = 0;
    g.killNpc(foe);
    assert.ok(texts.includes(kill), `${id} kill line`);
    const big = dummy(g, 2);
    big.def = { ...big.def, boss: true };
    g.npcs.push(big);
    big.hp = 0;
    g.killNpc(big);
    assert.ok(texts.includes(boss), `${id} boss line`);
  }
});
