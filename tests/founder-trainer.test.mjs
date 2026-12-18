// The Startup Founder (Dexterity) and the Personal Trainer (Strength): kits,
// signature weapons and life skills like the other professions, and the
// mechanics behind the jokes (pitch-deck slides, Hockey-Stick Growth, Pivot,
// Series A, Feel the Burn, Protein Shake, No Pain No Gain and the asides).
import { seedRandom } from './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { xpForLevel } from '../src/data/xp.js';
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
import { classPassiveMods } from '../src/data/classPassives.js';
import { CRAFT } from '../src/data/crafting.js';
import { SMITH } from '../src/data/smithing.js';
import { ITEMS } from '../src/data/items.js';
import { getNpc } from '../src/data/npcs.js';
import { classRows } from '../src/data/compendium.js';
import { specialtyRate } from '../src/game/lifespecialties.js';
import { weaponClipId } from '../src/render/heroanim.js';
import { PROFESSION_RESOURCE, beginProfessionStrike, professionHit, professionPoints, tickProfession } from '../src/game/professionCombat.js';
import { sessionsFor } from '../src/game/professionQuips.js';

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
const chat = (game) => {
  const log = [];
  const original = game.msg.bind(game);
  game.msg = (text, kind) => { log.push(text); return original(text, kind); };
  return log;
};
const art = (path) => existsSync(fileURLToPath(new URL(`../${path}`, import.meta.url)));

for (const [id, type, armour, stat, clip, recipe, specialty, resource, gearJoke] of [
  ['startup_founder', 'laptop', 'hide', 'Dexterity', 'laptop_pitch', CRAFT, 'make-gadget', 'Runway', /FOUNDER/],
  ['personal_trainer', 'kettlebell', 'leather', 'Strength', 'kettlebell_swing', SMITH, 'finish-lap', 'Reps', /rest time is up/],
]) {
  test(`${id}: a full kit, signatures from a starter boss to an ascended one, and its life skill`, () => {
    const cls = CLASSES.find((c) => c.id === id);
    assert.ok(cls, 'a playable class');
    assert.equal(PROFESSION_RESOURCE[id], resource);
    assert.equal(starterWeapon(id), `bronze_${type}`);
    assert.equal(ARMOUR_FAMILY[id], armour);
    assert.equal(new Map(classRows().map(([name, damageStat]) => [name, damageStat])).get(cls.name), stat);
    assert.equal(weaponClipId(type), clip);
    assert.ok(recipe.some(({ result }) => result === `eternal_${type}`), 'made up to eternal');
    assert.equal(ITEMS[`aworthy_${type}`].equip.weaponType, type);
    assert.ok(CLASSES.every((c) => canWield(c.id, type) === (c.id === id)), 'only this class wields it');
    const sigs = Object.values(ITEMS).filter((it) => it.signature?.classId === id);
    assert.ok(sigs.length >= 6);
    assert.equal(sigs.filter(({ signature }) => signature.ascended).length, 1, 'one ascended');
    assert.ok(sigs.some(({ signature }) => getNpc(signature.boss).starter));
    assert.equal(specialtyRate({ jobClass: id }, specialty), 1.25);
    // Two ranks of class gear, each with its joke.
    const gear = CLASS_EQUIPMENT.filter((g) => g.classId === id);
    assert.equal(gear.length, 2);
    for (const g of gear) assert.match(ITEMS[g.id].examine, gearJoke);
    // Every sticker and the hero art the registries expect.
    for (const it of [...sigs.map((s) => s.id), `bronze_${type}`, `dragon_${type}`, `eternal_${type}`, `aworthy_${type}`, ...gear.map((g) => g.id)]) {
      assert.ok(art(`assets/icons/item-${it}.webp`), it);
    }
    for (const ab of Object.values(ABILITY_BY_ID).filter((a) => a.cls === id)) assert.ok(art(`assets/icons/ability-${ab.art || ab.id}.webp`), ab.id);
    for (const path of [`creatures/hero/${id}`, `creatures/hero/mascot/${id}`, `creatures/hero/mascot/${id}-back`,
      ...['body', 'head', 'near', 'far', 'left', 'right'].map((part) => `creatures/hero/rig/${id}-${part}`)]) assert.ok(art(`assets/${path}.webp`), path);
  });
}

