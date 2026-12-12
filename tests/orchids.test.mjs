// Orchid Breeding (src/data/orchids.js, src/game/orchids.js): the Botanic
// orchid house and where it stands, potting, growing and cutting at their own
// pace, keikis, crossing and the Orchid Registry, the nursery, auto gather, the
// shade-house built with Construction, the links into Textile Arts and
// Photography, its wiring, its XP an hour beside the gathering skills, and saves.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { saveGame, loadGame, clearSave } from '../src/game/save.js';
import { SAVE_KEY } from '../src/config.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel, RESOURCE_LEVEL_CAP } from '../src/data/resourcelevels.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { SKILL_BY_ID } from '../src/data/skills.js';
import { SHOPS } from '../src/data/shops.js';
import { STATIONS } from '../src/data/transport.js';
import { ORCHIDS, ORCHID_BY_ID, HYBRIDS, SPECIES, ORCHID_TICKS, CROSS_SEEDLINGS, SHADE_TIERS, REGISTRY_PAGE, hybridOf, BOTANIC_POTS, BOTANIC_ANCHOR } from '../src/data/orchids.js';
import { TERRAIN } from '../src/data/world.js';
import { ORCHID_XP_MULT, orchidXpMult } from '../src/game/orchids.js';
import { HOME_W, HOME_H } from '../src/game/home.js';
import { PATTERNS, PHOTO_ASSIGNMENTS } from '../src/data/islandlife.js';
import { TEXTILE_SWATCHES } from '../src/data/textiles.js';
import { makeIslandPattern, recordIslandPhoto, islandSiteTile, islandBook } from '../src/game/islandlife.js';
import { SKILL_UNLOCKS, UNLOCKS } from '../src/data/unlocks.js';
import { SKILL_HOURS } from '../src/data/skillhours.js';
import { LIFE_PERKS } from '../src/game/lifeperks.js';
import { SKILL_PETS } from '../src/game/pets.js';
import { PET_ART } from '../src/render/petsprite.js';
import { LIFE_SHORTCUTS, lifeShortcutHint, startLifeSkill } from '../src/game/quickbar.js';
import { SKILL_GUIDES, MAKE_SKILLS, recipesFor, guideEntries, itemOtherUses } from '../src/game/skillguide.js';
import { PAGE_BY_ID } from '../src/game/collection.js';
import { CHAPTERS } from '../src/data/compendium.js';
import { GATHER_FUN } from '../src/game/gathering.js';
import { FISH_SCHOOL } from '../src/game/fishschool.js';
import { NODE_JACKPOT } from '../src/game/jackpot.js';
import { LEVEL_HAUL } from '../src/game/levelhaul.js';
import { skillIconSVG, itemIconSVG } from '../src/render/icons.js';
import { drawObjectSprite } from '../src/render/sprites.js';
import { actionClipId } from '../src/render/heroanim.js';
import { findPath } from '../src/engine/pathfinding.js';
import { playerAt, gatherHour, GATHER } from '../tools/balance/productionxp.mjs';
import { houseHour } from '../tools/balance/orchidxp.mjs';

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
  g.npcs = [];
  return g;
}
const setLevel = (g, s, l) => { g.skills.xp[s] = xpForLevel(l); };
const run = (g, n) => { for (let i = 0; i < n; i++) g.update(600); };
const beside = (g, o) => { g.player.x = g.player.tx = o.x; g.player.y = g.player.ty = o.y + 1; };
function listen(g) {
  const said = [];
  const msg = g.msg.bind(g);
  g.msg = (m, c) => { said.push(m); return msg(m, c); };
  return said;
}
/** Run ticks until `done()` or `max` ticks; returns the ticks taken. */
const until = (g, done, max = 400) => { let n = 0; while (!done() && n < max) { g.update(600); n++; } return n; };

