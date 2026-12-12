// Tinkering: cogs hammered from bars at a tinker's bench, spare gear taken
// apart for parts, and gadgets that help the life skills (a small bonus while
// carried, worn with use, patched up by a repair kit). Also: its XP an hour
// matches the other making skills at levels 30, 99, 200 and 500, it never
// helps in a fight, its wiring is all there, and old saves load with it at level 1.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { saveGame, loadGame, clearSave } from '../src/game/save.js';
import { SAVE_KEY, TICK_MS } from '../src/config.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel, workshopTier } from '../src/data/resourcelevels.js';
import { SMELT } from '../src/data/smithing.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { SKILL_BY_ID } from '../src/data/skills.js';
import { SKILL_UNLOCKS, UNLOCKS } from '../src/data/unlocks.js';
import { SKILL_HOURS } from '../src/data/skillhours.js';
import { LIFE_PERKS } from '../src/game/lifeperks.js';
import { SKILL_PETS } from '../src/game/pets.js';
import { PET_ART } from '../src/render/petsprite.js';
import { GATHER_FUN } from '../src/game/gathering.js';
import { FISH_SCHOOL } from '../src/game/fishschool.js';
import { NODE_JACKPOT } from '../src/game/jackpot.js';
import { LEVEL_HAUL } from '../src/game/levelhaul.js';
import { makeXp, makeXpMult, PRODUCTION_XP_MULT } from '../src/game/skilling.js';
import { unlockFx, unlockFxAt, runSkillAction, growTicks } from '../src/game/skillunlocks.js';
import { nextJob } from '../src/game/autoprocess.js';
import { recipesFor, SKILL_GUIDES, MAKE_SKILLS } from '../src/game/skillguide.js';
import { TRAIN_SKILLS } from '../src/game/foryou.js';
import { LIFE_SHORTCUTS } from '../src/game/quickbar.js';
import { itemArtSrc, hasIcon, skillIconSVG } from '../src/render/icons.js';
import {
  COGS, COGS_PER_BAR, GADGET_KINDS, TINKER_ITEM_IDS, GRADES, TINKER_RECIPES, gadgetId, parseGadget, gadgetsFor, REPAIR_KIT, SCRAP, FINE, BOSS,
} from '../src/data/tinkering.js';
import { BENCH_ANCHORS, partsOf, isBossGear } from '../src/game/tinkering.js';
import { islandPayout } from '../src/game/islandlife.js';
import { APIARIES, FRAME } from '../src/data/beekeeping.js';
import { takeApartHTML, gadgetsHTML } from '../src/ui/tinkerui.js';
import { playerAt, gatherHour, bestMake, measureMake, GATHER } from '../tools/balance/productionxp.mjs';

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
const ADJ = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
function standBy(g, obj) {
  for (const [dx, dy] of ADJ) {
    const x = obj.x + dx, y = obj.y + dy;
    if (!g.world.isBlocked(x, y) && !g.world.objectAt(x, y)) { g.player.x = g.player.tx = x; g.player.y = g.player.ty = y; g.player.path = []; return; }
  }
  throw new Error(`no room beside ${obj.objId}`);
}
const bench = (g) => g.world.objects.find((o) => o.objId === 'tinker_bench');
const slotOf = (g, id) => g.inventory.slots.findIndex((s) => s?.id === id);

// ---------------- The tables ----------------

