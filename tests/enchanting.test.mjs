// Enchanting: rune essence mined at island deposits, runes, glyphs and
// charms made at the table, glyphs bound onto gear (empowered, lifted out,
// transmuted, shattered), arcane shards from bosses and champions, and what
// the six kinds do in a fight. Also: its XP an hour matches the other making
// skills at levels 30, 99, 200 and 500, a full set of glyphs is a clear but
// bounded gain, its wiring is all there, and old saves load with it at level 1.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { saveGame, loadGame, clearSave } from '../src/game/save.js';
import { SAVE_KEY, TICK_MS } from '../src/config.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { findPath } from '../src/engine/pathfinding.js';
import { readResumeTask } from '../src/game/resumetask.js';
import { safeRouteCfg } from '../src/game/whatnext.js';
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
import { nextJob } from '../src/game/autoprocess.js';
import { recipesFor, SKILL_GUIDES, MAKE_SKILLS } from '../src/game/skillguide.js';
import { TRAIN_SKILLS } from '../src/game/foryou.js';
import { LIFE_SHORTCUTS } from '../src/game/quickbar.js';
import { itemIconSVG, skillIconSVG } from '../src/render/icons.js';
import { statSheet } from '../src/game/statsheet.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import {
  ESSENCE, ESSENCE_DEPOSITS, SHARD, GLYPH_KINDS, GLYPH_TIERS, CHARM_GRADES, CHARM_MS, ENCHANT_RECIPES, POWER_CAP, GLYPH_FX, glyphId, charmId,
  parseGlyph, parseCharm, empowerCost, liftCost, transmuteCost, glyphPower, SECOND_SOCKET_LEVEL,
  GLYPH_KIND_IDS, procChance, PROC_KINDS, PROC_BUDGET, kindRunes, fxText,
} from '../src/data/enchanting.js';
import { CIRCLE_ANCHORS, gearSide, socketCount, onPlayerHit, onPlayerHurt, shardLoot, setEnchantRand, glyphMod } from '../src/game/enchanting.js';
import { critNow, speedNow } from '../src/game/statsheet.js';
import { mulberry32 } from '../src/game/pets.js';
import { existsSync } from 'node:fs';
import { bindHTML, glyphMark, glyphTipHTML } from '../src/ui/enchantui.js';
import { glyphRecommendations } from '../src/game/glyphAdvice.js';
import { glyphAdviceHTML, glyphEffectHTML, glyphUsageHTML } from '../src/ui/glyphguide.js';
import { skillListHTML } from '../src/ui/skillguideui.js';
import { statsPanelHTML } from '../src/ui/statspanel.js';
import { playerAt, gatherHour, bestMake, measureMake, GATHER } from '../tools/balance/productionxp.mjs';
import { bigDps, hurtRate } from '../tools/balance/enchanting.mjs';

import { BALANCE } from './balance-gate.mjs';
function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame(classId = 'corsair') {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseClass(classId);
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];   // nothing to interrupt the work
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
const table = (g) => g.world.objects.find((o) => o.objId === 'enchanting_table');
const always = () => 0;   // every glyph chance comes up
const never = () => 0.999;

// ---------------- The tables ----------------

test('every glyph kind has seven tiers and four charms, each an item with a recipe; ids parse back', () => {
  assert.equal(GLYPH_TIERS.length, 7);
  assert.equal(CHARM_GRADES.length, 4);
  // The first six, then the second circle of seven and the four chance kinds.
  assert.equal(Object.keys(GLYPH_KINDS).length, 17);
  assert.deepEqual(Object.keys(GLYPH_KINDS).slice(0, 6), ['ember', 'frost', 'storm', 'ward', 'thorns', 'renewal'], 'the first six keep their ids and order');
  assert.equal(Object.values(GLYPH_KINDS).filter((k) => k.side === 'offence').length, 9);
  assert.equal(Object.values(GLYPH_KINDS).filter((k) => k.side === 'defence').length, 8);
  for (const kind of Object.keys(GLYPH_KINDS)) {
    for (const T of GLYPH_TIERS) {
      const id = glyphId(kind, T.t);
      assert.ok(ITEMS[id]?.glyph, id);
      assert.deepEqual(parseGlyph(id), { kind, t: T.t });
      const r = ENCHANT_RECIPES.find((x) => x.result === id);
      assert.ok(r && r.level === T.level && r.choice, `${id} has a recipe made by choice`);
      assert.ok(r.inputs.every(([i]) => ITEMS[i]), `${id}'s inputs are items`);
      if (T.t > 1) assert.ok(r.inputs.some(([i]) => i === T.crystal[0]), `${id} takes a Mining crystal`);
    }
    for (const G of CHARM_GRADES) {
      const id = charmId(kind, G.id);
      assert.ok(ITEMS[id]?.charm, id);
      assert.equal(parseCharm(id).kind, kind);
      const recipe = ENCHANT_RECIPES.find((x) => x.result === id);
      assert.equal(recipe.level, G.level);
      assert.ok(recipe?.inputs.some(([i]) => i === G.relic), `${id} takes an Archaeology find`);
      assert.ok(recipe.inputs.every(([i]) => ITEMS[i]), `${id}'s inputs are items`);
    }
  }
  // Runes for Magic come from essence.
  for (const rune of ['air_rune', 'mind_rune', 'water_rune', 'earth_rune', 'fire_rune', 'chaos_rune', 'nature_rune', 'death_rune', 'blood_rune']) {
    assert.ok(ENCHANT_RECIPES.some((r) => r.result === rune && r.inputs.some(([i]) => i === ESSENCE)), rune);
  }
  assert.ok(ITEMS[ESSENCE] && ITEMS[SHARD]);
  assert.equal(new Set(ENCHANT_RECIPES.map((r) => r.result)).size, ENCHANT_RECIPES.length, 'one recipe an item');
  // Tiers climb in level and power, into the late game.
  for (let i = 1; i < GLYPH_TIERS.length; i++) assert.ok(GLYPH_TIERS[i].level > GLYPH_TIERS[i - 1].level && GLYPH_TIERS[i].power > GLYPH_TIERS[i - 1].power);
  assert.deepEqual(GLYPH_TIERS.map((t) => t.level), [10, 36, 55, 100, 160, 250, 400].map(resourceLevel));
  assert.deepEqual(CHARM_GRADES.map((g) => g.level), [25, 100, 200, 400].map(resourceLevel));
  // No real-world religious marks: the icons are flames, snowflakes, sparks, shields, sprigs and leaves.
  for (const kind of Object.keys(GLYPH_KINDS)) assert.ok(itemIconSVG(glyphId(kind, 1)).includes(`assets/icons/item-${glyphId(kind, 1)}.webp`), `${kind}: its sticker`);
});

// ---------------- The circles and essence ----------------

