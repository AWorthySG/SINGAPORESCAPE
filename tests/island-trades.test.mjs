import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { chebyshev } from '../src/core/utils.js';
import { findPath } from '../src/engine/pathfinding.js';
import { Game } from '../src/game/game.js';
import { gatherAccess } from '../src/game/gatheraccess.js';
import { lifeCardText } from '../src/ui/compacthud.js';
import { getItem } from '../src/data/items.js';
import { gatheringSource } from '../src/data/gatheringLayout.js';
import { COMMUNITY_GARDENS, FORAGE_PATCHES, ISLAND_TRADES, MULBERRY_GROVE, TRADE_CROPS, TRADE_DISHES, TRADE_MINERALS, TRADE_RECIPES, TRADE_WORKSHOPS } from '../src/data/islandTrades.js';
import { HUNTER_SITES, POTIONS, cropFor } from '../src/data/trades.js';
import { EMPYREAN_LEVEL } from '../src/data/tooltiers.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { LOOM, PHOTO_ASSIGNMENTS, STAGES } from '../src/data/islandlife.js';
import { xpForLevel } from '../src/data/xp.js';
import { musicStage, recordIslandPhoto, textileWorkshop } from '../src/game/islandlife.js';
import { goSkill, LIFE_SHORTCUTS, startLifeSkill } from '../src/game/quickbar.js';
import { readResumeTask } from '../src/game/resumetask.js';
import { guideEntries, itemSources, recipesUsing } from '../src/game/skillguide.js';
import { nextJob } from '../src/game/autoprocess.js';
import { SKILL_PETS } from '../src/game/pets.js';
import { safeRouteCfg } from '../src/game/whatnext.js';
import { petArtSrc } from '../src/render/petsprite.js';
import { skillArtAlias, skillArtTint, skillIconSVG } from '../src/render/icons.js';

const level = (g, skill, n) => { g.skills.xp[skill] = xpForLevel(n); };
const where = (g, objId) => g.world.objects.find((o) => o.objId === objId);

function beside(g, obj) {
  assert.ok(obj);
  const position = [[0, 1], [1, 0], [0, -1], [-1, 0]]
    .map(([dx, dy]) => ({ x: obj.x + dx, y: obj.y + dy })).find(({ x, y }) => !g.world.isBlocked(x, y));
  assert.ok(position, obj.objId);
  g.player.stopNow();
  g.player.clearAction();
  g.player.x = g.player.tx = position.x;
  g.player.y = g.player.ty = position.y;
}

test('all island trades have world entry points, guides, shortcuts, and painted pets', () => {
  for (const layout of ['legacy', 'singapore']) {
    const g = new Game({ layout, wildTrees: false });
    for (const { objId } of [...Object.values(TRADE_WORKSHOPS), ...FORAGE_PATCHES, ...TRADE_MINERALS, MULBERRY_GROVE]) {
      const o = where(g, objId);
      beside(g, o);
      assert.equal(g.world.objectAt(o.x, o.y), o);
      assert.ok(g.world.zoneAt(o.x, o.y), objId);
    }
    for (const { objId } of Object.values(TRADE_WORKSHOPS)) {
      const o = where(g, objId), { world } = g;
      assert.ok(world.objectsIn(o.x - 2, o.y - 2, o.x + 2, o.y + 2)
        .every((other) => other === o || !(other.def.skill || gatheringSource(other.def))), `${objId} has room around it`);
    }
    for (const { objId, sites } of HUNTER_SITES) {
      assert.equal(g.world.objects.filter((o) => o.objId === objId).length, sites.length, `${layout} ${objId}`);
    }
    for (const { id } of ISLAND_TRADES) {
      assert.equal(g.skills.level(id), 1);
      assert.ok(guideEntries(id).length >= 4);
      assert.ok(LIFE_SHORTCUTS.includes(id));
      if (id === 'freeganism') {
        assert.match(skillIconSVG(id), /<svg/);
        assert.notEqual(skillIconSVG(id), skillIconSVG('attack'));
      } else assert.ok(skillIconSVG(id).includes(`skill-${skillArtAlias[id] || id}.webp`));
      if (skillArtAlias[id]) assert.ok(skillIconSVG(id).includes(`filter:${skillArtTint[id]}`));
      assert.ok(existsSync(new URL(`../${petArtSrc(SKILL_PETS[id].id)}`, import.meta.url)));
    }
  }
});

