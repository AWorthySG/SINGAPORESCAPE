import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OBJECTS } from '../src/data/objects.js';
import { CROPS, cropFor } from '../src/data/trades.js';

test('regional gathering sites pay between their neighbours per ordinary action', () => {
  // Use the final object XP that resolvers and the guide read. Walking, resets
  // and the extra rewards for outlevelling a node affect the hourly rate.
  for (const [lower, added, higher] of [
    ['silver_rock', 'laterite_rock', 'shale_rock'],
    ['sandstone_rock', 'quartz_rock', 'gold_rock'],
    ['obsidian_vein', 'mandai_garnet_seam', 'orichalcum_rock'],
    ['bamboo', 'simpoh_tree', 'gelam_tree'],
    ['rain_tree', 'rhu_tree', 'mahogany'],
    ['seraya_tree', 'damar_tree', 'meranti_tree'],
    ['squirrel_trap', 'quail_covey', 'lizard_snare'],
    ['python_trap', 'civet_trail', 'crocodile_trap'],
    ['naga_track', 'sunbird_nest', 'phoenix_roost'],
  ]) {
    const xp = OBJECTS[added].xp;
    assert.ok(OBJECTS[lower].xp < xp && xp < OBJECTS[higher].xp,
      `${added} pays ${xp}, expected between ${lower} and ${higher}`);
  }
  // Empyrean is the last tier. Like the top trees and ores it steps up modestly.
  const step = OBJECTS.simurgh_perch.xp / OBJECTS.phoenix_roost.xp;
  assert.ok(step > 1 && step < 1.25, `Simurgh to phoenix XP ratio: ${step}`);
});

test('each crop before level 100 improves ordinary XP per patch over its growing time', () => {
  let previous = 0;
  for (const [id] of CROPS) {
    const crop = cropFor(id);
    if (crop.level >= 100) continue;
    const expectedYield = (crop.yield[0] + crop.yield[1]) / 2;
    const perTick = (crop.plantXp + crop.harvestXp * expectedYield) / crop.grow;
    assert.ok(perTick > previous, `${id} pays ${perTick} XP per tick after ${previous}`);
    previous = perTick;
  }
});