test('the enchanting circles keep their tables and old mining tasks point to the new deposits', () => {
  const a = newGame(), b = newGame();
  assert.equal(a.enchanting.circles.length, CIRCLE_ANCHORS.length);
  assert.deepEqual(a.enchanting.circles, b.enchanting.circles, 'deterministic');
  for (const c of a.enchanting.circles) {
    const objs = a.world.objects.filter((o) => o.x >= c.x && o.x < c.x + 5 && o.y >= c.y && o.y < c.y + 3);
    assert.equal(objs.filter((o) => o.objId === 'enchanting_table').length, 1, `${c.name} has a table`);
    assert.ok(objs.every((o) => o.objId !== 'essence_crystal'), `${c.name} has room around its table`);
    for (const o of objs) assert.equal(a.world.zoneAt(o.x, o.y)?.name, c.zone);
    const saved = readResumeTask(a, { kind: 'work', id: 'essence_crystal', x: c.x, y: c.y + 1 });
    assert.equal(a.world.objectAt(saved?.x, saved?.y)?.objId, 'essence_crystal');
  }
});

for (const layout of ['legacy', 'singapore']) {
  test(`${layout} essence deposits appear around the map and have clear routes from their local stops`, () => {
    const game = new Game({ layout }), { world } = game;
    const regions = new Set();
    for (const { id, name, stop, sites } of ESSENCE_DEPOSITS) {
      const area = world.groves.find((zone) => zone.id === id && zone.kind === 'quarry');
      assert.ok(area?.count >= 1 && area.count <= sites.length, name);
      assert.equal(world.objectAt(area.cx, area.cy)?.objId, 'essence_crystal');
      const station = world.station(stop);
      const arrival = station.access === 'ferry'
        ? world.ferryLinks.flatMap(({ from, to }) => [from, to]).find((port) => port.placeId === stop)
        : station;
      game._placePlayer(arrival.x, arrival.y);
      const safe = safeRouteCfg(game);
      const rocks = world.objectsIn(area.x0, area.y0, area.x1, area.y1).filter((o) => o.objId === 'essence_crystal');
      assert.equal(rocks.length, area.count);
      for (const rock of rocks) {
        const region = world.zoneAt(rock.x, rock.y)?.name;
        assert.notEqual(region, 'Kampong Glam');
        regions.add(region);
        const path = findPath(safe, arrival, rock, { range: 1, maxNodes: 3000 });
        assert.ok(path.length > 0 && path.length <= 32, `${name} is a short safe walk from ${station.name}`);
        assert.equal(rock.def.level, 1);
        assert.equal(rock.def.gives, ESSENCE);
      }
    }
    assert.equal(regions.size, ESSENCE_DEPOSITS.length);
  });
}

test('Mining an essence crystal gives rune essence and Mining XP, and the crystal never runs dry', () => {
  const g = newGame();
  const rock = g.world.objects.find((o) => o.objId === 'essence_crystal');
  standBy(g, rock);
  g.inventory.add('bronze_pickaxe', 1);
  g.equipItem(g.inventory.slots.findIndex((s) => s?.id === 'bronze_pickaxe'));
  const xp0 = g.skills.xp.mining;
  g.defaultObjectAction(rock);
  for (let i = 0; i < 60; i++) g.update(TICK_MS);
  assert.ok(g.inventory.count(ESSENCE) >= 20, `mined ${g.inventory.count(ESSENCE)} essence`);
  assert.ok(g.skills.xp.mining > xp0);
  assert.ok(!rock.depleted, 'still standing');
  assert.equal(g.player.action?.type, 'mine', 'still mining');
});

// ---------------- Making ----------------

test('the table makes runes from essence at the making XP; "Enchant all here" makes runes only, never glyphs or charms', () => {
  const g = newGame();
  const t = table(g);
  standBy(g, t);
  setLevel(g, 'enchanting', 99);   // a level a million XP wide: no make levels up part-way (the multiple eases with level)
  g.inventory.add(ESSENCE, 10);
  const r = ENCHANT_RECIPES.find((x) => x.result === 'air_rune');
  const xp0 = g.skills.xp.enchanting;
  g.startRecipe('enchanting', r, t, 1);
  for (let i = 0; i < 4 && g.player.action; i++) g.update(TICK_MS);
  assert.equal(g.inventory.count('air_rune'), r.qty);
  assert.ok(Math.abs(g.skills.xp.enchanting - xp0 - g.skills.xpAtLevel('enchanting', makeXp(g, 'enchanting', r.xp), 'resource')) < 1e-6);
  // With fire runes and essence for a glyph in the pack, Do all still only turns essence into runes.
  g.inventory.add('fire_rune', 40);
  const job = nextJob(g, 'enchanting');
  assert.equal(job.recipe.group, 'runes', 'Do all picks a rune');
  g.startAll('enchanting', t);
  for (let i = 0; i < 6 && g.player.action; i++) g.update(TICK_MS);
  assert.equal(g.inventory.count(ESSENCE), 0, 'all the essence became runes');
  assert.equal(g.inventory.count(glyphId('ember', 1)), 0, 'no glyph was made');
  // A glyph is made by choice.
  g.inventory.add(ESSENCE, 4);
  g.startRecipe('enchanting', ENCHANT_RECIPES.find((x) => x.result === glyphId('ember', 1)), t, 1);
  for (let i = 0; i < 4 && g.player.action; i++) g.update(TICK_MS);
  assert.equal(g.inventory.count(glyphId('ember', 1)), 1);
});

test('Empyrean glyphs and charms use the new gathering chains at the table and survive a save', () => {
  const g = newGame(), t = table(g), weapon = g.equipment.get('weapon');
  const glyph = glyphId('ember', 7), charm = charmId('ward', 'empyrean');
  const make = (r) => {
    g.startRecipe('enchanting', r, t, 1);
    for (let i = 0; i < 4 && g.player.action; i++) g.update(TICK_MS);
  };
  const empyrean = GLYPH_TIERS.at(-1).level;
  setLevel(g, 'enchanting', empyrean - 1);
  standBy(g, t);
  for (const [id, ingredients] of [
    [glyph, ['empyrean_ore', 'empyrean_nacre', 'dawn_silk_paper']],
    [charm, ['prism_glass', 'simurgh_pinions']],
  ]) {
    const r = ENCHANT_RECIPES.find((entry) => entry.result === id);
    assert.equal(r.level, empyrean);
    assert.ok(ingredients.every((item) => r.inputs.some(([input]) => input === item)));
    for (const [item, qty] of r.inputs) g.inventory.add(item, qty);
    make(r);
    assert.equal(g.inventory.count(id), 0);
  }
  setLevel(g, 'enchanting', empyrean);
  for (const id of [glyph, charm]) {
    const r = ENCHANT_RECIPES.find((entry) => entry.result === id);
    make(r);
    assert.equal(g.inventory.count(id), 1);
  }
  for (const id of ['empyrean_ore', 'empyrean_nacre', 'dawn_silk_paper', 'prism_glass', 'simurgh_pinions']) {
    assert.equal(g.inventory.count(id), 0);
  }
  assert.ok(g.enchanting.bind(weapon, glyph));
  assert.ok(g.enchanting.useCharm(g.inventory.slots.findIndex((slot) => slot?.id === charm)));
  assert.ok(g.enchanting.power().ember > glyphPower(6));
  assert.equal(g.enchanting.power().ward, glyphPower(7));
  assert.ok(saveGame(g));
  const reloaded = new Game();
  assert.ok(loadGame(reloaded));
  assert.deepEqual(reloaded.enchanting.on(weapon), [{ k: 'ember', t: 7, e: 0 }]);
  assert.equal(reloaded.enchanting.charm.id, charm);
});

