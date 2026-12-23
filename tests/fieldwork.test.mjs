import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/data/items.js';
import { FIELD_BOSS_ART, FIELD_SPECIES_ART } from '../src/data/fieldEncounters.js';
import { PARADE_BOSSES, PARADE_MONSTERS } from '../src/data/paradeHunts.js';
import { FIELD_MATERIALS, FIELDWORK_COST, fieldGearId } from '../src/data/fieldMaterials.js';
import { materialGearId } from '../src/data/fieldFittings.js';
import { ALL_BOSS_IDS, ALL_MONSTER_IDS, FIELD_BOSS_IDS, FIELD_MONSTER_IDS, getNpc } from '../src/data/npcs.js';
import { CLASSES, canWear, canWield } from '../src/data/classes.js';
import { BOSS_ABILITIES } from '../src/data/bossAbilities.js';
import { BOSS_MECHANICS } from '../src/data/bossMechanics.js';
import { awardFieldFind, previewFieldwork, reworkGear } from '../src/game/fieldwork.js';
import { fieldworkAdvice, fieldworkPick } from '../src/game/fieldworkAdvice.js';
import { fieldGatherOptions, fieldGatherPlan, startFieldGather } from '../src/game/fieldGather.js';
import { captureAwayWork } from '../src/game/save.js';
import { Game } from '../src/game/game.js';
import { Inventory } from '../src/game/inventory.js';
import { Equipment, isQuiver } from '../src/game/equipment.js';
import { itemSources } from '../src/game/skillguide.js';
import { portraitFor } from '../src/render/sprites.js';
import { fieldworkEffects, fieldworkLabel, fieldworkStatus, fieldworkSummary } from '../src/ui/fieldworkStatus.js';

test('Fieldwork distinguishes an original, a basic fitting and the actual find on a piece', () => {
  const game = { equipment: new Equipment(null) };
  const original = 'bronze_sword', basic = fieldGearId(original), find = 'field_find_bamboo';
  const named = materialGearId(original, find);
  assert.equal(fieldworkLabel('coins'), '');
  assert.equal(fieldworkLabel(original), 'None');
  assert.equal(fieldworkLabel(basic), 'Basic fitting');
  assert.match(fieldworkStatus(game, basic), /No field find attached/);
  assert.equal(fieldworkLabel(named), ITEMS[find].name);
  assert.ok(fieldworkSummary(game, named).includes(ITEMS[find].name));
  assert.match(fieldworkStatus(game, named), /% Armour pierce/);
  assert.match(fieldworkStatus(game, named), /% Attack speed/);
  assert.match(fieldworkStatus(game, named), /−[\d,]+ Melee power/);
});

test('separate find and fitting effects even when both improve Defence', () => {
  const equipment = new Equipment(null);
  const id = materialGearId('bronze_sword', 'field_find_logs');
  equipment.enchants[id] = [{ stat: 'defence', value: 20 }];
  const defence = fieldworkEffects({ equipment }, id).filter(e => e.key === 'defence');
  assert.deepEqual(defence.map(e => e.fromFind), [false, true]);
  assert.equal(defence.reduce((sum, e) => sum + e.amount, 0),
    equipment.baseBonuses(id).defence - (equipment.baseBonuses('bronze_sword').defence || 0));
});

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
  const bag = game.inventory, base = 'bronze_sword', material = 'field_find_logs', fitting = materialGearId(base, material);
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

test('each find gives different stats on the same gear without inflating the catalogue', () => {
  const ids = Object.keys(ITEMS), stats = new Set();
  for (const find of FIELD_MATERIALS) {
    const id = materialGearId('bronze_sword', find.id);
    assert.ok(Object.hasOwn(ITEMS, id));
    const item = ITEMS[id];
    assert.equal(item.fieldBase, 'bronze_sword');
    assert.equal(item.fieldMaterial, find.id);
    assert.equal(item.fieldTemplate, fieldGearId('bronze_sword'));
    stats.add(JSON.stringify(Object.entries(item.equip.bonuses).sort()));
  }
  assert.equal(stats.size, FIELD_MATERIALS.length);
  assert.deepEqual(Object.keys(ITEMS), ids);
  assert.equal(ITEMS.fw_999_bronze_sword, undefined);
  assert.equal(ITEMS.fw_001_coins, undefined);
});