test('Orchid Breeding is a life skill; the Botanic orchid house stands on grass west of Bukit Timah MRT, the same every boot', () => {
  assert.equal(SKILL_BY_ID.orchids.name, 'Orchid Breeding');
  const g = newGame(), h = g.orchids;
  assert.equal(h.pots.botanic.length, BOTANIC_POTS.length);
  assert.ok(h.board && OBJECTS.orchid_board && OBJECTS.orchid_pot);
  for (const p of h.pots.botanic) assert.equal(g.world.zoneAt(p.x, p.y).name, 'Bukit Timah');
  const mrt = STATIONS.find((s) => s.id === 'bukit_timah');
  assert.ok(Math.max(Math.abs(h.origin.x + 4 - mrt.x), Math.abs(h.origin.y + 2 - mrt.y)) <= 15, 'a short walk from the MRT');
  for (const p of h.pots.botanic) assert.ok([TERRAIN.GRASS, TERRAIN.DARKGRASS].includes(g.world.terrainAt(p.x, p.y)), 'on grass, not a quarry');
  // In the island's own layout too (the one the browser plays), by its anchor, on grass.
  const sg = new Game({ layout: 'singapore' });
  const sp = sg.orchids.pots.botanic, at = sg.world.authoredTile(BOTANIC_ANCHOR);
  assert.equal(sp.length, BOTANIC_POTS.length);
  assert.ok(Math.max(Math.abs(sg.orchids.origin.x + 4 - at.x), Math.abs(sg.orchids.origin.y + 2 - at.y)) <= 3, 'near its anchor (where the photo is taken)');
  for (const p of sp) assert.ok([TERRAIN.GRASS, TERRAIN.DARKGRASS].includes(sg.world.terrainAt(p.x, p.y)) && sg.world.zoneAt(p.x, p.y).name === 'Bukit Timah');
  const from = { x: mrt.x, y: mrt.y + 2 };
  for (const p of h.pots.botanic) assert.ok(findPath(g.pathCfg(), from, { x: p.x, y: p.y }, { reachAdjacent: true, maxNodes: 50000 }).length > 0, 'every pot can be walked to');
  const g2 = newGame();
  assert.deepEqual(g2.orchids.pots.botanic.map((p) => [p.x, p.y]), h.pots.botanic.map((p) => [p.x, p.y]));
  // Every pot draws, empty, growing and in bloom.
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
  for (const state of [{ kind: null }, { kind: 'blue_vanda', growLeft: 30, growTotal: 60 }, { kind: 'blue_vanda', growLeft: 0 }]) {
    assert.doesNotThrow(() => drawObjectSprite(ctx, { ...h.pots.botanic[0], ...state }, 50, 50, 900));
  }
});

test('the ladder: species and hybrids in level order to tier 700, every hybrid bred from two kinds below it', () => {
  for (let i = 1; i < ORCHIDS.length; i++) assert.ok(ORCHIDS[i].level > ORCHIDS[i - 1].level, `${ORCHIDS[i].id} after ${ORCHIDS[i - 1].id}`);
  assert.equal(ORCHIDS.at(-1).level, resourceLevel(700));
  assert.ok(SPECIES.length >= 12 && HYBRIDS.length >= 12);
  for (const h of HYBRIDS) {
    for (const p of h.parents) assert.ok(ORCHID_BY_ID[p].level < h.level, `${h.id}'s parent ${p} comes first`);
    assert.equal(hybridOf(h.parents[1], h.parents[0]), h, 'either way round');
  }
  // At the same level, each orchid pays more an hour of growing than the one before it.
  const g = newGame();
  setLevel(g, 'orchids', resourceLevel(700));
  let prev = 0;
  for (const o of ORCHIDS) {
    const rate = g.orchids.cycleXp(o.id) / (o.grow + ORCHID_TICKS.pot + ORCHID_TICKS.cut);
    assert.ok(rate > prev, `${o.id}: ${rate.toFixed(0)} a tick`);
    prev = rate;
  }
  for (const o of ORCHIDS) {
    assert.ok(ITEMS[o.spray] && ITEMS[o.seedling], `${o.id}'s items`);
    for (const id of [o.spray, o.seedling]) assert.ok(itemIconSVG(id).includes(`assets/icons/item-${id}.webp`), `${id} has its own sticker`);
    // Its own painting (IC-55 to IC-58), so it no longer borrows the moon orchid's, tinted.
    for (const id of [o.spray, o.seedling]) assert.ok(!ITEMS[id].artFrom && !itemIconSVG(id).includes('filter:'), `${id} borrows nothing`);
  }
  // Farmer Lim sells every species seedling, never a hybrid's.
  const stock = SHOPS.farming.stock.map((s) => s.id);
  for (const o of SPECIES) assert.ok(stock.includes(o.seedling), o.seedling);
  for (const o of HYBRIDS) assert.ok(!stock.includes(o.seedling), o.seedling);
});