// ---------------- Binding ----------------

test('binding: sides, level gates, a second weapon socket and empowerment on a higher tier', () => {
  const g = newGame(), en = g.enchanting;
  const sword = g.equipment.get('weapon');
  assert.equal(gearSide(sword), 'offence');
  assert.equal(gearSide('bronze_platebody'), 'defence');
  assert.equal(gearSide('bronze_pickaxe'), null, 'tools take no glyphs');
  g.inventory.add(glyphId('ember', 1), 3); g.inventory.add(glyphId('ward', 1), 1); g.inventory.add(glyphId('storm', 2), 1);
  setLevel(g, 'enchanting', GLYPH_TIERS[0].level - 1);
  assert.ok(en.whyNot(sword, glyphId('ember', 1)).includes(`Enchanting ${GLYPH_TIERS[0].level}`));
  setLevel(g, 'enchanting', GLYPH_TIERS[0].level);
  assert.match(en.whyNot(sword, glyphId('ward', 1)), /Ember, Frost, Storm/, 'a weapon takes no Ward');
  assert.equal(socketCount(g, sword), 1);
  assert.ok(en.bind(sword, glyphId('ember', 1)));
  assert.equal(g.inventory.count(glyphId('ember', 1)), 2, 'the glyph is used up');
  assert.deepEqual(en.on(sword), [{ k: 'ember', t: 1, e: 0 }]);
  assert.equal(en.power().ember, glyphPower(1));
  assert.ok(glyphMark(g, sword).includes('glyph-aura'), 'the icon shimmers');
  assert.equal(SECOND_SOCKET_LEVEL, resourceLevel(60));
  setLevel(g, 'enchanting', SECOND_SOCKET_LEVEL - 1);
  assert.equal(socketCount(g, sword), 1);
  setLevel(g, 'enchanting', SECOND_SOCKET_LEVEL);
  assert.equal(socketCount(g, sword), 2);
  g.inventory.add(SHARD, 100);
  assert.ok(en.empower(sword, 0));
  assert.equal(g.inventory.count(SHARD), 100 - empowerCost(1, 0));
  assert.ok(en.bind(sword, glyphId('storm', 2)), 'into the second socket');
  assert.equal(en.on(sword).length, 2);
  // Binding a higher Ember over the first keeps its +1.
  g.inventory.add(glyphId('ember', 3), 1);
  assert.ok(en.bind(sword, glyphId('ember', 3), 0));
  assert.deepEqual(en.on(sword)[0], { k: 'ember', t: 3, e: 1 });
  assert.ok(Math.abs(en.power().ember - glyphPower(3, 1)) < 1e-9);
  // Every copy carries it: the same id in the pack shows it too.
  g.inventory.add(sword, 1);
  assert.equal(en.on(sword).length, 2);
});

test('empower, lift out, transmute and shatter: their shard and essence costs, and what each leaves', () => {
  const g = newGame(), en = g.enchanting, sword = g.equipment.get('weapon');
  setLevel(g, 'enchanting', GLYPH_TIERS[2].level);
  g.inventory.add(glyphId('frost', 3), 1);
  en.bind(sword, glyphId('frost', 3));
  // No shards: nothing happens.
  assert.equal(en.empower(sword, 0), false);
  g.inventory.add(SHARD, 200); g.inventory.add(ESSENCE, 100);
  for (let e = 0; e < 3; e++) assert.ok(en.empower(sword, 0));
  assert.equal(en.empower(sword, 0), false, 'at most +3');
  assert.equal(g.inventory.count(SHARD), 200 - [0, 1, 2].reduce((a, e) => a + empowerCost(3, e), 0));
  // Transmute keeps tier and empowerment, same side only.
  const s0 = g.inventory.count(SHARD), e0 = g.inventory.count(ESSENCE);
  assert.equal(en.transmute(sword, 0, 'ward'), false, 'not across sides');
  assert.ok(en.transmute(sword, 0, 'storm'));
  assert.deepEqual(en.on(sword)[0], { k: 'storm', t: 3, e: 3 });
  assert.equal(g.inventory.count(SHARD), s0 - transmuteCost(3).shards);
  assert.equal(g.inventory.count(ESSENCE), e0 - transmuteCost(3).essence);
  // Lift out: the glyph comes back whole (its empowerment is spent).
  const s1 = g.inventory.count(SHARD);
  assert.ok(en.lift(sword, 0));
  assert.equal(g.inventory.count(glyphId('storm', 3)), 1);
  assert.equal(g.inventory.count(SHARD), s1 - liftCost(3));
  assert.equal(en.has(sword), false);
  // Shatter: free, and the glyph is gone.
  en.bind(sword, glyphId('storm', 3));
  const s2 = g.inventory.count(SHARD);
  assert.ok(en.shatter(sword, 0));
  assert.equal(en.has(sword), false);
  assert.equal(g.inventory.count(glyphId('storm', 3)), 0);
  assert.equal(g.inventory.count(SHARD), s2);
});

test('the Bind glyphs window lists worn gear and its sockets, with the glyphs that fit', () => {
  const g = newGame();
  setLevel(g, 'enchanting', GLYPH_TIERS[0].level);
  const sword = g.equipment.get('weapon');
  g.inventory.add(glyphId('ember', 1), 1); g.inventory.add(glyphId('ward', 1), 1);
  const html = bindHTML(g, sword);
  assert.match(html, /Worn/);
  assert.match(html, /Bind Ember glyph I/);
  assert.ok(!/Bind Ward glyph I/.test(html), 'a Ward glyph is not offered for a weapon');
  g.enchanting.bind(sword, glyphId('ember', 1));
  const after = bindHTML(g, sword);
  assert.match(after, /Ember I/);
  assert.match(after, /Empower \+1/);
  assert.match(after, /Lift out/);
  assert.match(after, /Into Frost/);
  assert.match(after, /Shatter/);
});

