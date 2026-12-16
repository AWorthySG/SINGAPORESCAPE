import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OBJECTS } from '../src/data/objects.js';
import { CROPS, cropFor } from '../src/data/trades.js';
import { Skills } from '../src/game/skillset.js';
import { xpForLevel } from '../src/data/xp.js';
import { allRecipes, gatherSources, recipeActionXp } from '../src/game/skillguide.js';
import { actionXp, miningOdds } from '../src/game/xprate.js';
import { gemChance } from '../src/game/skilling.js';
import { FIELD_FIND_CHANCE } from '../src/data/fieldMaterials.js';
import { ORDERS } from '../src/data/hawkering.js';
import { PATTERNS, PHOTO_ASSIGNMENTS, TUNES, VOYAGES } from '../src/data/islandlife.js';
import { TEXTILE_PROJECTS } from '../src/data/textiles.js';
import { SAILING_PRACTICE } from '../src/data/sailing.js';
import { PHOTO_WALKS } from '../src/data/photowalks.js';
import { MUSIC_PROJECTS, musicTuneChart } from '../src/data/islandmusic.js';
import { DIG_SITES, MUSEUM_SETS } from '../src/data/archaeology.js';
import { alignResourceXp, resourceLevel, workshopLevel, workshopTier } from '../src/data/resourcelevels.js';

test('dense recipe levels step once per unlock and widely spaced unlocks retain at least a 5% lead', () => {
  for (const [level, options] of [[resourceLevel, {}], [workshopLevel, { tierOf: workshopTier }]]) {
    const rows = [102, 101, 100, 101, 110, 111].map((tier) => ({ level: level(tier), xp: 200 }));
    rows[5].xp = 800;
    alignResourceXp(rows, 'xp', 'level', options);
    assert.deepEqual(rows.map((r) => r.xp), [204.1, 202, 200, 202, 214.4, 800]);
  }
});

test('later crops, hunting grounds, dig sites and museum sets leave their old one-point plateaus', () => {
  const star = cropFor('starbloom'), peach = cropFor('peach_of_immortality');
  for (const key of ['plantXp', 'harvestXp']) assert.ok(peach[key] >= star[key] * 1.05 - 1e-8);
  assert.ok(OBJECTS.hornbill_nest.xp >= OBJECTS.pangolin_burrow.xp * 1.05 - 1e-8);
  for (const s of DIG_SITES) assert.equal(OBJECTS[s.id].catches[0].xp, s.xp);
  assertProgression('dig site', DIG_SITES);
  assertProgression('museum', MUSEUM_SETS);
});

test('same-level catches pay different XP and later catches pay more without raising trophy coins', () => {
  const lobster = OBJECTS.fishing_cage.catches[0], threadfin = OBJECTS.threadfin_spot.catches[0];
  const snapper = OBJECTS.golden_snapper_spot.catches[0];
  assert.equal(snapper.level, lobster.level);
  assert.notEqual(snapper.xp, lobster.xp);
  assert.ok(threadfin.xp > Math.max(lobster.xp, snapper.xp));
  assert.equal(threadfin.trophyCoins, 488);
});

test('repeatable music arrangements pay by actual unlock level', () => {
  assertProgression('performance', [...TUNES.flatMap((tune) =>
    ['standard', 'variation', 'duet'].map((style) => musicTuneChart(tune.id, style))), ...MUSIC_PROJECTS]);
});

test('Paper mulberry matches Angsana and both improve on Oak', () => {
  const game = { skills: new Skills(null) };
  const tree = (id) => gatherSources().find((s) => s.key === id);
  const mulberry = tree('paper_mulberry'), angsana = tree('angsana');
  assert.equal(mulberry.level, angsana.level);
  assert.equal(mulberry.xp, angsana.xp);
  assert.ok(mulberry.xp >= 162.1 && mulberry.xp > tree('oak').xp);
  game.skills.xp.woodcutting = xpForLevel(mulberry.level);
  assert.equal(actionXp(game, mulberry), actionXp(game, angsana));
  const firewood = allRecipes().filter((r) => r.kind === 'burn' && ['mulberry_log', 'angsana_logs'].includes(r.inputs[0].id));
  assert.equal(firewood.length, 2);
  for (const jobClass of [null, 'berserker']) {
    game.jobClass = jobClass;
    assert.equal(recipeActionXp(game, firewood[0]), recipeActionXp(game, firewood[1]));
  }
});

test('all Mining tiers step up by at least 5% and regional seams match their peers in the Codex', () => {
  const game = { skills: new Skills(null) };
  game.skills.xp.mining = xpForLevel(23500);
  const rocks = gatherSources().filter((s) => s.skill === 'mining');
  for (const [i, s] of rocks.entries()) {
    const def = OBJECTS[s.key];
    assert.equal(s.level, def.level, s.key);
    assert.equal(actionXp(game, s), game.skills.xpAtLevel('mining', def.xp, 'resource'), s.key);
    if (!i) continue;
    const prev = rocks[i - 1];
    if (s.level === prev.level) assert.equal(s.xp, prev.xp, s.key);
    else assert.ok(s.xp >= prev.xp * 1.05 - 1e-8, `${prev.key} to ${s.key}`);
  }
  assert.equal(OBJECTS.river_clay_bank.xp, OBJECTS.silver_rock.xp);
  assert.equal(OBJECTS.kaolin_seam.xp, OBJECTS.mithril_rock.xp);
  assert.equal(OBJECTS.gem_rock.xp, OBJECTS.gold_rock.xp);
  assert.ok(OBJECTS.brine_clay_seam.xp > OBJECTS.kaolin_seam.xp);
  assert.ok(OBJECTS.moonstone_vein.xp > OBJECTS.brine_clay_seam.xp);
  assert.ok(OBJECTS.celadon_clay_seam.xp > OBJECTS.quartzite_rock.xp);
});

