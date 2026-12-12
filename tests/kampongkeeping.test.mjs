// Kampong Keeping (src/data/kampongkeeping.js, src/game/kampongkeeping.js):
// the farms and where they stand, feeding and collecting at a paced few ticks,
// the animals' own clock, treats from the farm, the home's pens and the animal
// you choose for each, the bumper day, what other skills make from the
// animals, auto gather, the shortcuts and guide, saves, and XP an hour in step
// with Mining and Woodcutting.
import { SEED, seedRandom } from './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave, saveGame, loadGame } from '../src/game/save.js';
import { SAVE_KEY } from '../src/config.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { SHOPS } from '../src/data/shops.js';
import { SKILL_BY_ID } from '../src/data/skills.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel, RESOURCE_LEVEL_CAP } from '../src/data/resourcelevels.js';
import { TOOL_TIERS, toolId } from '../src/data/tooltiers.js';
import { SKILL_UNLOCKS } from '../src/data/unlocks.js';
import { SKILL_HOURS } from '../src/data/skillhours.js';
import { DISHES } from '../src/data/cooking.js';
import { CRAFT } from '../src/data/crafting.js';
import { CROPS, FLETCH } from '../src/data/trades.js';
import { SIGNATURE } from '../src/data/hawkering.js';
import { FARMS, FARM_BY_ID, PENS_PER_FARM, HOME_PEN, FEED, FEED_TICKS, COLLECT_TICKS, produceExtraChance } from '../src/data/kampongkeeping.js';
import { NODE_JACKPOT, setJackpotRand } from '../src/game/jackpot.js';
import { LIFE_PERKS } from '../src/game/lifeperks.js';
import { SKILL_PETS } from '../src/game/pets.js';
import { PET_ART } from '../src/render/petsprite.js';
import { itemArtSrc } from '../src/render/icons.js';
import { gatherSources, recipesFor, guideEntries, GATHER_SKILLS, SKILL_GUIDES } from '../src/game/skillguide.js';
import { LIFE_SHORTCUTS, lifeShortcutHint, startLifeSkill } from '../src/game/quickbar.js';
import { HOME_PRICE, HOME_W, HOME_H } from '../src/game/home.js';
import { findPath } from '../src/engine/pathfinding.js';
import { chebyshev } from '../src/core/utils.js';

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
const noon = (g) => { g.playMs = 0.5 * 10 * 60 * 1000; };
const step = (g, n) => { for (let i = 0; i < n; i++) g.update(600); };
const ADJ = [[0, 1], [1, 0], [-1, 0], [0, -1]];
function standBy(g, o) {
  const [dx, dy] = ADJ.find(([ax, ay]) => !g.world.isBlocked(o.x + ax, o.y + ay) && !g.world.objectAt(o.x + ax, o.y + ay));
  g.player.x = g.player.tx = o.x + dx; g.player.y = g.player.ty = o.y + dy;
}
function listen(g) {
  const said = [];
  const msg = g.msg.bind(g);
  g.msg = (m, c) => { said.push(m); return msg(m, c); };
  return said;
}
const farm = (g, id) => g.keeping.farms.find((f) => f.id === id);

// ---------------- The skill and its farms ----------------