test('every glyph and charm has a visible tier effect, including locked recipes', () => {
  for (const k of GLYPH_KIND_IDS) {
    for (const T of GLYPH_TIERS) {
      const html = glyphEffectHTML(glyphId(k, T.t));
      assert.ok(html.includes(fxText(k, T.power)));
      assert.ok(html.includes(GLYPH_KINDS[k].side === 'offence' ? 'Offence' : 'Defence'));
    }
    for (const grade of CHARM_GRADES) {
      const html = glyphUsageHTML(charmId(k, grade.id));
      assert.ok(html.includes(fxText(k, glyphPower(grade.tier))));
      assert.match(html, /10 min/);
    }
  }
  assert.equal(glyphEffectHTML(ESSENCE), '');
  const guide = skillListHTML(newGame(), 'enchanting', { filter: 'kind:glyphs', search: 'poison' });
  assert.equal(guide.total, GLYPH_TIERS.length);
  assert.match(guide.html, /locked sgx-glyph/);
  assert.ok(guide.html.includes(fxText('venom', glyphPower(7))));
});

test('glyph advice follows unlocks, pack and bank without spending or binding', () => {
  const g = newGame();
  assert.match(glyphAdviceHTML(g), /Unlock at Enchanting/);
  setLevel(g, 'enchanting', GLYPH_TIERS[1].level);
  const { offence, defence } = glyphRecommendations(g);
  assert.equal(GLYPH_KINDS[offence.binding.k].side, 'offence');
  assert.equal(GLYPH_KINDS[defence.binding.k].side, 'defence');
  assert.equal(offence.binding.t, 2);
  g.inventory.add(offence.id, 1);
  g.bank.deposit(defence.id, 1);
  const before = g.enchanting.serialize();
  const advice = glyphAdviceHTML(g);
  assert.match(advice, /In pack/);
  assert.match(advice, /In bank/);
  assert.ok(advice.includes(`data-item="${offence.id}"`));
  assert.match(bindHTML(g, offence.gear), /Best in pack/);
  assert.equal(g.inventory.count(offence.id), 1);
  assert.equal(g.bank.count(defence.id), 1);
  assert.deepEqual(g.enchanting.serialize(), before);
});

test('personalised defence weighs damage prevention against max HP recovery', () => {
  const g = newGame();
  setLevel(g, 'enchanting', GLYPH_TIERS[0].level);
  g.player.target = { alive: true, def: { attackable: true, attack: 5000, maxHit: 40, attackSpeed: 4 } };
  g.maxHp = () => 10;
  assert.equal(glyphRecommendations(g).defence.binding.k, 'ward');
  g.maxHp = () => 5000;
  assert.equal(glyphRecommendations(g).defence.binding.k, 'renewal');
});

test('the binding preview and Stats separate empowered effects from combined active totals', () => {
  const g = newGame(), sword = g.equipment.get('weapon'), en = g.enchanting;
  setLevel(g, 'enchanting', GLYPH_TIERS[6].level);
  const glyph = { k: 'ember', t: 7, e: 3 };
  en.glyphs[sword] = [glyph, { ...glyph }];
  en._fx = null;
  const power = en.power();
  assert.equal(power.ember, POWER_CAP);
  assert.equal(en.previewPower(sword, 1, { k: 'echo', t: 1, e: 0 }).ember, glyphPower(7, 3));
  assert.equal(en.power(), power);
  assert.ok(glyphTipHTML(g, sword).includes(fxText('ember', glyphPower(7, 3))));
  assert.ok(statsPanelHTML(statSheet(g)).includes(fxText('ember', POWER_CAP)));
  assert.ok(bindHTML(g, sword).includes(fxText('echo', glyphPower(7, 3))));
});

// ---------------- In a fight ----------------

function foe(g, id = 'goblin', dx = 1, dy = 0) {
  const n = g.spawnNpc(id, g.player.x + dx, g.player.y + dy, { wander: 0 });
  n.maxHp = n.hp = 1e6;
  return n;
}

test('Venom ticks on each successful player hit and carries fractional damage', () => {
  const g = newGame(), npc = foe(g);
  const hp = npc.hp;
  g.enchanting.burn(npc, 2.5, 'venom');
  g.update(TICK_MS);
  g._damageFoeFromAttack(npc, 0);
  assert.equal(npc.hp, hp);
  g._damageFoeFromAttack(npc, 1);
  assert.equal(hp - npc.hp, 3);
  g._damageFoeFromAttack(npc, 1);
  assert.equal(hp - npc.hp, 7);
  g.update(GLYPH_FX.venom.secs * 1000);
  assert.equal(npc._venomDoses, null);
});

test('Ember burns, Frost chills (and chilled foes take more), Storm sparks and arcs to another foe', () => {
  const g = newGame(), en = g.enchanting, sword = g.equipment.get('weapon');
  setLevel(g, 'enchanting', GLYPH_TIERS[2].level);
  en.glyphs[sword] = [{ k: 'ember', t: 3, e: 0 }]; en._fx = null;
  setEnchantRand(always);
  const a = foe(g);
  onPlayerHit(g, a, 100);
  assert.equal(a._emberBurns.length, 1, 'a burn is lit');
  assert.ok(Math.abs(a._emberBurns[0].damage * GLYPH_FX.ember.secs - 100 * GLYPH_FX.ember.share * glyphPower(3)) < 1e-9);
  const hp = a.hp;
  g.update(TICK_MS);
  assert.equal(a.hp, hp, 'Ember waits for another hit');
  const damage = a._emberBurns[0].damage;
  g._damageFoeFromAttack(a, 1);
  assert.equal(hp - a.hp, 1 + Math.floor(damage), 'Ember ticks on a hit');
  g.update(GLYPH_FX.ember.secs * 1000);
  assert.equal(a._emberBurns, null);
  // Frost.
  en.glyphs[sword] = [{ k: 'frost', t: 3, e: 0 }]; en._fx = null;
  const b = foe(g, 'goblin', 1, 1);
  onPlayerHit(g, b, 100);
  assert.ok(b.slowTicks > 0, 'chilled');
  const hb = b.hp;
  onPlayerHit(g, b, 1000);
  assert.ok(hb - b.hp >= Math.round(1000 * GLYPH_FX.frost.brittle * glyphPower(3)), 'brittle: a chilled foe takes more');
  // Storm: the foe and one more nearby.
  en.glyphs[sword] = [{ k: 'storm', t: 3, e: 0 }]; en._fx = null;
  const c = foe(g, 'goblin', -1, 0), d = foe(g, 'goblin', -2, 0);
  d.target = g.player;
  const hc = c.hp, hd = d.hp;
  onPlayerHit(g, c, 1000);
  assert.equal(hc - c.hp, Math.round(1000 * GLYPH_FX.storm.share * glyphPower(3)));
  assert.ok(d.hp < hd, 'the spark arcs');
  // Nothing comes up: nothing happens.
  setEnchantRand(never);
  const e = foe(g, 'goblin', 0, 1);
  en.glyphs[sword] = [{ k: 'ember', t: 3, e: 0 }]; en._fx = null;
  onPlayerHit(g, e, 100);
  assert.ok(!e._emberBurns?.length);
});

