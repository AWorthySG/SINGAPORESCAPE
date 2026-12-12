// Beekeeping (src/data/beekeeping.js, src/game/beekeeping.js): the apiaries
// and where they stand, stocking and harvesting a hive at a paced few ticks,
// the bees' own clock, the home hives and their flowers, pollination for
// Farming, the honey flow, what other skills make from the hive, auto gather,
// the shortcuts and guide, saves, and XP an hour in step with Mining,
// Woodcutting and Fishing.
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
import { CONSTRUCT } from '../src/data/construction.js';
import { POTIONS, CROPS } from '../src/data/trades.js';
import { APIARIES, APIARY_BY_ID, HIVES_PER_APIARY, HOME_HIVE, STOCK_TICKS, HARVEST_TICKS, POLLEN_RANGE, pollinationChance, honeyExtraChance } from '../src/data/beekeeping.js';
import { NODE_JACKPOT, setJackpotRand } from '../src/game/jackpot.js';
import { LIFE_PERKS } from '../src/game/lifeperks.js';
import { SKILL_PETS } from '../src/game/pets.js';
import { PET_ART } from '../src/render/petsprite.js';
import { itemArtSrc } from '../src/render/icons.js';
import { gatherSources, recipesFor, guideEntries, GATHER_SKILLS, SKILL_GUIDES } from '../src/game/skillguide.js';
import { LIFE_SHORTCUTS, lifeShortcutHint, startLifeSkill } from '../src/game/quickbar.js';
import { xpRate } from '../src/game/xprate.js';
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
const kit = (g) => { g.inventory.add('hive_frame', 50); if (!g.hasTool('smoker')) g.inventory.add('bee_smoker', 1); };

// ---------------- The skill and its apiaries ----------------

test('Beekeeping is a gathering life skill with its unlocks, golden hours, perk, pet and guide', () => {
  assert.equal(SKILL_BY_ID.beekeeping.group, 'gathering');
  assert.deepEqual(SKILL_UNLOCKS.beekeeping.map((u) => u.level), [10, 25, 50, 75, 99]);
  assert.ok(SKILL_UNLOCKS.beekeeping.some((u) => u.teleport));
  assert.ok(SKILL_HOURS.beekeeping);
  assert.ok(LIFE_PERKS.beekeeping);
  assert.ok(SKILL_PETS.beekeeping && PET_ART.has('pet_beekeeping'), 'its pet has its own picture');
  assert.ok(GATHER_SKILLS.includes('beekeeping') && SKILL_GUIDES.beekeeping.where.length === APIARIES.length + 1);
  assert.ok(LIFE_SHORTCUTS.includes('beekeeping'));
  // Twelve apiaries up to tier 300, each paying more an hour than the one before.
  assert.equal(APIARIES.length, 12);
  for (let i = 1; i < APIARIES.length; i++) assert.ok(APIARIES[i].level > APIARIES[i - 1].level && APIARIES[i].fill >= APIARIES[i - 1].fill);
  assert.equal(APIARIES.at(-1).level, resourceLevel(300));
  // Every honey and every new item has a sticker of its own.
  for (const a of APIARIES) assert.ok(ITEMS[a.honey] && OBJECTS[a.hive]?.type === 'hive', a.id);
  for (const id of [...APIARIES.map((a) => a.honey), 'beeswax', 'propolis', 'royal_jelly', 'hive_frame', 'bee_smoker', 'beeswax_candle',
    'honey_kaya_toast', 'honey_ginger_tea', 'honey_glazed_chicken', 'tualang_honey_cake', 'propolis_salve', 'royal_jelly_tonic']) {
    assert.equal(itemArtSrc(id), `assets/icons/item-${id}.webp`, id);
  }
});

