import { openIslandSkill } from '../src/ui/islandlifeui.js';
import { parentingHTML } from '../src/ui/parenting.js';
import { CARE_ACTIONS, PARENTING_MILESTONES } from '../src/data/parenting.js';
import { ACTIVITY_SKILLS } from '../src/game/skillguide.js';
// The skill guides and the Resources index (src/game/skillguide.js,
// src/ui/skillguideui.js). The guides are built from the game data, and these
// tests keep them complete: every recipe under its skill, every recipe output
// and every node's catch in the Resources index, and every recipe input showing
// that recipe in its "Used in" list. A new tree, recipe or crop that the guide
// failed to pick up would fail here.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { ITEMS, wearLevel } from '../src/data/items.js';
import { EXPANDED_SIGS, SIGNATURE_DROP_CHANCE } from '../src/data/bossWeapons.js';
import { encounterSignatureDrops } from '../src/data/fieldEncounters.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { CHAMPION_GEAR, CHAMPION_GEAR_DROP_CHANCE, championGearFor } from '../src/data/championGear.js';
import { classGearFor, equivalentArmour, equivalentWeapon } from '../src/data/classes.js';
import { lootTier } from '../src/data/combatDrops.js';
import { OBJECTS } from '../src/data/objects.js';
import { WATER_SITES, fishingPool } from '../src/data/fishingWaters.js';
import { createTerrainSearch } from '../src/ui/terrainmap.js';
import { workshopLevel } from '../src/data/resourcelevels.js';
import { xpForLevel } from '../src/data/xp.js';
import { SMELT, SMITH } from '../src/data/smithing.js';
import { DISHES } from '../src/data/cooking.js';
import { CRAFT } from '../src/data/crafting.js';
import { TROWELS } from '../src/data/archaeology.js';
import { CROPS, POTIONS, FLETCH, HUNT, HIDE_CRAFT } from '../src/data/trades.js';
import { COMMUNITY_GARDENS } from '../src/data/islandTrades.js';
import { SIGNATURE_BOSS_IDS, NPCS, getNpc } from '../src/data/npcs.js';
import { nearestSource } from '../src/game/encyclopedia.js';
import { itemWhere } from '../src/game/lookup.js';
import { PAGE_BY_ID } from '../src/game/collection.js';
import { COOKING, resolveWoodcut } from '../src/game/skilling.js';
import {
  GUIDE_SKILLS, GATHER_SKILLS, PICK_SKILLS, CHECKIN_SKILLS, MAKE_SKILLS, COMBAT_SKILLS, SKILL_GUIDES, allRecipes, recipesFor, gatherSources, guideEntries,
  resourceIndex, searchResources, itemEntry, itemSources, itemOtherUses, recipeToolsFor, recipesUsing, canMake, objectRegions, regionsOf, trainingSpots, bestSpotsFor,
} from '../src/game/skillguide.js';
import { openSkillGuide, skillListHTML, combatGuideHTML, resourcesListHTML, itemPageHTML, toolLadderHTML, PAGE, realXp } from '../src/ui/skillguideui.js';
import { SKILLS } from '../src/data/skills.js';

function newGame() {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.ui = new Proxy({}, { get: () => () => {} });
  return game;
}

const indexIds = () => new Set(resourceIndex().map((e) => e.id));
const has = (skill, pred) => recipesFor(skill).some(pred);
const sameInputs = (a, b) => a.length === b.length && a.every((x, i) => x.id === b[i].id && x.qty === b[i].qty);

test('every skill on the Skills tab has a guide', () => {
  for (const s of SKILLS.filter((x) => !x.hidden)) assert.ok(SKILL_GUIDES[s.id], `${s.id} has a guide`);
  assert.deepEqual([...GATHER_SKILLS, ...MAKE_SKILLS, ...COMBAT_SKILLS, ...ACTIVITY_SKILLS].sort(), [...GUIDE_SKILLS].sort());
});

test('every recipe in the game appears under its skill, with its level and inputs', () => {
  for (const s of SMELT) assert.ok(has('smithing', (r) => r.kind === 'smelt' && r.output.id === s.result && r.level === s.level && sameInputs(r.inputs, s.inputs)), `smelt ${s.result}`);
  for (const s of SMITH) assert.ok(has('smithing', (r) => r.kind === 'smith' && r.output.id === s.result && r.level === s.level && r.inputs[0].id === s.bar && r.inputs[0].qty === s.barCount), `smith ${s.result}`);
  for (const [raw, c] of Object.entries(COOKING)) assert.ok(has('cooking', (r) => r.output.id === c.result && r.inputs[0].id === raw && r.level === c.level), `cook ${raw}`);
  for (const d of DISHES) assert.ok(has('cooking', (r) => r.kind === 'dish' && r.output.id === d.result && sameInputs(r.inputs, d.inputs)), `dish ${d.result}`);
  for (const c of [...CRAFT, ...HIDE_CRAFT]) assert.ok(has('crafting', (r) => r.output.id === c.result && r.level === c.level && sameInputs(r.inputs, c.inputs)), `craft ${c.result}`);
  for (const f of FLETCH) assert.ok(has('fletching', (r) => r.output.id === f.result && r.level === f.level && sameInputs(r.inputs, f.inputs.map(([id, qty]) => ({ id, qty })))), `fletch ${f.result} at ${f.level}`);
  for (const [id, p] of Object.entries(POTIONS)) assert.ok(has('herblore', (r) => r.output.id === id && r.level === p.level), `brew ${id}`);
  for (const c of CROPS) assert.ok(has('farming', (r) => r.output.id === c[0] && r.inputs[0].id === `${c[0]}_seed` && r.level === c[2]), `crop ${c[0]}`);
  for (const [id, it] of Object.entries(ITEMS)) if (it.tags?.includes('log')) assert.ok(has('firemaking', (r) => r.inputs[0].id === id && r.level === (it.firemaking || 1)), `burn ${id}`);
  // Crafting's hide recipes are listed once, not twice. (Since #1185 a tracking
  // find can stand in for another input at the same level, as tailorbird down
  // does for a feather lure's feathers: a recipe is its inputs too.)
  for (const h of HIDE_CRAFT) assert.equal(recipesFor('crafting').filter((r) => r.output.id === h.result && r.level === h.level && sameInputs(r.inputs, h.inputs)).length, 1, `${h.result} once`);
});