test('Kampong Keeping is a gathering life skill with its unlocks, golden hours, perk, pet and guide', () => {
  assert.equal(SKILL_BY_ID.kampong_keeping.group, 'gathering');
  assert.deepEqual(SKILL_UNLOCKS.kampong_keeping.map((u) => u.level), [10, 25, 50, 75, 99]);
  assert.ok(SKILL_UNLOCKS.kampong_keeping.some((u) => u.teleport));
  assert.ok(SKILL_HOURS.kampong_keeping && LIFE_PERKS.kampong_keeping);
  assert.ok(SKILL_PETS.kampong_keeping && PET_ART.has('pet_kampong_keeping'), 'its pet has its own picture');
  assert.ok(GATHER_SKILLS.includes('kampong_keeping') && SKILL_GUIDES.kampong_keeping.where.length === FARMS.length + 1);
  assert.ok(LIFE_SHORTCUTS.includes('kampong_keeping'));
  assert.equal(FARMS.length, 12);
  for (let i = 1; i < FARMS.length; i++) assert.ok(FARMS[i].level > FARMS[i - 1].level && FARMS[i].cycle >= FARMS[i - 1].cycle);
  assert.equal(FARMS.at(-1).level, resourceLevel(300));
  // Chickens, ducks, goats and koi, as asked, and more at higher levels.
  for (const id of ['hens', 'ducks', 'goats', 'koi']) assert.ok(FARM_BY_ID[id]);
  for (const f of FARMS) {
    assert.ok(ITEMS[f.produce] && OBJECTS[f.pen]?.type === 'pen', f.id);
    assert.ok(CROPS.some((c) => c[0] === f.treat) || ITEMS[f.treat], `${f.id}'s treat ${f.treat} exists`);
  }
  for (const id of [...new Set(FARMS.map((f) => f.produce))].filter((x) => x !== 'egg').concat([FEED, 'half_boiled_eggs', 'salted_egg_chicken', 'goat_milk_pudding',
    'milk_tea', 'buffalo_curd', 'woollen_blanket', 'angora_shawl', 'cloud_quilt'])) {
    assert.equal(itemArtSrc(id), `assets/icons/item-${id}.webp`, id);
  }
});

test('each farm stands in its region, six pens with room round them, reachable from its MRT, the same every boot', () => {
  const g = newGame(), g2 = newGame();
  assert.equal(g.keeping.farms.length, FARMS.length);
  for (const fm of g.keeping.farms) {
    const f = FARM_BY_ID[fm.id];
    assert.equal(fm.pens.length, PENS_PER_FARM);
    for (const o of fm.pens) {
      assert.equal(o.objId, f.pen);
      assert.equal(g.world.zoneAt(o.x, o.y)?.name, f.region, `${f.id} pen at ${o.x},${o.y} is in ${f.region}`);
    }
    const st = g.world.station(f.station);
    const from = [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 2]].map(([dx, dy]) => ({ x: st.x + dx, y: st.y + dy })).find((p) => !g.world.isBlocked(p.x, p.y));
    assert.ok(findPath(g.pathCfg(), from, { x: fm.pens[0].x, y: fm.pens[0].y }, { reachAdjacent: true, maxNodes: 200000 }).length > 0, `${f.id} can be walked to`);
    const same = g2.keeping.farms.find((x) => x.id === fm.id);
    assert.deepEqual([same.x, same.y], [fm.x, fm.y], `${f.id} stands in the same place every boot`);
  }
});

test('on the island map the game is played on (the Singapore layout) every farm stands in its region too, reachable from its MRT', () => {
  globalThis.localStorage = fakeStorage();
  const g = new Game({ layout: 'singapore' });
  g.start();
  assert.equal(g.keeping.farms.length, FARMS.length);
  for (const fm of g.keeping.farms) {
    const f = FARM_BY_ID[fm.id];
    for (const o of fm.pens) assert.equal(g.world.zoneAt(o.x, o.y)?.name, f.region, `${f.id} pen at ${o.x},${o.y}`);
    const st = g.world.station(f.station);
    const from = [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 2]].map(([dx, dy]) => ({ x: st.x + dx, y: st.y + dy })).find((p) => !g.world.isBlocked(p.x, p.y));
    assert.ok(findPath(g.pathCfg(), from, { x: fm.pens[0].x, y: fm.pens[0].y }, { reachAdjacent: true, maxNodes: 200000 }).length > 0, `${f.id} can be walked to`);
  }
});

// ---------------- Feeding and collecting ----------------