test('Kampong Glam’s relocated stations are spaced apart and a safe walk from spawn', () => {
  const sites = [
    [STAGES[0], 'busker_stage', musicStage],
    [LOOM, 'batik_loom', textileWorkshop],
    [TRADE_WORKSHOPS.pottery, 'pottery_wheel'],
    [TRADE_WORKSHOPS.papermaking, 'paper_press'],
  ];
  for (const layout of ['legacy', 'singapore']) {
    const game = new Game({ layout });
    const { world } = game, spawn = world.spawnPoint;
    const cfg = safeRouteCfg(game);
    const stations = [];
    for (const [site, id, activity] of sites) {
      const { x, y } = world.authoredTile(site);
      const obj = world.objectAt(x, y);
      assert.equal(obj?.objId, id, site.name);
      assert.equal(world.zoneAt(x, y)?.name, 'Kampong Glam', site.name);
      for (const other of stations) {
        assert.ok(chebyshev(x, y, other.x, other.y) >= 6, `${site.name} and ${other.def.name} have space between them`);
      }
      stations.push(obj);

      const walking = findPath(cfg, spawn, obj, { range: 1 });
      assert.ok(walking.length > 0 && walking.length <= 18, `${site.name} has a short, safe walk`);
      assert.ok(!world.isBlocked(x, y), `${site.name} keeps its tile passable`);
      assert.deepEqual(readResumeTask(game, { kind: 'walk', x, y }), { kind: 'walk', x, y, id: undefined });

      game._placePlayer(spawn.x, spawn.y);
      if (activity) {
        assert.ok(game.travelToTile({ x, y }), site.name);
        assert.deepEqual(game.player.path.at(-1), { x, y });
        game._placePlayer(x, y);
        assert.equal(activity(game), site);
      } else {
        assert.ok(goSkill(game, obj.def.skill), site.name);
        assert.equal(game.player.action?.obj, obj, `${site.name} is where the skill guide sends you`);
      }
    }
  }
});

test('foraging gives both listed materials, respects levels, and regrows after eight picks', () => {
  const g = new Game({ wildTrees: false });
  const starter = where(g, FORAGE_PATCHES[0].objId), late = where(g, FORAGE_PATCHES.at(-1).objId);
  beside(g, late);
  g.defaultObjectAction(late);
  g.resolvePlayerAction();
  assert.equal(g.inventory.count(late.def.gives), 0);
  assert.equal(g.skills.xp.foraging, 0);
  beside(g, starter);
  g.defaultObjectAction(starter);
  for (let i = 0; i < starter.def.picks; i++) g.resolvePlayerAction();
  assert.equal(g.inventory.count(starter.def.gives), starter.def.picks);
  assert.equal(g.inventory.count(starter.def.fibre), starter.def.picks);
  assert.ok(g.skills.level('foraging') > 1);
  assert.ok(starter.depleted);
  for (let i = 0; i < starter.def.respawn; i++) g.world.tick();
  assert.equal(starter.depleted, false);
  assert.ok(itemSources(starter.def.fibre).some((s) => s.kind === 'node' && s.source.objIds.includes(starter.objId)));
});

test('the first island workshop chain works from raw ingredients to a usable tea and paper', () => {
  const g = new Game({ wildTrees: false });
  g.inventory.add('clay', 2);
  g.inventory.add('wild_mint', 2);
  g.inventory.add('paper_reed', 2);
  const open = [];
  g.ui = new Proxy({ openRecipeMenu: (skill, obj) => open.push([skill, obj.objId]) }, {
    get: (ui, key) => ui[key] || (() => {}),
  });
  for (const skill of ['pottery', 'tea_blending', 'papermaking']) {
    const obj = where(g, TRADE_WORKSHOPS[skill].objId);
    const r = TRADE_RECIPES[skill][0];
    beside(g, obj);
    g.defaultObjectAction(obj);
    assert.deepEqual(open.at(-1), [skill, obj.objId]);
    assert.ok(nextJob(g, skill));
    assert.ok(startLifeSkill(g, skill));
    g.resolvePlayerAction();
    assert.ok(g.inventory.count(r.result) >= r.qty);
    assert.ok(g.skills.xp[skill] > 0);
  }
  const i = g.inventory.slots.findIndex((s) => s?.id === 'mint_tea');
  g.player.hp = 1;
  g.eatItem(i);
  assert.equal(g.player.hp, 1 + getItem('mint_tea').heal);
  assert.equal(g.inventory.count('mint_tea'), 1);
});