test('cogs for every metal, four grades of every gadget, a repair kit: each an item with a recipe', () => {
  assert.equal(COGS.length, 12);
  for (const c of COGS) {
    assert.ok(ITEMS[c.id] && ITEMS[c.bar], c.id);
    const r = TINKER_RECIPES.find((x) => x.result === c.id);
    assert.deepEqual(r.inputs, [[c.bar, 1]]);
    const bar = SMELT.find((s) => s.result === c.bar);
    assert.equal(r.level, resourceLevel(workshopTier(bar.level)), c.id);
    assert.equal(r.qty, COGS_PER_BAR);
    assert.ok(!r.choice, 'cogs are what "Tinker all here" makes');
  }
  for (const kind of Object.keys(GADGET_KINDS)) for (const G of GRADES) {
    const id = gadgetId(kind, G.id);
    assert.ok(ITEMS[id]?.gadget && !ITEMS[id].stackable, id);
    assert.deepEqual(parseGadget(id), { kind, grade: G });
    const r = TINKER_RECIPES.find((x) => x.result === id);
    assert.ok(r?.choice && r.inputs.every(([i]) => ITEMS[i]), `${id}: a recipe made by choice, of real items`);
  }
  assert.ok(ITEMS[REPAIR_KIT] && ITEMS[SCRAP] && ITEMS[FINE] && ITEMS[BOSS]);
  // Every gadget serves a life skill, never combat.
  for (const K of Object.values(GADGET_KINDS)) for (const s of K.skills) assert.ok(!SKILL_BY_ID[s].combat, s);
  assert.equal(new Set(TINKER_RECIPES.map((r) => r.result)).size, TINKER_RECIPES.length);
  // The grades climb to the late game, and every boost stays small: the best
  // grade adds about one 75-rung of a skill's own unlocks.
  assert.deepEqual(GRADES.map((G) => G.level), [10, 60, 150, 250].map(resourceLevel));
  assert.deepEqual(GRADES.map((G) => ITEMS[gadgetId('ore_sorter', G.id)].value), [600, 3600, 9000, 15000]);
  assert.equal(TINKER_RECIPES.find((r) => r.result === REPAIR_KIT).level, resourceLevel(20));
  const caps = { double: 0.1, keep: 0.15, quick: 0.1, grow: 0.15, burn: 0.7, save: 0.08, contractCoins: 0.15 };
  for (const G of GRADES) for (const K of Object.values(GADGET_KINDS)) assert.ok(G.fx[K.fx] > 0 && G.fx[K.fx] <= caps[K.fx], `${G.id} ${K.name}`);
  for (let i = 1; i < GRADES.length; i++) for (const k of Object.keys(caps)) assert.ok(GRADES[i].fx[k] > GRADES[i - 1].fx[k], `${GRADES[i].id} beats ${GRADES[i - 1].id} at ${k}`);
  // Each has its sticker (cut from its vector, which stays as the fallback).
  assert.deepEqual([...TINKER_ITEM_IDS].sort(), Object.keys(ITEMS).filter((id) => id === REPAIR_KIT || ITEMS[id].gadget || /_cogs$|_parts$/.test(id)).sort());
  for (const id of TINKER_ITEM_IDS) assert.ok(itemArtSrc(id) === `assets/icons/item-${id}.webp` && hasIcon(id), id);
});

test('the tinker\'s benches stand in their towns, in the same place every boot', () => {
  const a = newGame(), b = newGame();
  assert.equal(a.tinkering.benches.length, BENCH_ANCHORS.length);
  assert.deepEqual(a.tinkering.benches, b.tinkering.benches);
  for (const c of a.tinkering.benches) {
    assert.equal(a.world.objectAt(c.x, c.y)?.objId, 'tinker_bench');
    assert.equal(a.world.zoneAt(c.x, c.y)?.name, c.zone);
  }
});

// ---------------- Making ----------------

test('the bench hammers bars into cogs at the making XP; "Tinker all here" makes cogs only', () => {
  const g = newGame(), b = bench(g);
  standBy(g, b);
  setLevel(g, 'tinkering', 99);
  g.inventory.add('iron_bar', 3);
  const r = TINKER_RECIPES.find((x) => x.result === 'iron_cogs');
  const xp0 = g.skills.xp.tinkering;
  g.startRecipe('tinkering', r, b, 1);
  for (let i = 0; i < 4 && g.player.action; i++) g.update(TICK_MS);
  assert.equal(g.inventory.count('iron_cogs'), COGS_PER_BAR);
  assert.ok(Math.abs(g.skills.xp.tinkering - xp0 - g.skills.xpAtLevel('tinkering', makeXp(g, 'tinkering', r.xp), 'resource')) < 1e-6);
  // With the parts for a gadget in the pack, Do all still only makes cogs.
  g.inventory.add(SCRAP, 10); g.inventory.add('coal', 10);
  assert.equal(nextJob(g, 'tinkering').recipe.group, 'cogs');
  g.startAll('tinkering', b);
  for (let i = 0; i < 6 && g.player.action; i++) g.update(TICK_MS);
  assert.equal(g.inventory.count('iron_bar'), 0);
  assert.equal(g.inventory.count('basic_ore_sorter'), 0, 'no gadget was made');
  // A gadget is made by choice.
  g.startRecipe('tinkering', TINKER_RECIPES.find((x) => x.result === 'basic_ore_sorter'), b, 1);
  for (let i = 0; i < 4 && g.player.action; i++) g.update(TICK_MS);
  assert.equal(g.inventory.count('basic_ore_sorter'), 1);
});

