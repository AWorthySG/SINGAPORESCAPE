import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EXPEDITIONS, EXPEDITION_TIERS } from '../src/data/expeditions.js';
import { TOWN_RAIDS } from '../src/data/townRaids.js';
import { expeditionQuality, expeditionReward } from '../src/data/expeditionRewards.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { getItem } from '../src/data/items.js';
import { qualityBonuses } from '../src/game/mastery.js';
import { itemSources } from '../src/game/skillguide.js';
import { itemArtSrc } from '../src/render/icons.js';

test('each expedition awards distinct gear with its own normal and fieldwork art', () => {
  const ids = [...EXPEDITIONS, ...TOWN_RAIDS].map(d => expeditionReward(d.id));
  assert.equal(new Set(ids).size, EXPEDITIONS.length + TOWN_RAIDS.length);
  assert.equal(expeditionReward('unknown'), null);
  const art = new Set();
  for (const id of ids) {
    assert.ok(getItem(id).equip);
    assert.ok(itemSources(id).some(s => s.kind === 'expedition'));
    const fitted = fieldGearId(id);
    assert.equal(getItem(fitted).fieldBase, id);
    for (const variant of [id, fitted]) {
      const file = itemArtSrc(variant).split('?')[0];
      assert.equal(file, `assets/icons/item-${variant}.webp`);
      const bytes = readFileSync(new URL('../' + file, import.meta.url));
      art.add(bytes.toString('base64'));
    }
  }
  assert.equal(art.size, ids.length * 2);
});

test('each new difficulty gives a stronger copy even after fieldwork fitting', () => {
  const qualities = EXPEDITION_TIERS.map((_, i) => expeditionQuality(i));
  assert.deepEqual(qualities, ['superior', 'epic', 'legendary', 'mythic']);
  assert.equal(expeditionQuality(qualities.length), null);
  for (const { id } of [...EXPEDITIONS, ...TOWN_RAIDS]) {
    const reward = expeditionReward(id);
    for (const variant of [reward, fieldGearId(reward)]) {
      const base = getItem(variant).equip.bonuses;
      let previous = base.defence;
      for (const q of qualities) {
        const { defence } = qualityBonuses(base, base, q);
        assert.ok(defence > previous, `${variant} at ${q}`);
        previous = defence;
      }
    }
  }
});
