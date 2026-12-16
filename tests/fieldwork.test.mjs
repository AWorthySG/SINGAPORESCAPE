import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/data/items.js';
import { FIELD_BOSS_ART, FIELD_SPECIES_ART } from '../src/data/fieldEncounters.js';
import { PARADE_BOSSES, PARADE_MONSTERS } from '../src/data/paradeHunts.js';
import { FIELD_MATERIALS, FIELDWORK_COST, fieldGearId } from '../src/data/fieldMaterials.js';
import { ALL_BOSS_IDS, ALL_MONSTER_IDS, FIELD_BOSS_IDS, FIELD_MONSTER_IDS, getNpc } from '../src/data/npcs.js';
import { CLASSES, canWear, canWield } from '../src/data/classes.js';
import { BOSS_ABILITIES } from '../src/data/bossAbilities.js';
import { BOSS_MECHANICS } from '../src/data/bossMechanics.js';
import { awardFieldFind, reworkGear } from '../src/game/fieldwork.js';
import { Game } from '../src/game/game.js';
import { Inventory } from '../src/game/inventory.js';
import { isQuiver } from '../src/game/equipment.js';
import { itemSources } from '../src/game/skillguide.js';
import { portraitFor } from '../src/render/sprites.js';

test('the field catalogues pair gear and preserve the original field roster alongside new hunts', () => {
  // 344 since #1186: sea grapes, kelp, abalone and sea sapphire finds, two
  // pottery finds and the relic pieces of the two new pottery digs.
  assert.equal(FIELD_MATERIALS.length, 344);
  assert.equal(new Set(FIELD_MATERIALS.map((find) => find.id)).size, 344);
  assert.equal(new Set(FIELD_MATERIALS.map((find) => find.name)).size, 344);
  for (const find of FIELD_MATERIALS) {
    assert.ok(ITEMS[find.source] && ITEMS[find.id]?.tags.includes('field_find'), find.id);
    assert.ok(itemSources(find.id).some((s) => s.kind === 'fieldFind' && s.from === find.source), find.id);
  }
  const equipment = Object.values(ITEMS).filter((item) => item.equip);
  assert.ok(equipment.length >= 3312);
  assert.equal(equipment.filter((item) => item.fieldBase).length, equipment.length / 2);
  for (const item of equipment.filter((it) => !it.fieldBase)) {
    const fitting = ITEMS[fieldGearId(item.id)];
    assert.equal(fitting.fieldBase, item.id);
    assert.deepEqual(fitting.equip.req, item.equip.req);
    assert.notDeepEqual(fitting.equip.bonuses, item.equip.bonuses);
  }
  for (const cls of CLASSES) {
    const eligible = equipment.filter((item) => item.equip.slot === 'weapon' && item.equip.weaponType
      && canWield(cls.id, item.equip.weaponType) && canWear(cls.id, item.id)
      && (!item.signature || item.signature.classId === cls.id));
    assert.equal(eligible.filter((item) => item.fieldBase).length, eligible.length / 2, cls.name);
  }
  assert.ok(isQuiver(fieldGearId('bronze_quiver')));
  assert.equal(ALL_MONSTER_IDS.length, 1656 + PARADE_MONSTERS.length);
  assert.equal(FIELD_MONSTER_IDS.length, 778);
  assert.equal(ALL_BOSS_IDS.length, 124 + PARADE_BOSSES.length);
  assert.equal(new Set(ALL_MONSTER_IDS).size, ALL_MONSTER_IDS.length);
  assert.equal(new Set(ALL_BOSS_IDS).size, ALL_BOSS_IDS.length);
});

test('reworking gear checks supplies and the exact quality, and restoring gives the original copy back', () => {
  const game = { inventory: new Inventory(null), msg() {} };
  const bag = game.inventory, base = 'bronze_sword', fitting = fieldGearId(base), material = 'field_find_logs';
  bag.add(base, 1);
  bag.add(base, 1, 'epic');
  assert.ok(!awardFieldFind(game, 'logs', undefined, () => .9));
  assert.ok(awardFieldFind(game, 'logs', undefined, () => 0));
  assert.ok(!reworkGear(game, base, 'epic', material));
  assert.equal(bag.count(material), FIELDWORK_COST - 1);
  assert.ok(awardFieldFind(game, 'logs', undefined, () => 0));
  assert.ok(reworkGear(game, base, 'epic', material));
  assert.equal(bag.countQ(base, null), 1);
  assert.equal(bag.countQ(fitting, 'epic'), 1);
  assert.equal(bag.count(material), 0);
  assert.ok(reworkGear(game, fitting, 'epic'));
  assert.equal(bag.countQ(base, 'epic'), 1);
  assert.equal(bag.count(fitting), 0);
});

test('field monsters have accessible spawns and retired boss definitions remain for old records', () => {
  const game = new Game({ layout: 'singapore', wildTrees: false });
  const spawns = new Map(game.npcs.filter((npc) => npc.def.fieldParent).map((npc) => [npc.npcId, npc]));
  for (const id of FIELD_MONSTER_IDS) {
    const npc = spawns.get(id);
    assert.ok(npc, id);
    assert.equal(game.world.zoneAt(npc.spawnX, npc.spawnY)?.name, npc.def.zone, id);
    assert.ok(!game.world.isBlocked(npc.spawnX, npc.spawnY), id);
    assert.ok(portraitFor(id, npc.def)?.src, id);
  }
  for (const id of [...FIELD_BOSS_ART, ...FIELD_SPECIES_ART]) {
    const painting = portraitFor(id, getNpc(id));
    assert.ok(painting.src.includes(`/${id}.webp`), id);
    assert.equal(painting.tint, null, id);
  }
  for (const id of FIELD_BOSS_IDS) {
    assert.ok(!spawns.has(id) && !game.world.npcSpawns.some((spawn) => spawn.npcId === id), id);
    assert.ok(!ALL_BOSS_IDS.includes(id), id);
    const boss = getNpc(id);
    assert.ok(BOSS_ABILITIES[id]?.hazards.length && BOSS_MECHANICS[id]?.type, id);
    assert.ok(boss.dropTable.some(({ id }) => ITEMS[id]?.fieldBase), id);
  }
});