test('Ward softens blows, Thorns strikes back, Renewal mends in a fight; a kind stops at its power cap', () => {
  const g = newGame(), en = g.enchanting;
  setLevel(g, 'enchanting', GLYPH_TIERS[5].level);
  const body = 'bronze_platebody';
  g.equipment.set('body', body);
  en.glyphs[body] = [{ k: 'ward', t: 6, e: 3 }]; en._fx = null;
  const n = foe(g);
  const P = glyphPower(6, 3);
  assert.equal(onPlayerHurt(g, n, 1000, 1000), Math.floor(1000 * (1 - GLYPH_FX.ward.per * P)));
  en.glyphs[body] = [{ k: 'thorns', t: 6, e: 0 }]; en._fx = null;
  const h = n.hp;
  assert.equal(onPlayerHurt(g, n, 1000, 1000), 1000, 'thorns does not soften');
  assert.equal(h - n.hp, Math.round(1000 * GLYPH_FX.thorns.per * glyphPower(6)));
  // Renewal: life mends while a foe is on you, not otherwise.
  en.glyphs[body] = [{ k: 'renewal', t: 6, e: 0 }]; en._fx = null;
  g.player.hp = 1;
  n.target = null; g.player.clearAction();
  en.tick();
  assert.equal(g.player.hp, 1, 'no mending out of a fight');
  n.target = g.player;
  for (let i = 0; i < 20; i++) en.tick();
  assert.ok(g.player.hp > 1, 'mending in a fight');
  // The cap: many glyphs of one kind add no more than POWER_CAP.
  for (const id of ['bronze_full_helm', 'bronze_platelegs', 'bronze_boots', 'bronze_kiteshield']) en.glyphs[id] = [{ k: 'ward', t: 6, e: 3 }];
  for (const [s, id] of [['head', 'bronze_full_helm'], ['legs', 'bronze_platelegs'], ['feet', 'bronze_boots'], ['shield', 'bronze_kiteshield']]) g.equipment.slots[s] = id;
  en.glyphs[body] = [{ k: 'ward', t: 6, e: 3 }]; en._fx = null;
  assert.equal(en.power().ward, POWER_CAP);
});

test('a real fight: an Ember glyph on the weapon lights burns that tick for style XP', () => {
  const g = newGame(), en = g.enchanting, sword = g.equipment.get('weapon');
  setLevel(g, 'enchanting', GLYPH_TIERS[0].level);
  en.glyphs[sword] = [{ k: 'ember', t: 1, e: 0 }]; en._fx = null;
  setEnchantRand(always);
  const n = foe(g);
  g.attackNpc(n);
  let burned = false;
  for (let i = 0; i < 20; i++) { g.update(TICK_MS); if (n._emberBurns?.length) burned = true; }
  assert.ok(burned, 'a blow lit a burn');
  assert.ok(n.hp < n.maxHp);
  setEnchantRand(Math.random);
});

// ---------------- Charms and shards ----------------

test('a charm gives its kind a glyph\'s power for ten minutes, one at a time', () => {
  const g = newGame(), en = g.enchanting;
  g.inventory.add(charmId('ember', 'lesser'), 1); g.inventory.add(charmId('ward', 'grand'), 1);
  en.useCharm(g.inventory.slots.findIndex((s) => s?.id === charmId('ember', 'lesser')));
  assert.equal(en.power().ember, glyphPower(2));
  assert.ok(statSheet(g).effects.some((e) => /ember charm/i.test(e.name)), 'the stat sheet lists it');
  en.useCharm(g.inventory.slots.findIndex((s) => s?.id === charmId('ward', 'grand')));
  assert.equal(en.power().ember, undefined, 'the new charm takes the old one\'s place');
  assert.equal(en.power().ward, glyphPower(6));
  for (let t = 0; t < CHARM_MS / TICK_MS + 1; t++) en.tick();
  assert.equal(en.charm, null, 'worn off');
  assert.equal(en.power().ward, undefined);
});

test('arcane shards: every boss leaves a few, a champion now and then, a strong monster rarely, a weak one never', () => {
  const g = newGame();
  setEnchantRand(Math.random);
  const boss = shardLoot(g, { boss: true, level: 300 }, {});
  assert.equal(boss[0][0], SHARD);
  assert.ok(boss[0][1] >= 2 + 2, `a level 300 boss leaves ${boss[0][1]}`);
  let champ = 0, strong = 0, weak = 0;
  for (let i = 0; i < 2000; i++) {
    champ += shardLoot(g, { level: 100 }, { champion: true }).length;
    strong += shardLoot(g, { level: 100 }, {}).length;
    weak += shardLoot(g, { level: 10 }, {}).length;
  }
  assert.ok(champ > 500 && champ < 900, `champions ${champ}/2000`);
  assert.ok(strong > 0 && strong < 30, `strong monsters ${strong}/2000`);
  assert.equal(weak, 0);
});

// ---------------- Gear windows ----------------

test('glyphs show in the gear tooltip\'s data, the stat sheet and the gear comparison', () => {
  const g = newGame(), en = g.enchanting, sword = g.equipment.get('weapon');
  setLevel(g, 'enchanting', GLYPH_TIERS[0].level);
  en.glyphs[sword] = [{ k: 'ember', t: 1, e: 0 }]; en._fx = null;
  const rows = statSheet(g).sections.find((s) => s.id === 'offence').rows;
  assert.ok(rows.some((r) => r.id === 'glyph-ember'), 'an Ember row on the stat sheet');
  const other = Object.keys(ITEMS).find((id) => ITEMS[id].equip?.slot === 'weapon' && id !== sword && gearSide(id) && !ITEMS[id].equip.req?.attack);
  const cmp = gearComparison(g, other);
  assert.deepEqual(cmp.glyphs.worn, ['Ember I']);
});

// ---------------- XP parity ----------------