test('recipe tools use the registered item IDs and appear only for skills whose recipes need them', () => {
  // Crafting's fishing tackle (#1086) cuts bait with a knife and a lobster pot.
  const tools = {
    archaeology: { brush: 'soft_brush' },
    beekeeping: { smoker: 'bee_smoker' },
    crafting: { chisel: 'chisel', lobster_pot: 'lobster_pot', knife: 'knife' },
    construction: { hammer: 'hammer' },
    smithing: { hammer: 'hammer' },
    firemaking: { tinderbox: 'tinderbox' },
    fletching: { knife: 'knife' },
    wau: { knife: 'knife' },
  };
  for (const skill of GUIDE_SKILLS) {
    const want = tools[skill] || {}, got = recipeToolsFor(skill);
    // Every item of each tag the skill's recipes need (a tiered tool's every tier), and nothing else.
    assert.deepEqual(got, Object.entries(ITEMS).filter(([, it]) => Object.hasOwn(want, it.tool)).map(([id, it]) => ({ id, tag: it.tool })), skill);
    for (const [tag, id] of Object.entries(want)) assert.ok(got.some((t) => t.id === id && t.tag === tag), `${skill}: ${id}`);
  }
});

test('tool details show the skill actually using each tool and the correct level or role', () => {
  const skills = {
    axe: 'Woodcutting', pickaxe: 'Mining', net: 'Fishing', rod: 'Fishing', harpoon: 'Fishing', lobster_pot: 'Fishing',
    snare: 'Hunter', divegear: 'Diving', trowel: 'Archaeology', brush: 'Archaeology', smoker: 'Beekeeping',
    hammer: 'Smithing and Construction', chisel: 'Crafting', knife: 'Crafting and Fletching and Wau Kite-making', tinderbox: 'Firemaking',
  };
  for (const [id, item] of Object.entries(ITEMS)) {
    if (!item.tool) continue;
    const details = itemOtherUses(id).find((use) => use.kind === 'tool')?.text;
    assert.ok(skills[item.tool] && details?.startsWith(`Tool for ${skills[item.tool]}`), id);
    if (item.toolLevel > 1) assert.ok(details.includes(`level ${item.toolLevel} to use`), id);
  }
  const g = newGame();
  const trowel = TROWELS.at(-1);
  assert.ok(itemPageHTML(g, trowel.id).includes(`Tool for Archaeology (excavating, level ${trowel.level} to use)`));
  assert.match(itemPageHTML(g, 'soft_brush'), /Tool for Archaeology \(restoring relics\)/);
  assert.match(itemPageHTML(g, 'bee_smoker'), /Tool for Beekeeping \(harvesting honey\)/);
});

test('Tools shows the Archaeology brush with its carried state as well as the trowels', () => {
  const g = newGame();
  g.inventory.remove('soft_brush', g.inventory.count('soft_brush'));
  const before = toolLadderHTML(g, 'archaeology');
  assert.match(before, /Relic restoration[^]*?data-item="soft_brush"[^]*?>Needed</);
  assert.match(before, /data-item="trowel"/);
  g.inventory.add('soft_brush', 1);
  assert.match(toolLadderHTML(g, 'archaeology'), /data-item="soft_brush"[^]*?>Carried</);
  assert.match(toolLadderHTML(g, 'firemaking'), /data-item="tinderbox"/);
  assert.equal(toolLadderHTML(g, 'cooking'), '');
});

test('the skill guides require a usable tool for ready actions while keeping optional hand digging', () => {
  const g = newGame();
  for (const id of ['knife', 'bronze_pickaxe', 'trowel']) g.inventory.remove(id, g.inventory.count(id));
  g.inventory.add('logs', 1);
  const shafts = { filter: 'now', search: 'arrow shaft' }, copper = { filter: 'now', search: 'copper rock' };
  assert.equal(skillListHTML(g, 'fletching', shafts).total, 0);
  assert.match(skillListHTML(g, 'fletching', { ...shafts, filter: 'all' }).html, /Bring a knife/);
  assert.equal(skillListHTML(g, 'mining', copper).total, 0);
  assert.ok(skillListHTML(g, 'archaeology', { filter: 'now' }).total > 0);
  g.inventory.add('knife', 1);
  g.inventory.add('bronze_pickaxe', 1);
  assert.equal(skillListHTML(g, 'fletching', shafts).total, 1);
  assert.equal(skillListHTML(g, 'mining', copper).total, 1);
});

test('every gathering node, catch, trap, stall, obstacle and mark is in its guide', () => {
  const src = gatherSources();
  for (const [id, d] of Object.entries(OBJECTS)) {
    if (d.type === 'tree' || d.type === 'rock' || d.type === 'stall' || d.type === 'hunt' || (d.type === 'agility' && d.skill === 'agility')) {
      assert.ok(src.some((s) => s.objIds?.includes(id) && s.level === (d.level || 1)), `${id} is a source`);
    }
    if (d.type === 'fishing') {
      const waters = src.filter((s) => s.objIds?.includes(id));
      assert.equal(waters.length, 1, id);
      assert.equal(waters[0].level, d.level);
      for (const c of d.catches) assert.ok(waters[0].gives.some((g) => g.id === c.id && g.level === c.level && g.tackles.length), `${id}: ${c.id}`);
    }
  }
  for (const id of Object.keys(HUNT)) assert.ok(guideEntries('hunter').some((e) => e.objIds?.includes(id)));
  for (const [id, n] of Object.entries(NPCS)) if (n.thieving) assert.ok(src.some((s) => s.npcId === id && s.level === n.thieving.level), `pickpocket ${id}`);
  // Every source names a real item for everything it gives, with a sensible chance.
  for (const s of src) for (const g of s.gives) {
    assert.ok(ITEMS[g.id], `${s.key} gives a real item (${g.id})`);
    assert.ok(g.chance > 0 && g.chance <= 1, `${s.key}: ${g.id} chance`);
  }
});