test('starter weapons carry their own line', () => {
  assert.match(ITEMS.bronze_laptop.examine, /^Stickers: 41\. Customers: 0\./);
  assert.match(ITEMS.bronze_kettlebell.examine, /^One session: 120 coins\./);
  assert.doesNotMatch(ITEMS.iron_laptop.examine, /Customers: 0/, 'only the starter one');
  assert.ok(ITEMS.bronze_kettlebell.equip.bonuses.speed > ITEMS.bronze_barber_shears.equip.bonuses.speed, 'kettlebells swing slowly');
});

test('Startup Founder: pitch-deck slides need no ammo and build Runway', () => {
  const g = fresh('startup_founder'), target = dummy(g, 3);
  g.npcs = [target];
  g.player.action = { type: 'attack', npc: target };
  assert.equal(g.equipment.ammo, null, 'no arrows needed');
  g.activateAbility('disrupt');
  assert.ok(target.hp < target.maxHp);
  assert.ok(g.effects.some(e => e.kind === 'pitch_deck' && e.ability === 'disrupt'), 'Disrupt sends a slide towards the foe');
  assert.equal(professionPoints(g), 2, 'a hit and Disrupt: two Runway');
});

test('Hockey-Stick Growth: flat for ages, then straight up (the square of the Runway spent)', () => {
  const g = { jobClass: 'startup_founder', tickCount: 10, bus: { emit() {} } };
  const foe = { alive: true, hp: 10 }, ability = ABILITY_BY_ID.hockey_stick_growth;
  const mulAt = (points) => {
    g.tickCount += 2;
    g.professionCombat = { points, until: g.tickCount + 10 };
    const m = beginProfessionStrike(g, foe, ability).dmgMul;
    professionHit(g, foe);
    return m / ability.dmgMul - 1;
  };
  const gains = [1, 2, 3, 4, 5].map(mulAt);
  for (const [i, gain] of gains.entries()) assert.ok(Math.abs(gain - (i + 1) ** 2 * ability.professionSpend) < 1e-9, `${i + 1} Runway`);
  assert.ok(gains[1] - gains[0] < gains[4] - gains[3], 'each point is worth more than the last');
  assert.ok(gains[4] >= 0.5, 'a full Runway is worth at least a linear finisher’s');
});

test('Pivot: a sidestep the founder always meant to do, and Series A dilutes the foes around the target', () => {
  const g = fresh('startup_founder'), texts = splats(g), target = dummy(g, 3), side = dummy(g, 4, 1);
  g.npcs = [target, side];
  side.target = g.player;
  g.player.action = { type: 'attack', npc: target };
  g.activateAbility('pivot');
  assert.ok(g.abilityActive('pivot'), 'the sidestep is up (every skill buff runs side by side now)');
  assert.ok(g.buffMod('dodge') >= 0.35);
  assert.ok(texts.includes('Totally planned'));
  assert.match(ABILITY_BY_ID.pivot.desc, /always meant to do this/);
  assert.ok(target.hp < target.maxHp, 'Pivot strikes at once');
  g.tickCount += 2;
  g.adrenaline = 100;
  g.skills.xp.ranged = 2e6;   // past the ultimate's unlock
  g.activateAbility('series_a');
  if (g.casting) g._advanceSkillClocks(g.casting.remaining);   // an ultimate is cast first (#1205)
  assert.ok(target.hp < target.maxHp && side.hp < side.maxHp, 'the round reaches the foe beside the target');
});

test('Personal Trainer: kettlebell swings build Reps and Feel the Burn lands in one strike', () => {
  const g = fresh('personal_trainer'), target = dummy(g);
  g.npcs = [target];
  g.player.action = { type: 'attack', npc: target };
  g.activateAbility('one_more_rep');
  assert.equal(professionPoints(g), 2, 'a hit and One More Rep: two Reps');
  assert.match(ABILITY_BY_ID.one_more_rep.desc, /never actually just one more/);
  g.tickCount += 3;
  g.adrenaline = 100;
  const before = target.hp;
  g.activateAbility('feel_the_burn');
  assert.ok(professionPoints(g) <= 1, 'the Reps are spent (the hit itself adds one back)');
  const after = target.hp;
  assert.ok(after < before);
  for (let i = 0; i < 7; i++) { g.tickCount++; tickProfession(g); }
  assert.equal(target.hp, after, 'no delayed burn ticks');
});

