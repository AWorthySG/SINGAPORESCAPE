// Life-skill levelling: XP past 99, Agility laps and Marks of grace, Thieving,
// tiers that must out-earn the ones below them, and feeding gear mastery.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game, pickpocketXp } from '../src/game/game.js';
import { thievingXpMult } from '../src/game/thieving.js';
import { clearSave } from '../src/game/save.js';
import { OBJECTS } from '../src/data/objects.js';
import { TOOL_TIERS } from '../src/data/tooltiers.js';
import { xpForLevel, pastCapXpMult } from '../src/data/xp.js';
import { XP_RATE, LIFE_XP_BOOST, LIFE_TRAINING_MULT } from '../src/config.js';
import { SKILLS } from '../src/data/skills.js';
import { classProductionXpRate } from '../src/data/classes.js';
import { chebyshev } from '../src/core/utils.js';
import { feedXp, FEED_CAP } from '../src/game/materials.js';
import { resourceLevel } from '../src/data/resourcelevels.js';

import { BALANCE } from './balance-gate.mjs';
function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];   // nothing to interrupt the work
  return g;
}
const setLevel = (g, skill, lvl) => { g.skills.xp[skill] = xpForLevel(lvl); };
function standBy(g, obj) {
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const x = obj.x + dx, y = obj.y + dy;
    if (!g.world.isBlocked(x, y) && !g.world.objectAt(x, y)) { g.player.x = g.player.tx = x; g.player.y = g.player.ty = y; return; }
  }
  throw new Error(`no room beside ${obj.objId}`);
}
const gained = (g, skill, fn) => { const x0 = g.skills.xp[skill]; fn(); return g.skills.xp[skill] - x0; };

test('every life skill awards and previews 25% more over its earlier rate, without raising combat XP', () => {
  const g = newGame();
  g.skills.timeMult = () => 1;
  for (const { id, group } of SKILLS) {
    if (id === 'strength') continue;
    const combat = group === 'combat';
    const oldRate = combat || id === 'agility' ? 1 : 1.5625;
    const expected = 16 * XP_RATE * oldRate * (combat ? 1 : 1.25);
    assert.equal(g.skills.xpAtLevel(id, 16), expected, id + ' preview');
    assert.equal(g.skills.addXp(id, 16), expected, id + ' award');
  }
  for (const cls of ['swordsman', 'dancer']) {
    g.jobClass = cls;
    assert.equal(g.skills.addXp('agility', 16, 'course'), 16 * XP_RATE * 1.25);
    assert.equal(g.skills.addXp('agility', 16, 'combat'), 16 * XP_RATE);
  }
  assert.equal(g.skills.addXp('agility', 16), 16 * XP_RATE, 'Dance attacks are combat XP');
});

test('resource awards and previews gain 20% only for gathering and production', () => {
  const g = newGame();
  assert.equal(classProductionXpRate(g.jobClass, 'smithing'), 1.5, 'a Melee class, so the class rate is checked too');
  for (const { id, group } of SKILLS) {
    if (id === 'strength') continue;   // mirrors Melee
    setLevel(g, id, 249);
    const grant = g.skills.xpAtLevel(id, 10);
    // Since #1181 a class's attribute also lifts the production XP it matches
    // (Melee's Strength: +50% Smithing and Construction), on resources only.
    const expected = group === 'gathering' || group === 'making' ? grant * 1.2 * classProductionXpRate(g.jobClass, id) : grant;
    assert.equal(g.skills.xpAtLevel(id, 10, 'resource'), expected, id);
    assert.equal(g.skills.addXp(id, 10, 'resource'), expected, id);
    assert.equal(g.skills.addXp(id, 10), grant, id + ' ordinary reward');
  }
});