test('completeness: every recipe output and every node\'s catch is in the Resources index', () => {
  const idx = indexIds();
  for (const r of allRecipes()) {
    if (r.output) assert.ok(idx.has(r.output.id), `${r.output.id} (made by ${r.skill}) is in the index`);
    for (const i of r.inputs) assert.ok(idx.has(i.id), `${i.id} (an input to ${r.output?.id || r.skill}) is in the index`);
  }
  for (const s of gatherSources()) for (const g of s.gives) if (g.id !== 'coins') assert.ok(idx.has(g.id), `${g.id} (from ${s.name}) is in the index`);
  for (const e of resourceIndex()) assert.ok(ITEMS[e.id], `${e.id} is a real item`);
});

test('completeness: every recipe input lists that recipe under "Used in", and every output lists it under "Made"', () => {
  for (const r of allRecipes()) {
    for (const i of r.inputs) assert.ok(recipesUsing(i.id).includes(r), `${i.id} is used in ${r.output?.id || r.kind}`);
    if (r.output) assert.ok(itemSources(r.output.id).some((s) => s.kind === 'recipe' && s.recipe === r), `${r.output.id} shows how it is made`);
  }
});

test('an item entry: sources, uses one step further, and the "nothing" note', () => {
  const ore = itemEntry('runite_ore');
  assert.ok(ore.sources.some((s) => s.kind === 'node' && s.source.objIds.includes('runite_rock')), 'runite ore is mined');
  assert.ok(ore.sources.some((s) => s.kind === 'drop'), 'and dropped by monsters');
  assert.ok(ore.recipes.some((r) => r.output.id === 'rune_bar'), 'it smelts into a rune bar');
  const chain = ore.then.find((t) => t.via === 'rune_bar');
  assert.ok(chain && chain.makes.includes('rune_platebody') && chain.makes.includes('rune_scimitar'), 'and the bar makes rune gear');
  assert.equal(ore.noUse, false);
  // Bars, seeds, logs and gems all say what they go into.
  assert.ok(itemEntry('coal').recipes.length >= 10, 'coal goes into most bars');
  assert.ok(itemEntry('chilli_seed').recipes.some((r) => r.kind === 'farm'));
  assert.ok(itemEntry('logs').recipes.some((r) => r.kind === 'burn') && itemEntry('logs').recipes.some((r) => r.kind === 'fletch'));
  assert.ok(itemEntry('fine_ash').recipes.some((r) => r.kind === 'brew'), 'ash goes into the endgame brews');
  assert.ok(itemEntry('sapphire').sources.some((s) => s.kind === 'node' && s.source.objIds.includes('gem_rock')));
  assert.ok(itemEntry('feather').sources.some((s) => s.kind === 'shop'), 'feathers can be bought');
  // Non-recipe uses: enchanting, spells, eating.
  assert.ok(itemEntry('upgrade_stone').other.some((o) => o.kind === 'enchant'));
  assert.ok(itemEntry('air_rune').other.some((o) => o.kind === 'spell'));
  assert.ok(itemEntry('shark').other.some((o) => o.kind === 'eat'));
  // Something nobody wants says so.
  const junk = Object.keys(ITEMS).find((id) => itemEntry(id).noUse);
  assert.ok(junk, 'some item has no use');
  const g = newGame();
  assert.match(itemPageHTML(g, junk), /Sell it or offer it at the A-Worthy Monument\./);
});

test('signature and champion gear keeps its true source in guides and the Collection Log', () => {
  const g = newGame();
  const ids = indexIds();
  for (const { id } of EXPANDED_SIGS) {
    const bosses = SIGNATURE_BOSS_IDS.filter((npcId) => encounterSignatureDrops(npcId).some((s) => s.id === id));
    assert.ok(bosses.length, `${id} has a boss source`);
    assert.ok(ids.has(id), `${id} is searchable in Resources`);
    const sources = itemSources(id);
    assert.deepEqual(sources.map((s) => s.npcId).sort(), bosses.sort());
    for (const s of sources) {
      assert.equal(s.kind, 'drop');
      assert.equal(s.chance, SIGNATURE_DROP_CHANCE);
      assert.ok(PAGE_BY_ID[`boss:${s.npcId}`].entries.some((e) => e.id === id));
    }
    assert.deepEqual(itemSources(fieldGearId(id)), [{ kind: 'fieldwork', from: id }]);
  }
  const signature = EXPANDED_SIGS[0];
  assert.match(itemPageHTML(g, signature.id), /Boss signature drops.*per boss loot payout/);
  assert.match(itemWhere(signature.id), /19% per boss loot payout/);
  const kitId = fieldGearId(signature.id);
  assert.match(itemPageHTML(g, kitId), /Fieldwork.*Rework gear/);

  const champPage = PAGE_BY_ID.champions;
  for (const { id, style } of CHAMPION_GEAR) {
    assert.ok(ids.has(id), `${id} is searchable in Resources`);
    const sources = itemSources(id);
    assert.ok(sources.length > 0, `${id} has world sources`);
    for (const s of sources) {
      assert.ok(s.kind === 'drop' && !s.boss && s.championStyle === style && s.chance === CHAMPION_GEAR_DROP_CHANCE);
      const def = getNpc(s.npcId);
      assert.deepEqual(championGearFor(def.level, style), [id]);
    }
    assert.ok(champPage.entries.some((e) => e.id === id));
  }
  const [ring] = championGearFor(3, 'melee');
  assert.match(itemPageHTML(g, ring), /Champion drops.*per world champion kill using Melee or Dance/);
  assert.match(itemWhere(ring), /^Champion drop: .*1 in 26 with Melee or Dance/);
  const def = getNpc('goblin');
  const npc = { npcId: 'goblin', def, spawnY: 1 };
  const nearby = { player: { x: 1, y: 1 }, npcs: [
    { ...npc, spawnX: 1, _spawnOpts: { tamed: true } },
    { ...npc, spawnX: 2, wave: true },
    { ...npc, spawnX: 3, temporary: true },
    { ...npc, spawnX: 4 },
  ] };
  const nearest = nearestSource(nearby, ring, { includeLocked: true });
  assert.equal(nearest?.x, 4, 'route only to a spawn that can turn champion');
  assert.match(nearest?.label, /Champion Goblin habitat/);

  g.collection.load({ log: { champions: { champion_bones: 5 } }, done: ['champions'], title: 'champions' });
  assert.equal(g.collection.titleText(), champPage.title, 'keep a title earned before the new gear');
  g.collection.onDrops({ champion: true, def }, [[ring, 1]]);
  assert.equal(g.collection.log.champions[ring], 1);
});