test('the same cached Mining row reflects player level and pickaxe without a second gem roll at gem rocks', () => {
  const rock = gatherSources().find((s) => s.key === 'brine_clay_seam');
  const sapphire = rock.gives.find((g) => g.id === 'sapphire');
  const grit = rock.gives.find((g) => g.gemFindShare === sapphire.gemShare * FIELD_FIND_CHANCE);
  const game = { skills: new Skills(null) };
  game.skills.xp.mining = xpForLevel(rock.level);
  const pick = { find: 0.2 };
  const odds = miningOdds(game, OBJECTS[rock.key], pick);
  assert.equal(odds.gem, gemChance(rock.level, pick));
  assert.equal(odds.dropChance(sapphire), odds.gem * 0.5);
  assert.equal(odds.dropChance(grit), odds.gem * 0.5 * FIELD_FIND_CHANCE);
  game.skills.xp.mining = xpForLevel(3000);
  assert.equal(miningOdds(game, OBJECTS[rock.key], pick).gem, 1);
  assert.equal(miningOdds(game, OBJECTS.gem_rock, pick).gem, 0);
});

function assertProgression(name, rows) {
  const sorted = [...rows].sort((a, b) => a.level - b.level || a.xp - b.xp);
  for (const [i, row] of sorted.entries()) {
    assert.ok(row.xp > 0 && Number.isFinite(row.xp), name);
    if (!i) continue;
    const prev = sorted[i - 1];
    const detail = `${name} L${prev.level} (${prev.xp}) → L${row.level} (${row.xp})`;
    if (row.level === prev.level && row.species === prev.species) assert.equal(row.xp, prev.xp, detail);
    else assert.ok(row.xp > prev.xp, detail);
  }
}

test('regular actions have one reward per unlock or fish species and higher rewards at later unlocks', () => {
  // A fixed player level and no class bonuses isolate the resource itself.
  const game = { skills: new Skills(null) };
  const groups = new Map();
  const add = (key, level, xp, species) => {
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ level, xp, species });
  };
  for (const s of gatherSources()) {
    // A species pays the same in every water, even when tackle changes its odds.
    if (s.skill === 'fishing') {
      for (const c of OBJECTS[s.key].catches) add('fishing', c.level, game.skills.xpAtLevel('fishing', c.xp, 'resource'), c.id);
      continue;
    }
    const pickpocket = s.skill === 'thieving' && !s.objIds;
    add(pickpocket ? 'pickpocket' : s.skill, s.level, actionXp(game, s));
  }
  for (const r of allRecipes()) {
    if (r.skill === 'prayer') continue;
    // Restoring a relic, planting a seed and crossing a hybrid are distinct
    // actions from digging, harvesting and growing a complete orchid.
    const key = ['restore', 'farm', 'cross'].includes(r.kind) ? r.kind : r.skill;
    add(key, r.level, recipeActionXp(game, r));
    if (r.harvestXp) {
      const harvest = r.kind === 'farm' ? 'farming' : r.kind + '-harvest';
      add(harvest, r.level, game.skills.xpAtLevel(r.skill, r.harvestXp, 'resource'));
    }
  }
  for (const [name, rows] of groups) assertProgression(name, rows);
  assertProgression('serving', ORDERS);
  assertProgression('textile arts', [...PATTERNS, ...TEXTILE_PROJECTS]);
  assertProgression('sailing', [...VOYAGES, ...SAILING_PRACTICE]);
  assertProgression('album', PHOTO_ASSIGNMENTS);
  assertProgression('photo walks', PHOTO_WALKS);
  assertProgression('music', [...TUNES, ...MUSIC_PROJECTS]);
});

test('regional gathering sites pay between their neighbours per ordinary action', () => {
  // Use the final object XP that resolvers and the guide read. Walking, resets
  // and the extra rewards for outlevelling a node affect the hourly rate.
  for (const [lower, added, higher] of [
    ['silver_rock', 'laterite_rock', 'shale_rock'],
    ['sandstone_rock', 'quartz_rock', 'gold_rock'],
    ['obsidian_vein', 'mandai_garnet_seam', 'orichalcum_rock'],
    ['bamboo', 'simpoh_tree', 'gelam_tree'],
    ['rain_tree', 'rhu_tree', 'mahogany'],
    ['seraya_tree', 'damar_tree', 'meranti_tree'],
    ['squirrel_trap', 'quail_covey', 'lizard_snare'],
    ['python_trap', 'civet_trail', 'crocodile_trap'],
    ['naga_track', 'sunbird_nest', 'phoenix_roost'],
  ]) {
    const xp = OBJECTS[added].xp;
    assert.ok(OBJECTS[lower].xp < xp && xp < OBJECTS[higher].xp,
      `${added} pays ${xp}, expected between ${lower} and ${higher}`);
  }
  // Empyrean is the last tier. Like the top trees and ores it steps up modestly.
  const step = OBJECTS.simurgh_perch.xp / OBJECTS.phoenix_roost.xp;
  assert.ok(step > 1 && step < 1.25, `Simurgh to phoenix XP ratio: ${step}`);
});

test('each crop before level 100 improves ordinary XP per patch over its growing time', () => {
  let previous = 0;
  for (const [id] of CROPS) {
    const crop = cropFor(id);
    if (crop.level >= 100) continue;
    const expectedYield = (crop.yield[0] + crop.yield[1]) / 2;
    const perTick = (crop.plantXp + crop.harvestXp * expectedYield) / crop.grow;
    assert.ok(perTick > previous, `${id} pays ${perTick} XP per tick after ${previous}`);
    previous = perTick;
  }
});