test('life skills earn 1 + (L-99)/150 more XP past 99; combat skills, Prayer, Slayer and Agility do not', () => {
  const g = newGame();
  assert.equal(pastCapXpMult(50), 1);
  assert.equal(pastCapXpMult(99), 1);
  assert.equal(pastCapXpMult(249), 2);
  for (const s of ['mining', 'woodcutting', 'fishing', 'cooking', 'smithing', 'crafting', 'firemaking', 'fletching',
    'herblore', 'hunter', 'farming', 'thieving']) {
    setLevel(g, s, 50);
    assert.equal(gained(g, s, () => g.skills.addXp(s, 10)), 10 * XP_RATE * LIFE_XP_BOOST, `${s} at 50`);
    setLevel(g, s, 249);
    assert.equal(gained(g, s, () => g.skills.addXp(s, 10)), 10 * XP_RATE * LIFE_XP_BOOST * 2, `${s} at 249`);
  }
  for (const s of ['attack', 'defence', 'hitpoints', 'ranged', 'magic', 'prayer', 'slayer', 'agility']) {
    setLevel(g, s, 249);
    assert.equal(gained(g, s, () => g.skills.addXp(s, 10, 'combat')), 10 * XP_RATE, `${s} keeps its combat pace`);
  }
  // So a level past 99 takes about as long as 98->99 at the same activity.
  const lvlCost = (L) => xpForLevel(L + 1) - xpForLevel(L);
  const at99 = lvlCost(98), at1000 = lvlCost(1000) / pastCapXpMult(1000);
  assert.ok(Math.abs(at1000 / at99 - 1) < 0.02, `level 1000 costs ${at1000} in level-99 XP vs ${at99}`);
});

test('agility: a course obstacle waits for the rest of the lap, and a full lap pays a bonus and a mark', () => {
  const g = newGame();
  setLevel(g, 'agility', resourceLevel(50));   // (the course's levels are life skill tiers too)
  const find = (id) => g.world.objects.find((o) => o.objId === id);
  const beam = find('agility_balance');
  assert.ok(gained(g, 'agility', () => g.resolveAgility(beam)) > 0, 'the first crossing pays');
  assert.equal(gained(g, 'agility', () => g.resolveAgility(beam)), 0, 'not again until the lap is done');
  for (const id of ['agility_net', 'agility_rope', 'agility_ledge']) g.resolveAgility(find(id));
  g.inventory.remove('mark_of_grace', g.inventory.count('mark_of_grace'));
  const scale = g.agilityXpScale(g.skills.level('agility'));
  const zip = gained(g, 'agility', () => g.resolveAgility(find('agility_zip')));
  assert.ok(Math.abs(zip - (60 * scale + Math.round(60 * 0.6 * scale)) * XP_RATE * LIFE_TRAINING_MULT) < 1, 'the zip-line plus the lap bonus');
  assert.ok(g.inventory.has('mark_of_grace'), 'a full lap always finds a mark');
  assert.ok(gained(g, 'agility', () => g.resolveAgility(beam)) > 0, 'a new lap: the beam pays again');
  // Below the zip-line's level the lap is just the obstacles you can use, with no bonus.
  const low = newGame();
  setLevel(low, 'agility', 1);
  const lb = low.world.objects.find((o) => o.objId === 'agility_balance');
  for (let i = 0; i < 20; i++) low.resolveAgility(lb);
  assert.ok(low.inventory.count('mark_of_grace') < 5, 'no guaranteed mark for a one-obstacle "lap"');
});

test('agility: a lap run in the world walks from obstacle to obstacle, and 9999 is no longer hours away', () => {
  const g = newGame();
  setLevel(g, 'agility', 99);
  g.toggleAutoGather(true);
  const beam = g.world.objects.find((o) => o.objId === 'agility_balance');
  standBy(g, beam);
  g.defaultObjectAction(beam);
  const base = g.skills.xp.agility;
  let gain = 0;
  const T = 600;
  for (let i = 0; i < T; i++) { g.update(600); gain += g.skills.xp.agility - base; g.skills.xp.agility = base; g.runEnergy = 100; }
  const marks = g.inventory.count('mark_of_grace');
  assert.ok(marks >= 10, `laps keep going with auto gather on (${marks} marks)`);
  const perHour = (gain + marks * g.skills.xpAtLevel('agility', g.markOfGraceXp(), 'course')) * 6000 / T;
  // From 99 every level takes about the same time, so 99 -> 9999 is ~9900 level-99 levels.
  const hours = 9900 * (xpForLevel(99) - xpForLevel(98)) / perHour;
  assert.ok(hours > 30, `Agility 99 -> 9999 takes ${hours.toFixed(1)} h (it was ~15 h)`);
});