test('the item guide names bosses that can roll gear for your class', () => {
  const boss = getNpc('boar_king');
  const rolls = [0, 0.9];   // choose a weapon and the Monk's primary type
  // Bosses roll class gear at their loot tier, not their raw level (#1114): the
  // game and the guide both go through lootTier(level, true).
  const id = classGearFor('monk', lootTier(boss.level, true), () => rolls.shift());
  assert.equal(id, 'dragon_knuckles');
  const { sources } = itemEntry(id);
  const source = sources.find((s) => s.npcId === 'boar_king');
  assert.equal(source.kind, 'matchedGear');
  assert.deepEqual(source.classIds, ['monk']);

  const html = itemPageHTML({ jobClass: 'monk' }, id);
  assert.match(html, /Class-matched combat drops/);
  assert.match(html, /The Boar King.*?for your class.*?data-npc="boar_king"/);
  assert.match(itemPageHTML({ jobClass: 'wizard' }, id), /The Boar King.*?for Monk/);
});

test('the guide shows ordinary monster conversions between boss levels', () => {
  const id = 'dragon_knuckles';
  assert.deepEqual(itemSources(id), [], 'keeps the discovery checklist based on its existing sources');
  const { sources } = itemEntry(id);
  // Since #1114 the Boar King rolls these too; ordinary monsters still convert
  // other weapons into them, at a loot tier between this piece and the next.
  assert.ok(sources.some((s) => s.npcId === 'boar_king' && !s.convertedFrom));
  const source = sources.find((s) => s.convertedFrom && !getNpc(s.npcId).boss);
  const tier = source && lootTier(source.level);
  assert.ok(source && tier >= wearLevel(id) && tier < wearLevel('obsidian_knuckles'));
  assert.deepEqual(source.classIds, ['monk']);
  assert.ok(getNpc(source.npcId).dropTable.some((d) => d.id === source.convertedFrom));
  assert.equal(equivalentWeapon(source.convertedFrom, 'knuckles'), id);
  // (The bosses come first, so the conversions sit behind "Show all".)
  assert.match(itemPageHTML({ jobClass: 'monk' }, id, { allMatchedGear: true }), /for your class · converts from/);
});

test('the item guide identifies named quests and armour conversions as gear sources', () => {
  for (const [id, questId, name] of [
    ['kampong_gauntlets', 'smith_apprentice', "A Smith's Apprentice"],
    ['island_aegis', 'island_defender', 'Island Defender'],
    ['champions_helm', 'island_defender', 'Island Defender'],
  ]) {
    assert.ok(itemEntry(id).sources.some((s) => s.kind === 'quest' && s.questId === questId && s.name === name));
    const html = itemPageHTML({}, id);
    assert.ok(html.includes(name));
    assert.ok(html.includes(`data-questgo="${questId}"`));
  }
  const converted = itemEntry('rune_hide_vambraces').sources.find((s) => s.convertedFrom === 'rune_gauntlets');
  assert.equal(converted.kind, 'matchedGear');
  assert.ok(converted.classIds.includes('archer'));
  const convertedTier = lootTier(converted.level);   // monster levels to the gear ladder (#1114)
  assert.ok(convertedTier >= wearLevel('rune_gauntlets') && convertedTier < wearLevel('dragon_gauntlets'));
  assert.ok(getNpc(converted.npcId).dropTable.some((d) => d.id === converted.convertedFrom));
  assert.equal(equivalentArmour(converted.convertedFrom, 'hide'), 'rune_hide_vambraces');
  assert.match(itemPageHTML({ jobClass: 'archer' }, 'rune_hide_vambraces'), /converts from Rune gauntlets/);
  assert.match(itemPageHTML({}, 'dragon_sq_shield'), /No acquisition source is listed for this item/);
});

test('the Resources index searches by name and shelf', () => {
  assert.ok(resourceIndex().length > 300, 'hundreds of resources');
  assert.ok(searchResources('runite').some((e) => e.id === 'runite_ore'));
  assert.ok(searchResources('', 'bar').every((e) => e.id.endsWith('_bar')));
  assert.ok(searchResources('', 'log').some((e) => e.id === 'oak_logs'));
  assert.equal(searchResources('zzzz-no-such').length, 0);
});

test('where things are: regions read from the placed world objects', () => {
  const g = newGame();
  const map = objectRegions(g);
  for (const s of gatherSources()) if (s.objIds) assert.ok(regionsOf(g, s.objIds).length, `${s.key} stands somewhere`);
  assert.ok(map.get('furnace').includes('Kampong Glam'), 'a furnace in town');
  const spots = trainingSpots(g);
  assert.ok(spots.length > 5 && spots.every((s) => s.ids.length && s.p25 <= s.p75));
  assert.ok(bestSpotsFor(g, 30).length > 0, 'somewhere to fight at 30');
});