test('a pen: fed (two ticks), content on its own clock, then collected (three ticks) for what the animals give and XP', () => {
  const g = newGame();
  const said = listen(g);
  const p = farm(g, 'hens').pens[0];
  standBy(g, p);
  g.defaultObjectAction(p); step(g, 3);
  assert.equal(g.keeping.state(p), 'hungry');
  assert.ok(said.some((m) => m.includes('kampong feed')));
  g.inventory.add(FEED, 2);
  const xp0 = g.skills.xp.kampong_keeping;
  g.defaultObjectAction(p);
  step(g, FEED_TICKS - 1);
  assert.equal(g.keeping.state(p), 'hungry', 'feeding takes its ticks: no XP for tapping faster');
  assert.equal(g.skills.xp.kampong_keeping, xp0);
  step(g, 1);
  assert.equal(g.keeping.state(p), 'content');
  assert.equal(g.inventory.count(FEED), 1);
  assert.ok(g.skills.xp.kampong_keeping > xp0);
  const xp1 = g.skills.xp.kampong_keeping;
  g.defaultObjectAction(p); step(g, 3);
  assert.equal(g.skills.xp.kampong_keeping, xp1, 'a content pen only says how long');
  assert.ok(said.some((m) => m.includes('content')));
  assert.equal(p.readyTotal, Math.round(FARM_BY_ID.hens.cycle / 1.10));
  step(g, p.readyLeft - 1);
  assert.equal(g.keeping.state(p), 'content');
  step(g, 1);
  assert.equal(g.keeping.state(p), 'ready');
  const eggs0 = g.inventory.count('egg');
  g.defaultObjectAction(p);
  step(g, COLLECT_TICKS - 1);
  assert.equal(g.keeping.state(p), 'ready', 'collecting takes its ticks');
  step(g, 1);
  assert.equal(g.keeping.state(p), 'hungry');
  assert.ok(g.inventory.count('egg') - eggs0 >= 2, 'eggs from the hens');
  assert.ok(g.skills.xp.kampong_keeping > xp1);
});

test('a treat from the farm (their favourite crop) gives one more; the higher farms need their level', () => {
  const g = newGame();
  const said = listen(g);
  const p = farm(g, 'hens').pens[1];
  standBy(g, p);
  g.inventory.add('kangkong', 1); g.inventory.add(FEED, 1);
  assert.equal(g.keeping.feedFor(p), 'kangkong', 'a treat goes first');
  assert.ok(g.keeping.feed(p));
  assert.equal(g.inventory.count('kangkong'), 0); assert.equal(g.inventory.count(FEED), 1);
  p.readyLeft = 0;
  seedRandom(SEED);
  const e0 = g.inventory.count('egg');
  assert.ok(g.keeping.collect(p));
  assert.ok(g.inventory.count('egg') - e0 >= 3, 'two to four, and one more for the treat');
  const goats = farm(g, 'goats').pens[0];
  standBy(g, goats);
  setLevel(g, 'kampong_keeping', resourceLevel(30) - 1);
  g.defaultObjectAction(goats); step(g, 3);
  assert.equal(g.keeping.state(goats), 'hungry');
  assert.ok(said.some((m) => m.includes(`Kampong Keeping level of ${resourceLevel(30)}`)));
  setLevel(g, 'kampong_keeping', resourceLevel(30));
  g.defaultObjectAction(goats); step(g, 3);
  assert.equal(g.keeping.state(goats), 'content');
});

test('a bumper day: about one collection in 20 the animals give many times over, with XP for each', () => {
  const g = newGame();
  g.inventory.add(FEED, 1);
  const p = farm(g, 'hens').pens[0];
  g.keeping.feed(p); p.readyLeft = 0;
  NODE_JACKPOT.on = true;
  setJackpotRand(() => 0);
  try {
    const xp0 = g.skills.xp.kampong_keeping, e0 = g.inventory.count('egg');
    assert.ok(g.keeping.collect(p));
    assert.ok(g.inventory.count('egg') - e0 >= 2 + 20);
    assert.ok(g.skills.xp.kampong_keeping - xp0 >= g.skills.xpAtLevel('kampong_keeping', FARM_BY_ID.hens.collectXp, 'resource') * 22 * 0.99);
  } finally { setJackpotRand(Math.random); NODE_JACKPOT.on = false; }
});

