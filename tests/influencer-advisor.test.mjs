// The Social Influencer (Dexterity) and the Financial Advisor (Intelligence):
// kits, signature weapons and life skills like the other professions, and the
// mechanics behind the jokes (Ring Light Flash, Going Viral, Sponsored
// Content, Interest, Compound Interest, Diversify, the pitches and the asides).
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
import { CRAFT } from '../src/data/crafting.js';
import { ITEMS } from '../src/data/items.js';
import { getNpc } from '../src/data/npcs.js';
import { ELEMENTS, spellsFor } from '../src/data/magic.js';
import { classRows } from '../src/data/compendium.js';
import { specialtyRate } from '../src/game/lifespecialties.js';
import { weaponClipId } from '../src/render/heroanim.js';
import { COMPOUND, beginProfessionStrike, professionHit, professionPoints } from '../src/game/professionCombat.js';
import { followersFor } from '../src/game/professionQuips.js';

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

for (const [id, type, armour, stat, clip, specialty] of [
  ['social_influencer', 'selfie_stick', 'hide', 'Dexterity', 'selfie_snap', 'take-photo'],
  ['financial_advisor', 'calculator', 'robes', 'Intelligence', 'calculator_tap', 'press-paper'],
]) {
  test(`${id}: a full kit, signatures from a starter boss to an ascended one, and its life skill`, () => {
    const cls = CLASSES.find((c) => c.id === id);
    assert.ok(cls, 'a playable class');
    assert.equal(starterWeapon(id), `bronze_${type}`);
    assert.equal(ARMOUR_FAMILY[id], armour);
    assert.equal(new Map(classRows().map(([name, damageStat]) => [name, damageStat])).get(cls.name), stat);
    assert.equal(weaponClipId(type), clip);
    assert.ok(CRAFT.some(({ result }) => result === `eternal_${type}`), 'craftable up to eternal');
    assert.equal(ITEMS[`aworthy_${type}`].equip.weaponType, type);
    assert.ok(CLASSES.every((c) => canWield(c.id, type) === (c.id === id)), 'only this class wields it');
    const sigs = Object.values(ITEMS).filter((it) => it.signature?.classId === id);
    assert.ok(sigs.length >= 6);
    assert.ok(sigs.some(({ signature }) => signature.ascended));
    assert.ok(sigs.some(({ signature }) => getNpc(signature.boss).starter));
    assert.equal(specialtyRate({ jobClass: id }, specialty), 1.25);
    // Two ranks of class gear, each with its joke.
    const gear = CLASS_EQUIPMENT.filter((g) => g.classId === id);
    assert.equal(gear.length, 2);
    for (const g of gear) assert.match(ITEMS[g.id].examine, id === 'social_influencer' ? /4% battery/ : /laminated/i);
    // Every sticker and the hero art the registries expect.
    for (const it of [...sigs.map((s) => s.id), `bronze_${type}`, `eternal_${type}`, `aworthy_${type}`, ...gear.map((g) => g.id)]) {
      assert.ok(art(`assets/icons/item-${it}.webp`), it);
    }
    for (const ab of Object.values(ABILITY_BY_ID).filter((a) => a.cls === id)) assert.ok(art(`assets/icons/ability-${ab.art || ab.id}.webp`), ab.id);
    for (const path of [`creatures/hero/${id}`, `creatures/hero/mascot/${id}`, `creatures/hero/mascot/${id}-back`]) assert.ok(art(`assets/${path}.webp`), path);
  });
}

test('starter weapons carry their own line', () => {
  assert.match(ITEMS.bronze_selfie_stick.examine, /^Phone at 4% battery\./);
  assert.match(ITEMS.bronze_calculator.examine, /business cards \(laminated\)/);
  assert.doesNotMatch(ITEMS.iron_selfie_stick.examine, /4% battery/, 'only the starter one');
});

test('Social Influencer: flash shots build Hype, Ring Light Flash slows, Going Viral spreads the armour break', () => {
  const g = fresh('social_influencer'), target = dummy(g, 3), side = dummy(g, 4, 1), far = dummy(g, 9);
  g.npcs = [target, side, far];
  for (const foe of [side, far]) foe.target = g.player;
  g.player.action = { type: 'attack', npc: target };
  assert.equal(g.equipment.ammo, null, 'no arrows needed');
  g.activateAbility('ring_light_flash');
  g.doPlayerAttack(target);
  assert.ok(target.hp < target.maxHp);
  assert.ok(g.effects.some((e) => e.kind === 'ring_flash'), 'a ring-light flash flies');
  assert.ok(target.slowTicks > 0, 'the flash slows the target');
  assert.equal(professionPoints(g), 2, 'a hit and the flash: two Hype');
  g.tickCount += 2;
  g.professionCombat.points = 3;
  g.adrenaline = 100;
  g.activateAbility('going_viral');
  assert.ok(target.sunderUntil > g.tickCount, 'the target is sundered');
  assert.ok(side.sunderUntil > g.tickCount, 'the trend reaches a foe within two tiles');
  assert.ok(!(far.sunderUntil > g.tickCount), 'but not one far away');
  assert.ok(professionPoints(g) <= 1, 'the Hype is spent (the hit itself adds one back)');
});

