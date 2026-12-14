import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gearRetention, minimumDropLevel } from '../src/data/dropEquipment.js';
import { getNpc } from '../src/data/npcs.js';
import { defaultCulling, onKill } from '../src/game/culling.js';
import { BOSS_EVERY, GATE_CACHE, gateCacheFor } from '../src/game/waves.js';

test('Elite cache keeps an eligible prize on every wave and respects normal and boss thresholds', () => {
  const early = gateCacheFor(1, 1);
  assert.deepEqual(early.map(row => row.id), ['upgrade_stone', 'refine_scroll', 'upgrade_ward']);
  for (const [wave, boss] of [[1, false], [BOSS_EVERY, true]]) {
    for (const id of ['diamond', 'amulet_of_glory', 'merlion_amulet']) {
      const min = minimumDropLevel(id, boss);
      const original = GATE_CACHE.find(row => row.id === id);
      assert.ok(!gateCacheFor(wave, min - 1).some(row => row.id === id));
      const allowed = gateCacheFor(wave, min).find(row => row.id === id);
      assert.equal(allowed.weight, original.weight * gearRetention(id, boss));
      assert.equal(gateCacheFor(wave, min).find(row => row.id === id).weight, allowed.weight);
    }
  }
});

test('Hunter culling cannot award a wearable tusk from an under-level boar', () => {
  const gains = def => {
    const items = [];
    const game = {
      _cullSeed: 0,  // every chance roll succeeds
      culling: defaultCulling(), kills: { wild_boar: 1 }, skills: { addXp() {} }, msg() {},
      inventory: { canAdd: (id, n) => n, add: id => items.push(id) },
    };
    onKill(game, { npcId: 'wild_boar', def });
    return items;
  };
  const boar = getNpc('wild_boar'), min = minimumDropLevel('boar_tusk');
  assert.deepEqual(gains(boar), ['raw_boar_meat']);
  assert.deepEqual(gains({ ...boar, level: min - 1, scaledTo: 9999 }), ['raw_boar_meat']);
  assert.deepEqual(gains({ ...boar, level: min }), ['raw_boar_meat', 'boar_tusk']);
});
