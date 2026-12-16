// Life skill perks: every life skill level adds an offensive combat stat
// (see src/game/lifeperks.js). Each check compares the real combat numbers
// with and without the perk, so no test depends on a lucky roll.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel, MAX_LEVEL, LIFE_MAX_LEVEL } from '../src/data/xp.js';
import { armourMult, armourOf, weaknessOf } from '../src/game/combat.js';
import { LIFE_PERKS, LIFE_PERK_SKILLS, LIFE_PERK_FULL_LEVEL, LIFE_PERK_MAX_LEVEL, LIFE_PERK_OVER, LIFE_PERK_TOP_OVER, lifePerkValue, lifePerkTotals,
  lifePerkNext, lifePerkNoteAt, lifePerkText } from '../src/game/lifeperks.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  return game;
}
const setLevel = (game, skill, level) => { game.skills.xp[skill] = xpForLevel(level); };
// A plain (non-boss, non-champion) monster, and the same monster dressed as a boss.
const mob = (game) => game.npcs.find((n) => n.attackable && !n.def.boss && !n.champion);
const bossOf = (n) => ({ ...n, def: { ...n.def, boss: true }, npcId: n.npcId, champion: false });
const dmgM = (game, npc, mode = 'melee') => game._offensiveMods(npc, mode).dmgM;

test('life perks: every combat coefficient gains 20% before rounding', () => {
  const previous = {
    mining: 63, smithing: 15.8, crafting: 15.8, fishing: 10.5, cooking: 21,
    firemaking: 15.8, woodcutting: 15.8, fletching: 15.8, herblore: 8.4, hunter: 21,
    farming: 37.8, kampong_keeping: 15.8, thieving: 12.6, diving: 10.5, construction: 15.8,
    hawkering: 12.6, archaeology: 31.5, orchids: 15.8, enchanting: 10.5, beekeeping: 8.4,
    tinkering: 8.4, wau: 6.3, songbirds: 8.4, sailing: 8.4, photography: 8.4,
    textile_arts: 4.2, music: 8.4, foraging: 6.3, pottery: 4.2, tea_blending: 3.2,
    papermaking: 4.2, kopi_brewing: 4.2, kueh_making: 6.3,
    // (Freeganism and Parenting came after the 20%, at these with it added.)
    freeganism: 3.2, parenting: 3.2,
  };
  assert.deepEqual(new Set(LIFE_PERK_SKILLS), new Set(Object.keys(previous)));
  for (const [skill, base] of Object.entries(previous)) {
    assert.ok(Math.abs(LIFE_PERKS[skill].max - base * 1.2) < 1e-9, skill);
  }
  // Woodcutting scales from 18.96, even though the level-200 display rounds it to 19.
  assert.equal(lifePerkValue('woodcutting', 600), 23.7);
});

test('life perks: nothing at level 1, the rounded table value at level 200, rising in between and on to 30,000', () => {
  for (const s of LIFE_PERK_SKILLS) {
    assert.equal(lifePerkValue(s, 1), 0, `${s} gives nothing at level 1`);
    assert.equal(lifePerkValue(s, LIFE_PERK_FULL_LEVEL), Math.round(LIFE_PERKS[s].max * 10) / 10, `${s} at ${LIFE_PERK_FULL_LEVEL}`);
    // Past 200 it keeps growing to 1.5x at LIFE_PERK_MAX_LEVEL,
    // then slowly on to 2x at level 9999, and on at that pace to its full
    // strength, about 3.1x, at 30,000.
    const top = Math.round(LIFE_PERKS[s].max * (1 + LIFE_PERK_OVER) * 10) / 10;
    assert.equal(lifePerkValue(s, LIFE_PERK_MAX_LEVEL), top, `${s} is ${top} at ${LIFE_PERK_MAX_LEVEL}`);
    const v5000 = lifePerkValue(s, 5000);
    assert.ok(v5000 > top && v5000 < 2 * LIFE_PERKS[s].max, `${s} still grows past ${LIFE_PERK_MAX_LEVEL} (${v5000} at 5000)`);
    assert.equal(lifePerkValue(s, MAX_LEVEL), Math.round(LIFE_PERKS[s].max * (1 + LIFE_PERK_OVER + LIFE_PERK_TOP_OVER) * 10) / 10, `${s} at 9999`);
    const full = Math.round(LIFE_PERKS[s].max * (1 + LIFE_PERK_OVER + LIFE_PERK_TOP_OVER * (LIFE_MAX_LEVEL - LIFE_PERK_MAX_LEVEL) / (MAX_LEVEL - LIFE_PERK_MAX_LEVEL)) * 10) / 10;
    assert.equal(lifePerkValue(s, LIFE_MAX_LEVEL), full, `${s} at full strength`);
    assert.equal(lifePerkValue(s, LIFE_MAX_LEVEL + 5000), full, `${s} stops at 30,000`);
    const v600 = lifePerkValue(s, 600);
    assert.ok(v600 > LIFE_PERKS[s].max && v600 < top, `${s} grows past ${LIFE_PERK_FULL_LEVEL} (${v600})`);
    const v50 = lifePerkValue(s, 50), v99 = lifePerkValue(s, 99);
    assert.ok(v50 > 0 && v50 < v99 && v99 < LIFE_PERKS[s].max, `${s} scales with level (${v50} < ${v99})`);
  }
  // The whole table is offensive: no Defence, HP, food, regen or coin perks.
  for (const p of Object.values(LIFE_PERKS)) assert.ok(!['defence', 'hp', 'heal', 'regen', 'coins'].includes(p.stat));
  const t = lifePerkTotals(() => 1);
  for (const v of Object.values(t)) assert.equal(v, 0);
});

