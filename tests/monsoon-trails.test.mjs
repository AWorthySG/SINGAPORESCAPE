import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { MONSOON_ITEMS, MONSOON_PATCHES, MONSOON_COLLECTIONS } from '../src/data/monsoonTrades.js';
import { BASE_GARDENS } from '../src/data/islandTrades.js';
import { MONSOON_GEAR, MONSOON_TACKLE } from '../src/data/monsoonGear.js';
import { MONSOON_RELICS } from '../src/data/monsoonRelics.js';
import { MONSOON_MONSTERS, MONSOON_BOSSES } from '../src/data/monsoonHunts.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { getNpc } from '../src/data/npcs.js';
import { BOSS_FINDER_IDS } from '../src/game/bossfinder.js';
import { codexEntry, CODEX_IDS } from '../src/game/codex.js';
import { Game } from '../src/game/game.js';
import { resolveCraft } from '../src/game/skilling.js';
import { CRAFT } from '../src/data/crafting.js';
import { xpForLevel } from '../src/data/xp.js';
import { canInhabit } from '../src/game/habitats.js';
import { allRecipes, itemSources } from '../src/game/skillguide.js';
import { itemArtSrc, itemIconSVG } from '../src/render/icons.js';
import { bossPortraitSrc, portraitFor, worldArtBox } from '../src/render/sprites.js';

const goods = [...Object.keys(MONSOON_ITEMS), ...Object.keys(MONSOON_RELICS)];
const gear = Object.keys(MONSOON_GEAR);
const designs = gear.concat(Object.keys(MONSOON_TACKLE));
const inventory = [...goods, ...designs, ...designs.map(fieldGearId)];
const hunts = [...MONSOON_MONSTERS, ...MONSOON_BOSSES];

test('Monsoon Trails adds 300 distinct goods, 124 gear designs and their fieldwork fittings', () => {
  assert.equal(goods.length, 300);
  assert.equal(gear.length, 120);
  assert.equal(new Set(inventory).size, 548);
  assert.ok(goods.every(id => ITEMS[id] && !ITEMS[id].equip));
  const names = new Set(inventory.map(id => ITEMS[id].name.toLowerCase()));
  assert.equal(names.size, inventory.length);
  assert.deepEqual(Object.keys(ITEMS).filter(id => !inventory.includes(id) && names.has(ITEMS[id].name.toLowerCase())), []);
  for (const id of designs) {
    const { equip } = ITEMS[id];
    assert.ok(equip.combatLevel > 0 && Object.values(equip.req).includes(equip.combatLevel), id);
    const kit = ITEMS[fieldGearId(id)];
    assert.equal(kit.fieldBase, id);
    assert.deepEqual(kit.equip.req, equip.req);
    assert.notDeepEqual(kit.equip.bonuses, equip.bonuses);
  }
});

test('each paired harvest is discoverable and feeds the five trades', () => {
  const recipes = allRecipes().filter(r => !r.fieldFind);
  assert.equal(MONSOON_PATCHES.length, 60);
  const missing = [];
  for (const { gives, fibre, objId } of MONSOON_PATCHES) {
    for (const id of [gives, fibre]) {
      if (!itemSources(id).some(s => s.kind === 'node' && s.source.objIds.includes(objId))) missing.push(id);
    }
  }
  assert.deepEqual(missing, []);
  for (const c of MONSOON_COLLECTIONS) {
    for (const [out, ...inputs] of [
      [c.paper, c.fibre], [c.pottery, c.fibre], [c.tea, c.herb, c.paper, c.pottery],
      [c.kueh, c.filling, c.paper], [c.kopi, c.spice, c.pottery],
    ]) {
      const r = recipes.find(r => r.output?.id === out);
      assert.ok(r?.xp > 0 && r.level > 0 && r.output.qty > 0, out);
      assert.ok(r.inputs.every(i => ITEMS[i.id] && i.qty > 0), out);
      for (const id of inputs) assert.ok(r.inputs.some(i => i.id === id), id);
    }
  }
});