test('auto gather tends the whole farm: collects from the ready pens and feeds the hungry ones, pen after pen', () => {
  const g = newGame();
  g.inventory.add(FEED, 50);
  noon(g);
  const fm = farm(g, 'hens');
  standBy(g, fm.pens[0]);
  g.toggleAutoGather(true);
  g.defaultObjectAction(fm.pens[0]);
  step(g, 60);
  assert.ok(fm.pens.every((o) => o.fed), 'every pen fed');
  assert.equal(g.autoGatherStatus(), 'Kampong Keeping');
  const e0 = g.inventory.count('egg');
  step(g, g.keeping.cycleTicks(FARM_BY_ID.hens));   // one cycle after the initial feeding window
  assert.ok(g.inventory.count('egg') - e0 >= 6 * 2, 'every pen collected once');
  assert.ok(fm.pens.every((o) => o.fed), 'and fed again');
});

// ---------------- The home's pens ----------------

test('home pens: built with Construction north of the plot; choose the animals for each (any your level allows)', () => {
  const g = newGame();
  g.inventory.add('coins', HOME_PRICE);
  assert.ok(g.home.buy());
  assert.equal(g.keeping.home.length, 0);
  const next = g.home.nextTier('yard');
  setLevel(g, 'construction', next.level);
  g.inventory.add('hammer', 1); g.inventory.add('coins', next.cost.coins);
  for (const [id, n] of Object.entries(next.cost.items)) g.inventory.add(id, n);
  assert.ok(g.home.upgrade('yard'));
  assert.equal(g.keeping.home.length, 2);
  const o = g.home.origin;
  for (const p of g.keeping.home) {
    assert.equal(p.objId, HOME_PEN);
    assert.ok(!(p.x >= o.x && p.x < o.x + HOME_W && p.y >= o.y && p.y < o.y + HOME_H), 'outside the plot');
  }
  const pen = g.keeping.home[0];
  assert.equal(g.keeping.farmOf(pen).id, 'hens', 'hens to start');
  assert.equal(g.keeping.choose(pen, 'goats'), false, 'goats need tier 30');
  setLevel(g, 'kampong_keeping', resourceLevel(45));
  assert.deepEqual(g.keeping.homeChoices().map((f) => f.id), ['hens', 'ducks', 'goats', 'koi']);
  assert.ok(g.keeping.choose(pen, 'koi'));
  // By hand, a hungry home pen asks which animals it keeps (the window).
  let asked = null;
  g.ui = new Proxy({}, { get: (t, k) => (k === 'openPenMenu' ? (obj, list) => { asked = list; } : () => {}) });
  standBy(g, pen);
  g.inventory.add(FEED, 2);
  g.defaultObjectAction(pen); step(g, 2);
  assert.ok(asked && asked.length === 4, 'the window lists the four');
  g.keeping.tend(pen, true); step(g, FEED_TICKS + 1);
  assert.equal(g.keeping.state(pen), 'content');
  pen.readyLeft = 0;
  assert.ok(g.keeping.collect(pen));
  assert.ok(g.inventory.count('koi') >= 2, 'the koi it chose');
  assert.equal(g.keeping.choose(pen, 'hens'), true, 'choose again while hungry');
});

// ---------------- What the animals feed ----------------

test('the animals feed Cooking, Crafting, Fletching and Hawkering, and Farmer Lim sells feed', () => {
  for (const id of ['half_boiled_eggs', 'salted_egg_chicken', 'goat_milk_pudding', 'milk_tea', 'buffalo_curd']) {
    const d = DISHES.find((x) => x.result === id);
    assert.ok(d && d.inputs.some((i) => FARMS.some((f) => f.produce === i.id)) && ITEMS[id].heal > 0, id);
  }
  for (const [id, from] of [['woollen_blanket', 'wool'], ['angora_shawl', 'angora_wool'], ['cloud_quilt', 'cloud_fleece']]) {
    assert.ok(CRAFT.some((r) => r.result === id && r.inputs.some((i) => i.id === from)), id);
  }
  assert.ok(FLETCH.some((r) => r.inputs.some(([id]) => id === 'feather')) && FARM_BY_ID.hens.extra.id === 'feather', 'the hens\' feathers go into arrows');
  assert.ok(SIGNATURE.some((r) => r.inputs.some(([id]) => id === 'egg')), 'and their eggs into hawker dishes');
  assert.ok(SHOPS.farming.stock.some((s) => s.id === FEED));
  assert.equal(recipesFor('kampong_keeping').length, FARMS.length);
  assert.ok(guideEntries('kampong_keeping').every((e) => e.objIds.length && e.xp > 0));
  assert.ok(!gatherSources().some((s) => s.skill === 'kampong_keeping'), 'no node rows: animals live on their own clock, as crops do');
});