test('each apiary stands in its region, six hives with room round them, reachable from its MRT, the same every boot', () => {
  const g = newGame(), g2 = newGame();
  assert.equal(g.bees.apiaries.length, APIARIES.length);
  for (const ap of g.bees.apiaries) {
    const a = APIARY_BY_ID[ap.id];
    assert.equal(ap.hives.length, HIVES_PER_APIARY);
    for (const o of ap.hives) {
      assert.equal(o.objId, a.hive);
      // (The kampong apiary stands just past the Kampong Glam allotment, on ground no region claims.)
      assert.ok([a.region, a.offset.spot ? undefined : a.region].includes(g.world.zoneAt(o.x, o.y)?.name), `${a.id} hive at ${o.x},${o.y} is in ${a.region}`);
      assert.ok(ADJ.some(([dx, dy]) => !g.world.isBlocked(o.x + dx, o.y + dy)), 'room to stand by it');
    }
    const st = g.world.station(a.station);
    const from = [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 2]].map(([dx, dy]) => ({ x: st.x + dx, y: st.y + dy })).find((p) => !g.world.isBlocked(p.x, p.y));
    assert.ok(findPath(g.pathCfg(), from, { x: ap.hives[0].x, y: ap.hives[0].y }, { reachAdjacent: true, maxNodes: 200000 }).length > 0, `${a.id} can be walked to`);
    const same = g2.bees.apiaries.find((x) => x.id === ap.id);
    assert.deepEqual([same.x, same.y], [ap.x, ap.y], `${a.id} stands in the same place every boot`);
  }
});

test('on the island map the game is played on (the Singapore layout) every apiary stands in its region too, reachable from its MRT', () => {
  globalThis.localStorage = fakeStorage();
  const g = new Game({ layout: 'singapore' });
  g.start();
  assert.equal(g.bees.apiaries.length, APIARIES.length);
  for (const ap of g.bees.apiaries) {
    const a = APIARY_BY_ID[ap.id];
    for (const o of ap.hives) assert.equal(g.world.zoneAt(o.x, o.y)?.name, a.region, `${a.id} hive at ${o.x},${o.y}`);
    const st = g.world.station(a.station);
    const from = [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 2]].map(([dx, dy]) => ({ x: st.x + dx, y: st.y + dy })).find((p) => !g.world.isBlocked(p.x, p.y));
    assert.ok(findPath(g.pathCfg(), from, { x: ap.hives[0].x, y: ap.hives[0].y }, { reachAdjacent: true, maxNodes: 200000 }).length > 0, `${a.id} can be walked to`);
  }
});

// ---------------- Stocking and harvesting ----------------

test('a hive: stocked with a frame (two ticks), filled on its own clock, harvested with a smoker (three ticks) for honey, wax and XP', () => {
  const g = newGame();
  const said = listen(g);
  const h = g.bees.apiaries.find((a) => a.id === 'kampong').hives[0];
  standBy(g, h);
  // No frame: nothing happens.
  g.defaultObjectAction(h); step(g, 3);
  assert.equal(g.bees.state(h), 'empty');
  assert.ok(said.some((m) => m.includes('hive frame')));
  g.inventory.add('hive_frame', 2);
  const xp0 = g.skills.xp.beekeeping;
  g.defaultObjectAction(h);
  step(g, STOCK_TICKS - 1);
  assert.equal(g.bees.state(h), 'empty', 'stocking takes its ticks: no XP for tapping faster');
  assert.equal(g.skills.xp.beekeeping, xp0);
  step(g, 1);
  assert.equal(g.bees.state(h), 'filling');
  assert.equal(g.inventory.count('hive_frame'), 1);
  assert.ok(g.skills.xp.beekeeping > xp0, 'stocking pays XP');
  // Tapping again while it fills only says how far it has come.
  const xp1 = g.skills.xp.beekeeping;
  g.defaultObjectAction(h); step(g, 3);
  assert.equal(g.skills.xp.beekeeping, xp1);
  assert.ok(said.some((m) => m.includes('busy filling')));
  assert.equal(h.fillTotal, Math.round(APIARY_BY_ID.kampong.fill / 1.10));
  step(g, h.fillLeft - 1);
  assert.equal(g.bees.state(h), 'filling');
  step(g, 1);
  assert.equal(g.bees.state(h), 'full');
  // Full, but no smoker: the bees aren't disturbed.
  g.defaultObjectAction(h); step(g, 4);
  assert.equal(g.bees.state(h), 'full');
  assert.ok(said.some((m) => m.includes('bee smoker')));
  g.inventory.add('bee_smoker', 1);
  g.defaultObjectAction(h);
  step(g, HARVEST_TICKS - 1);
  assert.equal(g.bees.state(h), 'full', 'harvesting takes its ticks');
  step(g, 1);
  assert.equal(g.bees.state(h), 'empty');
  assert.ok(g.inventory.count('wildflower_honey') >= 2 && g.inventory.count('beeswax') >= 1);
  assert.ok(g.skills.xp.beekeeping > xp1);
});