test('each boss has a single trophy and four linked recipes, two available without a kill', () => {
  const recipes = allRecipes().filter(r => r.skill === 'crafting' && !r.fieldFind);
  for (const { id } of MONSOON_BOSSES) {
    const relic = 'relic_' + id;
    assert.deepEqual(getNpc(id).victoryDrops, [{ id: relic, qty: 1 }]);
    assert.ok(MONSOON_RELICS[relic]);
    const pieces = gear.filter(g => ITEMS[g].monsoonBoss === id);
    assert.equal(pieces.length, 4, id);
    const set = recipes.filter(r => pieces.includes(r.output?.id));
    assert.equal(set.length, 4, id);
    assert.equal(set.filter(r => r.inputs.some(i => i.id === relic)).length, 2, id);
    for (const r of set) {
      assert.ok(r.xp > 0 && r.level > 0 && r.output.qty > 0, r.output.id);
      for (const i of r.inputs) assert.ok(ITEMS[i.id] && i.qty > 0, i.id);
    }
  }
});

test('all 124 Monsoon patterns consume the listed materials at their actual Crafting unlock', () => {
  const game = new Game();
  game.chooseClass('fisher');
  for (const id of designs) {
    const recipe = CRAFT.find(r => r.result === id);
    game.inventory.clear();
    game.inventory.add('chisel', 1);
    for (const input of recipe.inputs) game.inventory.add(input.id, input.qty);
    game.skills.xp.crafting = xpForLevel(recipe.level - 1);
    resolveCraft(game, { recipe, tally: {} });
    assert.equal(game.inventory.count(id), 0, id);
    game.skills.xp.crafting = xpForLevel(recipe.level);
    resolveCraft(game, { recipe, tally: {} });
    assert.equal(game.inventory.count(id), 1, id);
    for (const input of recipe.inputs) assert.equal(game.inventory.count(input.id), 0, input.id);
  }
});

test('each Monsoon lair pays its one advertised relic, including when bonus loot rolls', () => {
  const game = new Game();
  game.chooseClass('swordsman');
  const loot = [];
  game._autoLoot = drops => loot.push(...drops);
  for (const { id } of MONSOON_BOSSES) {
    const npc = game.npcs.find(n => n.npcId === id);
    const relic = 'relic_' + id;
    assert.ok(codexEntry(game, id).drops.some(d => d.id === relic && d.always && d.chance === 1), id);
    assert.ok(itemSources(relic, game).some(d => d.npcId === id && d.chance === 1), id);
    loot.length = 0;
    game.rollDrops(npc, true);
    game.rollDrops(npc, true, { bonusLoot: true });
    assert.deepEqual(loot.filter(([item]) => item === relic).map(([, qty]) => qty), [1], id);
  }
});