test('Feel the Burn can finish a foe with one kill credited to the attack', () => {
  const g = fresh('personal_trainer'), target = dummy(g);
  g.npcs = [target];
  const kills = g.totalKills;
  target.hp = 23;
  beginProfessionStrike(g, target, ABILITY_BY_ID.feel_the_burn);
  g._applyPlayerHit(target, 20);
  assert.equal(target.hp, 0, 'the extra four damage finishes the foe immediately');
  assert.equal(g.totalKills, kills, 'the primary kill belongs to attack cleanup');
  g._postAttack(target);
  assert.equal(g.totalKills, kills + 1);
});

test('Protein Shake: a gulp at once, then life back every tick for five ticks', () => {
  const g = fresh('personal_trainer'), texts = splats(g);
  g.skills.xp.hitpoints = 2e6;   // a big life bar, so every share is a whole number
  g.player.hp = Math.round(g.maxHp() * 0.3);
  const start = g.player.hp, max = g.maxHp(), ab = ABILITY_BY_ID.protein_shake;
  g.activateAbility('protein_shake');
  assert.ok(texts.includes('Gains!'));
  assert.equal(g.player.hp - start, Math.round(max * ab.healFrac), 'the first gulp');
  for (let i = 0; i < 8; i++) { g.tickCount++; tickProfession(g); }
  assert.equal(g.player.hp - start, Math.round(max * ab.healFrac) + 5 * Math.round(max * ab.buff.mend), 'then 3% a tick while it lasts');
});

test('Never Skip Leg Day: the target’s legs give way', () => {
  const g = fresh('personal_trainer'), target = dummy(g);
  g.npcs = [target];
  g.player.action = { type: 'attack', npc: target };
  g.adrenaline = 100;
  g.skills.xp.attack = 2e6;
  g.activateAbility('never_skip_leg_day');
  if (g.casting) g._advanceSkillClocks(g.casting.remaining);   // an ultimate is cast first (#1205)
  assert.ok(target.hp < target.maxHp);
  assert.ok(target.stunTicks >= 2, 'stunned for two ticks');
});

test('No Pain, No Gain: more damage the more hurt the Trainer is, once it unlocks', () => {
  assert.ok(!classPassiveMods('personal_trainer', 99).hurt);
  assert.ok(classPassiveMods('personal_trainer', 100).hurt > 0);
  const hit = (life) => {
    seedRandom();   // the same dice for both hits, so only life differs
    const g = fresh('personal_trainer'), target = dummy(g);
    g.npcs = [target];
    g.skills.xp.attack = xpForLevel(120);   // well past level 100 (2e6 XP is only level 80 on today's curve)
    g.player.hp = Math.max(1, Math.round(g.maxHp() * life));
    g.doPlayerAttack(target);
    return target.maxHp - target.hp;
  };
  assert.ok(hit(0.1) > hit(1), 'a hurt Trainer hits harder');
});

test('asides: an opener for a new foe, users and sessions on kills, and the big ones on bosses', () => {
  for (const id of ['startup_founder', 'personal_trainer']) {
    const g = fresh(id), log = chat(g), texts = splats(g);
    const foe = dummy(g, id === 'startup_founder' ? 3 : 1);
    g.npcs = [foe];
    g.doPlayerAttack(foe);
    assert.ok(log.some((l) => l.startsWith('You: “')), `${id} says something`);
    if (id === 'startup_founder') assert.ok(log.includes('You: “So it’s like a marketplace, but for monsters.”'));
    else assert.ok(log.includes('You: “Okay, let’s warm up. Give me twenty.”'));
    const said = log.filter((l) => l.startsWith('You: “')).length;
    g.tickCount += 2;
    g.doPlayerAttack(foe);
    assert.equal(log.filter((l) => l.startsWith('You: “')).length, said, 'once per foe');
    g.totalKills = 9;   // the next kill is the tenth
    foe.hp = 0;
    g.killNpc(foe);
    if (id === 'startup_founder') {
      assert.ok(texts.includes('+1 user (monthly active)'));
      assert.ok(log.some((l) => /10 monthly active users/.test(l)), 'a milestone every ten kills');
    } else {
      assert.ok(texts.includes('Great form! Same time tomorrow?'));
      assert.ok(log.some((l) => /^Session 1 complete!/.test(l)), 'a session every ten kills');
    }
    const boss = dummy(g, 2);
    boss.def = { ...boss.def, boss: true };
    boss.hp = 0;
    g.killNpc(boss);
    assert.ok(log.some((l) => (id === 'startup_founder' ? /Valuation: one billion \(pre-revenue\)/ : /New personal best/).test(l)), `${id} boss line`);
  }
  assert.equal(sessionsFor(25), 2);
});