test('XP an hour: Enchanting pays what the other making skills do at levels 30, 99, 200 and 500', BALANCE, () => {
  // Measured as tools/balance/productionxp.mjs does, with everything in play.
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
      const en = hour('enchanting');
      const others = ['smithing', 'crafting', 'fletching'].map(hour);
      const making = others.reduce((a, b) => a + b, 0) / others.length;
      assert.ok(en / avg > 0.85 && en / avg < 1.15, `level ${L}: Enchanting ${(en / avg).toFixed(2)}x the gathering average`);
      assert.ok(en / making > 0.85 && en / making < 1.15, `level ${L}: Enchanting ${(en / making).toFixed(2)}x Smithing, Crafting and Fletching`);
    }
  } finally { [UNLOCKS.on, GATHER_FUN.on, FISH_SCHOOL.on, NODE_JACKPOT.on, LEVEL_HAUL.on] = was; }
  const t = PRODUCTION_XP_MULT.enchanting;
  for (const [l, m] of t) assert.ok(Math.abs(makeXpMult('enchanting', l) - m) < 1e-9);
  assert.equal(makeXpMult('enchanting', 9999), t.at(-1)[1], 'held past the last');
});

// ---------------- Balance ----------------

test('a full set of tier-appropriate glyphs is a clear but bounded gain (long-fight damage, and life lost in a pack)', BALANCE, () => {
  // A small slice of tools/balance/enchanting.mjs: one class, two levels.
  for (const L of [99, 300]) {
    const d0 = bigDps('swordsman', L, {}, 400), d1 = bigDps('swordsman', L, { glyphs: true }, 400);
    const gain = d1 / d0 - 1;
    assert.ok(gain > 0.06 && gain < 0.4, `level ${L}: glyphs add ${Math.round(gain * 100)}% damage in a long fight`);
    const h0 = hurtRate('swordsman', L, {}, 120), h1 = hurtRate('swordsman', L, { glyphs: true }, 120);
    const cut = 1 - h1 / h0;
    assert.ok(cut > 0.05 && cut < 0.6, `level ${L}: glyphs cut life lost in a pack by ${Math.round(cut * 100)}%`);
  }
});

// ---------------- Wiring ----------------

test('Enchanting is wired in: skill, guide, unlocks, golden hours, perk, pet, shortcuts, For you, icons', () => {
  assert.equal(SKILL_BY_ID.enchanting.group, 'making');
  assert.ok(MAKE_SKILLS.includes('enchanting') && SKILL_GUIDES.enchanting.where.includes('enchanting_table'));
  assert.equal(recipesFor('enchanting').length, ENCHANT_RECIPES.length, 'the skill guide lists every recipe');
  assert.deepEqual(SKILL_UNLOCKS.enchanting.map((u) => u.level), [10, 25, 50, 75, 99]);
  assert.ok(SKILL_UNLOCKS.enchanting.some((u) => u.teleport));
  assert.ok(SKILL_HOURS.enchanting && LIFE_PERKS.enchanting);
  assert.ok(SKILL_PETS.enchanting && PET_ART.has('pet_enchanting'));
  assert.ok(LIFE_SHORTCUTS.includes('enchanting') && TRAIN_SKILLS.includes('enchanting'));
  assert.ok(OBJECTS.enchanting_table && OBJECTS.essence_crystal?.endless);
  assert.match(skillIconSVG('enchanting'), /assets\/icons\/skill-enchanting\.webp/);
});

// ---------------- Saves ----------------

test('a save from before Enchanting loads at level 1 with no glyphs; a new save round-trips glyphs and the charm', () => {
  const g = newGame();
  assert.ok(saveGame(g));
  const raw = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  delete raw.skills.enchanting;
  delete raw.enchanting;
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.equal(g2.skills.level('enchanting'), 1);
  assert.equal(g2.skills.xp.enchanting, 0);
  assert.deepEqual(g2.enchanting.glyphs, {});
  assert.equal(g2.enchanting.charm, null);
  // Glyphs and a charm round-trip; nonsense is dropped.
  const sword = g2.equipment.get('weapon');
  setLevel(g2, 'enchanting', GLYPH_TIERS[3].level);
  g2.enchanting.glyphs[sword] = [{ k: 'ember', t: 4, e: 2 }, { k: 'storm', t: 2, e: 0 }];
  g2.enchanting.glyphs.bronze_platebody = [{ k: 'ward', t: 1, e: 0 }];
  g2.enchanting.charm = { id: charmId('frost', 'greater'), kind: 'frost', tier: 4, ms: 123000 };
  g2.ui = new Proxy({}, { get: () => () => {} });
  assert.ok(saveGame(g2));
  const raw2 = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  raw2.enchanting.glyphs.bronze_platebody.push({ k: 'ember', t: 1, e: 0 });   // an offence glyph on armour: dropped
  raw2.enchanting.glyphs.no_such_item = [{ k: 'ember', t: 1, e: 0 }];
  globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(raw2));
  const g3 = new Game();
  assert.ok(loadGame(g3));
  assert.equal(g3.skills.level('enchanting'), GLYPH_TIERS[3].level);
  assert.deepEqual(g3.enchanting.on(sword), [{ k: 'ember', t: 4, e: 2 }, { k: 'storm', t: 2, e: 0 }]);
  assert.deepEqual(g3.enchanting.on('bronze_platebody'), [{ k: 'ward', t: 1, e: 0 }]);
  assert.equal(g3.enchanting.glyphs.no_such_item, undefined);
  assert.equal(g3.enchanting.charm.ms, 123000);
});

test('Equip best upgrades a glyphed main-hand weapon and carries the glyph to the new item', () => {
  const g = newGame('swordsman');
  const sword = g.equipment.get('weapon'), replacement = 'rune_sword', glyph = glyphId('ember', 1);
  setLevel(g, 'attack', 200);
  setLevel(g, 'enchanting', GLYPH_TIERS[0].level);
  g.inventory.add(replacement, 1);
  g.inventory.add(glyph, 1);
  assert.ok(g.enchanting.bind(sword, glyph));
  assert.ok(g.enchanting.power().ember);

  assert.equal(g.equipBest(), 1);
  assert.equal(g.equipment.get('weapon'), replacement);
  assert.ok(g.inventory.has(sword));
  assert.deepEqual(g.enchanting.on(sword), []);
  assert.deepEqual(g.enchanting.on(replacement), [{ k: 'ember', t: 1, e: 0 }]);
  assert.equal(g.enchanting.power().ember, glyphPower(1));
});

// ---------------- The second circle and the chance kinds ----------------

const NEW_KINDS = ['leech', 'precision', 'sunder', 'gale', 'bulwark', 'tide', 'swiftfoot', 'venom', 'echo', 'riposte', 'quake'];
const wearBody = (g) => { g.equipment.set('body', 'bronze_platebody'); return 'bronze_platebody'; };
/** Bind `kind` at tier `t` onto the right worn piece, nothing else (power cached afresh). */
function only(g, kind, t = 6, e = 0) {
  const en = g.enchanting, id = GLYPH_KINDS[kind].side === 'offence' ? g.equipment.get('weapon') : wearBody(g);
  en.glyphs = { [id]: [{ k: kind, t, e }] }; en._fx = null;
  return id;
}