test('the Life skills shortcut walks to the pen that needs you, with auto gather on', () => {
  const g = newGame();
  assert.match(lifeShortcutHint(g, 'kampong_keeping'), /No pen/);
  g.inventory.add(FEED, 10);
  assert.match(lifeShortcutHint(g, 'kampong_keeping'), /Feed/);
  assert.ok(startLifeSkill(g, 'kampong_keeping'));
  assert.ok(g.autoGather);
});

// ---------------- Saves ----------------

test('an old save loads with Kampong Keeping at level 1 and every pen unfed; a new one keeps its fed pens and its home pens\' animals', () => {
  const g = newGame();
  setLevel(g, 'kampong_keeping', 40);
  assert.ok(saveGame(g));
  const raw = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  delete raw.skills.kampong_keeping; delete raw.keeping;
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g2 = new Game(); g2.start();
  assert.ok(loadGame(g2));
  assert.equal(g2.skills.level('kampong_keeping'), 1);
  assert.ok(g2.keeping.pens.every((o) => !o.fed));
  setLevel(g2, 'kampong_keeping', resourceLevel(77));
  g2.inventory.add('coins', HOME_PRICE + 3000); g2.home.buy();
  setLevel(g2, 'construction', resourceLevel(12)); g2.inventory.add('hammer', 1); g2.inventory.add('plank', 16); g2.inventory.add('bronze_nails', 24);
  assert.ok(g2.home.upgrade('yard'));
  g2.inventory.add(FEED, 10);
  const [a, b] = farm(g2, 'goats').pens;
  g2.keeping.feed(a); g2.keeping.feed(b); b.readyLeft = 0; a.readyLeft = 33;
  assert.ok(g2.keeping.choose(g2.keeping.home[0], 'cows'));
  g2.keeping.feed(g2.keeping.home[1]);
  assert.ok(saveGame(g2));
  const g3 = new Game(); g3.start();
  assert.ok(loadGame(g3));
  assert.equal(g3.skills.level('kampong_keeping'), resourceLevel(77));
  assert.equal(g3.keeping.home.length, 2);
  const [a3, b3] = farm(g3, 'goats').pens;
  assert.equal(g3.keeping.state(a3), 'content'); assert.equal(a3.readyLeft, 33);
  assert.equal(g3.keeping.state(b3), 'ready');
  assert.equal(g3.keeping.home[0].animal, 'cows');
  assert.equal(g3.keeping.state(g3.keeping.home[1]), 'content');
});