test('the higher apiaries need their level, and say so', () => {
  const g = newGame();
  const said = listen(g);
  kit(g);
  const h = g.bees.apiaries.find((a) => a.id === 'ubin').hives[0];
  standBy(g, h);
  setLevel(g, 'beekeeping', resourceLevel(45) - 1);
  g.defaultObjectAction(h); step(g, 3);
  assert.equal(g.bees.state(h), 'empty');
  assert.ok(said.some((m) => m.includes(`Beekeeping level of ${resourceLevel(45)}`)));
  setLevel(g, 'beekeeping', resourceLevel(45));
  g.defaultObjectAction(h); step(g, 3);
  assert.equal(g.bees.state(h), 'filling');
});

test('a honey flow: about one harvest in 20 the frame gives its honey many times over, with XP for each jar', () => {
  const g = newGame();
  kit(g);
  const h = g.bees.apiaries[0].hives[0];
  standBy(g, h);
  g.bees.stock(h); h.fillLeft = 0;
  NODE_JACKPOT.on = true;
  setJackpotRand(() => 0);   // the flow, and the smallest stock
  try {
    const xp0 = g.skills.xp.beekeeping;
    assert.ok(g.bees.harvest(h));
    assert.ok(g.inventory.count('wildflower_honey') >= 2 + 2 * 10, 'ten times the jars again');
    assert.ok(g.skills.xp.beekeeping - xp0 >= g.skills.xpAtLevel('beekeeping', APIARY_BY_ID.kampong.harvestXp, 'resource') * 22 * 0.99);
  } finally { setJackpotRand(Math.random); NODE_JACKPOT.on = false; }
});

test('auto gather tends the whole apiary: harvests the full hives and stocks the empty ones, hive after hive', () => {
  const g = newGame();
  kit(g);
  noon(g);
  const ap = g.bees.apiaries[0];
  standBy(g, ap.hives[0]);
  g.toggleAutoGather(true);
  g.defaultObjectAction(ap.hives[0]);
  step(g, 60);
  assert.ok(ap.hives.every((o) => o.frame), 'every hive stocked');
  assert.equal(g.autoGatherStatus(), 'Beekeeping');
  step(g, g.bees.fillTicks(APIARY_BY_ID.kampong));   // one filling cycle after the initial stocking window
  assert.ok(g.inventory.count('wildflower_honey') >= 6 * 2, 'every hive harvested once');
  assert.ok(ap.hives.every((o) => o.frame), 'and stocked again');
});

// ---------------- The home's hives, flowers and pollination ----------------

