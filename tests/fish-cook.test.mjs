// Endgame Fishing and Cooking (tiers 100-400): fishing spots, fish, and their
// dishes, which heal a share of maximum life and can grant brief boosts.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { COOKING, resolveFish, fishCatchXp } from '../src/game/skilling.js';
import { selectCatches, fishingPool, weightedFishXp, TACKLE } from '../src/data/fishingWaters.js';
import { EMPYREAN_LEVEL } from '../src/data/tooltiers.js';
import { DISHES } from '../src/data/cooking.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { chebyshev } from '../src/core/utils.js';
import { findPath } from '../src/engine/pathfinding.js';
import { guideEntries } from '../src/game/skillguide.js';
import { materialKind } from '../src/game/materials.js';
import { itemIconSVG } from '../src/render/icons.js';
import { worldArt } from '../src/render/sprites.js';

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
  giveTools(g);
  return g;
}
const setLevel = (g, skill, lvl) => { g.skills.xp[skill] = xpForLevel(lvl); };
const step = (g, n) => { for (let i = 0; i < n; i++) g.update(600); };
const night = (g) => { g.playMs = 0; };   // midnight
const noon = (g) => { g.playMs = 0.5 * 10 * 60 * 1000; };   // high noon
// Stand the player on a free tile next to an object.
function standBy(g, obj) {
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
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
const TOOL_ITEM = { rod: 'fishing_rod', harpoon: 'harpoon', net: 'small_net', lobster_pot: 'lobster_pot' };
// Tackle is a bag item too: one of each lure and bait.
function giveTools(g) {
  for (const id of [...Object.values(TOOL_ITEM), ...Object.values(TACKLE).map((t) => t.itemId)]) if (!g.inventory.has(id)) g.inventory.add(id, 1);
}

// Tier, spot, raw fish, its dish, the share of life it heals, and the region.
const TIERS = [
  { tier: 100, spot: 'dorado_spot', raw: 'raw_dorado', dish: 'grilled_dorado', pct: 0.4, zone: 'Southern Islands' },
  { tier: 130, spot: 'bluefin_spot', raw: 'raw_bluefin_tuna', dish: 'tuna_sashimi', pct: 0.45, zone: 'Changi Coast' },
  { tier: 160, spot: 'sailfish_spot', raw: 'raw_sailfish', dish: 'sambal_sailfish', pct: 0.5, zone: 'Sentosa Beach' },
  { tier: 200, spot: 'moonfish_spot', raw: 'raw_moonfish', dish: 'moonfish_curry', pct: 0.55, zone: 'Punggol Waterway' },
  { tier: 250, spot: 'rift_eel_spot', raw: 'raw_rift_eel', dish: 'rift_eel_claypot', pct: 0.6, zone: 'The Shadow Rift' },
  { tier: 300, spot: 'arowana_pool', raw: 'raw_dragon_arowana', dish: 'arowana_feast', pct: 1, zone: 'The Celestial Peaks' },
  { tier: EMPYREAN_LEVEL, spot: 'empyrean_voidfin_spot', raw: 'raw_empyrean_voidfin', dish: 'empyrean_voidfin_fillets',
    pct: 1, zone: 'The Shadow Rift' },
].map((fish, i) => ({
  ...fish, lvl: resourceLevel(fish.tier),
  water: ['southern_islands', 'changi_coast', 'sentosa_coast', 'punggol_waterway',
    'shadow_pools', 'celestial_tarns', 'shadow_pools'][i],
  tackle: fish.raw === 'raw_sailfish' ? 'popper' : 'deep',
}));

test('endgame waters offer the right species at reachable banks in their regions', () => {
  const g = newGame();
  const cfg = g.pathCfg();
  for (const t of TIERS) {
    const def = OBJECTS[t.water];
    assert.equal(def.type, 'fishing'); assert.equal(def.skill, 'fishing');
    assert.equal(def.catches.find(c => c.id === t.raw)?.level, t.lvl);
    assert.ok(ITEMS[t.raw]?.tags.includes('raw') && ITEMS[t.dish]?.heal, `${t.raw} and ${t.dish} exist`);
    assert.ok(TOOL_ITEM[def.tool], `${t.spot} needs a real fishing tool (${def.tool})`);
    const spots = g.world.objects.filter((o) => o.objId === t.water);
    assert.ok(spots.length >= 1, `${t.spot}: ${spots.length} placed`);
    const zone = g.world.zones.find((z) => z.name === t.zone);
    for (const s of spots) assert.ok(s.x >= zone.x0 && s.x <= zone.x1 && s.y >= zone.y0 && s.y <= zone.y1, `${t.spot} at ${s.x},${s.y} is in ${t.zone}`);
    // Every spot is on the water and can be walked up to from the region's nearest MRT station.
    const mrt = g.world.objects.filter((o) => o.objId === 'mrt_station')
      .reduce((a, b) => (chebyshev(b.x, b.y, spots[0].x, spots[0].y) < chebyshev(a.x, a.y, spots[0].x, spots[0].y) ? b : a));
    const from = [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 2]].map(([dx, dy]) => ({ x: mrt.x + dx, y: mrt.y + dy })).find((p) => !g.world.isBlocked(p.x, p.y));
    for (const s of spots) {
      assert.equal(g.world.terrainAt(s.x, s.y), 2, `${t.spot} at ${s.x},${s.y} is on water`);
      // (Pulau Hantu's nearest station is across the strait on Pulau Ubin: a long walk.)
      assert.ok(findPath(cfg, from, { x: s.x, y: s.y }, { reachAdjacent: true, maxNodes: 200000 }).length > 0, `${t.spot} at ${s.x},${s.y} is reachable`);
    }
  }
});