test('thieving: townsfolk give more XP up to 99 and starting stalls out-earn pockets', () => {
  const g = newGame();
  const npc = { def: { role: 'townsfolk' }, name: 'Uncle', alive: true };   // (only the living have pockets to pick)
  // (Levels on the 30,000-level life skill scale: tier 50, 99 and 200.)
  for (const [lvl, base] of [[1, 11], [resourceLevel(50), 73], [resourceLevel(99), 134], [resourceLevel(200), 134]]) {
    setLevel(g, 'thieving', lvl);
    const want = base * XP_RATE * LIFE_XP_BOOST * pastCapXpMult(lvl) * thievingXpMult(lvl);   // (times Thieving's multiple: thieving.js)
    assert.ok(Math.abs(gained(g, 'thieving', () => g.pickpocket(npc)) - want) < 0.01 * Math.max(1, want / 1e4), `level ${lvl}`);
  }
  // A stall restocks every few ticks and can fail; even so, ten levels past
  // its unlock it pays more a tick than a pocket picked every tick.
  for (const id of ['stall_food', 'stall_market', 'stall_gem']) {
    const t = newGame(), L = OBJECTS[id].level + 10;
    setLevel(t, 'thieving', L);
    const stall = t.world.objects.find((o) => o.objId === id);
    standBy(t, stall);
    const base = t.skills.xp.thieving, T = 600;
    let gain = 0;
    for (let i = 0; i < T; i++) {
      t.player.hp = 1e6;
      if (!t.player.action && !t.player.isMoving && !t.playerStun) t.defaultObjectAction(stall);   // caught: try again
      t.update(600);
      gain += t.skills.xp.thieving - base; t.skills.xp.thieving = base;
    }
    const perTick = gain / T / XP_RATE / t.skills.lifeXpMult('thieving') / thievingXpMult(L);   // (Thieving's multiple is the same for both)
    const pocket = pickpocketXp(L);
    assert.ok(perTick > pocket, `${id}: ${perTick.toFixed(1)} xp a tick vs ${pocket} pickpocketing`);
  }
});

test('thieving: a stall keeps you stealing as it restocks', () => {
  const g = newGame();
  setLevel(g, 'thieving', 99);
  g.player.hp = 1e6;
  const stall = g.world.objects.find((o) => o.objId === 'stall_food');
  standBy(g, stall);
  const x0 = g.skills.xp.thieving;
  // Click again only when caught (one roll in twenty at this level, so a
  // change in the dice upstream could catch you on the very first try).
  let clicks = 0;
  for (let i = 0; i < 60; i++) {
    g.player.hp = 1e6;
    if (!g.player.action && !g.player.isMoving && !g.playerStun) { g.defaultObjectAction(stall); clicks++; }
    g.update(600);
  }
  const steals = (g.skills.xp.thieving - x0) / (OBJECTS.stall_food.xp * XP_RATE);
  assert.ok(steals >= 5 && steals >= clicks * 2, `${clicks} clicks, ${steals} steals`);
});

// XP an hour at a fishing spot, as a share: its one fish's XP a cast, times the
// casts the best tool for the level adds.
function spotRate(spot, lvl) {
  const speed = TOOL_TIERS.findLast((t) => t.level <= lvl).speed;
  return OBJECTS[spot].catches[0].xp * (1 + speed / 100);
}