test('home hives: built with Construction south of the plot, making the honey of the flowers nearby', () => {
  const g = newGame();
  g.inventory.add('coins', HOME_PRICE);
  assert.ok(g.home.buy());
  assert.equal(g.bees.home.length, 0, 'no hives until the apiary is built');
  const next = g.home.nextTier('apiary');
  setLevel(g, 'construction', next.level);
  g.inventory.add('hammer', 1); g.inventory.add('coins', next.cost.coins);
  for (const [id, n] of Object.entries(next.cost.items)) g.inventory.add(id, n);
  assert.ok(g.home.upgrade('apiary'));
  assert.equal(g.bees.home.length, 2);
  const o = g.home.origin;
  for (const h of g.bees.home) {
    assert.equal(h.objId, HOME_HIVE);
    assert.ok(!(h.x >= o.x && h.x < o.x + HOME_W && h.y >= o.y && h.y < o.y + HOME_H), 'outside the plot');
  }
  // Nothing in flower: wildflower honey. Butterfly pea in a home patch, and the
  // level for it: butterfly pea honey. Not yet the level: still wildflower.
  const hive = g.bees.home[0];
  assert.equal(g.bees.honeyFor(hive).id, 'kampong');
  const patch = g.world.objects.find((p) => p.def.type === 'farm' && p.home);
  assert.ok(chebyshev(patch.x, patch.y, hive.x, hive.y) <= 8, 'the home patches are in reach of its bees');
  patch.crop = 'butterfly_pea'; patch.growLeft = 100;
  setLevel(g, 'beekeeping', resourceLevel(60) - 1);
  assert.equal(g.bees.honeyFor(hive).id, 'kampong');
  setLevel(g, 'beekeeping', resourceLevel(60));
  assert.equal(g.bees.honeyFor(hive).honey, 'butterfly_pea_honey');
  kit(g); standBy(g, hive);
  assert.ok(g.bees.stock(hive));
  hive.fillLeft = 0;
  assert.ok(g.bees.harvest(hive));
  assert.ok(g.inventory.count('butterfly_pea_honey') >= 2);
});

test('pollination: a crop harvested near a working hive is likelier to give one more, bounded', () => {
  assert.ok(Math.abs(pollinationChance(1) - 0.1) < 1e-9);
  assert.ok(Math.abs(pollinationChance(99) - 0.35) < 1e-9);
  assert.ok(pollinationChance(9999) <= 0.5 + 1e-9 && pollinationChance(9999) > 0.45);
  const g = newGame();
  setLevel(g, 'beekeeping', 99);
  // The Kranji apiary stands among the Kranji farm patches.
  const ap = g.bees.apiaries.find((a) => a.id === 'kranji');
  const patch = g.world.objects.filter((p) => p.def.type === 'farm').find((p) => ap.hives.some((h) => chebyshev(p.x, p.y, h.x, h.y) <= POLLEN_RANGE));
  assert.ok(patch, 'a farm patch within reach of the Kranji bees');
  let idle = 0, busy = 0;
  for (let i = 0; i < 400; i++) idle += g.bees.pollinated(patch);
  assert.equal(idle, 0, 'empty hives pollinate nothing');
  ap.hives[0].frame = true; ap.hives[0].fillLeft = 50;
  for (let i = 0; i < 4000; i++) busy += g.bees.pollinated(patch);
  assert.ok(Math.abs(busy / 4000 - 0.35) < 0.04, `about 35% at level 99 (${busy / 4000})`);
  // And harvestPatch adds it: over many harvests the hive's crops come out ahead.
  const harvests = (on) => {
    seedRandom(SEED);
    ap.hives[0].frame = on;
    let n = 0;
    for (let i = 0; i < 300; i++) { patch.crop = 'chilli'; patch.growLeft = 0; const c0 = g.inventory.count('chilli'); g.harvestPatch(patch); n += g.inventory.count('chilli') - c0; }
    return n;
  };
  const without = harvests(false), withBees = harvests(true);
  assert.ok(withBees > without + 60, `${withBees} crops with the bees vs ${without} without`);
});

// ---------------- What the hive feeds ----------------