test('Sponsored Content shows #ad over the hero and cushions incoming blows', () => {
  const g = fresh('social_influencer'), texts = splats(g);
  g.activateAbility('sponsored_content');
  assert.ok(texts.includes('#ad'));
  assert.ok(g.abilityActive('sponsored_content'), 'the buff is up (every skill buff runs side by side now)');
  assert.ok(g.buffMod('reduce') >= 0.3);
});

test('Financial Advisor: pitches of its own, a brochure projectile, and Interest that stays with one foe', () => {
  const g = fresh('financial_advisor'), a = dummy(g, 3), b = dummy(g, 3, 2);
  g.npcs = [a, b];
  assert.deepEqual(spellsFor('financial_advisor').map((s) => s.element), ['coldcall', 'chart', 'fineprint', 'dividend']);
  for (const el of ['coldcall', 'chart', 'fineprint', 'dividend']) assert.ok(ELEMENTS[el].effect && art(`assets/icons/spell-${el}_strike.webp`), el);
  g.doPlayerAttack(a);
  assert.ok(a.hp < a.maxHp);
  assert.ok(g.effects.some((e) => e.kind === 'pitch_slip'), 'a brochure flies');
  g.tickCount += 2;
  g.doPlayerAttack(a);
  assert.equal(professionPoints(g, a), 2);
  g.tickCount += 2;
  g.doPlayerAttack(b);
  assert.equal(professionPoints(g, b), 1, 'switching foes cashes the Interest out');
});

test('Compound Interest grows… very… slowly with time invested in the same foe, up to a cap', () => {
  const g = { jobClass: 'financial_advisor', tickCount: 10, bus: { emit() {} } };
  const foe = { alive: true, hp: 10 }, ability = ABILITY_BY_ID.compound_interest;
  // (Points zeroed first, so only the compounding is measured.)
  const mul = () => { if (g.professionCombat) g.professionCombat.points = 0; const m = beginProfessionStrike(g, foe, ability).dmgMul; professionHit(g, foe); return m; };
  const first = mul();
  assert.equal(first, ability.dmgMul, 'nothing on the first tick');
  g.tickCount += 10;
  assert.ok(Math.abs(mul() / first - (1 + 10 * COMPOUND.perTick)) < 1e-9, 'half a percent a tick');
  for (let i = 0; i < 10; i++) { g.tickCount += 10; mul(); }   // keep hitting, so Interest never fades
  assert.ok(Math.abs(mul() / first - (1 + COMPOUND.max)) < 1e-9, 'capped');
});

test('Diversify guards and its next cast splits into the foes beside the target', () => {
  const g = fresh('financial_advisor'), target = dummy(g, 3), side = dummy(g, 4);
  g.npcs = [target, side];
  side.target = g.player;
  g.player.action = { type: 'attack', npc: target };
  g.activateAbility('diversify');
  assert.ok(g.braceTicks > 0, 'braced');
  g.doPlayerAttack(target);
  assert.ok(target.hp < target.maxHp && side.hp < side.maxHp, 'both foes are hit');
});

test('the Quick Chart pitch leaves foes too bored to aim', () => {
  const g = fresh('financial_advisor'), target = dummy(g, 3);
  g.npcs = [target];
  g.skills.xp.magic = 2e6;
  g.inventory.add('water_rune', 50); g.inventory.add('air_rune', 50); g.inventory.add('mind_rune', 50);
  g.player.spell = 'chart_strike';
  g.player.spellAuto = false;
  g.doPlayerAttack(target);
  assert.ok(target.dazzleUntil > g.tickCount);
});

test('asides: an opener for a new foe, follower counts and portfolio notes on kills', () => {
  for (const id of ['social_influencer', 'financial_advisor']) {
    const g = fresh(id), log = [], texts = splats(g);
    const msg = g.msg.bind(g);
    g.msg = (text, kind) => { log.push(text); return msg(text, kind); };
    const foe = dummy(g, 3);
    g.npcs = [foe];
    g.doPlayerAttack(foe);
    assert.ok(log.some((l) => l.startsWith('You: “')), `${id} says something`);
    const said = log.length;
    g.tickCount += 2;
    g.doPlayerAttack(foe);
    assert.equal(log.filter((l) => l.startsWith('You: “')).length, log.slice(0, said).filter((l) => l.startsWith('You: “')).length, 'once per foe');
    foe.hp = 0;
    g.killNpc(foe);
    assert.ok(texts.some((t) => (id === 'social_influencer' ? /followers/ : /ROI|Bull/).test(t)), `${id} kill aside`);
  }
  assert.ok(followersFor(10) > followersFor(9), 'followers only go up');
});