test('potting and cutting take their ticks, however fast you tap; the orchid grows on its own clock and blooms', () => {
  const g = newGame(), h = g.orchids, pot = h.pots.botanic[0], said = listen(g);
  beside(g, pot);
  g.inventory.add('blue_vanda_seedling', 3);
  setLevel(g, 'orchids', resourceLevel(60) - 1);
  assert.equal(h.tend(pot), false, 'nothing you can pot');
  assert.ok(said.some((m) => /higher Orchid Breeding level/.test(m)));
  setLevel(g, 'orchids', resourceLevel(60));
  const xp0 = g.skills.xp.orchids;
  assert.ok(h.tend(pot));
  for (let i = 0; i < ORCHID_TICKS.pot - 1; i++) { h.tend(pot); g.update(600); }   // tapping again doesn't hurry it
  assert.equal(pot.kind, null, 'not potted yet');
  assert.equal(g.skills.xp.orchids, xp0);
  g.update(600);
  assert.equal(pot.kind, 'blue_vanda');
  assert.equal(g.inventory.count('blue_vanda_seedling'), 2);
  assert.ok(g.skills.xp.orchids > xp0, 'potting pays');
  assert.equal(pot.growTotal, Math.round(ORCHID_BY_ID.blue_vanda.grow / 1.10));
  assert.ok(pot.growLeft >= pot.growTotal - 1, 'and it starts growing that very tick');
  assert.equal(h.stateOf(pot), 'growing');
  assert.equal(h.tend(pot), false, 'a growing orchid just says how it is');
  run(g, pot.growLeft - 1);
  assert.equal(h.stateOf(pot), 'growing');
  run(g, 1);
  assert.equal(h.stateOf(pot), 'bloom');
  assert.ok(said.some((m) => /blue vanda is in bloom/.test(m)));
  const xp1 = g.skills.xp.orchids;
  h.tend(pot);
  const took = until(g, () => !pot.kind);
  assert.equal(took, ORCHID_TICKS.cut);
  const n = g.inventory.count('blue_vanda_spray');
  assert.ok(n >= 2 && n <= 4, `${n} sprays`);
  assert.ok(g.skills.xp.orchids > xp1, 'cutting pays');
  assert.ok(itemOtherUses('blue_vanda_seedling').some((u) => u.kind === 'pot'));
});

test('crossing two blooming parents gives hybrid seedlings; a hybrid\'s first cut registers it, once', () => {
  const g = newGame(), h = g.orchids, [a, b, c] = h.pots.botanic, said = listen(g);
  setLevel(g, 'orchids', resourceLevel(30));
  a.kind = 'spider_orchid'; a.growLeft = 0;
  b.kind = 'dancing_lady'; b.growLeft = 0;
  c.kind = 'pigeon_orchid'; c.growLeft = 0;
  const can = h.crosses('botanic');
  assert.deepEqual(can.map((x) => x.hybrid.id), ['kopi_blush'], 'only the kinds that make a hybrid');
  assert.match(h.whyNot(a, 'cross', null, c), /make no hybrid/);
  beside(g, a);
  const xp0 = g.skills.xp.orchids;
  assert.ok(h.start(can[0].mother, 'cross', null, can[0].father));
  until(g, () => g.inventory.count('kopi_blush_seedling') > 0);
  assert.equal(g.inventory.count('kopi_blush_seedling'), CROSS_SEEDLINGS);
  assert.ok(g.skills.xp.orchids > xp0);
  assert.equal(h.stateOf(can[0].mother), 'empty', 'the pollinated bloom is spent');
  assert.equal(h.stateOf(can[0].father), 'bloom', 'the pollen parent blooms on');
  // The nursery sells only registered hybrids.
  g.inventory.add('coins', 1e6);
  assert.equal(h.buySeedlings('kopi_blush', 1), false);
  // Pot it, grow it, cut it: registered.
  const pot = can[0].mother;
  h.start(pot, 'pot', 'kopi_blush');
  until(g, () => pot.kind);
  run(g, pot.growLeft);
  const coins = g.inventory.count('coins');
  h.tend(pot);
  until(g, () => !pot.kind);
  assert.ok(h.registry.kopi_blush > 0);
  assert.ok(g.inventory.count('coins') > coins, 'the registry pays coins');
  assert.ok(said.some((m) => /Kopi Blush is registered/.test(m)));
  assert.ok(g.collection.log[REGISTRY_PAGE]?.kopi_blush_spray > 0, 'ticked off in the Collection log');
  assert.equal(PAGE_BY_ID[REGISTRY_PAGE].entries.length, HYBRIDS.length);
  // Registered once: a second cut pays no more coins.
  pot.kind = 'kopi_blush'; pot.growLeft = 0;
  const coins2 = g.inventory.count('coins');
  h.tend(pot); until(g, () => !pot.kind);
  assert.equal(g.inventory.count('coins'), coins2);
  // ...and now the nursery sells it.
  assert.ok(h.buySeedlings('kopi_blush', 2));
  assert.ok(g.inventory.count('kopi_blush_seedling') >= 2);
});