test('the new kinds: each has a rune that exists, its own rune mix, plain words at every tier, and its sticker', () => {
  assert.deepEqual(GLYPH_KIND_IDS.slice(6), NEW_KINDS);
  const mixes = new Set();
  for (const kind of GLYPH_KIND_IDS) {
    const K = GLYPH_KINDS[kind];
    assert.ok(ITEMS[K.rune]?.tags.includes('rune') && (!K.rune2 || ITEMS[K.rune2]?.tags.includes('rune')), `${kind}: real runes`);
    const mix = [K.rune, K.rune2].filter(Boolean).sort().join('+');
    assert.ok(!mixes.has(mix), `${kind}: no other kind is made from ${mix}`);
    mixes.add(mix);
    assert.ok(/^#[0-9a-f]{6}$/.test(K.color) && /^#[0-9a-f]{6}$/.test(K.hi) && K.what.length > 20);
    for (const T of GLYPH_TIERS) assert.ok(fxText(kind, T.power).length > 10, `${kind} ${T.n}: says what it does`);
    // Every tier and grade, the Empyrean glyph and charm too: they were vector
    // stand-ins with their own rim until their stickers came (IC-63/IC-64, #921).
    for (const id of [...GLYPH_TIERS.map((T) => glyphId(kind, T.t)), ...CHARM_GRADES.map((G) => charmId(kind, G.id))]) {
      assert.ok(existsSync(new URL(`../assets/icons/item-${id}.webp`, import.meta.url)), `${id}: its icon file`);
      assert.ok(itemIconSVG(id).includes(`assets/icons/item-${id}.webp`), `${id}: drawn from its sticker`);
    }
    assert.notEqual(itemIconSVG(glyphId(kind, 7)), itemIconSVG(glyphId(kind, 6)), 'a distinct Empyrean glyph');
    assert.notEqual(itemIconSVG(charmId(kind, 'empyrean')), itemIconSVG(charmId(kind, 'grand')), 'a distinct Empyrean charm');
  }
  // A two-rune kind takes half its runes (rounded up) of each.
  assert.deepEqual(kindRunes('gale', 25), [['air_rune', 13], ['water_rune', 13]]);
  assert.deepEqual(kindRunes('leech', 25), [['blood_rune', 25]]);
});

test('every new kind is made at the table and binds onto its side only', () => {
  const g = newGame(), en = g.enchanting, t = table(g), sword = g.equipment.get('weapon'), body = wearBody(g);
  standBy(g, t);
  setLevel(g, 'enchanting', 99);
  for (const kind of NEW_KINDS) {
    const r = ENCHANT_RECIPES.find((x) => x.result === glyphId(kind, 1));
    for (const [id, n] of r.inputs) g.inventory.add(id, n);
    g.startRecipe('enchanting', r, t, 1);
    for (let i = 0; i < 6 && g.player.action; i++) g.update(TICK_MS);
    assert.equal(g.inventory.count(glyphId(kind, 1)), 1, `${kind}: made`);
    const [mine, theirs] = GLYPH_KINDS[kind].side === 'offence' ? [sword, body] : [body, sword];
    assert.ok(en.whyNot(theirs, glyphId(kind, 1)), `${kind}: not on the other side`);
    en.glyphs = {}; en._fx = null;
    assert.ok(en.bind(mine, glyphId(kind, 1)), `${kind}: binds`);
    assert.equal(en.power()[kind], glyphPower(1));
  }
});

test('Precision, Sunder, Gale and Swiftfoot add to crit, pierce, attack speed and pace where the game works them out, up to the cap', () => {
  const g = newGame(), en = g.enchanting, n = foe(g);
  setLevel(g, 'enchanting', GLYPH_TIERS[5].level);
  en.glyphs = {}; en._fx = null;
  const crit0 = g._offensiveMods(n, 'melee').critCh, dmg0 = g._offensiveMods(n, 'melee').dmgM;
  const sheet0 = critNow(g).total, int0 = g.rawAttackInterval(), paced0 = g.attackInterval(), step0 = g.playerStepMul();
  only(g, 'precision');
  assert.ok(Math.abs(g._offensiveMods(n, 'melee').critCh - crit0 - GLYPH_FX.precision.per * glyphPower(6)) < 1e-9, 'crit chance in the fight');
  assert.ok(Math.abs(critNow(g).total - sheet0 - GLYPH_FX.precision.per * glyphPower(6)) < 1e-9, '...and on the stat sheet');
  only(g, 'sunder');
  assert.ok(g._offensiveMods(n, 'melee').dmgM > dmg0, 'armour pierce: harder blows');
  only(g, 'gale');
  assert.ok(Math.abs(g.rawAttackInterval() - int0 * 100 / (100 + GLYPH_FX.gale.per * glyphPower(6))) < 1e-9, 'Gale haste before recovery');
  assert.ok(g.attackInterval() < paced0, 'quicker attacks');
  assert.ok(speedNow(g).factors.some(([l, v]) => l === 'Gale glyphs' && v > 0));
  only(g, 'swiftfoot');
  assert.ok(g.playerStepMul() < step0, 'quicker steps');
  // Many glyphs of one kind stop at the cap.
  const sword = g.equipment.get('weapon');
  en.glyphs = { [sword]: Array.from({ length: 8 }, () => ({ k: 'precision', t: 6, e: 3 })) }; en._fx = null;
  assert.equal(glyphMod(g, 'precision'), POWER_CAP * GLYPH_FX.precision.per);
});

test('Leech heals from your blows, Bulwark softens only bosses and champions, Tide fills Faith in a fight', () => {
  const g = newGame(), en = g.enchanting;
  setLevel(g, 'enchanting', GLYPH_TIERS[5].level);
  only(g, 'leech');
  const n = foe(g);
  g.player.hp = 1;
  onPlayerHit(g, n, 10000);
  assert.equal(g.player.hp, Math.min(g.maxHp(), 1 + Math.floor(10000 * (n.def.hpScale || 1) * GLYPH_FX.leech.per * glyphPower(6))));
  only(g, 'bulwark');
  const P = glyphPower(6);
  assert.equal(onPlayerHurt(g, { alive: true, hp: 100, def: { boss: true } }, 1000, 1000), Math.floor(1000 * (1 - GLYPH_FX.bulwark.per * P)));
  assert.equal(onPlayerHurt(g, { alive: true, hp: 100, def: {}, champion: true }, 1000, 1000), Math.floor(1000 * (1 - GLYPH_FX.bulwark.per * P)));
  assert.equal(onPlayerHurt(g, { alive: true, hp: 100, def: {} }, 1000, 1000), 1000, 'an ordinary monster: no change');
  only(g, 'tide');
  g.prayerPoints = 0;
  n.target = null; g.player.clearAction();
  en.tick();
  assert.equal(g.prayerPoints, 0, 'no Faith out of a fight');
  n.target = g.player;
  for (let i = 0; i < 10; i++) en.tick();
  assert.ok(g.prayerPoints > 0, 'Faith fills in a fight');
});

test('the chance kinds go off at about their stated rate, each with its own mark', () => {
  const g = newGame(), en = g.enchanting;
  setLevel(g, 'enchanting', GLYPH_TIERS[5].level);
  const N = 4000, seen = { venom: 0, echo: 0, riposte: 0, quake: 0 };
  const burn = en.burn.bind(en);
  en.burn = (npc, perSec, kind) => { if (kind === 'venom') seen.venom++; return burn(npc, perSec, kind); };
  g.addHitsplat = (e, d, o = {}) => {
    if (o.tint === GLYPH_KINDS.echo.color) seen.echo++;
    if (o.tint === GLYPH_KINDS.riposte.color) seen.riposte++;
    if (o.text === 'Quake!') seen.quake++;
  };
  for (const kind of Object.keys(seen)) {
    setEnchantRand(mulberry32(0xc0ffee));
    only(g, kind);
    const n = foe(g);
    n.maxHp = n.hp = 1e12;
    for (let i = 0; i < N; i++) {
      if (GLYPH_KINDS[kind].side === 'offence') onPlayerHit(g, n, 50); else onPlayerHurt(g, n, 50, 50);
      n._venomDoses = null;
    }
    const want = procChance(kind, glyphPower(6)), got = seen[kind] / N;
    assert.ok(Math.abs(got - want) < 0.025, `${kind}: ${(got * 100).toFixed(1)}% of blows, want ${(want * 100).toFixed(1)}%`);
    n.alive = false;
  }
  // Tier I goes off less often than tier VI.
  for (const kind of Object.keys(seen)) assert.ok(procChance(kind, glyphPower(1)) < procChance(kind, glyphPower(6)), kind);
  // Quake stuns ordinary foes beside you, never a boss.
  setEnchantRand(always);
  only(g, 'quake');
  const a = foe(g, 'goblin', 1, 0);
  a.attackCooldown = 0;
  onPlayerHurt(g, a, 50, 50);
  assert.ok(a.attackCooldown >= 2, 'stunned');
  setEnchantRand(Math.random);
});

test('the chance kinds on a side share a budget: a full set can never go off on every blow', () => {
  const g = newGame(), en = g.enchanting, sword = g.equipment.get('weapon');
  setLevel(g, 'enchanting', GLYPH_TIERS[5].level);
  en.glyphs = { [sword]: PROC_KINDS.offence.flatMap((k) => [0, 1, 2].map(() => ({ k, t: 6, e: 3 }))) }; en._fx = null;
  const C = en.power()._chance;
  const raw = PROC_KINDS.offence.reduce((t, k) => t + procChance(k, POWER_CAP), 0);
  const sum = PROC_KINDS.offence.reduce((t, k) => t + C[k], 0);
  assert.ok(raw > PROC_BUDGET.offence, 'all at full power would pass the budget');
  assert.ok(Math.abs(sum - PROC_BUDGET.offence) < 1e-9, 'scaled down to it');
  const summary = en.summary();
  for (const kind of PROC_KINDS.offence) {
    const pct = `${Math.round(C[kind] * 1000) / 10}%`;
    assert.ok(summary.find((entry) => entry.kind === kind).text.startsWith(pct), `${kind} shows its effective proc chance`);
  }
  assert.ok(fxText('ember', POWER_CAP).startsWith('20%'), 'an individual preview shows the nominal chance');
  // Measured: well short of every blow (the chance of anything going off is under the budget).
  setEnchantRand(mulberry32(7));
  const n = foe(g);
  n.maxHp = n.hp = 1e12;
  let any = 0;
  const N = 2000;
  const mark = { n: 0 };
  const burn = en.burn.bind(en);
  en.burn = (...a) => { mark.n++; return burn(...a); };
  const splat = g.addHitsplat.bind(g);
  g.addHitsplat = (e, d, o = {}) => { if (o.tint === GLYPH_KINDS.storm.color || o.tint === GLYPH_KINDS.echo.color) mark.n++; return splat(e, d, o); };
  for (let i = 0; i < N; i++) {
    mark.n = 0; n.slowTicks = 0;
    onPlayerHit(g, n, 100);
    if (mark.n || n.slowTicks > 0) any++;
    n._emberBurns = n._venomDoses = null;
  }
  assert.ok(any / N < PROC_BUDGET.offence, `something went off on ${(100 * any / N).toFixed(1)}% of blows`);
  // Ember, Frost and Storm at their best fit under it, so they are unchanged.
  en.glyphs = { [sword]: ['ember', 'frost', 'storm'].flatMap((k) => [0, 1, 2].map(() => ({ k, t: 6, e: 3 }))) }; en._fx = null;
  for (const k of ['ember', 'frost', 'storm']) assert.equal(en.power()._chance[k], procChance(k, POWER_CAP));
  setEnchantRand(Math.random);
});

test('transmute and lift out work with the new kinds; a save round-trips them and the first six', () => {
  const g = newGame(), en = g.enchanting, sword = g.equipment.get('weapon'), body = wearBody(g);
  setLevel(g, 'enchanting', GLYPH_TIERS[3].level);
  g.inventory.add(SHARD, 200); g.inventory.add(ESSENCE, 200);
  g.inventory.add(glyphId('ember', 2), 1); g.inventory.add(glyphId('ward', 2), 1);
  en.bind(sword, glyphId('ember', 2)); en.bind(body, glyphId('ward', 2));
  assert.equal(en.transmute(sword, 0, 'quake'), false, 'not across sides');
  assert.ok(en.transmute(sword, 0, 'echo'));
  assert.ok(en.transmute(body, 0, 'riposte'));
  assert.deepEqual(en.on(sword)[0], { k: 'echo', t: 2, e: 0 });
  assert.ok(/Into Leech/.test(bindHTML(g, sword)) && /Into Ember/.test(bindHTML(g, sword)), 'the window offers every kind of the side');
  assert.ok(en.lift(sword, 0));
  assert.equal(g.inventory.count(glyphId('echo', 2)), 1);
  en.bind(sword, glyphId('echo', 2));
  g.inventory.add(glyphId('frost', 4), 1);
  en.bind(sword, glyphId('frost', 4), 1);
  assert.ok(saveGame(g));
  const g2 = new Game();
  assert.ok(loadGame(g2));
  assert.deepEqual(g2.enchanting.on(sword), [{ k: 'echo', t: 2, e: 0 }, { k: 'frost', t: 4, e: 0 }]);
  assert.deepEqual(g2.enchanting.on(body), [{ k: 'riposte', t: 2, e: 0 }]);
});
