// Endgame Hunter, Farming and Herblore (tiers 100-300): six new hunting
// grounds and their catches, six new crops whose seeds the farm shop sells
// (with more patches in Gardens by the Bay and the Shadow Rift), and six
// brews made from a crop, a catch and an ash, whose boosts feed the real
// combat code (and the phoenix elixir saves you once from death).
import { SEED, seedRandom } from './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game, GATHER_SPEED } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { NPCS } from '../src/data/npcs.js';
import { reachableFrom, spawnDanger } from '../src/data/gatheringLayout.js';
import { HUNT, CROPS, POTIONS, cropFor, greenFingersChance } from '../src/data/trades.js';
import { SHOPS } from '../src/data/shops.js';
import { xpForLevel, pastCapXpMult } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { XP_RATE, LIFE_XP_BOOST, RESOURCE_XP_MULT } from '../src/config.js';
import { chebyshev } from '../src/core/utils.js';
import { findPath } from '../src/engine/pathfinding.js';
import { guideEntries } from '../src/game/skillguide.js';
import { materialKind } from '../src/game/materials.js';
import { itemIconSVG } from '../src/render/icons.js';
import { worldArt } from '../src/render/sprites.js';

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
const step = (g, n) => { for (let i = 0; i < n; i++) g.update(600); };
const night = (g) => { g.playMs = 0; };   // midnight
const noon = (g) => { g.playMs = 0.5 * 10 * 60 * 1000; };   // high noon
const ADJ = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
function standBy(g, obj) {
  for (const [dx, dy] of ADJ) {
    const x = obj.x + dx, y = obj.y + dy;
    if (!g.world.isBlocked(x, y) && !g.world.objectAt(x, y)) { g.player.x = g.player.tx = x; g.player.y = g.player.ty = y; return; }
  }
  throw new Error(`no room beside ${obj.objId}`);
}
function listen(g) {
  const said = [];
  const msg = g.msg.bind(g);
  g.msg = (m, c) => { said.push(m); return msg(m, c); };
  return said;
}
const inZone = (g, o, name) => {
  const z = g.world.zones.find((zz) => zz.name === name);
  return o.x >= z.x0 && o.x <= z.x1 && o.y >= z.y0 && o.y <= z.y1;
};
const reachable = (g, objs) => {
  const mrt = g.world.objects.filter((o) => o.objId === 'mrt_station')
    .reduce((a, b) => (chebyshev(b.x, b.y, objs[0].x, objs[0].y) < chebyshev(a.x, a.y, objs[0].x, objs[0].y) ? b : a));
  const from = [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 2]].map(([dx, dy]) => ({ x: mrt.x + dx, y: mrt.y + dy })).find((p) => !g.world.isBlocked(p.x, p.y));
  // (Pulau Hantu's nearest station is across the channel: a long walk round, hence the big search.)
  return objs.every((o) => findPath(g.pathCfg(), from, { x: o.x, y: o.y }, { reachAdjacent: true, maxNodes: 200000 }).length > 0);
};

// Tier: hunting ground, catch, region; crop; brew and the ash it takes.
const TIERS = [
  { lvl: 100, trap: 'pangolin_burrow', catch: 'pangolin_scales', zone: 'Pulau Ubin', crop: 'torch_ginger', brew: 'super_might_potion', ash: 'fine_ash' },
  { lvl: 130, trap: 'colugo_trap', catch: 'colugo_fur', zone: 'Mandai Rainforest', crop: 'black_nutmeg', brew: 'super_haste_potion', ash: 'fine_ash' },
  { lvl: 160, trap: 'tiger_trail', catch: 'tiger_whisker', zone: 'Mandai Rainforest', crop: 'golden_durian', brew: 'tigers_focus', ash: 'ember_ash' },
  { lvl: 200, trap: 'garuda_nest', catch: 'garuda_plume', zone: 'The Celestial Peaks', crop: 'starbloom', brew: 'garuda_draught', ash: 'star_ash' },
  { lvl: 250, trap: 'naga_track', catch: 'naga_scale', zone: 'Pulau Hantu', crop: 'moon_orchid', brew: 'naga_elixir', ash: 'ghost_ash' },
  { lvl: 300, trap: 'phoenix_roost', catch: 'phoenix_ember', zone: 'The Shadow Rift', crop: 'eternal_lotus', brew: 'phoenix_elixir', ash: 'eternal_ash' },
].map((t) => ({ ...t, lvl: resourceLevel(t.lvl) }));
const OLD_TRAPS = Object.keys(HUNT).filter((id) => HUNT[id].level < TIERS[0].lvl || ['hornbill_nest', 'qilin_trail'].includes(id));