test('auto gather cuts each bloom and repots with your best seedling, pot after pot, and waits while they grow', () => {
  const g = newGame(), h = g.orchids;
  setLevel(g, 'orchids', resourceLevel(30));
  g.inventory.add('kopi_blush_seedling', 200); g.inventory.add('pigeon_orchid_seedling', 200);
  beside(g, h.pots.botanic[0]);
  g.toggleAutoGather(true);
  h.tend(h.pots.botanic[0]);
  run(g, 60);
  assert.ok(h.pots.botanic.every((p) => p.kind === 'kopi_blush'), 'every pot filled, with the best seedling');
  assert.equal(g.inventory.count('pigeon_orchid_seedling'), 200);
  assert.equal(g.player.action?.type, 'orchid');
  run(g, 300);
  assert.ok(h.cut >= 8 && g.inventory.count('kopi_blush_spray') >= 8, `${h.cut} cut`);
  assert.match(g.autoGatherStatus(), /Orchid/);
  // The Life skills shortcut goes to the pot that needs you.
  assert.ok(LIFE_SHORTCUTS.includes('orchids'));
  assert.ok(lifeShortcutHint(g, 'orchids'));
});

test('turning off auto gather leaves the next orchid bloom untouched', () => {
  const g = newGame(), h = g.orchids, pot = h.pots.botanic[0];
  beside(g, pot);
  pot.kind = 'pigeon_orchid'; pot.growLeft = 1;
  g.toggleAutoGather(true);
  const wait = { type: 'orchid', obj: pot, job: 'wait', t: 0 };
  g.player.setAction(wait);
  h.tickAction(wait);
  assert.equal(g.player.action, wait);
  g.toggleAutoGather(false);
  pot.growLeft = 0;
  g.resolvePlayerAction();
  assert.equal(g.player.action, null);
  assert.equal(pot.kind, 'pigeon_orchid');
  assert.equal(h.cut, 0);
});

test('the shade-house: built beside your home with Construction, its pots off the plot, growing faster when misted', () => {
  const g = newGame(), h = g.orchids;
  assert.match(h.whyNotShade(), /Buy the kampong plot/);
  g.inventory.add('coins', 2e6);
  assert.ok(g.home.buy());
  assert.match(h.whyNotShade(), new RegExp(`Construction level of ${resourceLevel(10)}\\b`));
  assert.deepEqual(SHADE_TIERS.slice(1).map((s) => s.level), [10, 30, 60, 130].map(resourceLevel));
  setLevel(g, 'construction', resourceLevel(130));
  if (!g.hasTool('hammer')) g.inventory.add('hammer', 1);
  for (const t of SHADE_TIERS.slice(1)) for (const [id, n] of Object.entries(t.cost.items)) g.inventory.add(id, n);
  const con0 = g.skills.xp.construction;
  for (let i = 1; i < SHADE_TIERS.length; i++) {
    assert.ok(h.buildShade(), `tier ${i}`);
    assert.equal(h.pots.home.length, SHADE_TIERS[i].pots);
  }
  assert.ok(g.skills.xp.construction > con0, 'building pays Construction XP');
  assert.equal(h.buildShade(), false, 'no tier past the conservatory');
  const o = g.home.origin;
  for (const p of h.pots.home) assert.ok(p.x < o.x || p.x >= o.x + HOME_W || p.y < o.y || p.y >= o.y + HOME_H, 'off the home plot');
  assert.ok(h.homeBoard);
  setLevel(g, 'orchids', resourceLevel(60));
  assert.ok(h.growTicks('blue_vanda', 'home') < h.growTicks('blue_vanda', 'botanic'), 'the conservatory grows them faster');
});