test('preview, refitting and restoring worn equipment preserve quality and exact upgrade records', () => {
  const eq = new Equipment(null), bag = new Inventory(null);
  const game = { equipment: eq, inventory: bag, msg() {} };
  const id = 'bronze_sword', bark = 'field_find_oak_logs', bamboo = 'field_find_bamboo';
  const fitted = materialGearId(id, bark), next = materialGearId(id, bamboo);
  eq.set('weapon', id, 'epic');
  eq.refines[id] = 3;
  eq.enchants[fitted] = [{ stat: 'haste', value: 2 }];
  bag.add(bark, 2);
  bag.add(bamboo, 2);
  const plan = previewFieldwork(game, id, 'epic', bark, 'weapon');
  assert.deepEqual(plan.before, eq.itemBonuses(id, 'main', 'epic'));
  assert.equal(bag.count(bark), 2);
  assert.equal(eq.get('weapon'), id);
  assert.ok(!reworkGear(game, id, 'fine', bark, 'weapon'));
  assert.ok(reworkGear(game, id, 'epic', bark, 'weapon'));
  assert.deepEqual(eq.itemBonuses(eq.get('weapon'), 'main', eq.qualityIn('weapon')), plan.after);
  assert.equal(bag.count(bark), 0);
  assert.ok(!reworkGear(game, id, 'epic', bamboo, 'weapon'));
  assert.equal(bag.count(bamboo), 2);
  assert.ok(reworkGear(game, fitted, 'epic', bamboo, 'weapon'));
  assert.equal(eq.get('weapon'), next);
  assert.equal(eq.qualityIn('weapon'), 'epic');
  const saved = new Equipment(null);
  saved.load(JSON.parse(JSON.stringify(eq.serialize())));
  assert.equal(saved.get('weapon'), next);
  assert.deepEqual(saved.bonuses(), eq.bonuses());
  assert.ok(reworkGear(game, next, 'epic', null, 'weapon'));
  assert.equal(eq.get('weapon'), id);
  assert.deepEqual(eq.itemBonuses(id, 'main', 'epic'), plan.before);
  assert.equal(bag.count(bamboo), 0);
  bag.add(fieldGearId(id), 1);
  assert.ok(reworkGear(game, fieldGearId(id)));
  assert.equal(bag.countQ(id, null), 1);
});

test('Fieldwork scores every fitting against the selected copy without equipping it or spending finds', async () => {
  const g = new Game({ wildTrees: false });
  g.newGame();
  g.chooseClass('swordsman');
  const gear = { id: 'bronze_sword', quality: 'epic', slot: null };
  g.inventory.add(gear.id, 1, gear.quality);
  const bag = g.inventory.serialize(), worn = g.equipment.serialize();
  const advice = await fieldworkAdvice(g, gear);
  assert.equal(advice.className, 'Swordsman');
  assert.equal(advice.finds.length, FIELD_MATERIALS.length);
  assert.deepEqual(g.inventory.serialize(), bag);
  assert.deepEqual(g.equipment.serialize(), worn);
  for (const side of ['offence', 'defence']) {
    const { best } = fieldworkPick(advice, side, g.inventory);
    assert.equal(best[side], Math.max(...advice.finds.map(find => find[side])));
    assert.ok(Number.isFinite(best[side]) && best[side] > 0);
    assert.ok(previewFieldwork(g, gear.id, gear.quality, best.material));
  }
  const pick = fieldworkPick(advice, 'defence', g.inventory).best;
  const fitted = materialGearId(gear.id, pick.material);
  g.equipment.set('weapon', fitted, gear.quality);
  const again = await fieldworkAdvice(g, { ...gear, id: fitted, slot: 'weapon' });
  assert.equal(again.current.defence, pick.defence);
  assert.equal(again.restore.defence, advice.current.defence);
  assert.equal(fieldworkPick(again, 'defence', g.inventory).best, again.current);
});