test('crocodile traps add safe shore approaches and preserve the original work sites', () => {
  const layouts = [
    { layout: 'singapore', count: 10, preserved: [[221, 87], [256, 119], [630, 152], [668, 165], [484, 198]] },
    { layout: 'legacy', count: 8, preserved: [[13, 158], [48, 190], [430, 62], [470, 75], [510, 230]] },
  ];
  for (const { layout, count, preserved } of layouts) {
    const { world } = new Game({ layout });
    const { width, mapHeight } = world;
    const danger = spawnDanger(width, mapHeight, world.npcSpawns);
    const origins = [world.spawnPoint, ...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
    const reach = reachableFrom(width, mapHeight, origins, i => !danger[i] && !world.baseBlocked[i]);
    const traps = world.objects.filter(o => o.objId === 'crocodile_trap');
    assert.equal(traps.length, count, layout);
    assert.deepEqual(traps.slice(0, preserved.length).map(({ x, y }) => [x, y]), preserved);
    for (const { x, y } of traps.slice(preserved.length)) {
      assert.ok(reach[world.idx(x, y)], `a safe route reaches ${layout} trap ${x},${y}`);
      assert.ok(ADJ.slice(0, 4).filter(([dx, dy]) => reach[world.idx(x + dx, y + dy)]
        && !world.objectAt(x + dx, y + dy) && world.stepOk(x + dx, y + dy, x, y)).length >= 2);
    }
  }
});

test('endgame hunting grounds: five traps each in their region, reachable, clear of the older traps', () => {
  const g = newGame();
  for (const t of TIERS) {
    const def = OBJECTS[t.trap];
    assert.equal(def.type, 'hunt'); assert.equal(def.level, t.lvl); assert.equal(def.gives[0].id, t.catch);
    assert.ok(ITEMS[t.catch], `${t.catch} exists`);
    const traps = g.world.objects.filter((o) => o.objId === t.trap);
    assert.equal(traps.length, 5, `${t.trap}: ${traps.length} placed`);
    for (const o of traps) assert.ok(inZone(g, o, t.zone), `${t.trap} at ${o.x},${o.y} is in ${t.zone}`);
    assert.ok(traps.every((o) => chebyshev(o.x, o.y, traps[0].x, traps[0].y) <= 8), `${t.trap}s lie together`);
    assert.ok(reachable(g, traps), `${t.trap}s can be walked to`);
    // Auto gather looks 30 tiles round for the next trap: keep the older kinds out of reach.
    const old = g.world.objects.filter((o) => OLD_TRAPS.includes(o.objId));
    for (const o of traps) assert.ok(old.every((p) => chebyshev(o.x, o.y, p.x, p.y) > 30), `${t.trap} at ${o.x},${o.y} is clear of older traps`);
    // Its own picture, untinted.
    assert.ok(worldArt().has(`obj-${t.trap}`) && !def.art && !def.tint, `${t.trap} has its own trap picture`);
  }
});

test('endgame traps: worked at their level for their catch, refused below it', () => {
  const g = newGame();
  if (!g.inventory.has('hunting_snare')) g.inventory.add('hunting_snare', 1);
  const said = listen(g);
  for (const t of TIERS) {
    const trap = g.world.objects.find((o) => o.objId === t.trap);
    standBy(g, trap); noon(g);
    setLevel(g, 'hunter', t.lvl - 1);
    g.defaultObjectAction(trap); step(g, 4);
    assert.equal(g.inventory.count(t.catch), 0, `no ${t.catch} below Hunter ${t.lvl}`);
    assert.ok(said.some((m) => m.includes(`Hunter level of ${t.lvl}`)), 'told the level it needs');
    setLevel(g, 'hunter', t.lvl);
    const xp0 = g.skills.xp.hunter;
    trap.depleted = false;
    g.defaultObjectAction(trap); step(g, 4);
    assert.ok(g.inventory.count(t.catch) >= 1, `caught ${t.catch}`);
    assert.ok(g.skills.xp.hunter > xp0, 'for Hunter XP');
    assert.equal(materialKind(t.catch), 'hide', `${t.catch} is a shrine material`);
    g.player.clearAction();
    g.inventory.remove(t.catch, g.inventory.count(t.catch));
  }
  assert.ok(guideEntries('hunter').some((e) => e.objIds?.includes('tiger_trail') && e.detail.includes('night')), 'the guide mentions the night bonus');
});

test('the tiger trail pays 25% more Hunter XP at night, and works by day too', () => {
  const g = newGame();
  if (!g.inventory.has('hunting_snare')) g.inventory.add('hunting_snare', 1);
  const trap = g.world.objects.find((o) => o.objId === 'tiger_trail');
  setLevel(g, 'hunter', trap.def.level);
  const one = (when) => {
    trap.depleted = false; g.player.clearAction();
    standBy(g, trap); when(g);
    const xp0 = g.skills.xp.hunter, n0 = g.inventory.count('tiger_whisker');
    g.defaultObjectAction(trap);
    for (let i = 0; i < 10 && g.inventory.count('tiger_whisker') === n0; i++) { when(g); step(g, 1); }
    assert.equal(g.inventory.count('tiger_whisker'), n0 + 1);
    return g.skills.xp.hunter - xp0;
  };
  const day = one(noon), dark = one(night);
  assert.ok(day > 0);
  assert.ok(Math.abs(dark / day - 1.25) < 0.01, `night ${dark} vs day ${day}`);
});

// What one trap of a ground earns a tick, worked flat out: a catch is certain
// (resolveHunt), the player gets GATHER_SPEED tries a tick, each catch runs the
// trap dry with its depleteChance (so 1/depleteChance catches a reset), and a
// dry trap takes `respawn` ticks to reset. Straight from the data and the
// game's own constants, so it stays in lock-step with them and has no dice.
const trapRate = (id) => {
  const d = OBJECTS[id];
  const perReset = 1 / d.depleteChance;
  return (d.xp * perReset) / (d.respawn + perReset / GATHER_SPEED);
};

test('endgame Hunter grounds: each tier earns well ahead of the one before (from the data)', () => {
  // The endgame grounds are five traps that run dry quickly and reset slowly:
  // you empty all five well inside one reset, so a ground's XP an hour is set
  // by its traps (five times trapRate), not by your walking. That makes the
  // ladder a sum over the data, with no rolls to go wrong. (Measured with auto
  // gather over 20 seeds x 6000 ticks, the steps came out 1.25-1.40x, within a
  // few per cent of these figures.)
  const g = newGame();
  let prev = null;
  for (const t of TIERS) {
    const d = OBJECTS[t.trap], n = g.world.objects.filter((o) => o.objId === t.trap).length;
    assert.ok(n / d.depleteChance / GATHER_SPEED < d.respawn, `${t.trap}: all ${n} can be emptied inside one reset`);
    const now = n * trapRate(t.trap);
    if (prev) assert.ok(now >= prev.rate * 1.2, `${t.trap}: ${now.toFixed(1)} xp a tick vs ${prev.rate.toFixed(1)} at the ${prev.trap}`);
    prev = { trap: t.trap, rate: now };
  }
});

test('endgame Hunter XP an hour: each tier well ahead of the older traps, at the same level', BALANCE, () => {
  // The older traps (crocodile, hornbill, qilin) lie far apart and reset fast,
  // so working them is mostly walking, and auto gather wanders off to other
  // traps nearby while they reset: only a real run can time that. A trap runs
  // dry at random, so one run swings a few per cent either way, and any
  // unrelated change that uses Math.random differently reshuffles the rolls
  // (a single 6000-tick run of colugo against hornbill once came out at 1.09x
  // and blocked a deploy, against ~1.25x on average). So each rate is the mean
  // of several runs, each seeded on its own, and the bar sits well below the
  // measured means (20 seeds x 6000 ticks: 2.16x, 1.25x and 1.54x below). The
  // closest step, colugo against hornbill, gets the most runs.
  const TICKS = 4000;
  const once = (trapId, lvl, seed) => {
    seedRandom(seed);
    const g = newGame();
    if (!g.inventory.has('hunting_snare')) g.inventory.add('hunting_snare', 1);
    setLevel(g, 'hunter', lvl); noon(g);
    const all = g.world.objects.filter((o) => o.objId === trapId);
    const near = (o) => all.filter((p) => chebyshev(p.x, p.y, o.x, o.y) <= 15).length;
    const start = all.reduce((a, b) => (near(b) > near(a) ? b : a));
    standBy(g, start);
    g.toggleAutoGather(true);
    g.defaultObjectAction(start);
    const base = g.skills.xp.hunter;
    let gain = 0;
    for (let i = 0; i < TICKS; i++) {
      g.update(600); noon(g);
      gain += g.skills.xp.hunter - base; g.skills.xp.hunter = base;
      // An endless bag, so the run never stops for space.
      for (let k = 0; k < g.inventory.size; k++) { const s = g.inventory.slotAt(k); if (s && s.id !== 'hunting_snare') g.inventory.removeAt(k, s.qty); }
    }
    return gain * 6000 / TICKS;
  };
  const rate = (trapId, lvl, runs) => {
    let sum = 0;
    for (let r = 0; r < runs; r++) sum += once(trapId, lvl, SEED + 7919 * r);
    return sum / runs;
  };
  // Each endgame tier against the older trap with the nearest level below or
  // above it (the endgame tiers among themselves are the test above).
  for (const [now, old, runs] of [['pangolin_burrow', 'crocodile_trap', 1], ['colugo_trap', 'hornbill_nest', 6], ['garuda_nest', 'qilin_trail', 2]]) {
    const lvl = Math.max(HUNT[now].level, HUNT[old].level);
    const a = rate(now, lvl, runs), b = rate(old, lvl, runs);
    assert.ok(a >= b * 1.1, `${now}: ${Math.round(a)} xp/h vs ${Math.round(b)} at the ${old}, at level ${lvl}`);
  }
});

// What a patch earns a tick from a crop at a Farming level: planting plus the
// average harvest (with the green-fingers extra crop, as the game rolls it) over its growing time.
const patchRate = (c, lvl) => {
  const f = cropFor(c[0]);
  const y = (f.yield[0] + f.yield[1]) / 2 + greenFingersChance(lvl, f.level);
  return (f.plantXp + f.harvestXp * y) / f.grow;
};

// (#1070 scaled life skill XP by unlock level, and the crops and brews added
// between the tiers since pay their share: a tier's step over the best before
// it is now about a quarter to a third, from the ~35% it was first fitted to.
// #1192's Black Thorn durian, eight levels under the Golden durian, earns
// nearly as much, so a tier must beat every crop before it and be a quarter
// up on the tier before, not a quarter up on everything.)
test('endgame crops: in level order, ahead of every crop before and a quarter or more XP a patch an hour than the tier before', () => {
  for (let i = 1; i < CROPS.length; i++) assert.ok(CROPS[i][2] >= CROPS[i - 1][2], 'CROPS stays in level order (monster seed drops rely on it)');
  let tierBefore = null;
  for (const t of TIERS) {
    const c = CROPS.find((x) => x[0] === t.crop);
    assert.equal(c[2], t.lvl);
    const prev = Math.max(...CROPS.filter((x) => x[2] < t.lvl).map((x) => patchRate(x, t.lvl)));
    const now = patchRate(c, t.lvl);
    assert.ok(now >= prev, `${t.crop}: ${now.toFixed(2)} xp a patch-tick vs ${prev.toFixed(2)} before`);
    // The first tier has no tier before it: it steps up on the best older crop.
    const step = tierBefore ? patchRate(tierBefore, t.lvl) : prev;
    assert.ok(now >= step * 1.25, `${t.crop}: ${now.toFixed(2)} xp a patch-tick vs ${step.toFixed(2)} at the tier before`);
    tierBefore = c;
    assert.ok(ITEMS[t.crop] && ITEMS[`${t.crop}_seed`], `${t.crop} and its seed exist`);
    assert.equal(materialKind(t.crop), 'herb');
    assert.ok(guideEntries('farming').some((e) => e.level === t.lvl && e.label === c[1]));
  }
});

test('the farm shop sells every endgame seed, dearer each tier, and you can buy them', () => {
  const stock = SHOPS.farming.stock.map((s) => s.id);
  let prev = 0;
  for (const t of TIERS) {
    const seed = `${t.crop}_seed`;
    assert.ok(stock.includes(seed), `${seed} is sold`);
    assert.ok(ITEMS[seed].value > prev, `${seed} costs more than the tier before`);
    prev = ITEMS[seed].value;
  }
  const g = newGame();
  g.inventory.add('coins', 100000);
  g.buyItem('farming', 'eternal_lotus_seed', 3);
  assert.equal(g.inventory.count('eternal_lotus_seed'), 3);
});

test('more farm patches: eight in Gardens by the Bay and four by the Shadow Rift pool, all reachable', () => {
  const g = newGame();
  const patches = g.world.objects.filter((o) => o.objId === 'farm_patch');
  const gardens = patches.filter((o) => inZone(g, o, 'Gardens by the Bay'));
  const rift = patches.filter((o) => inZone(g, o, 'The Shadow Rift'));
  assert.equal(gardens.length, 8);
  assert.equal(rift.length, 4);
  assert.ok(patches.length >= 36, `${patches.length} patches in all`);
  assert.ok(reachable(g, gardens) && reachable(g, rift));
});

test('endgame crops: planted at their level, refused below it, and harvested for XP', () => {
  const g = newGame();
  const said = listen(g);
  const patch = g.world.objects.find((o) => o.objId === 'farm_patch' && inZone(g, o, 'Gardens by the Bay'));
  standBy(g, patch);
  for (const t of TIERS) {
    const seed = `${t.crop}_seed`;
    g.inventory.add(seed, 1);
    setLevel(g, 'farming', t.lvl - 1);
    assert.equal(g.plantSeed(patch, seed), false);
    assert.ok(said.some((m) => m.includes(`Community Gardening level ${t.lvl}`)));
    setLevel(g, 'farming', t.lvl);
    assert.equal(g.plantSeed(patch, seed), true);
    patch.growLeft = 0;   // skip the wait
    const xp0 = g.skills.xp.farming;
    assert.ok(g.harvestPatch(patch));
    assert.ok(g.inventory.count(t.crop) >= 1, `harvested ${t.crop}`);
    assert.ok(g.skills.xp.farming > xp0);
    g.inventory.remove(t.crop, g.inventory.count(t.crop));
    g.inventory.remove(seed, g.inventory.count(seed));
  }
});

test('endgame brews: a crop, a catch and an ash, brewed at their level for a quarter or more XP than the best before', () => {
  const g = newGame();
  const table = g.world.objects.find((o) => o.def.type === 'herblore');
  standBy(g, table);
  const said = listen(g);
  for (const t of TIERS) {
    const p = POTIONS[t.brew];
    assert.deepEqual(p.inputs.map(([id]) => id).sort(), [t.crop, t.catch, t.ash].sort(), `${t.brew} takes ${t.crop}, ${t.catch} and ${t.ash}`);
    assert.equal(p.level, t.lvl);
    assert.ok(p.ms >= 5 * 60000 && p.ms <= 10 * 60000, 'lasts as long as the older brews');
    const prev = Math.max(...Object.values(POTIONS).filter((x) => x.level < t.lvl).map((x) => x.xp));
    assert.ok(p.xp >= prev * 1.25, `${t.brew}: ${p.xp} xp a brew vs ${prev} before`);
    const recipe = { result: t.brew, qty: 1, inputs: p.inputs, level: p.level, xp: p.xp };
    for (const [id, n] of p.inputs) g.inventory.add(id, n);
    setLevel(g, 'herblore', t.lvl - 1);
    g.startRecipe('herblore', recipe, table); step(g, 2);
    assert.equal(g.inventory.count(t.brew), 0, `no ${t.brew} below Herblore ${t.lvl}`);
    assert.ok(said.some((m) => m.includes(`Herblore level of ${t.lvl}`)));
    setLevel(g, 'herblore', t.lvl);
    const xp0 = g.skills.xp.herblore;
    g.startRecipe('herblore', recipe, table); step(g, 3);
    assert.equal(g.inventory.count(t.brew), 1, `brewed ${t.brew}`);
    assert.ok(Math.abs(g.skills.xp.herblore - xp0 - p.xp * XP_RATE * LIFE_XP_BOOST * pastCapXpMult(t.lvl) * RESOURCE_XP_MULT) < 1, 'for its XP');
    for (const [id] of p.inputs) assert.equal(g.inventory.count(id), 0, `using up the ${id}`);
    g.inventory.remove(t.brew, 1);
    assert.ok(guideEntries('herblore').some((e) => e.label === p.name && e.level === t.lvl));
  }
});

test('endgame brews change the real combat numbers', () => {
  const g = newGame();
  setLevel(g, 'attack', 300); setLevel(g, 'strength', 300); setLevel(g, 'hitpoints', 300);
  const bossId = Object.keys(NPCS).find((id) => NPCS[id].boss && NPCS[id].attackable);
  const mobId = Object.keys(NPCS).find((id) => NPCS[id].attackable && !NPCS[id].boss && !NPCS[id].fixed);
  const boss = g.spawnNpc(bossId, g.player.x + 2, g.player.y, { temporary: true });
  const mob = g.spawnNpc(mobId, g.player.x - 2, g.player.y, { temporary: true });
  const drink = (id) => { g.inventory.add(id, 1); g.drinkPotion(g.inventory.slots.findIndex((s) => s?.id === id)); };
  const clear = () => { g.potions = {}; };
  const snap = () => ({ mob: g._offensiveMods(mob, 'melee'), boss: g._offensiveMods(boss, 'melee'), raw: g.rawAttackInterval(), speed: g.attackInterval(), hp: g.maxHp() });
  const base = snap();

  drink('super_might_potion');
  let s = snap();
  assert.ok(s.mob.dmgM > base.mob.dmgM * 1.05, `+15% damage: ${s.mob.dmgM} vs ${base.mob.dmgM}`);
  clear();
  drink('super_haste_potion');
  assert.ok(Math.abs(g.rawAttackInterval() * 1.15 - base.raw) < 1e-9, '+15% attack speed');
  assert.ok(g.attackInterval() < base.speed, 'the haste potion shortens the full interval');
  clear();
  drink('tigers_focus');
  assert.ok(Math.abs(snap().mob.critCh - base.mob.critCh - 0.1) < 1e-9, '+10% crit chance');
  clear();
  drink('garuda_draught');
  s = snap();
  assert.ok(s.boss.dmgM > base.boss.dmgM * 1.1, 'more damage to a boss');
  assert.equal(s.mob.dmgM, base.mob.dmgM, 'but not to an ordinary monster');
  clear();
  drink('naga_elixir');
  assert.equal(g.maxHp(), base.hp + Math.floor((g.skills.hitpoints + (g.equipment.bonuses().hp || 0)) * 0.2), '+20% max life');
  // Lifesteal heals off a real hit.
  g.player.hp = 10;
  g._offensiveMods(mob, 'melee');
  mob.hp = mob.maxHp = 1e6;
  g._applyPlayerHit(mob, 200);
  assert.ok(g.player.hp >= 10 + 10, `healed by lifesteal (${g.player.hp})`);
  // Wearing off takes the extra life away again.
  g.player.hp = g.maxHp();
  g.potions.naga_elixir = 1; g._tickPotions(10);
  assert.equal(g.player.hp, base.hp);
  clear();

  // The phoenix elixir gives all of those at once, and stands in for them.
  drink('phoenix_elixir');
  s = snap();
  assert.ok(s.boss.dmgM > base.boss.dmgM * 1.15, 'more damage to bosses');
  assert.ok(s.mob.dmgM > base.mob.dmgM * 1.05, 'more damage to everything');
  assert.ok(Math.abs(s.mob.critCh - base.mob.critCh - 0.1) < 1e-9, 'more crits');
  assert.ok(Math.abs(s.speed * 1.15 - base.speed) < 1e-9, 'faster attacks');
  assert.ok(s.hp > base.hp, 'more life');
  const pm = g.potionMods();
  drink('super_might_potion');
  assert.deepEqual(g.potionMods(), pm, 'a super might potion on top adds nothing');
});

test('the phoenix elixir saves you once from death while it runs', () => {
  const g = newGame();
  g.inventory.add('phoenix_elixir', 1);
  g.drinkPotion(g.inventory.slots.findIndex((s) => s?.id === 'phoenix_elixir'));
  g.player.hp = 0;
  g.playerDeath();
  assert.ok(g.player.alive, 'still standing');
  assert.equal(g.player.hp, Math.round(g.maxHp() * 0.5));
  assert.equal(g.potions.phoenix_elixir, undefined, 'and the elixir is spent');
  g.player.hp = 0;
  g.playerDeath();
  assert.equal(g.player.alive, false, 'the second death is a death');
});

test('balance guard: no potion runs unless you drink one', () => {
  const g = newGame();
  assert.deepEqual(g.potionMods(), {});
  assert.equal(g.perkMods().haste, undefined);
});

test('endgame catches, crops, seeds and brews have their own untinted stickers', () => {
  for (const t of TIERS) {
    for (const id of [t.catch, t.crop, `${t.crop}_seed`, t.brew]) {
      const html = itemIconSVG(id, 24);
      assert.ok(html.includes(`assets/icons/item-${id}.webp`) && !html.includes('filter:'), `${id} has its own sticker`);
    }
  }
});