test('orchids feed Textile Arts (the dancing lady dye) and Photography (the house in bloom)', () => {
  const g = newGame();
  const pattern = PATTERNS.find((p) => p.dye === 'dancing_lady_spray');
  assert.ok(pattern && TEXTILE_SWATCHES[pattern.id]);
  const loom = { x: 75, y: 53 };
  const t = islandSiteTile(g.world, loom);
  g.player.x = g.player.tx = t.x; g.player.y = g.player.ty = t.y;
  setLevel(g, 'textile_arts', pattern.level);
  g.inventory.add('dancing_lady_spray', 2); g.inventory.add('coins', 100);
  assert.ok(makeIslandPattern(g, pattern.id, { technique: TEXTILE_SWATCHES[pattern.id].method }), 'printed with orchid dye');
  assert.equal(g.inventory.count('dancing_lady_spray'), 1);
  // The photo needs an orchid in bloom at the house.
  const photo = PHOTO_ASSIGNMENTS.find((p) => p.bloom);
  const at = islandSiteTile(g.world, photo);
  g.player.x = g.player.tx = at.x; g.player.y = g.player.ty = at.y;
  setLevel(g, 'photography', photo.level);
  assert.equal(recordIslandPhoto(g), null, 'nothing in bloom yet');
  Object.assign(g.orchids.pots.botanic[0], { kind: 'pigeon_orchid', growLeft: 0 });
  assert.equal(recordIslandPhoto(g)?.id, photo.id);
  assert.ok(islandBook(g).photos.includes(photo.id));
  for (const p of g.orchids.pots.botanic) assert.ok(Math.max(Math.abs(p.x - at.x), Math.abs(p.y - at.y)) <= photo.range + 1, 'the photo spot frames the house');
});

test('XP an hour at the Botanic orchid house matches the gathering skills at tiers 30, 99, 200 and 500', BALANCE, () => {
  UNLOCKS.on = GATHER_FUN.on = FISH_SCHOOL.on = NODE_JACKPOT.on = LEVEL_HAUL.on = true;   // as the tools measure it (seed.mjs puts them back)
  for (const L of [30, 99, 200, 500].map(resourceLevel)) {
    const g = playerAt(L, 20261112);
    setLevel(g, 'orchids', L);
    const { best } = gatherHour(g);
    const avg = GATHER.reduce((a, s) => a + best[s].perHour, 0) / GATHER.length;
    const hour = houseHour(g, 1500);
    assert.ok(hour.xp / avg > 0.85 && hour.xp / avg < 1.15, `level ${L}: Orchid Breeding ${(hour.xp / avg).toFixed(2)}x the gathering average`);
  }
});

test('orchid XP uses the corresponding tier and holds the last multiplier through the cap', () => {
  for (const [tier, m] of ORCHID_XP_MULT) assert.ok(Math.abs(orchidXpMult(resourceLevel(tier)) - m) < 1e-9, `tier ${tier}`);
  assert.equal(orchidXpMult(RESOURCE_LEVEL_CAP), ORCHID_XP_MULT.at(-1)[1]);
});