test('endgame fish join the pool at their level, require a rod and land with their own XP', () => {
  const g = newGame();
  for (const t of TIERS) {
    const spot = g.world.objects.find(o => o.objId === t.water);
    standBy(g, spot);
    noon(g);
    assert.ok(g.setFishingTackle(t.tackle));
    setLevel(g, 'fishing', t.lvl - 1);
    assert.ok(!fishingPool(g, spot.def).some(c => c.id === t.raw));
    setLevel(g, 'fishing', t.lvl);
    const pool = fishingPool(g, spot.def);
    assert.ok(pool.length >= 2 && pool.some(c => c.id === t.raw));
    g.inventory.remove('fishing_rod', g.inventory.count('fishing_rod'));
    const action = { type: 'fish', obj: spot };
    const before = g.skills.xp.fishing;
    assert.equal(resolveFish(g, action), false);
    assert.equal(g.skills.xp.fishing, before);
    giveTools(g);
    // Choose the midpoint of this species' interval on the weighted roll.
    const total = rows => rows.reduce((sum, c) => sum + c.weight, 0);
    const at = pool.findIndex(c => c.id === t.raw);
    const random = Math.random;
    try {
      Math.random = () => (total(pool.slice(0, at)) + pool[at].weight / 2) / total(pool);
      assert.ok(resolveFish(g, action));
    } finally { Math.random = random; }
    assert.ok(g.inventory.count(t.raw) >= 1, t.raw);
    assert.ok(g.skills.xp.fishing > before);
    assert.equal(materialKind(t.raw), 'raw');
    assert.ok(guideEntries('fishing').some(e => e.source?.key === t.water &&
      e.source.gives.some(c => c.id === t.raw && c.level === t.lvl)));
  }
});

test('only the moonfish receives night XP in a mixed water', () => {
  const g = newGame();
  setLevel(g, 'fishing', resourceLevel(200));
  g.setFishingTackle('deep');
  const d = OBJECTS.punggol_waterway;
  const pool = fishingPool(g, d);
  assert.ok(pool.length >= 2 && pool.some(c => c.id === 'raw_moonfish'));
  for (const c of pool) {
    noon(g);
    const day = fishCatchXp(g, d, c);
    night(g);
    assert.ok(g.isNight());
    assert.equal(fishCatchXp(g, d, c), day * (c.id === 'raw_moonfish' ? 1.25 : 1));
  }
});

test('endgame cooking: each fish cooks at its level into its dish, plain, for more XP than the tier before', () => {
  const g = newGame();
  const range = g.world.objects.find((o) => o.def.type === 'range');
  standBy(g, range);
  const said = listen(g);
  // Compare ordinary Cooking batches across single ingredients and dishes.
  const recipes = [...DISHES, ...Object.values(COOKING)];
  for (const t of TIERS) {
    const c = COOKING[t.raw];
    assert.equal(c.result, t.dish); assert.equal(c.level, t.lvl);
    assert.equal(c.burnStop, t.lvl);
    const earlier = recipes.filter((r) => r.level < c.level);
    assert.ok(c.xp > Math.max(...earlier.map((r) => r.xp)), `${t.raw} beats every earlier Cooking recipe`);
    g.inventory.add(t.raw, 3);
    setLevel(g, 'cooking', t.lvl - 1);
    g.startCooking(range, t.raw); step(g, 3);
    assert.equal(g.inventory.count(t.dish), 0, `can't cook ${t.raw} below Cooking ${t.lvl}`);
    assert.ok(said.some((m) => m.includes(`Cooking level of ${t.lvl}`)));
    setLevel(g, 'cooking', t.lvl);
    const xp0 = g.skills.xp.cooking;
    g.startCooking(range, t.raw); step(g, 6);
    assert.equal(g.inventory.count(t.dish), 3, `cooked three ${t.dish}`);
    assert.equal(g.inventory.count(t.raw), 0);
    assert.ok(g.skills.xp.cooking > xp0, 'for Cooking XP');
    assert.ok(guideEntries('cooking').some((e) => e.label === ITEMS[t.dish].name && e.level === t.lvl && e.detail.includes('%')), `${t.dish} in the Cooking guide`);
    g.inventory.remove(t.dish, 3);
  }
  // Food never burns (life skills never fail), so there are no burnt endgame dishes.
  for (const t of TIERS) assert.equal(ITEMS[`burnt_${t.raw.replace(/^raw_/, '')}`], undefined);
});

