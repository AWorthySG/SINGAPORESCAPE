import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOSS_REWARDS } from '../src/data/bossRewards.js';
import { CHAMPION_GEAR, CHAMPION_GEAR_DROP_CHANCE, championGearFor } from '../src/data/championGear.js';
import { accessoriesFor, getItem } from '../src/data/items.js';
import { NPCS, RARE_DROP_TABLE } from '../src/data/npcs.js';
import { SHOPS } from '../src/data/shops.js';

test('champion combat level selects accessories by their Defence requirements and style', () => {
  assert.equal(CHAMPION_GEAR_DROP_CHANCE, 0.038);
  assert.deepEqual(championGearFor(2), []);
  for (const [low, high, slot, defence] of [[3, 179, 'ring', 3], [180, 399, 'amulet', 45], [400, 500, 'cape', 100]]) {
    const band = championGearFor(low);
    assert.equal(band.length, 3);
    assert.deepEqual(championGearFor(high), band);
    for (const style of ['melee', 'ranged', 'magic']) {
      const [id, ...rest] = championGearFor(low, style);
      assert.ok(band.includes(id));
      assert.deepEqual(rest, []);
      assert.equal(getItem(id).equip.slot, slot);
      assert.equal(getItem(id).equip.req.defence, defence);
      assert.equal(getItem(id).equip.style, style);
    }
    assert.deepEqual(championGearFor(low, 'dance'), championGearFor(low, 'melee'));
  }
  for (const npc of Object.values(NPCS)) {
    if (npc.attackable && !npc.boss && npc.level >= 3) {
      assert.equal(championGearFor(npc.level).length, 3, npc.name);
    }
  }
});

test('champion accessories have their own metadata and stay out of ordinary loot and shops', () => {
  const ids = new Set(CHAMPION_GEAR.map(({ id }) => id));
  assert.equal(ids.size, 9);
  const ordinary = [
    ...Object.values(NPCS).flatMap(({ dropTable }) => (dropTable || []).map(({ id }) => id)),
    ...RARE_DROP_TABLE.map(({ id }) => id),
    ...Object.values(BOSS_REWARDS).flatMap((rewards) => rewards.map(({ id }) => id)),
    ...Object.values(SHOPS).flatMap(({ stock }) => stock.map(({ id }) => id)),
    ...[3, 45, 100, 500].flatMap((level) => accessoriesFor(level)),
  ];
  for (const { id, minLevel, style, mobDmg } of CHAMPION_GEAR) {
    const item = getItem(id);
    assert.deepEqual(item.championGear, { minLevel, style });
    assert.equal(minLevel, item.equip.req.defence === 3 ? 3 : item.equip.req.defence * 4);
    assert.equal(item.equip.bonuses.mobDmg, mobDmg);
    assert.equal(item.bossReward, undefined);
    assert.ok(!ordinary.includes(id), id);
  }
});