test('life perks: the next milestone and the chat notes go on past 1000, every 500 levels to 30,000', () => {
  assert.equal(lifePerkNext('mining', 999).level, LIFE_PERK_MAX_LEVEL);
  assert.equal(lifePerkNext('mining', LIFE_PERK_MAX_LEVEL).level, 1500);
  assert.equal(lifePerkNext('mining', 9500).level, 10000);
  assert.equal(lifePerkNext('mining', 29600).level, LIFE_MAX_LEVEL);
  for (const s of LIFE_PERK_SKILLS) assert.equal(lifePerkNext(s, LIFE_MAX_LEVEL), null, `${s}: nothing past full strength`);
  for (const l of [10, 200, 250, 1000, 1500, 9500, 10000, 20000, LIFE_MAX_LEVEL]) assert.ok(lifePerkNoteAt(l), `a note at ${l}`);
  for (const l of [15, 210, 1050, 1510, 9998, MAX_LEVEL, 20010]) assert.ok(!lifePerkNoteAt(l), `no note at ${l}`);
});

test('life perks: a fresh character gains nothing, and gear bonuses are unchanged', () => {
  const game = newGame();
  const withPerks = game.equipment.bonuses();
  game.equipment.extra = null;
  const gearOnly = game.equipment.bonuses();
  for (const k of Object.keys(withPerks)) assert.equal(withPerks[k], gearOnly[k] || 0, k);
});

test('life perks: the increased combat bonuses stack on top of gear', () => {
  const game = newGame();
  const before = game.equipment.bonuses();
  for (const s of LIFE_PERK_SKILLS) setLevel(game, s, LIFE_PERK_FULL_LEVEL);
  const after = game.equipment.bonuses();
  const gain = (stat) => Number((after[stat] - before[stat]).toFixed(1));
  assert.equal(gain('critDmg'), 113.4, 'Mining and Archaeology: crit damage');
  assert.equal(gain('pierce'), 44.2, 'Smithing, Sailing, Tinkering and Pottery: armour pierce');
  assert.equal(gain('crit'), 44.2, 'Crafting, Photography, Beekeeping and Papermaking: crit chance');
  assert.equal(gain('magPct'), 48, 'Firemaking: Magic bonus, and Fishing, Diving and Parenting: damage for every style');
  assert.equal(gain('atkPct'), 48, 'Woodcutting: Physical bonus, and Fishing, Diving and Parenting: damage for every style');
  assert.equal(gain('lifesteal'), 22.7, 'Herblore, Textile Arts, Tea Blending and Freeganism: lifesteal');
  assert.equal(gain('haste'), 49.2, 'Fletching, Hawkering, Music and Kopi Brewing: attack speed');
  assert.equal(gain('bossDmg'), 37.8, 'Hunter and Enchanting: boss and champion damage');
  assert.equal(gain('mobDmg'), 69.5, 'Cooking, Construction, Songbird Keeping, Foraging and Kueh Making: normal monster damage');
  assert.equal(gain('aoe'), 83.4, 'Community Gardening, Kampong Keeping and Orchid Breeding: area damage');
  assert.equal(gain('extra'), 22.7, 'Thieving and Wau Kite-making: extra strike chance');
  assert.equal(gain('strength'), 0, 'Fishing uses percentage damage');
  // Halfway-ish levels give part of it.
  setLevel(game, 'mining', 99); setLevel(game, 'archaeology', 1);   // (Archaeology shares the stat)
  assert.ok(Math.abs(game.equipment.bonuses().critDmg - before.critDmg - 37.2) < 1e-9);
});