test('the hive feeds Cooking, Crafting, Construction and Herblore, and Farmer Lim sells frames and smokers', () => {
  for (const id of ['honey_kaya_toast', 'honey_ginger_tea', 'honey_glazed_chicken', 'tualang_honey_cake']) {
    const d = DISHES.find((x) => x.result === id);
    assert.ok(d && d.inputs.some((i) => ITEMS[i.id]?.tags?.includes('honey')) && ITEMS[id].heal > 0, id);
  }
  assert.ok(CRAFT.some((r) => r.result === 'beeswax_candle' && r.inputs.some((i) => i.id === 'beeswax')));
  assert.ok(CONSTRUCT.some((r) => r.result === 'hive_frame' && r.at.includes('build') && r.inputs.some(([id]) => id === 'beeswax')));
  assert.ok(POTIONS.propolis_salve.inputs.some(([id]) => id === 'propolis') && POTIONS.royal_jelly_tonic.inputs.some(([id]) => id === 'royal_jelly'));
  assert.ok(POTIONS.royal_jelly_tonic.inputs.some(([id]) => CROPS.some((c) => c[0] === id)), 'the tonic takes a farmed crop');
  const stock = SHOPS.farming.stock.map((s) => s.id);
  assert.ok(stock.includes('hive_frame') && stock.includes('bee_smoker'));
  // The guide lists every honey, where it is made and its XP.
  assert.equal(recipesFor('beekeeping').length, APIARIES.length);
  assert.ok(guideEntries('beekeeping').every((e) => e.objIds.length && e.xp > 0));
  assert.ok(!gatherSources().some((s) => s.skill === 'beekeeping'), 'no node rows: hives fill on their own clock, as crops do');
  // A brewed tonic boosts a fight like any other brew.
  const g = newGame();
  setLevel(g, 'herblore', 70);
  g.inventory.add('royal_jelly_tonic', 1);
  g.drinkPotion(g.inventory.slots.findIndex((s) => s?.id === 'royal_jelly_tonic'));
  assert.ok(g.potions.royal_jelly_tonic > 0);
});

test('the Life skills shortcut walks to the hive that needs you, with auto gather on', () => {
  const g = newGame();
  assert.match(lifeShortcutHint(g, 'beekeeping'), /No hive/);
  kit(g);
  assert.match(lifeShortcutHint(g, 'beekeeping'), /Stock a hive/);
  assert.ok(startLifeSkill(g, 'beekeeping'));
  assert.ok(g.autoGather);
});

// ---------------- Saves ----------------

test('an old save loads with Beekeeping at level 1 and every hive empty; a new one keeps its stocked hives and home hives', () => {
  const g = newGame();
  setLevel(g, 'beekeeping', 40);
  assert.ok(saveGame(g));
  const raw = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  delete raw.skills.beekeeping; delete raw.bees;
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g2 = new Game(); g2.start();
  assert.ok(loadGame(g2));
  assert.equal(g2.skills.level('beekeeping'), 1);
  assert.ok(g2.bees.hives.every((o) => !o.frame));
  // Round trip: a filling wild hive, a full one, and a stocked home hive.
  setLevel(g2, 'beekeeping', resourceLevel(77));
  g2.inventory.add('coins', HOME_PRICE + 2000); g2.home.buy();
  setLevel(g2, 'construction', resourceLevel(8)); g2.inventory.add('hammer', 1); g2.inventory.add('plank', 10); g2.inventory.add('bronze_nails', 20);
  assert.ok(g2.home.upgrade('apiary'));
  kit(g2);
  const [a, b] = g2.bees.apiaries[2].hives;
  g2.bees.stock(a); g2.bees.stock(b); b.fillLeft = 0;
  g2.bees.stock(g2.bees.home[1]);
  a.fillLeft = 33;
  assert.ok(saveGame(g2));
  const g3 = new Game(); g3.start();
  assert.ok(loadGame(g3));
  assert.equal(g3.skills.level('beekeeping'), resourceLevel(77));
  assert.equal(g3.bees.home.length, 2);
  const [a3, b3] = g3.bees.apiaries[2].hives;
  assert.equal(g3.bees.state(a3), 'filling'); assert.equal(a3.fillLeft, 33);
  assert.equal(g3.bees.state(b3), 'full');
  assert.equal(g3.bees.state(g3.bees.home[1]), 'filling');
  assert.equal(g3.bees.state(g3.bees.home[0]), 'empty');
});