// ---------------- Taking gear apart ----------------

test('taking gear apart: scrap from anything, fine from good gear, boss parts from a boss\'s gear, and a little XP', () => {
  const g = newGame();
  setLevel(g, 'tinkering', 50);
  g.inventory.add('bronze_sword', 1);
  const p = partsOf('bronze_sword');
  assert.ok(p.scrap >= 1 && p.fine === 0 && !p.boss);
  const xp0 = g.skills.xp.tinkering;
  const got = g.tinkering.takeApart(slotOf(g, 'bronze_sword'));
  assert.equal(got.scrap, p.scrap);
  assert.equal(g.inventory.count('bronze_sword'), 0);
  assert.equal(g.inventory.count(SCRAP), p.scrap);
  assert.ok(g.skills.xp.tinkering > xp0);
  // Good gear gives fine parts; a boss's own gear boss parts.
  const good = Object.keys(ITEMS).find((id) => ITEMS[id].equip?.bonuses && !ITEMS[id].tool && Object.values(ITEMS[id].equip.req || {}).some((l) => l >= 60) && !isBossGear(id));
  assert.ok(partsOf(good).fine >= 1, good);
  assert.ok(partsOf('tiger_kris').boss, 'a boss unique gives boss parts');
  g.inventory.add('tiger_kris', 1);
  const b = g.tinkering.takeApart(slotOf(g, 'tiger_kris'));
  assert.ok(b.boss >= 1 && g.inventory.count(BOSS) === b.boss);
  // The window lists what's in the pack.
  g.inventory.add('iron_sword', 1);
  assert.match(takeApartHTML(g), /Iron sword[\s\S]*Take apart/);
});

test('"Take apart all spare" never takes a piece you wear or would wear, nor boss gear', () => {
  const g = newGame();
  const worn = g.equipment.get('weapon');
  g.inventory.add('tiger_kris', 1);
  g.inventory.add('bronze_dagger', 1);   // another class's weapon: spare
  const spare = g.tinkering.spareSlots().map((i) => g.inventory.slotAt(i).id);
  assert.ok(!spare.includes('tiger_kris'), 'boss gear is kept');
  assert.ok(!spare.includes(worn));
  g.tinkering.takeApartAll();
  assert.equal(g.inventory.count('tiger_kris'), 1);
});

// ---------------- Gadgets ----------------

test('a carried gadget adds its bonus to its skill\'s unlocks; only the best counts; nothing for other skills', () => {
  const g = newGame();
  const base = unlockFx(g, 'mining').double || 0;
  g.inventory.add('basic_ore_sorter', 1);
  assert.ok(Math.abs((unlockFx(g, 'mining').double || 0) - base - GRADES[0].fx.double) < 1e-9);
  g.inventory.add('fine_ore_sorter', 1);
  assert.ok(Math.abs((unlockFx(g, 'mining').double || 0) - base - GRADES[1].fx.double) < 1e-9, 'the better one counts, not both');
  assert.equal(unlockFx(g, 'fishing').double || 0, unlockFxAt('fishing', g.skills.level('fishing')).double || 0, 'no help for another skill');
  // The toolkit serves every making skill; the seed drill speeds crops; bellows lengthen fires.
  g.inventory.add('basic_toolkit', 1);
  for (const s of ['smithing', 'crafting', 'fletching', 'cooking', 'construction']) assert.ok((unlockFx(g, s).save || 0) >= GRADES[0].fx.save, s);
  const withoutDrill = growTicks(g, 1000);
  g.inventory.add('master_seed_drill', 1);
  assert.ok(growTicks(g, 1000) < withoutDrill);
  assert.deepEqual(gadgetsFor('combat'), []);
});