test('life perks: Woodcutting, Smithing and Cooking raise damage against a normal monster; Hunter does not', () => {
  const game = newGame();
  const n = mob(game);
  const base = dmgM(game, n);
  setLevel(game, 'woodcutting', LIFE_PERK_FULL_LEVEL);
  assert.ok(Math.abs(dmgM(game, n) / base - 1.19) < 1e-9, 'Woodcutting: +19% physical damage');
  setLevel(game, 'woodcutting', 1);
  setLevel(game, 'cooking', LIFE_PERK_FULL_LEVEL);
  assert.ok(Math.abs(dmgM(game, n) / base - 1.252) < 1e-9, 'Cooking: +25.2% against normal monsters');
  setLevel(game, 'cooking', 1);
  setLevel(game, 'hunter', LIFE_PERK_FULL_LEVEL);
  assert.ok(Math.abs(dmgM(game, n) / base - 1) < 1e-9, 'Hunter does nothing against a normal monster');
  setLevel(game, 'hunter', 1);
  const pierce0 = game.equipment.bonuses().pierce;
  setLevel(game, 'smithing', LIFE_PERK_FULL_LEVEL);
  const a = armourOf(n.def, { champion: n.champion, fightLevel: game.fightLevel() });
  const weak = weaknessOf(n.def) === 'melee';   // a weakness gets past half the armour
  const want = armourMult(a, pierce0 + 19, weak) / armourMult(a, pierce0, weak);
  assert.ok(want > 1 && Math.abs(dmgM(game, n) / base - want) < 1e-9, 'Smithing: armour pierce adds damage');
});

test('life perks: Hunter raises damage against bosses and champions; Cooking does not', () => {
  const game = newGame();
  const b = bossOf(mob(game));
  const base = dmgM(game, b);
  setLevel(game, 'hunter', LIFE_PERK_FULL_LEVEL);
  const perk = game.perkMods('melee').boss || 0;
  assert.ok(Math.abs(dmgM(game, b) / base - (1 + perk + 0.252) / (1 + perk)) < 1e-9, 'Hunter: +25.2% boss damage');
  setLevel(game, 'hunter', 1);
  setLevel(game, 'cooking', LIFE_PERK_FULL_LEVEL);
  assert.ok(Math.abs(dmgM(game, b) / base - 1) < 1e-9, 'Cooking does nothing against a boss');
});

test('life perks: Firemaking boosts spells only', () => {
  const game = newGame();
  const n = mob(game);
  const magic0 = dmgM(game, n, 'magic'), melee0 = dmgM(game, n, 'melee');
  setLevel(game, 'firemaking', LIFE_PERK_FULL_LEVEL);
  assert.ok(Math.abs(dmgM(game, n, 'magic') / magic0 - 1.19) < 1e-9);
  assert.ok(Math.abs(dmgM(game, n, 'melee') / melee0 - 1) < 1e-9);
});

test('life perks: Crafting raises crit chance', () => {
  const game = newGame();
  const n = mob(game);
  const c0 = game._offensiveMods(n, 'melee').critCh;
  setLevel(game, 'crafting', 50);
  const c50 = game._offensiveMods(n, 'melee').critCh;
  setLevel(game, 'crafting', LIFE_PERK_FULL_LEVEL);
  const cMax = game._offensiveMods(n, 'melee').critCh;
  assert.ok(c0 < c50 && c50 < cMax);
  assert.ok(Math.abs(cMax - c0 - 0.19) < 1e-9, 'Crafting: +19% crit chance');
});

test('life perks: Fishing adds damage to every style', () => {
  const game = newGame();
  const n = mob(game);
  const m0 = dmgM(game, n, 'melee'), g0 = dmgM(game, n, 'magic');
  setLevel(game, 'fishing', LIFE_PERK_FULL_LEVEL);
  assert.ok(Math.abs(dmgM(game, n, 'melee') / m0 - 1.126) < 1e-9, 'melee (and ranged): +12.6%');
  assert.ok(Math.abs(dmgM(game, n, 'magic') / g0 - 1.126) < 1e-9, 'magic: +12.6%');
});