test('fishing: the lobster bed beats the coastal rod spots when it opens, and sharks and manta rays pay', () => {
  // Since each spot holds one fish (Nov 2026), the old mixed spots' ranking
  // holds spot by spot: tests/fish-spots.test.mjs checks the whole ladder.
  for (const id of ['sea_rod_spot', 'milkfish_spot', 'queenfish_spot', 'red_drum_spot']) assert.ok(spotRate('fishing_cage', 40) > spotRate(id, 40), `lobster beats ${id}`);
  assert.ok(spotRate('harpoon_spot', 35) > spotRate('sea_rod_spot', 35), 'tuna from its unlock');
  const below = (L) => Object.keys(OBJECTS).filter((id) => OBJECTS[id].type === 'fishing' && OBJECTS[id].catches[0].level < L);
  for (const [spot, L] of [['shark_spot', 76], ['manta_spot', 84]]) {
    for (const id of below(L)) assert.ok(spotRate(spot, L) > spotRate(id, L), `${spot} beats ${id} at ${L}`);
  }
});

// XP an hour from auto gather at the densest cluster of `id`, XP pinned at `lvl`.
function gatherRate(skill, id, lvl, ticks) {
  const g = newGame();
  for (const t of ['bronze_pickaxe', 'hunting_snare']) if (!g.inventory.has(t)) g.inventory.add(t, 1);
  setLevel(g, skill, lvl);
  // Measured away from the resource zones: they mix several kinds of node, and auto
  // gather there would work the others too, so the rate wouldn't be this node's alone.
  const inZone = (o) => (g.world.resourceZones || []).some((z) => chebyshev(o.x, o.y, z.cx, z.cy) <= 12);
  const all = g.world.objects.filter((o) => o.objId === id && !inZone(o));
  const near = (o) => all.filter((p) => chebyshev(p.x, p.y, o.x, o.y) <= 15).length;
  const start = all.reduce((a, b) => (near(b) > near(a) ? b : a));
  standBy(g, start);
  g.toggleAutoGather(true);
  g.defaultObjectAction(start);
  const base = g.skills.xp[skill];
  let gain = 0;
  for (let i = 0; i < ticks; i++) {
    g.update(600);
    gain += g.skills.xp[skill] - base; g.skills.xp[skill] = base;
    // An endless bag: keep only one of anything gathered.
    for (const sl of g.inventory.slots) if (sl && sl.qty > 20 && sl.id !== 'coins') g.inventory.remove(sl.id, sl.qty - 1);
  }
  return gain * 6000 / ticks;
}

test('mining: granite < mithril < adamantite < runite < obsidian, an hour at level 99/100', () => {
  const ladder = [['granite_rock', 99], ['mithril_rock', 99], ['adamantite_rock', 99], ['runite_rock', 99], ['obsidian_vein', 100]]
    .map(([id, tier]) => [id, resourceLevel(tier)]);
  let prev = 0;
  for (const [id, lvl] of ladder) {
    const r = gatherRate('mining', id, lvl, 600) / pastCapXpMult(lvl);
    assert.ok(r > prev * 1.02, `${id}: ${Math.round(r)} xp/h vs ${Math.round(prev)} below it`);
    prev = r;
  }
});

test('hunter: crocodile < hornbill < qilin an hour', BALANCE, () => {
  let prev = 0;
  for (const id of ['crocodile_trap', 'hornbill_nest', 'qilin_trail']) {
    const r = gatherRate('hunter', id, 200, 3000);
    assert.ok(r > prev * 1.05, `${id}: ${Math.round(r)} xp/h vs ${Math.round(prev)} below it`);
    prev = r;
  }
});

// The owner found the old square-root taper too harsh (Master took over seventy
// eternal bars); with mastery XP the taper is gentle (worth^0.8): about ten of
// the best bars, but not the three that a tenth of the value outright once gave.
test('feeding mastery has gentle diminishing returns on value: about ten eternal bars to Master', () => {
  assert.equal(feedXp('rune_scimitar', 'eternal_bar'), 7644);
  const bars = FEED_CAP / feedXp('rune_scimitar', 'eternal_bar');
  assert.ok(bars > 6 && bars < 15, `Master takes ${bars.toFixed(1)} eternal bars`);
  assert.ok(feedXp('rune_scimitar', 'rune_bar') > feedXp('rune_scimitar', 'adamant_bar'), 'a better bar is still worth more');
  assert.ok(feedXp('rune_scimitar', 'eternal_bar') > feedXp('rune_scimitar', 'rune_bar'));
});