test('endgame dishes heal a share of maximum life', () => {
  const g = newGame();
  for (const t of TIERS) {
    assert.equal(ITEMS[t.dish].healPct + (ITEMS[t.dish].meal?.regenPct || 0), t.pct, `${t.dish} heals ${t.pct * 100}% in all`);
    setLevel(g, 'hitpoints', t.tier);
    const max = g.maxHp();
    g.player.hp = 1;
    g.inventory.add(t.dish, 1);
    g.eatItem(g.inventory.slots.findIndex((s) => s?.id === t.dish));
    assert.equal(g.player.hp, Math.min(max, 1 + Math.max(ITEMS[t.dish].heal, Math.round(max * ITEMS[t.dish].healPct))), `${t.dish} at ${max} max life`);
    g.meal = null;
  }
  // Old food still heals its flat amount.
  g.player.hp = 1; g.inventory.add('shark', 1);
  g.eatItem(g.inventory.slots.findIndex((s) => s?.id === 'shark'));
  assert.equal(g.player.hp, 1 + ITEMS.shark.heal);
});

test('endgame meals boost damage for a minute or heal over time', () => {
  const g = newGame();
  setLevel(g, 'hitpoints', 300);
  const dmg0 = g.perkMods().dmg || 0;
  for (const [dish, boost] of [['sambal_sailfish', 0.05], ['arowana_feast', 0.1], ['empyrean_voidfin_fillets', 0.12]]) {
    g.meal = null;
    g.inventory.add(dish, 1);
    g.eatItem(g.inventory.slots.findIndex((s) => s?.id === dish));
    assert.ok(Math.abs((g.perkMods().dmg || 0) - dmg0 - boost) < 1e-9, `${dish}: +${boost * 100}% damage`);
    assert.equal(g.potionMods('magic').dmg, boost, 'whatever the fighting style');
    step(g, 95);   // 57 s: still going
    assert.ok((g.perkMods().dmg || 0) > dmg0, `${dish}: still boosted at 57 s`);
    step(g, 10);   // 63 s: worn off
    assert.equal(g.perkMods().dmg || 0, dmg0, `${dish}: worn off after 60 s`);
    assert.equal(g.meal, null);
  }
  // The curry: 30% at once, then the rest over twelve seconds.
  const max = g.maxHp();
  g.player.hp = 1;
  g.inventory.add('moonfish_curry', 1);
  g.eatItem(g.inventory.slots.findIndex((s) => s?.id === 'moonfish_curry'));
  const now = g.player.hp;
  assert.equal(now, 1 + Math.round(max * 0.3));
  step(g, 25);
  assert.ok(g.player.hp - now >= Math.floor(max * 0.25) - 2, `healed ${g.player.hp - now} more over time (of ${Math.round(max * 0.25)})`);
  assert.equal(g.meal, null, 'and it has run its course');
});

test('endgame fish, dishes and their spots have their own untinted art', () => {
  const declared = worldArt();
  for (const t of TIERS) {
    for (const id of [t.raw, t.dish]) {
      const html = itemIconSVG(id, 24);
      assert.ok(html.includes(`assets/icons/item-${id}.webp`) && !html.includes('filter:'), `${id} has its own sticker`);
    }
    const def = OBJECTS[t.spot];
    assert.ok(declared.has(`obj-${t.spot}`) && !def.art && !def.tint, `${t.spot} has its own spot picture`);
  }
});

test('each new endgame catch increases the expected XP of its water and lure', () => {
  for (const t of TIERS) {
    const d = OBJECTS[t.water];
    const before = selectCatches(d, t.tackle, t.lvl - 1);
    const after = selectCatches(d, t.tackle, t.lvl);
    assert.ok(after.some(c => c.id === t.raw));
    assert.ok(weightedFishXp(after) > weightedFishXp(before), t.raw);
  }
});