test('a pollinator drone fills hive frames faster, and each harvest wears it', () => {
  const g = newGame(), a = APIARIES[0];
  const t0 = g.bees.fillTicks(a);
  g.inventory.add('grand_pollinator_drone', 1);
  const reduction = Math.min(0.5, (unlockFxAt('beekeeping', 1).grow || 0) + GRADES[3].fx.grow);
  assert.equal(g.bees.fillTicks(a), Math.max(1, Math.round(a.fill * (1 - reduction) / 1.10)));
  assert.ok(g.bees.fillTicks(a) < t0);
  assert.equal(unlockFx(g, 'farming').grow || 0, unlockFxAt('farming', 1).grow || 0, 'no help for the crops');
  const h = g.bees.hives.find((o) => !o.home);
  g.inventory.add('bee_smoker', 1); g.inventory.add(FRAME, 1);
  g.bees.stock(h); h.fillLeft = 0;
  assert.ok(g.bees.harvest(h));
  assert.equal(g.tinkering.usesLeft('grand_pollinator_drone'), GRADES[3].uses - 1);
});

test('the island gadgets: a camera rig and a tide chart pay a little more on daily orders, and never wear', () => {
  const g = newGame();
  const before = { photo: islandPayout(g, 'photography', 1000), sail: islandPayout(g, 'sailing', 1000) };
  g.inventory.add('grand_camera_rig', 1);
  assert.equal(islandPayout(g, 'photography', 1000), Math.round(before.photo * 1 + 1000 * GRADES[3].fx.contractCoins));
  assert.equal(islandPayout(g, 'sailing', 1000), before.sail, 'a camera rig is no help at sea');
  g.inventory.add('basic_tide_chart', 1);
  assert.equal(islandPayout(g, 'sailing', 1000), Math.round(before.sail + 1000 * GRADES[0].fx.contractCoins));
  for (let i = 0; i < 5; i++) g.tinkering.wearGadget('photography');
  assert.equal(g.tinkering.usesLeft('grand_camera_rig'), GRADES[3].uses, 'it never wears');
  assert.match(gadgetsHTML(g), /Never wears out/);
});

test('a gadget wears with each use, stops helping when worn out, and a repair kit in the pack patches it up', () => {
  const g = newGame(), id = 'basic_ore_sorter', uses = GRADES[0].uses;
  g.inventory.add(id, 1);
  const a = { type: 'mine', obj: { def: {} } };
  const once = () => runSkillAction(g, a, () => { g.inventory.add('copper_ore', 1); return true; });
  once();
  assert.equal(g.tinkering.usesLeft(id), uses - 1);
  g.tinkering.wear[id] = 1;
  once();
  assert.equal(g.tinkering.usesLeft(id), 0, 'worn out');
  assert.equal(g.tinkering.gadgetFor('mining'), null, 'no help while worn out');
  assert.match(gadgetsHTML(g), /Worn out/);
  g.inventory.add(REPAIR_KIT, 1);
  g.tinkering.wear[id] = 1;
  once();
  assert.equal(g.tinkering.usesLeft(id), uses, 'patched up');
  assert.equal(g.inventory.count(REPAIR_KIT), 0, 'the kit is used');
  // A failed action (nothing gained) doesn't wear it.
  runSkillAction(g, a, () => false);
  assert.equal(g.tinkering.usesLeft(id), uses);
});

test('a gadget really pays: mining copper with an ore sorter gives more doubles', () => {
  const was = UNLOCKS.on; UNLOCKS.on = false;
  try {
    const mined = (gadget) => {
      const g = newGame();
      g._unlockSeed = 1;
      if (gadget) g.inventory.add(gadget, 1);
      const a = { type: 'mine', obj: { def: { gives: 'copper_ore' } } };
      let n = 0;
      for (let i = 0; i < 2000; i++) {
        runSkillAction(g, a, () => { g.inventory.add('copper_ore', 1); return true; });
        n += g.inventory.count('copper_ore');
        g.inventory.remove('copper_ore', g.inventory.count('copper_ore'));
      }
      return n;
    };
    const plain = mined(null), sorted = mined('master_ore_sorter');
    assert.equal(plain, 2000, 'no doubles without unlocks or a gadget');
    const extra = (sorted - plain) / 2000;
    assert.ok(extra > GRADES[2].fx.double * 0.6 && extra < GRADES[2].fx.double * 1.4, `the master sorter gave ${(extra * 100).toFixed(1)}% doubles`);
  } finally { UNLOCKS.on = was; }
});