test('Fieldwork suggests an available pair only when it improves on keeping or restoring', () => {
  const bag = new Inventory(null);
  const current = { offence: 10, defence: 10 }, restore = { offence: 9, defence: 14 };
  const bamboo = { material: 'field_find_bamboo', offence: 15, defence: 11 };
  const bark = { material: 'field_find_logs', offence: 12, defence: 16 };
  const advice = { current, restore, finds: [bamboo, bark] };
  bag.add(bark.material, 1);
  assert.equal(fieldworkPick(advice, 'offence', bag).ready, null);
  bag.add(bark.material, 1);
  assert.deepEqual(fieldworkPick(advice, 'offence', bag), { best: bamboo, ready: bark, free: current });
  bag.add(bamboo.material, 2);
  assert.deepEqual(fieldworkPick(advice, 'defence', bag), { best: bark, ready: null, free: restore });
});

test('a Fieldwork trip tracks actual finds, stops at the pair and leaves manual selections alone', () => {
  const g = new Game({ layout: 'singapore', wildTrees: false });
  g.newGame();
  g.chooseClass('swordsman');
  const bag = g.inventory, material = 'field_find_logs';
  bag.add('bronze_axe', 1);
  bag.add(material, 1);
  g.gatherPicks.add('tree');
  g.gatherPicks.add('oak_tree');
  g.lastGatherObjId = 'oak_tree';
  const picks = [...g.gatherPicks];
  const option = fieldGatherOptions(g, material).find(o => o.key === 'tree');
  assert.equal(fieldGatherPlan(g, material, option).missing, 1);
  assert.equal(startFieldGather(g, material, option.key), '');
  assert.equal(g._autoLife.fieldFind, material);
  assert.equal(g._autoLife.picks, undefined);
  g.awayEnabled = g.backgroundEnabled = true;
  assert.equal(captureAwayWork(g), undefined);
  bag.add('logs', 10);
  assert.equal(awardFieldFind(g, 'logs', 0, () => .2), false);
  g._autoLifeTick();
  assert.ok(g.autoGather);
  assert.equal(awardFieldFind(g, 'logs', 1, () => .2), true);
  assert.equal(awardFieldFind(g, 'logs', 1, () => .2), false);
  g._autoLifeTick();
  assert.equal(bag.count(material), FIELDWORK_COST);
  assert.equal(g.autoGather, false);
  assert.equal(g.player.action, null);
  assert.equal(g.lastGatherObjId, 'oak_tree');
  assert.deepEqual([...g.gatherPicks], picks);
  assert.equal(fieldGatherPlan(g, material, option).missing, 0);
  assert.ok(startFieldGather(g, material, option.key));
  assert.equal(g.autoGather, false);
});

test('Fieldwork sources distinguish timed harvests, tackle requirements and durian seeds', () => {
  const g = new Game({ layout: 'singapore', wildTrees: false });
  const kinds = id => fieldGatherOptions(g, 'field_find_' + id);
  assert.ok(kinds('raincap_mushroom').some(o => o.kind === 'raincap'));
  assert.ok(kinds('beeswax').some(o => o.kind === 'hive'));
  assert.ok(kinds('egg').some(o => o.kind === 'pen'));
  const fish = kinds('raw_anchovy');
  assert.ok(fish.length && fish.every(o => o.harvest === 'raw_anchovy'));
  const farms = kinds('durian').filter(o => o.kind === 'farm');
  assert.ok(farms.length > 1);
  assert.equal(new Set(farms.map(o => o.key)).size, farms.length);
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