test('two harvests supply a beginner batch without tools, money or another skill', () => {
  for (const [bed, skill] of [['coffee_garden', 'kopi_brewing'], ['coconut_garden', 'kueh_making']]) {
    const g = new Game({ layout: 'singapore', wildTrees: false });
    const plot = where(g, bed), recipe = TRADE_RECIPES[skill][0];
    assert.equal(g.world.zoneAt(plot.x, plot.y)?.name, 'Kampong Glam');
    beside(g, plot);
    g.defaultObjectAction(plot);
    g.resolvePlayerAction();
    if (!plot.depleted) g.resolvePlayerAction();
    for (const id of [plot.def.gives, plot.def.fibre]) assert.ok(g.inventory.count(id) >= 2, id);
    assert.ok(g.skills.xp.farming > 0);
    assert.equal(g.skills.xp.foraging, 0);
    beside(g, where(g, TRADE_WORKSHOPS[skill].objId));
    assert.ok(nextJob(g, skill));
    assert.ok(startLifeSkill(g, skill));
    g.resolvePlayerAction();
    assert.ok(g.inventory.count(recipe.result) >= recipe.qty);
    assert.ok(g.skills.xp[skill] > 0);
    assert.equal(!!getItem(recipe.result).drink, skill === 'kopi_brewing');
  }
});

test('Community Gardening shares XP while Auto Gather keeps shared beds and seeded plots separate', () => {
  const g = new Game({ layout: 'singapore', wildTrees: false });
  const bed = where(g, 'coffee_garden'), late = where(g, 'palm_garden');
  const plot = g.world.objects.find((o) => o.objId === 'farm_patch' && g.world.zoneAt(o.x, o.y)?.name === 'Kampong Glam');
  assert.equal(gatherAccess(g)(late).message, `Needs Community Gardening ${late.def.level}`);
  assert.equal(gatherAccess(g)(plot).code, 'unavailable', 'plots cannot enter a bed gathering round');
  beside(g, bed);
  assert.ok(g.startBestGathering('farming'));
  assert.equal(g.player.action?.type, 'garden');
  assert.equal(g.autoGatherBest, 'farming');
  assert.match(g.autoGatherStatus(), /^Best Community Gardening/);
  assert.equal(g.lifeActivity().name, 'Community Gardening');
  assert.equal(lifeCardText(g.lifeActivity()).status, 'Harvesting…');

  g.inventory.add('chilli_seed', 1);
  assert.ok(g.defaultObjectAction(plot));
  assert.equal(g.lifeActivity().name, 'Community Gardening');
  assert.equal(lifeCardText(g.lifeActivity()).status, 'Tending plots…');
  beside(g, plot);
  assert.ok(g.defaultObjectAction(plot));
  assert.equal(plot.crop, 'chilli');
  assert.equal(g.autoGatherBest, null);
  assert.equal(g.autoGatherStatus(), 'Tending plots');
  plot.growLeft = 0;
  g._autoLifeTick();
  assert.ok(g.inventory.has('chilli', 1));
  assert.equal(g._autoLife.kind, 'farm');
  const xp = g.skills.xp.farming;
  assert.ok(xp > 0);

  beside(g, bed);
  g.toggleGatherPick([bed.objId]);
  assert.ok(g.startGatheringFromGuide('farming'));
  assert.equal(g.player.action?.type, 'garden');
  g.resolvePlayerAction();
  assert.equal(g._autoLife.picks, 'farming');
  assert.equal(g.inventory.count(bed.def.gives), 1);
  assert.ok(g.skills.xp.farming > xp);
});

test('every community crop stacks, appears in the guide and has a use at the kopitiam', () => {
  for (const bed of COMMUNITY_GARDENS) {
    for (const id of [bed.gives, bed.fibre]) {
      assert.ok(getItem(id).stackable, id);
      assert.ok(itemSources(id).some((s) => s.kind === 'node' && s.source.objIds.includes(bed.objId)), id);
      assert.ok(recipesUsing(id).some((r) => ['kopi_brewing', 'kueh_making'].includes(r.skill)), id);
    }
  }
});