// ---------------- XP parity ----------------

test('XP an hour: Tinkering pays what the other making skills do at levels 30, 99, 200 and 500', BALANCE, () => {
  const was = [UNLOCKS.on, GATHER_FUN.on, FISH_SCHOOL.on, NODE_JACKPOT.on, LEVEL_HAUL.on];
  UNLOCKS.on = GATHER_FUN.on = FISH_SCHOOL.on = NODE_JACKPOT.on = LEVEL_HAUL.on = true;
  try {
    for (const L of [30, 99, 200, 500]) {
      const g = playerAt(L, 20261112);
      const { perItem, best } = gatherHour(g);
      const avg = GATHER.reduce((a, s) => a + best[s].perHour, 0) / GATHER.length;
      const hour = (skill) => {
        const m = bestMake(g, skill, perItem);
        let xp = measureMake(g, m.r, 6);
        for (const c of m.chain) if (c.r.skill === skill) xp += c.n * measureMake(g, c.r, 6);
        return xp / m.hours;
      };
      const tk = hour('tinkering');
      const others = ['smithing', 'crafting', 'fletching'].map(hour);
      const making = others.reduce((a, b) => a + b, 0) / others.length;
      assert.ok(tk / avg > 0.85 && tk / avg < 1.15, `level ${L}: Tinkering ${(tk / avg).toFixed(2)}x the gathering average`);
      assert.ok(tk / making > 0.85 && tk / making < 1.15, `level ${L}: Tinkering ${(tk / making).toFixed(2)}x Smithing, Crafting and Fletching`);
    }
  } finally { [UNLOCKS.on, GATHER_FUN.on, FISH_SCHOOL.on, NODE_JACKPOT.on, LEVEL_HAUL.on] = was; }
  const t = PRODUCTION_XP_MULT.tinkering;
  for (const [l, m] of t) assert.ok(Math.abs(makeXpMult('tinkering', l) - m) < 1e-9);
  assert.equal(makeXpMult('tinkering', 9999), t.at(-1)[1]);
});

// ---------------- Wiring ----------------

test('Tinkering is wired in: skill, guide, unlocks, golden hours, perk, pet, shortcuts, For you, icons', () => {
  assert.equal(SKILL_BY_ID.tinkering.group, 'making');
  assert.ok(MAKE_SKILLS.includes('tinkering') && SKILL_GUIDES.tinkering.where.includes('tinker_bench'));
  assert.equal(recipesFor('tinkering').length, TINKER_RECIPES.length);
  assert.deepEqual(SKILL_UNLOCKS.tinkering.map((u) => u.level), [10, 25, 50, 75, 99]);
  assert.ok(SKILL_HOURS.tinkering && LIFE_PERKS.tinkering);
  assert.ok(SKILL_PETS.tinkering && PET_ART.has('pet_tinkering'));
  assert.ok(LIFE_SHORTCUTS.includes('tinkering') && TRAIN_SKILLS.includes('tinkering'));
  assert.ok(OBJECTS.tinker_bench);
  assert.match(skillIconSVG('tinkering'), /assets\/icons\/skill-tinkering\.webp/);
});

// ---------------- Saves ----------------

test('a save from before Tinkering loads at level 1; gadget wear round-trips', () => {
  const g = newGame();
  assert.ok(saveGame(g));
  const raw = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  delete raw.skills.tinkering;
  delete raw.tinkering;
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.equal(g2.skills.level('tinkering'), 1);
  assert.deepEqual(g2.tinkering.wear, {});
  g2.ui = new Proxy({}, { get: () => () => {} });
  g2.tinkering.wear = { basic_ore_sorter: 17, not_a_gadget: 5 };
  setLevel(g2, 'tinkering', 60);
  assert.ok(saveGame(g2));
  const g3 = new Game();
  assert.ok(loadGame(g3));
  assert.equal(g3.skills.level('tinkering'), 60);
  assert.deepEqual(g3.tinkering.wear, { basic_ore_sorter: 17 });
});