// ---------------- XP parity ----------------
// XP an hour from auto gather, XP pinned at `lvl`, the best tool for the
// level, an endless bag (as tests/archaeology.test.mjs times them; the extras,
// golden hours to whole seams and bumper days, are off: tests/seed.mjs).
// Kampong Keeping is timed as an honest hour of play the way Farming and
// Beekeeping are: auto gather tending one farm's six pens, mostly waiting for
// the animals, for long enough to collect from every pen many times.
const TOOLS = { woodcutting: 'axe', mining: 'pickaxe' };
function rate(skill, id, lvl, ticks, seed) {
  seedRandom(seed);
  const g = newGame();
  setLevel(g, skill, lvl);
  const tier = TOOL_TIERS.reduce((b, t, i) => (t.level <= lvl ? i : b), 0);
  g.inventory.add(toolId(TOOLS[skill], tier), 1);
  noon(g);
  const all = g.world.objects.filter((o) => o.objId === id);
  const near = (o) => all.filter((p) => chebyshev(p.x, p.y, o.x, o.y) <= 15).length;
  const start = all.reduce((a, b) => (near(b) > near(a) ? b : a));
  const [dx, dy] = [...ADJ, [1, 1], [-1, 1], [1, -1], [-1, -1]].find(([ax, ay]) => !g.world.isBlocked(start.x + ax, start.y + ay) && !g.world.objectAt(start.x + ax, start.y + ay));
  g.player.x = g.player.tx = start.x + dx; g.player.y = g.player.ty = start.y + dy;
  g.toggleAutoGather(true);
  g.defaultObjectAction(start);
  const base = g.skills.xp[skill];
  let gain = 0;
  for (let i = 0; i < ticks; i++) {
    g.update(600); noon(g);
    gain += g.skills.xp[skill] - base; g.skills.xp[skill] = base;
    for (let k = 0; k < g.inventory.size; k++) { const s = g.inventory.slotAt(k); if (s && !ITEMS[s.id]?.tool) g.inventory.removeAt(k, s.qty); }
  }
  return gain * 6000 / ticks;
}
function keepRate(id, lvl, ticks, seed) {
  seedRandom(seed);
  const g = newGame();
  setLevel(g, 'kampong_keeping', lvl);
  noon(g);
  const p = farm(g, id).pens[0];
  standBy(g, p);
  g.toggleAutoGather(true);
  g.defaultObjectAction(p);
  const base = g.skills.xp.kampong_keeping;
  let gain = 0;
  for (let i = 0; i < ticks; i++) {
    if (g.inventory.count(FEED) < 10) g.inventory.add(FEED, 100);   // an endless sack of feed (no treats)
    g.update(600); noon(g);
    gain += g.skills.xp.kampong_keeping - base; g.skills.xp.kampong_keeping = base;
    for (let k = 0; k < g.inventory.size; k++) { const s = g.inventory.slotAt(k); if (s && !ITEMS[s.id]?.tool && s.id !== FEED) g.inventory.removeAt(k, s.qty); }
  }
  return gain * 6000 / ticks;
}
const BEST = [
  { lvl: resourceLevel(30), mining: 'coal_rock', woodcutting: 'willow', keep: 'goats' },
  { lvl: resourceLevel(99), mining: 'runite_rock', woodcutting: 'magic_tree', keep: 'cows' },
  { lvl: resourceLevel(200), mining: 'fallen_star', woodcutting: 'starfall_banyan', keep: 'argus' },
  { lvl: resourceLevel(500), mining: 'eternal_lode', woodcutting: 'keramat_tree', keep: 'qilin' },
];

test('a farm pays about what Mining and Woodcutting do an hour, at tiers 30, 99, 200 and 500', BALANCE, () => {
  // Each farm was fitted at its own level to about 1.2x the best rock and tree
  // there (kampongkeeping.js), as Farming's crops are held a little above them
  // for having fewer extras. Measured with these runs the ratio came out 1.19,
  // 1.15, 1.20 and 1.15 at levels 30, 99, 200 and 500.
  for (const b of BEST) {
    const two = (s) => (rate(s, b[s], b.lvl, 800, SEED) + rate(s, b[s], b.lvl, 800, SEED + 7919)) / 2;
    const mining = two('mining'), wood = two('woodcutting');
    const keep = keepRate(b.keep, b.lvl, 2400, SEED);
    const x = keep / ((mining + wood) / 2);
    assert.ok(x >= 1 && x <= 1.45, `level ${b.lvl}: a farm is ${x.toFixed(2)}x their average (mining ${Math.round(mining / 1e3)}k, woodcutting ${Math.round(wood / 1e3)}k, farm ${Math.round(keep / 1e3)}k)`);
  }
});

test('each farm pays more an hour than the one before it, at its own level', () => {
  let prev = 0;
  for (const f of FARMS) {
    const r = keepRate(f.id, f.level, 1500, SEED);
    assert.ok(r > prev, `${f.id}: ${Math.round(r)} an hour against ${Math.round(prev)} at the farm before it`);
    prev = r;
  }
  for (const tier of [30, 300]) {
    const required = resourceLevel(tier);
    assert.equal(produceExtraChance(required, required), 0);
    assert.ok(Math.abs(produceExtraChance(resourceLevel(tier + 25), required) - 0.25) < 1e-9);
    assert.equal(produceExtraChance(RESOURCE_LEVEL_CAP, required), 1);
  }
});