test('can you make it: level, and inputs in the bag or the bank', () => {
  const g = newGame();
  const bronze = recipesFor('smithing').find((r) => r.output.id === 'bronze_bar');
  for (const id of ['copper_ore', 'tin_ore']) g.inventory.remove(id, g.inventory.count(id));
  assert.equal(canMake(g, bronze).ok, false);
  g.inventory.add('copper_ore', 2); g.inventory.add('tin_ore', 2);
  const c = canMake(g, bronze);
  assert.ok(c.ok && c.levelOk && c.times === 2, 'two bars from the bag');
  g.inventory.remove('tin_ore', 2); g.bank.deposit('tin_ore', 3);
  const b = canMake(g, bronze);
  assert.ok(!b.ok && b.okWithBank && b.inputs.find((i) => i.id === 'tin_ore').bank === 3, 'the bank counts separately');
  const rune = recipesFor('smithing').find((r) => r.output.id === 'rune_bar');
  assert.equal(rune.level, workshopLevel(85));
  g.skills.xp.smithing = xpForLevel(rune.level - 1);
  assert.equal(canMake(g, rune).levelOk, false);
  g.skills.xp.smithing = xpForLevel(rune.level);
  assert.equal(canMake(g, rune).levelOk, true);
});

test('the guide pages render for every skill, a page at a time', () => {
  const g = newGame();
  for (const s of GUIDE_SKILLS) {
    if (COMBAT_SKILLS.includes(s)) {
      const h = combatGuideHTML(g, s);
      assert.ok(h.includes('Best places') || h.includes('Every region'), `${s} shows where to train`);
      continue;
    }
    if (s === 'parenting') {
      const panel = parentingHTML(g);
      for (const { id } of CARE_ACTIONS) assert.ok(panel.includes(`data-care="${id}"`));
      for (const { name } of PARENTING_MILESTONES) assert.ok(panel.includes(name));
      assert.match(panel, /data-nursery="auto"/);
      assert.match(panel, /data-nursery="visible"/);
      continue;
    }
    if (ACTIVITY_SKILLS.includes(s)) {
      const body = { querySelectorAll: () => [] };
      assert.equal(openIslandSkill({ game: g, openModal: (_, render) => render(body) }, s), true);
      assert.ok(body.innerHTML.includes('island-row'), `${s} lists activities`);
      continue;
    }
    const all = skillListHTML(g, s, { filter: 'all', search: '', shown: PAGE });
    assert.ok(all.total > 0, `${s} lists something`);
    if (all.total > PAGE) assert.match(all.html, /Show more/, `${s} pages its list`);
    assert.equal((all.html.match(/class="sg-row/g) || []).length, Math.min(PAGE, all.total), `${s} draws one page`);
  }
  assert.match(combatGuideHTML(g, 'attack'), /Passive perks/);
  assert.match(combatGuideHTML(g, 'ranged'), /Gear your level unlocks/);
  const mine = skillListHTML(g, 'mining', { filter: 'all', search: 'runite', shown: PAGE });
  assert.equal(mine.total, 1);
  assert.match(mine.html, /Runite rock/);
  assert.match(mine.html, /data-go="runite_rock"/);
  const smith = skillListHTML(g, 'smithing', { filter: 'kind:smelt', search: '', shown: PAGE });
  assert.ok(smith.total === SMELT.length && /Bronze bar/.test(smith.html));
  assert.ok(resourcesListHTML(g, { search: 'ore', cat: 'all', shown: PAGE }).total > 5);
  assert.match(itemPageHTML(g, 'runite_ore'), /Runite bar then makes/);
});

test('the old flat list still sorts by level and points at real objects', () => {
  for (const s of GUIDE_SKILLS) {
    const e = guideEntries(s);
    assert.ok(e.length > 0, s);
    for (let i = 1; i < e.length; i++) assert.ok(e[i].level >= e[i - 1].level, `${s} sorted`);
    for (const x of e) for (const id of x.objIds || []) assert.ok(OBJECTS[id], `${s}: ${id}`);
  }
});

// Since #1184 a gathering skill's guide opens on its Resource catalogue; the
// nodes, picks and Auto Gather sit behind its second tab ("Trees & Auto").
// These stand-ins let the catalogue's gallery mount in a test's stub body.
const fakeEl = () => ({
  value: '', dataset: {}, innerHTML: '', focus() {}, addEventListener() {}, contains: () => false,
  querySelector: () => fakeEl(), querySelectorAll: () => [fakeEl(), fakeEl()],
});
const galleryQuery = (sel) => (/sg-gallery|data-life-view/.test(sel) ? fakeEl() : null);
const guideTab = { dataset: { lifeView: 'guide' } };
/** Open `skill`'s guide on the catalogue, then press its guide tab. */
function openNodeGuide(ui, body, skill) {
  openSkillGuide(ui, skill);
  assert.match(body.innerHTML, /data-life-view="catalogue" aria-pressed="true"/, `${skill} opens on its catalogue`);
  ui.modal.guideClick({ target: { closest: () => guideTab } });
  assert.match(body.innerHTML, /data-life-view="guide" aria-pressed="true"/, `${skill}: the guide tab`);
}

test('a node guide can start Auto Gather with or without saved picks', (t) => {
  const g = newGame(), calls = [];
  const start = { dataset: { start: '1' } };
  const toggle = { dataset: { auto: '1' } };
  const plant = { dataset: { plant: 'chilli_seed' } };
  const body = {
    insertAdjacentHTML(_where, html) { this.innerHTML += html; },
    appendChild(node) { this.list = node; }, querySelector: galleryQuery, contains: (el) => [start, toggle, plant, guideTab].includes(el),
    addEventListener(_type, click) { this.click = click; },
  };
  let closed = 0, startGathering = () => false;
  const ui = {
    game: g, el: { modalBody: body },
    openModal(title, render) { this.modal = { title }; render(body); },
    closeModal() { closed++; this.modal = null; },
  };
  const press = (button = start) => body.click({ target: { closest: () => button } });
  g.startGatheringFromGuide = (skill) => { calls.push(skill); return startGathering(); };
  const documentBefore = globalThis.document;
  globalThis.document = { createElement: () => ({}) };
  t.after(() => { if (documentBefore === undefined) delete globalThis.document; else globalThis.document = documentBefore; });

  openNodeGuide(ui, body, 'woodcutting');
  assert.match(body.innerHTML, /Start Auto Gather/);
  assert.match(body.innerHTML, /best source you can reach/);
  assert.doesNotMatch(body.innerHTML, /data-auto=/);
  press();
  assert.deepEqual(calls, ['woodcutting']);
  assert.equal(closed, 0, 'a failed start keeps the guide open');

  g.toggleGatherPick(['tree', 'copper_rock']);
  g.autoGather = true;
  g._autoLife = { kind: 'gather', objId: 'tree' };
  openNodeGuide(ui, body, 'woodcutting');
  assert.match(body.innerHTML, /Auto Gather active on one type/);
  assert.match(body.innerHTML, /data-gather-range="auto" aria-pressed="true"/);
  assert.match(body.innerHTML, /data-gather-range="20" aria-pressed="false"/);
  assert.match(body.innerHTML, /data-gather-range="0" aria-pressed="false">Anywhere/);
  assert.match(body.innerHTML, /Press Start Auto Gather to use 1 saved type\./, 'only picks for the current skill count');
  g.autoGatherBest = 'woodcutting';
  openNodeGuide(ui, body, 'woodcutting');
  assert.match(body.innerHTML, /Auto Gather active at the best source/);
  assert.doesNotMatch(body.innerHTML, /active with your picks/);
  g.autoGatherBest = null;
  g._autoLife.picks = 'woodcutting';
  g.toggleGatherPick(['bamboo']);
  openNodeGuide(ui, body, 'woodcutting');
  assert.match(body.innerHTML, /Auto Gather active with your picks/);
  assert.match(body.innerHTML, /Uses 2 saved types\./);
  startGathering = () => { ui.closeModal(); return true; };
  press();
  assert.equal(closed, 1, 'does not dismiss a modal the game already closed');

  openNodeGuide(ui, body, 'woodcutting');
  startGathering = () => true;
  press();
  assert.equal(closed, 2, 'a successful start dismisses the guide');

  openNodeGuide(ui, body, 'hunter');
  assert.match(body.innerHTML, /Start Auto Gather/);
  assert.match(body.innerHTML, /you begin with a hunting snare/);
  assert.doesNotMatch(body.innerHTML, /data-auto=/);
  assert.match(body.list.innerHTML, /data-pick="bird_snare"/);
  g.toggleGatherPick(['bird_snare']);
  openNodeGuide(ui, body, 'hunter');
  assert.match(body.innerHTML, /Press Start Auto Gather to use 1 saved type\./);
  press();
  assert.equal(calls.at(-1), 'hunter');

  g.autoGather = false;
  const toggles = [];
  g.toggleAutoGather = (on) => { toggles.push(on); g.autoGather = on; };
  g.toggleGatherPick(['coffee_garden']);
  openNodeGuide(ui, body, 'farming');
  assert.match(body.innerHTML, /Start Auto Gather/);
  assert.match(body.innerHTML, /Press Start Auto Gather to use 1 saved type\./);
  assert.match(body.list.innerHTML, /data-pick="coffee_garden" checked/);
  assert.match(body.innerHTML, /data-auto="1"/);
  press(toggle);
  press(toggle);
  assert.deepEqual(toggles, [true, false], 'crop check-ins arm and disarm without resuming beds');
  press();
  assert.equal(calls.at(-1), 'farming');

  g.autoGather = true;
  g.inventory.add('chilli_seed', 1);
  let job;
  g.goToObject = (obj, arrive) => { assert.equal(obj.objId, 'farm_patch'); return arrive(); };
  g.beginAction = (action) => { job = action; return true; };
  openNodeGuide(ui, body, 'farming');
  assert.match(body.list.innerHTML, /data-plant="chilli_seed"/);
  press(plant);
  assert.equal(job.type, 'farm');
  assert.equal(job.seed, 'chilli_seed');
  assert.ok(g.gatherPicks.has('coffee_garden'), 'planting preserves saved shared beds');
});

test('a guide opens on its banner (level and XP bar) and offers only the filters its list uses', (t) => {
  const g = newGame();
  const body = {
    insertAdjacentHTML(_where, html) { this.innerHTML += html; },
    appendChild() {}, querySelector: galleryQuery, contains: (el) => el === guideTab, addEventListener() {},
  };
  const ui = { game: g, el: { modalBody: body }, openModal(title, render) { this.modal = { title }; body.innerHTML = ''; render(body); } };
  const documentBefore = globalThis.document;
  globalThis.document = { createElement: () => ({}) };
  t.after(() => { if (documentBefore === undefined) delete globalThis.document; else globalThis.document = documentBefore; });
  const chips = () => [...body.innerHTML.matchAll(/class="sgx-chip[^"]*" data-filter="([^"]+)"/g)].map((m) => m[1]);

  openNodeGuide(ui, body, 'woodcutting');
  assert.match(body.innerHTML, /<div class="sg-head sgx-head">[^]*<b>Woodcutting <span class="sgx-lv">Level \d+<\/span><\/b>[^]*class="sgx-meter"[^]*xp to level \d+[^]*class="sgx-use"/);
  assert.deepEqual(chips(), ['all', 'now', 'next'], 'a list of trees: no "Can make now", one "Coming up"');
  openNodeGuide(ui, body, 'archaeology');
  assert.deepEqual(chips(), ['all', 'now', 'next', 'restore']);
  openNodeGuide(ui, body, 'farming');
  assert.deepEqual(chips(), ['all', 'beds', 'crops', 'now', 'level', 'next']);
  openSkillGuide(ui, 'smithing');
  assert.deepEqual(chips().slice(0, 4), ['all', 'now', 'level', 'next'], 'recipes keep the making filters');
});

test('Untick all: clears every auto gather pick, says so, and the save still loads', async () => {
  const { saveGame, loadGame } = await import('../src/game/save.js');
  const { gatherPicksHTML } = await import('../src/ui/skillguideui.js');
  const g = newGame();
  assert.equal(gatherPicksHTML(g), '', 'no bar while nothing is ticked');
  g.toggleGatherPick(['runite_rock']); g.toggleGatherPick(['adamantite_rock']); g.toggleGatherPick(['magic_tree']);
  assert.equal(g.gatherPicks.size, 3);
  assert.match(gatherPicksHTML(g), /3 picked \(Runite rock, Adamantite rock, Magic tree\)[\s\S]*Untick all \(3\)/);
  const said = [];
  const msg = g.msg.bind(g);
  g.msg = (t, k) => { said.push(t); return msg(t, k); };
  assert.equal(g.clearGatherPicks(), 3);
  assert.equal(g.gatherPicks.size, 0);
  assert.ok(g.saveSoon);
  assert.ok(said.some((t) => /Cleared your auto gather picks/.test(t)));
  assert.equal(gatherPicksHTML(g), '');
  // A round trip: the empty list saves and loads, and a fresh tick still survives one.
  saveGame(g);
  const g2 = new Game(); g2.start(); assert.ok(loadGame(g2), 'loads');
  assert.equal(g2.gatherPicks.size, 0);
  g2.toggleGatherPick(['copper_rock']);
  g2.setGatherRange('mining', 10);
  g2.setGatherRange('fishing', 0);
  saveGame(g2);
  const g3 = new Game(); g3.start(); assert.ok(loadGame(g3));
  assert.deepEqual([...g3.gatherPicks], ['copper_rock']);
  assert.equal(g3.gatherRange('mining'), 10);
  assert.equal(g3.gatherRange('fishing'), 0);
  assert.equal(g3.gatherRange('woodcutting'), 20);
});

test('paired forage and three-mushroom harvests show one award for the entire action', () => {
  const g = newGame();
  const mint = Math.round(g.skills.xpAtLevel('foraging', OBJECTS.mint_verge.xp, 'resource')).toLocaleString('en-US');
  for (const html of [skillListHTML(g, 'foraging', {}).html, itemPageHTML(g, 'wild_mint'), itemPageHTML(g, 'paper_reed')]) {
    assert.ok(html.includes(`${mint} xp per pick`));
  }
  const raincaps = Math.round(g.skills.xpAtLevel('herblore', OBJECTS.raincap_patch.xp, 'resource')).toLocaleString('en-US');
  assert.ok(itemPageHTML(g, 'raincap_mushroom').includes(`${raincaps} xp per patch`));
});

// The XP badges: each log, fish, ore and make shows the XP you really get,
// as Skills.addXp adds it (the listed number times the XP rate and boost).
test('the Woodcutting and Fishing lists show the real XP each log or fish gives', () => {
  const g = newGame();
  g.skills.timeMult = null;   // golden hours aside
  const tree = g.world.objects.find((o) => o.objId === 'tree' && !o.depleted);
  if (!g.inventory.has('bronze_axe')) g.inventory.add('bronze_axe', 1);
  const x0 = g.skills.xp.woodcutting;
  const r = Math.random; Math.random = () => 0.99;   // no double log, nest or herb
  try { resolveWoodcut(g, { obj: tree }); } finally { Math.random = r; }
  const gained = g.skills.xp.woodcutting - x0;
  assert.ok(Math.abs(realXp(g, 'woodcutting', tree.def.xp) - gained) < 1e-6, `the badge's figure is what a log gives (${gained})`);
  const wc = skillListHTML(g, 'woodcutting', {}).html;
  assert.ok(wc.includes(`+${Math.round(gained).toLocaleString('en-US')} xp per chop`), 'the Tree row shows it');
  const fish = skillListHTML(g, 'fishing', {}).html;
  const waters = gatherSources(g).filter((s) => s.skill === 'fishing' && s.available);
  assert.ok(fish.includes(`+${Math.round(g.skills.xpAtLevel('fishing', waters[0].xp, 'resource')).toLocaleString('en-US')} xp per fish`));
  assert.equal((fish.match(/class="sgx-xp"/g) || []).length, waters.length, 'one average per available water');
});

test('one Auto pick per water, all catches searchable, species-specific map and Codex directions', () => {
  const g = newGame();
  g.skills.xp.fishing = xpForLevel(30000);
  if (!g.hasTool('rod')) g.inventory.add('fishing_rod', 1);
  g.fishingTackle = 'grub';
  const guide = skillListHTML(g, 'fishing', { shown: 999 });
  assert.equal(guide.total, Object.keys(WATER_SITES).length);
  for (const id of Object.keys(WATER_SITES)) {
    const count = guide.html.split('data-pick="' + id + '"').length - 1;
    assert.equal(count, Number(!!fishingPool(g, OBJECTS[id]).length), id);
  }
  const query = 'bigfin reef squid', fish = 'raw_bigfin_reef_squid';
  const find = createTerrainSearch(g);
  assert.ok(skillListHTML(g, 'fishing', { search: query }).total > 0);
  assert.equal(skillListHTML(g, 'fishing', { search: query, filter: 'now' }).total, 0);
  assert.match(itemPageHTML(g, fish), /Try Egi/);
  assert.match(itemWhere(fish, g), /Egi/);
  assert.notEqual(nearestSource(g, fish)?.kind, 'node');
  assert.ok(find(query).some((row) => row.unavailable && row.blocked.includes('Egi')));
  g.inventory.add('egi_jig', 1);   // tackle is a bag item
  g.fishingTackle = 'egi';
  assert.equal(skillListHTML(g, 'fishing', { search: query, filter: 'now' }).total, 3);
  assert.match(itemPageHTML(g, fish), /100%/);
  assert.ok(find(query).some((row) => !row.unavailable));
  assert.equal(nearestSource(g, fish)?.kind, 'node');
});

test('high level Woodcutting uses the same full XP per chop in the guide and the item page', () => {
  const g = newGame();
  g.skills.xp.woodcutting = xpForLevel(25000);
  g.skills.timeMult = () => assert.fail('an estimate must not spend rested time');
  const tree = gatherSources().filter((s) => s.skill === 'woodcutting' && s.level <= 25000).at(-1);
  const xp = Math.round(g.skills.xpAtLevel('woodcutting', tree.xp, 'resource'));
  const label = `${xp.toLocaleString('en-GB')} xp per chop`;
  assert.ok(xp > 100000);
  assert.ok(skillListHTML(g, tree.skill, { search: tree.name }).html.includes(label));
  assert.ok(itemPageHTML(g, tree.gives[0].id).includes(label));
});

test('Community Gardening combines every seed and shared bed in one searchable level progression', () => {
  const g = newGame();
  assert.ok(CHECKIN_SKILLS.has('farming') && PICK_SKILLS.has('farming'));
  assert.deepEqual(GATHER_SKILLS.filter((id) => id === 'farming' || id === 'community_gardening'), ['farming']);
  const entries = guideEntries('farming');
  assert.equal(entries.length, CROPS.length + COMMUNITY_GARDENS.length);
  for (const { objId, level, gives, fibre } of COMMUNITY_GARDENS) {
    const row = entries.find((e) => e.source?.key === objId);
    assert.equal(row.level, level);
    assert.deepEqual(row.source.gives.slice(0, 2).map((g) => g.id), [gives, fibre]);
  }
  for (const [id] of CROPS) assert.ok(entries.some((e) => e.recipe?.output.id === id));
  const list = (filter, search = '') => skillListHTML(g, 'farming', { filter, search, shown: 999 });
  assert.equal(list('all').total, entries.length);
  assert.equal(list('crops').total, CROPS.length);
  assert.equal(list('beds').total, COMMUNITY_GARDENS.length);
  assert.equal(list('next').total, entries.filter((e) => e.level > g.skills.level('farming')).length);
  assert.match(list('all', ITEMS.sugarcane.name).html, /data-go="coffee_garden"/);
  assert.match(list('all', 'chilli seed').html, /data-item="chilli_seed"/);
  assert.doesNotMatch(list('crops').html, /data-pick=|XP\/min/);
  g.inventory.add('chilli_seed', 1);
  assert.match(list('now').html, /data-plant="chilli_seed"/);
  g.inventory.remove('chilli_seed', g.inventory.count('chilli_seed'));
  assert.doesNotMatch(list('now').html, /data-item="chilli_seed"/);
  const patch = g.world.objects.find((o) => o.objId === 'farm_patch');
  patch.crop = 'chilli'; patch.growLeft = 0;
  assert.match(list('now').html, /data-harvest="chilli"/, 'a ripe crop needs no seed to harvest');
});

test('farming rows show the real XP to plant and for each crop picked', () => {
  const g = newGame();
  const html = skillListHTML(g, 'farming', {}).html;
  assert.match(html, /\+[\d,]+ xp to plant · \+[\d,]+ each picked/);
  assert.ok(!/\d xp each<\/span>/.test(html.replace(/class="sgx-xp"[^>]*>[^<]*<\/span>/g, '')), 'no raw "xp each" note left');
});

test('a locked action-bar slot says on hover what level unlocks it', () => {
  const src = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  assert.match(src, /Unlocks at combat level \$\{ab\.unlock\}/);
});

test('gathering guides: spots, groves and quarries are small cards with Go and Map side by side', async () => {
  const { placeCards, placesHTML, foldHTML } = await import('../src/ui/skillguideui.js');
  const { fishSpotList, groveList } = await import('../src/game/skillguide.js');
  const game = newGame();
  for (const [skill, want] of [['fishing', fishSpotList(game).length], ['woodcutting', groveList(game, 'grove').length], ['mining', groveList(game, 'quarry').length]]) {
    assert.ok(want > 0, `${skill} has places`);
    const cards = placeCards(game, skill);
    assert.equal(cards.length, want, `${skill}: a card for every place`);
    assert.ok(cards.every((c) => c.icon && ITEMS[c.icon]), `${skill}: every card shows what it gives`);
    const html = placesHTML(game, skill);
    assert.equal((html.match(/class="sgx-spot[ "]/g) || []).length, want);
    // Go and Map share one row of buttons in every card.
    assert.equal((html.match(/<span class="sgx-spot-btns"><button[^>]*>Go<\/button><button[^>]*>Map<\/button><\/span>/g) || []).length, want);
    assert.match(html, /data-fold="places" data-open="1"/, 'open at first');
    // Folded, the section keeps its header but drops the cards.
    const shut = placesHTML(game, skill, { places: false });
    assert.match(shut, /data-open="0"/);
    assert.doesNotMatch(shut, /sgx-spot/);
  }
  // A locked place says so; your own level's place doesn't.
  const fish = placeCards(game, 'fishing');
  const html = placesHTML(game, 'fishing');
  assert.equal((html.match(/sgx-spot locked/g) || []).length, fish.filter((c) => c.level > game.skills.level('fishing')).length);
  // An empty section is left out altogether.
  assert.equal(foldHTML({}, 'x', 'X', '', ''), '');
});
