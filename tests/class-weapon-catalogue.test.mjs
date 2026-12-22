import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_WEAPON_TYPES, COMBAT_METALS, ITEMS, SECONDARY_WEAPON_TYPES } from '../src/data/items.js';
import { AWORTHY_EQUIPMENT, HIGH_TIERS } from '../src/data/aworthyEquipment.js';
import { CRAFT } from '../src/data/crafting.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { NPCS } from '../src/data/npcs.js';
import { SHOPS } from '../src/data/shops.js';
import { SMITH } from '../src/data/smithing.js';
import { FLETCH } from '../src/data/trades.js';

const retired = /(?:^|_)(?:parang|kerambit|toya|crossbow|chakram)(?:$|_)/;
const tiers = [...COMBAT_METALS, ...HIGH_TIERS.map(t => t.key), 'aworthy'];

test('removed weapons never reappear in the catalogue, shops, recipes or monster loot', () => {
  const ids = new Set(ALL_WEAPON_TYPES);
  for (const [id, item] of Object.entries(ITEMS)) {
    ids.add(id);
    ids.add(item.equip?.weaponType);
    ids.add(item.fieldBase);
    ids.add(item.signature?.base);
    ids.add(item.artFrom?.[0]);
  }
  for (const gear of AWORTHY_EQUIPMENT) ids.add(gear.base);
  for (const shop of Object.values(SHOPS)) for (const row of shop.stock) ids.add(row.id);
  for (const recipe of [...CRAFT, ...SMITH, ...FLETCH]) {
    ids.add(recipe.result);
    for (const row of recipe.inputs || []) ids.add(row.id || row[0]);
  }
  for (const npc of Object.values(NPCS)) {
    for (const row of npc.dropTable || []) ids.add(row.id);
    for (const row of npc.alwaysDrop || []) ids.add(row.id);
  }
  assert.deepEqual([...ids].filter(id => retired.test(id)), []);
});

test('class-specific off-hands, fans and dedicated magic weapons retain their tiers and fitted copies', () => {
  assert.deepEqual(SECONDARY_WEAPON_TYPES, ['fan', 'monk_gloves']);
  for (const key of tiers) {
    for (const suffix of ['fan', 'monk_gloves', 'orb', 'censer', 'quiver', 'tackle_box']) {
      const id = key + '_' + suffix;
      assert.ok(ITEMS[id]?.equip, id);
      assert.equal(ITEMS[fieldGearId(id)]?.fieldBase, id);
    }
  }
  for (const suffix of ['wand', 'orb', 'censer']) {
    const id = 'aworthy_' + suffix;
    assert.equal(ITEMS[id].equip.weaponType, suffix);
    assert.ok(CRAFT.some(recipe => recipe.result === id));
  }
});