test('every new item, harvest site and encounter resolves its own unique WebP', () => {
  const painted = new Map();
  const read = path => readFileSync(new URL('../' + path, import.meta.url));
  const digest = data => createHash('sha256').update(data).digest('hex');
  function art(src, path, size) {
    assert.equal(src?.split('?')[0], path);
    const data = read(path);
    if (size) {
      // Lossless, or (the unified art of #1186 and #1190) lossy WebP with an alpha channel.
      const kind = data.toString('ascii', 12, 16);
      assert.ok(kind === 'VP8L' || (kind === 'VP8X' && data[20] & 0x10), path);
      // Lossless WebP stores width and height minus one in two 14-bit fields; extended WebP in two 24-bit fields.
      const dimensions = data.readUInt32LE(21);
      const wh = kind === 'VP8X' ? [1 + data.readUIntLE(24, 3), 1 + data.readUIntLE(27, 3)]
        : [1 + (dimensions & 0x3fff), 1 + ((dimensions >> 14) & 0x3fff)];
      if (typeof size === 'number') assert.deepEqual(wh, [size, size], path);
      else assert.ok(Math.max(...wh) >= size.min && Math.max(...wh) <= size.max, path + ' ' + wh);
    }
    const hash = digest(data);
    assert.ok(!painted.has(hash), path + ' duplicates ' + painted.get(hash));
    painted.set(hash, path);
  }
  for (const id of inventory) {
    art(itemArtSrc(id), 'assets/icons/item-' + id + '.webp');
    assert.ok(itemIconSVG(id).includes('item-' + id + '.webp'), id);
  }
  for (const name of readdirSync(new URL('../assets/icons/', import.meta.url))) {
    if (!name.endsWith('.webp')) continue;
    const path = 'assets/icons/' + name;
    const original = painted.get(digest(read(path)));
    if (original) assert.equal(original, path);
  }
  for (const { id } of hunts) {
    const npc = getNpc(id);
    // #1186 unified every monster species painting at 256px; bosses keep their 640px canvas.
    art(portraitFor(id, npc)?.src, 'assets/creatures/' + (npc.boss ? 'bosses/' : 'species/') + id + '.webp', npc.boss ? 640 : 256);
    if (npc.boss) art(bossPortraitSrc(id), 'assets/creatures/boss-portraits/' + id + '.webp', 200);
  }
  const previous = globalThis.Image;
  globalThis.Image = class { complete = true; naturalWidth = 160; naturalHeight = 160; };
  try {
    for (const { objId } of MONSOON_PATCHES) {
      const box = worldArtBox({ objId, def: OBJECTS[objId], x: 12, y: 20 });
      // #1190 repainted the beds and pantries, each trimmed to its painting (up to 360px).
      art(box?.img.src, 'assets/world/obj-' + objId + '.webp', { min: 220, max: 360 });
    }
  } finally {
    if (previous === undefined) delete globalThis.Image;
    else globalThis.Image = previous;
  }
  assert.equal(painted.size, 768);
});

for (const layout of ['singapore', 'legacy']) test('Monsoon sites and regional hunts on ' + layout, () => {
  const game = new Game({ layout });
  const { world, npcs } = game;
  const approachable = (x, y) => [[0,1], [0,-1], [1,0], [-1,0]].some(([dx,dy]) =>
    !world.isBlocked(x + dx, y + dy) && world.stepOk(x + dx, y + dy, x, y));
  const issues = [];
  for (const { objId, sites } of [...BASE_GARDENS, ...MONSOON_PATCHES]) {
    const nodes = world.objects.filter(o => o.objId === objId);
    if (nodes.length !== sites.length) issues.push(objId + ' count ' + nodes.length);
    for (const o of nodes) {
      if (!world.zoneAt(o.x, o.y)?.name) issues.push(objId + ' missing map region');
      if (world.objectAt(o.x, o.y) !== o || !approachable(o.x, o.y)) issues.push(objId + ' blocked');
    }
  }
  assert.equal(MONSOON_MONSTERS.length, 100);
  assert.equal(MONSOON_BOSSES.length, 30);
  assert.equal(new Set(hunts.map(h => h.id)).size, 130);
  for (const { id } of hunts) {
    const def = getNpc(id);
    const live = npcs.filter(n => n.npcId === id);
    if (!live.length) issues.push(id + ' missing');
    for (const { spawnX: x, spawnY: y } of live) {
      if (world.zoneAt(x, y)?.name !== def.zone) issues.push(id + ' wrong zone');
      if (world.isBlocked(x, y) || !canInhabit(world, id, x, y) || !approachable(x, y)) issues.push(id + ' habitat');
      if (!world.npcSpawns.some(s => s.npcId === id && s.x === x && s.y === y)) issues.push(id + ' spawn');
    }
    if (!CODEX_IDS.includes(id) || !def.dropTable.length) issues.push(id + ' hidden');
    if (def.boss && (!BOSS_FINDER_IDS.includes(id) || !codexEntry(game, id).mechanic)) issues.push(id + ' boss');
  }
  assert.deepEqual(issues, []);
});