test('Orchid Breeding is wired in: guide, unlocks and teleport, golden hours, life perk, pet, shortcut, icon, compendium', () => {
  assert.ok(SKILL_GUIDES.orchids.use && SKILL_GUIDES.orchids.where.every((id) => OBJECTS[id]));
  assert.ok(MAKE_SKILLS.includes('orchids'));
  assert.equal(recipesFor('orchids').length, ORCHIDS.length + HYBRIDS.length, 'each orchid, and each cross');
  assert.ok(guideEntries('orchids').some((e) => /Cross|cross/.test(e.detail)));
  assert.deepEqual(SKILL_UNLOCKS.orchids.map((u) => u.level), [10, 25, 50, 75, 99]);
  assert.equal(SKILL_UNLOCKS.orchids.find((u) => u.teleport).teleport, 'bukit_timah');
  assert.ok(SKILL_HOURS.orchids && LIFE_PERKS.orchids && SKILL_PETS.orchids && PET_ART.has('pet_orchids'));
  assert.ok(skillIconSVG('orchids').includes('assets/icons/skill-orchids.webp'), 'its painted icon');
  assert.ok(JSON.stringify(CHAPTERS).includes('"orchid-house"'), 'a compendium entry');
  assert.equal(actionClipId({ type: 'orchid', job: 'pot' }), 'orchid_pot');
  // The unlocks: faster blooms.
  const g = newGame();
  setLevel(g, 'orchids', 99);
  const slow = g.orchids.growTicks('foxtail_orchid', 'botanic');
  UNLOCKS.on = true;
  assert.ok(g.orchids.growTicks('foxtail_orchid', 'botanic') < slow);
  // The shortcut walks you to the pot that needs you.
  g.inventory.add('pigeon_orchid_seedling', 5);
  assert.ok(startLifeSkill(g, 'orchids'));
  assert.ok(g.autoGather);
});

test('a save from before Orchid Breeding loads at level 1 with empty pots; a new save round-trips the pots, registry and shade-house', () => {
  const g = newGame();
  assert.ok(saveGame(g));
  const raw = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  delete raw.skills.orchids; delete raw.orchids;
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.equal(g2.skills.level('orchids'), 1);
  assert.ok(g2.orchids.pots.botanic.every((p) => !p.kind));
  assert.equal(g2.orchids.shade, 0);
  // Now a garden: a pot growing, one in bloom, a hybrid registered and a shade-house.
  setLevel(g2, 'orchids', resourceLevel(120));
  const [a, b] = g2.orchids.pots.botanic;
  Object.assign(a, { kind: 'straits_dawn', growLeft: 20, growTotal: 74 });
  Object.assign(b, { kind: 'blue_vanda', growLeft: 0 });
  g2.orchids.registry.kopi_blush = 7;
  g2.inventory.add('coins', 1e6);
  g2.home.buy();
  setLevel(g2, 'construction', resourceLevel(30));
  if (!g2.hasTool('hammer')) g2.inventory.add('hammer', 1);
  for (const [id, n] of Object.entries(SHADE_TIERS[1].cost.items)) g2.inventory.add(id, n);
  assert.ok(g2.orchids.buildShade());
  Object.assign(g2.orchids.pots.home[1], { kind: 'pigeon_orchid', growLeft: 3, growTotal: 50 });
  saveGame(g2);
  const g3 = new Game();
  assert.ok(loadGame(g3));
  const [a3, b3] = g3.orchids.pots.botanic;
  assert.deepEqual([a3.kind, a3.growLeft, a3.growTotal], ['straits_dawn', 20, 74]);
  assert.equal(g3.orchids.stateOf(b3), 'bloom');
  assert.deepEqual(g3.orchids.registry, { kopi_blush: 7 });
  assert.equal(g3.orchids.shade, 1);
  assert.equal(g3.orchids.pots.home.length, 2);
  assert.equal(g3.orchids.pots.home[1].kind, 'pigeon_orchid');
  assert.equal(g3.skills.level('orchids'), resourceLevel(120));
  // Rubbish in a save is ignored, not trusted.
  const bad = new Game();
  bad.orchids.load({ registry: { nope: 5, blue_vanda: 3 }, shade: 99, botanic: [{ kind: 'nope', left: 5 }] });
  assert.deepEqual(bad.orchids.registry, {}, 'only hybrids register');
  assert.equal(bad.orchids.shade, SHADE_TIERS.length - 1);
  assert.equal(bad.orchids.pots.botanic[0].kind, null);
});
