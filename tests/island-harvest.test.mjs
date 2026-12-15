import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { encounterSignatureDrops, fieldBossId, fieldMonsterId } from '../src/data/fieldEncounters.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { GLAZE_MINERALS, HARVEST_PATCHES } from '../src/data/islandTrades.js';
import { ITEMS } from '../src/data/items.js';
import { getNpc } from '../src/data/npcs.js';
import { OBJECTS } from '../src/data/objects.js';
import { WILDLIFE, WILDLIFE_BOSSES } from '../src/data/wildlife.js';
import { Game } from '../src/game/game.js';
import { canInhabit } from '../src/game/habitats.js';
import { allRecipes, itemSources } from '../src/game/skillguide.js';
import { itemArtSrc } from '../src/render/icons.js';
import { portraitFor, worldArtBox } from '../src/render/sprites.js';

// Each tier links one forage patch and one mineral seam to three workshops.
const tiers = [
  ['bilimbi_fruit', 'kenaf_ribbon', 'jasper_nodule', 'kenaf_paper', 'jasper_cup', 'bilimbi_cooler'],
  ['senduduk_bloom', 'nipah_strips', 'azurite_cluster', 'nipah_paper', 'azurite_flask', 'senduduk_tea'],
  ['tampoi_fruit', 'ramie_tow', 'rhodonite_chunk', 'ramie_paper', 'rhodonite_pot', 'tampoi_punch'],
  ['star_anise_pod', 'moonvine_silk', 'fluorite_prism', 'moonvine_paper', 'fluorite_gaiwan', 'star_anise_tea'],
];
const crafted = ['kenaf_wristwraps', 'jasper_swallow', 'nipah_sandals', 'azurite_codex',
  'ramie_mantle', 'rhodonite_bloom', 'moonvine_diadem', 'fluorite_aegis'];
const signatures = { sultan_of_figs: 'ninja', monsoon_kite: 'ranger', jasper_dharma: 'paladin', moonvine_empress: 'priest' };
const gear = [...crafted, ...Object.keys(signatures).map(id => `sig_${id}`)];
const sites = [...HARVEST_PATCHES, ...GLAZE_MINERALS];
const animals = WILDLIFE.filter(w => w.expansion).flatMap(w => w.forms.map(([id]) => id));
const bosses = WILDLIFE_BOSSES.filter(b => b.expansion).map(b => b.id);
const variants = animals.map(fieldMonsterId);

test('harvest materials lead from the Codex to workshop recipes, equipment and boss rewards', () => {
  const recipes = allRecipes().filter(r => !r.fieldFind);
  function recipe(output, skill, ...materials) {
    const r = recipes.find(r => r.output?.id === output && r.skill === skill);
    assert.ok(r?.xp > 0 && r.level > 0 && r.output.qty > 0, output);
    assert.ok(r.inputs.every(i => ITEMS[i.id] && i.qty > 0), output);
    for (const id of materials) assert.ok(r.inputs.some(i => i.id === id), `${id} → ${output}`);
    return r;
  }
  for (const [food, fibre, ore, paper, vessel, drink] of tiers) {
    const patch = HARVEST_PATCHES.find(s => s.gives === food);
    assert.equal(patch?.fibre, fibre);
    const seam = GLAZE_MINERALS.find(s => s.gives === ore);
    for (const [id, source] of [[food, patch], [fibre, patch], [ore, seam]]) {
      assert.ok(itemSources(id).some(s => s.kind === 'node' && s.source.objIds.includes(source?.objId)), id);
    }
    recipe(paper, 'papermaking', fibre);
    recipe(vessel, 'pottery', ore);
    recipe(drink, 'tea_blending', food, paper, vessel);
  }
  recipe('tampoi_kueh', 'kueh_making', 'tampoi_fruit');
  const materials = new Set(tiers.flat());
  for (const id of crafted) assert.ok(recipe(id, 'crafting').inputs.some(i => materials.has(i.id)), id);
  assert.equal(ITEMS.azurite_codex.equip.tome, true);
  for (const [boss, classId] of Object.entries(signatures)) {
    const id = `sig_${boss}`;
    assert.equal(ITEMS[id].signature.boss, boss);
    assert.ok(encounterSignatureDrops(boss).some(d => d.id === id && d.classId === classId && d.chance > 0), boss);
  }
  for (const id of gear) {
    const base = ITEMS[id], kit = ITEMS[fieldGearId(id)];
    assert.equal(kit.fieldBase, id);
    assert.equal(kit.equip.slot, base.equip.slot);
    assert.deepEqual(kit.equip.req, base.equip.req);
    assert.notDeepEqual(kit.equip.bonuses, base.equip.bonuses);
  }
});