// ---------------- XP parity ----------------
// XP an hour from auto gather, XP pinned at `lvl`, the best tool for the
// level, an endless bag (as tests/archaeology.test.mjs times them; the extras,
// golden hours to whole seams and honey flows, are off: tests/seed.mjs).
// Beekeeping is timed as an honest hour of play the way Farming is
// (tests/fishing-balance.test.mjs): auto gather tending one apiary's six hives,
// mostly waiting for the bees, for long enough to harvest every hive many times.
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
function beeRate(id, lvl, ticks, seed) {
  seedRandom(seed);
  const g = newGame();
  setLevel(g, 'beekeeping', lvl);
  g.inventory.add('bee_smoker', 1);
  noon(g);
  const h = g.bees.apiaries.find((a) => a.id === id).hives[0];
  standBy(g, h);
  g.toggleAutoGather(true);
  g.defaultObjectAction(h);
  const base = g.skills.xp.beekeeping;
  let gain = 0;
  for (let i = 0; i < ticks; i++) {
    if (g.inventory.count('hive_frame') < 10) g.inventory.add('hive_frame', 100);   // an endless supply of frames
    g.update(600); noon(g);
    gain += g.skills.xp.beekeeping - base; g.skills.xp.beekeeping = base;
    for (let k = 0; k < g.inventory.size; k++) { const s = g.inventory.slotAt(k); if (s && !ITEMS[s.id]?.tool && s.id !== 'hive_frame') g.inventory.removeAt(k, s.qty); }
  }
  return gain * 6000 / ticks;
}
const BEST = [
  { lvl: resourceLevel(30), mining: 'coal_rock', woodcutting: 'willow', bees: 'macritchie' },
  { lvl: resourceLevel(99), mining: 'runite_rock', woodcutting: 'magic_tree', bees: 'gardens' },
  { lvl: resourceLevel(200), mining: 'fallen_star', woodcutting: 'starfall_banyan', bees: 'celestial' },
  { lvl: resourceLevel(500), mining: 'eternal_lode', woodcutting: 'keramat_tree', bees: 'temasek' },
];

test('an apiary pays about what Mining and Woodcutting do an hour, at tiers 30, 99, 200 and 500', BALANCE, () => {
  // Each apiary was fitted at its own level to about 1.2x the best rock and
  // tree there (beekeeping.js), as Farming's crops are held a little above
  // them for having fewer extras. Measured with these runs the ratio came out
  // 1.14, 1.11, 1.22 and 1.26 at levels 30, 99, 200 and 500 (Fishing pays about
  // 1.25x the others: tests/fishing-balance.test.mjs).
  for (const b of BEST) {
    const two = (s) => (rate(s, b[s], b.lvl, 800, SEED) + rate(s, b[s], b.lvl, 800, SEED + 7919)) / 2;
    const mining = two('mining'), wood = two('woodcutting');
    const bees = beeRate(b.bees, b.lvl, 2400, SEED);
    const x = bees / ((mining + wood) / 2);
    assert.ok(x >= 1 && x <= 1.45, `level ${b.lvl}: an apiary is ${x.toFixed(2)}x their average (mining ${Math.round(mining / 1e3)}k, woodcutting ${Math.round(wood / 1e3)}k, bees ${Math.round(bees / 1e3)}k)`);
  }
});

test('each apiary pays more an hour than the one before it, at its own level', () => {
  let prev = 0;
  for (const a of APIARIES) {
    const r = beeRate(a.id, a.level, 1500, SEED);
    assert.ok(r > prev, `${a.id}: ${Math.round(r)} an hour against ${Math.round(prev)} at the apiary before it`);
    prev = r;
  }
  // The extra jar grows as you out-level an apiary, as Farming's green fingers.
  for (const tier of [30, 300]) {
    const required = resourceLevel(tier);
    assert.equal(honeyExtraChance(required, required), 0);
    assert.ok(Math.abs(honeyExtraChance(resourceLevel(tier + 25), required) - 0.25) < 1e-9);
    assert.equal(honeyExtraChance(RESOURCE_LEVEL_CAP, required), 1);
  }
});
