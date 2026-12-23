import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AWORTHY_CREST } from '../src/data/aworthyEquipment.js';
import { CLASSES, canWear } from '../src/data/classes.js';
import { combatDropChance } from '../src/data/combatDrops.js';
import { minimumDropLevel } from '../src/data/dropEquipment.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { getItem } from '../src/data/items.js';
import { getNpc, SUMMIT_BOSS_IDS } from '../src/data/npcs.js';
import { SUMMIT_REWARDS } from '../src/data/summitGear.js';
import { maxLevelFor } from '../src/data/xp.js';
import { trophyPool } from '../src/game/bossexchange.js';
import { dropChances } from '../src/game/codex.js';
import { Game } from '../src/game/game.js';
import { meetsReq } from '../src/game/gear.js';
import { itemSources } from '../src/game/skillguide.js';
import { isBossGear } from '../src/game/tinkering.js';
import { hasIcon, itemArtSrc } from '../src/render/icons.js';

test('each Summit boss owns one distinct, wearable trophy and both guides show its real odds', () => {
  assert.deepEqual(Object.keys(SUMMIT_REWARDS).sort(), [...SUMMIT_BOSS_IDS].sort());
  const ids = new Set(), names = new Set(), slots = { ring: 0, amulet: 0, cape: 0 };
  for (const boss of SUMMIT_BOSS_IDS) {
    const def = getNpc(boss);
    assert.equal(def.trophyDrops.length, 1, boss);
    const [{ id, chance }] = def.trophyDrops;
    const item = getItem(id), { slot, req } = item.equip;
    assert.equal(id, `summit_${boss}_${slot}`);
    assert.equal(item.bossReward, boss);
    ids.add(id);
    names.add(item.name);
    slots[slot]++;
    assert.ok(CLASSES.every(cls => canWear(cls.id, id)), id);
    assert.ok(req.defence >= 1000 && req.defence <= maxLevelFor('defence'), id);
    assert.equal(meetsReq(id, { level: () => req.defence - 1 }).ok, false, id);
    assert.equal(meetsReq(id, { level: () => req.defence }).ok, true, id);
    assert.ok(minimumDropLevel(id, true) <= def.level, id);
    assert.ok(trophyPool(boss).includes(id), id);
    assert.equal(chance, combatDropChance(.03));
    assert.deepEqual(dropChances(def).filter(d => d.id === id), [{ id, chance, min: 1, max: 1 }], id);
    assert.deepEqual(itemSources(id).map(s => [s.kind, s.npcId, s.chance]), [['drop', boss, chance]], id);
  }
  assert.equal(ids.size, 42);
  assert.equal(names.size, 42);
  assert.deepEqual(slots, { ring: 14, amulet: 14, cape: 14 });
});

test('one legendary trophy roll per Summit payout leaves guaranteed rewards intact', () => {
  const game = new Game({ wildTrees: false });
  game.chooseClass('archer');
  let loot;
  game._autoLoot = drops => { loot = drops; };
  const random = Math.random;
  try {
    for (const npcId of SUMMIT_BOSS_IDS) {
      const def = getNpc(npcId), npc = { npcId, def, x: 0, y: 0 };
      const [{ id, chance }] = SUMMIT_REWARDS[npcId];
      for (const success of [false, true]) {
        Math.random = () => success ? chance / 2 : chance;
        game.rollDrops(npc, true);
        const trophies = loot.filter(([gear]) => getItem(gear).bossReward).map(drop => drop.slice(0, 3));
        assert.deepEqual(trophies, success ? [[id, 1, 'legendary']] : [], npcId);
        assert.ok(def.victoryDrops.some(d => d.id === AWORTHY_CREST));
        for (const prize of def.victoryDrops) {
          assert.ok(loot.some(([item, qty]) => item === prize.id && qty === prize.qty), prize.id);
        }
      }
      assert.ok(game.collection.log[`boss:${npcId}`]?.[id], id);
    }
  } finally { Math.random = random; }
});

test('every Summit trophy and its fieldwork fitting have separate inventory art', () => {
  const art = new Set();
  for (const { id } of Object.values(SUMMIT_REWARDS).flat()) {
    const base = getItem(id), kit = getItem(fieldGearId(id));
    assert.equal(kit.fieldBase, id);
    assert.equal(kit.equip.slot, base.equip.slot);
    assert.deepEqual(kit.equip.req, base.equip.req);
    assert.notDeepEqual(kit.equip.bonuses, base.equip.bonuses);
    for (const item of [base, kit]) {
      assert.ok(isBossGear(item.id), item.id);
      assert.ok(hasIcon(item.id), item.id);
      const path = itemArtSrc(item.id)?.split('?')[0];
      assert.equal(path, `assets/icons/item-${item.id}.webp`);
      const bytes = readFileSync(new URL('../' + path, import.meta.url));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', path);
      art.add(bytes.toString('base64'));
    }
  }
  assert.equal(art.size, 84);
});