test('the renderer resolves dedicated paintings for 49 items, eight sites and the wildlife roster', () => {
  const painted = new Map();
  function painting(src, expected) {
    assert.equal(src?.split('?')[0], expected);
    const bytes = readFileSync(new URL(`../${expected}`, import.meta.url));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', expected);
    const hash = createHash('sha256').update(bytes).digest('hex');
    assert.ok(!painted.has(hash), `${expected} duplicates ${painted.get(hash)}`);
    painted.set(hash, expected);
  }
  for (const id of [...tiers.flat(), 'tampoi_kueh', ...gear, ...gear.map(fieldGearId)]) {
    assert.ok(ITEMS[id], id);
    painting(itemArtSrc(id), `assets/icons/item-${id}.webp`);
  }
  assert.equal(painted.size, 49);
  const icons = new URL('../assets/icons/', import.meta.url);
  for (const file of readdirSync(icons)) {
    if (!file.startsWith('item-') || !file.endsWith('.webp')) continue;
    const hash = createHash('sha256').update(readFileSync(new URL(file, icons))).digest('hex');
    if (painted.has(hash)) assert.equal(painted.get(hash), `assets/icons/${file}`, file);
  }
  for (const id of [...animals, ...variants, ...bosses]) {
    const npc = getNpc(id), portrait = portraitFor(id, npc);
    assert.equal(portrait?.tint, null, id);
    painting(portrait.src, `assets/creatures/${npc.boss ? 'bosses' : 'species'}/${id}.webp`);
  }
  const previous = globalThis.Image;
  globalThis.Image = class { complete = true; naturalWidth = 120; naturalHeight = 120; };
  try {
    for (const { objId, fibre } of sites) {
      const box = worldArtBox({ objId, def: OBJECTS[objId], x: 12, y: 20 });
      painting(box?.img.src, `assets/world/${fibre ? 'obj' : 'rock'}-${objId}.webp`);
    }
  } finally {
    if (previous === undefined) delete globalThis.Image;
    else globalThis.Image = previous;
  }
});

for (const layout of ['singapore', 'legacy']) test(`harvest sites and regional hunts are playable on ${layout}`, () => {
  const { world, npcs } = new Game({ layout });
  const approachable = (x, y) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) =>
    !world.isBlocked(x + dx, y + dy) && world.stepOk(x + dx, y + dy, x, y));
  assert.equal(sites.length, 8);
  assert.deepEqual(Object.fromEntries(sites.map(({ objId }) =>
    [objId, world.objects.filter(o => o.objId === objId).length])), Object.fromEntries(sites.map(s => [s.objId, s.sites.length])));
  for (const { objId } of sites) {
    const nodes = world.objects.filter(o => o.objId === objId);
    for (const o of nodes) {
      assert.equal(world.objectAt(o.x, o.y), o, objId);
      assert.ok(approachable(o.x, o.y), objId);
    }
  }
  assert.equal(new Set(animals).size, 8);
  assert.deepEqual(new Set(bosses), new Set(Object.keys(signatures)));
  for (const id of [...animals, ...variants, ...bosses]) {
    const def = getNpc(id), live = npcs.filter(n => n.npcId === id);
    assert.equal(live.length, animals.includes(id) ? 2 : 1, id);
    for (const { spawnX: x, spawnY: y } of live) {
      assert.equal(world.zoneAt(x, y)?.name, def.zone, id);
      assert.ok(!world.isBlocked(x, y) && canInhabit(world, id, x, y), id);
      assert.ok(approachable(x, y), id);
      assert.ok(world.npcSpawns.some(s => s.npcId === id && s.x === x && s.y === y), id);
    }
  }
  for (const id of bosses) assert.ok(!npcs.some(n => n.npcId === fieldBossId(id)), id);
});