test('life perks: Fletching shortens the time between attacks', () => {
  const game = newGame();
  const t0 = game.rawAttackInterval(), before = game.attackInterval();
  setLevel(game, 'fletching', LIFE_PERK_FULL_LEVEL);
  const gear = game.equipment._haste() - 19;
  assert.ok(Math.abs(game.rawAttackInterval() / t0 - (100 + gear) / (119 + gear)) < 1e-9, 'Fletching: +19% attack speed');
  assert.ok(game.attackInterval() < before, 'shorter time between auto-attacks');
});

test('life perks: Herblore heals a share of the damage you deal', () => {
  const game = newGame();
  const n = mob(game);
  n.hp = n.maxHp = 1e6;
  setLevel(game, 'hitpoints', 50);
  game.player.hp = 1;
  game._perkCtx = null;
  game._applyPlayerHit(n, 250);
  const gearHeal = game.player.hp - 1;
  game.player.hp = 1;
  setLevel(game, 'herblore', LIFE_PERK_FULL_LEVEL);
  game._applyPlayerHit(n, 250);
  assert.equal(game.player.hp - 1 - gearHeal, Math.round(250 * (n.def?.hpScale || 1) * 0.101), 'Herblore: +10.1% lifesteal');
});

test('life perks: Community Gardening combines both area bonuses and leaves damage over time unchanged', () => {
  const game = newGame();
  game._aoeCritCh = 0;   // no crits: compare plain damage
  assert.equal(game._aoeCrit(100).dmg, 100);
  setLevel(game, 'farming', LIFE_PERK_FULL_LEVEL);
  assert.equal(lifePerkValue('farming', LIFE_PERK_FULL_LEVEL), 45.4);
  assert.equal(game._aoeCrit(200).dmg, 291, 'Community Gardening gives +45.4% area damage');
  assert.equal(game._aoeCrit(100, false).dmg, 100, 'an ignite tick is not an area hit');
});

test('life perks: Thieving adds a chance of an extra strike', () => {
  const game = newGame();
  const n = mob(game);
  const rand = Math.random;
  try {
    Math.random = () => 0.14;  // between the former 12.6% and the current 15.1%
    const h0 = game._offensiveMods(n, 'melee').hits;
    setLevel(game, 'thieving', LIFE_PERK_FULL_LEVEL);
    const h1 = game._offensiveMods(n, 'melee').hits;
    assert.equal(h1, h0 + 1, 'Thieving: an extra strike');
    Math.random = () => 0.2;    // over it: no extra strike
    assert.equal(game._offensiveMods(n, 'melee').hits, h0);
  } finally { Math.random = rand; }
});

test('life perks: totals refresh when a life skill levels, and every 10 levels says so', () => {
  const game = newGame();
  const said = [];
  game.bus.on('chat', (p) => said.push(p.text));
  assert.equal(game.lifePerks().critDmg, 0);
  game.skills.addXp('mining', xpForLevel(10) / 20 + 1);   // addXp multiplies by XP_RATE (20)
  assert.ok(game.skills.level('mining') >= 10);
  assert.ok(game.lifePerks().critDmg > 0, 'the cached totals follow the new level');
  assert.ok(said.some((t) => /Life skill perk: your Mining now gives \+[\d.]+% crit damage/.test(t)), 'level 10 mentions the perk');
});

test('life perks: past level 1000 the chat note comes every 500 levels, and "its full strength" only at 30,000', () => {
  const game = newGame();
  const said = [];
  game.bus.on('chat', (p) => said.push(p.text));
  const note = (level) => { said.length = 0; game._lifePerkNote({ skill: 'mining', level }); return said.find((t) => t.startsWith('Life skill perk:')); };
  const at1000 = note(LIFE_PERK_MAX_LEVEL);
  assert.ok(at1000 && !at1000.includes('(its full strength)'), `1000 still grows: ${at1000}`);
  assert.match(note(1500) || '', /^Life skill perk: your Mining now gives \+[\d.]+% crit damage in combat\.$/);
  assert.equal(note(1510), undefined, 'no note between the 500s');
  assert.ok(!note(10000)?.includes('(its full strength)'), 'still growing past 9999');
  assert.ok(note(LIFE_MAX_LEVEL)?.endsWith(`gives ${lifePerkText('mining', LIFE_MAX_LEVEL)} in combat (its full strength).`), said.join(' | '));
});