test('the island workshop supply chain appears in the resource guide, including uses for every paper', () => {
  for (const [skill, recipes] of Object.entries(TRADE_RECIPES)) {
    for (const r of recipes) {
      assert.ok(itemSources(r.result).some((s) => s.kind === 'recipe' && s.recipe.skill === skill && s.recipe.level === r.level));
      for (const [id] of r.inputs) assert.ok(getItem(id));
    }
  }
  for (const [id] of TRADE_CROPS) assert.ok(itemSources(cropFor(id).seed).some((s) => s.kind === 'shop'), id);
  for (const r of TRADE_DISHES) assert.ok(itemSources(r.result).some((s) => s.kind === 'recipe' && s.recipe.skill === 'cooking'));
  assert.ok(POTIONS.foragers_tonic.fx.forageYield > 0);
  for (const [paper, skill, output] of [
    ['reed_paper', 'tea_blending', 'roselle_tea'], ['mulberry_paper', 'tea_blending', 'coastal_pandan_tea'],
    ['indigo_paper', 'papermaking', 'gilt_paper'], ['gilt_paper', 'tea_blending', 'golden_jasmine_tea'],
  ]) {
    assert.ok(recipesUsing(paper).some((r) => r.skill === skill && r.output.id === output), `${paper} appears in ${output}`);
  }
});

test('Empyrean field materials unlock and produce Dawn silk paper, Dawn lily tea and Empyrean elixir', () => {
  const g = new Game({ layout: 'singapore' });
  const gate = resourceLevel(EMPYREAN_LEVEL);
  const fern = where(g, 'dawnfern_hollow'), perch = where(g, 'simurgh_perch');
  for (const obj of [fern, perch]) assert.equal(g.world.zoneAt(obj.x, obj.y)?.name, 'The Celestial Peaks');
  function gather(obj, skill, id) {
    beside(g, obj);
    assert.equal(obj.def.level, gate, obj.objId);
    level(g, skill, gate - 1);
    g.defaultObjectAction(obj);
    g.resolvePlayerAction();
    assert.equal(g.inventory.count(id), 0, id);
    level(g, skill, gate);
    g.defaultObjectAction(obj);
    g.resolvePlayerAction();
    assert.ok(g.inventory.has(id, 1), id);
  }
  gather(fern, 'foraging', 'dawnfern_frond');
  g.resolvePlayerAction();
  assert.ok(g.inventory.has('dawn_silk', 2));
  g.inventory.add('hunting_snare', 1);
  gather(perch, 'hunter', 'simurgh_pinions');

  assert.equal(cropFor('dawn_lily').level, gate);
  level(g, 'farming', gate);
  g.inventory.add('coins', 100000);
  g.buyItem('farming', 'dawn_lily_seed', 2);
  const patches = g.world.objects.filter((o) => o.objId === 'farm_patch').slice(0, 2);
  for (const patch of patches) {
    beside(g, patch);
    assert.ok(g.plantSeed(patch, 'dawn_lily_seed'));
    patch.growLeft = 0;
    assert.ok(g.harvestPatch(patch));
  }

  function makeAt(skill, recipe, obj) {
    beside(g, obj);
    assert.equal(recipe.level, gate, recipe.result);
    level(g, skill, gate);
    g.startRecipe(skill, recipe, obj);
    g.resolvePlayerAction();
    assert.ok(g.inventory.has(recipe.result, recipe.qty), recipe.result);
  }
  g.inventory.add('star_sedge_paper', 1);
  makeAt('papermaking', TRADE_RECIPES.papermaking.find(r => r.result === 'dawn_silk_paper'), where(g, TRADE_WORKSHOPS.papermaking.objId));
  g.inventory.add('celadon_tea_jar', 1);
  makeAt('tea_blending', TRADE_RECIPES.tea_blending.find(r => r.result === 'dawn_lily_tea'), where(g, TRADE_WORKSHOPS.tea_blending.objId));
  g.inventory.add('empyrean_ash', 1);
  const brew = { ...POTIONS.empyrean_elixir, result: 'empyrean_elixir', qty: 1 };
  makeAt('herblore', brew, where(g, 'apothecary_table'));
  g.potions.phoenix_elixir = POTIONS.phoenix_elixir.ms;
  g.drinkPotion(g.inventory.slots.findIndex((slot) => slot?.id === brew.result));
  assert.equal(g.potions.phoenix_elixir, undefined);
  assert.ok(g.potionMods().boss > POTIONS.phoenix_elixir.fx.boss);
});

test('new photo subjects can each earn a print before the nearby older commissions', () => {
  const g = new Game({ layout: 'singapore', wildTrees: false });
  for (const id of ['tea_counter', 'coastal_herbs']) {
    const subject = PHOTO_ASSIGNMENTS.find((p) => p.id === id);
    level(g, 'photography', subject.level);
    const { x, y } = g.world.authoredTile(subject);
    g.player.x = g.player.tx = x;
    g.player.y = g.player.ty = y;
    assert.equal(recordIslandPhoto(g)?.id, id);
  }
});
