import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OBJECTS } from '../src/data/objects.js';
import { TACKLE, fishingPool } from '../src/data/fishingWaters.js';
import { fishingPace } from '../src/game/fishingConditions.js';
import { Game } from '../src/game/game.js';
import { Inventory } from '../src/game/inventory.js';
import { lureCondition, readLureWear, replaceLure, wearLure } from '../src/game/lureWear.js';
import { restoreSnapshot, snapshot } from '../src/game/save.js';
import { resolveFish } from '../src/game/skilling.js';
import { runSkillAction } from '../src/game/skillunlocks.js';
import { fishingPreview, fishingRecommendation } from '../src/ui/fishingui.js';

function angler() {
  const inventory = new Inventory();
  inventory.add(TACKLE.grub.itemId, 2);
  return { inventory, fishingTackle: 'grub', lureWear: {}, skills: { level: () => 1 }, bus: { emit() {} }, msg() {} };
}

test('one damage roll can tear the grub, slow casts or break a worn copy and fit a spare', () => {
  const g = angler(), water = OBJECTS.sentosa_coast;
  const fresh = fishingPace(g, water);
  let rolls = 0;
  const bite = () => wearLure(g, 'grub', 'raw_red_snapper', 'snapper', false, () => { rolls++; return 0.05; });
  assert.ok(bite());
  const torn = lureCondition(g);
  assert.equal(torn.damage, 'Tail bitten off');
  assert.equal(torn.spares, 1);
  const slow = fishingPace(g, water);
  assert.ok(slow.rate < fresh.rate);
  assert.equal(slow.pct, fresh.pct - torn.penalty);
  fishingPreview(g, water, 'grub');
  assert.equal(fishingRecommendation(g, water, null, 'grub').seconds, slow.seconds);
  assert.deepEqual(lureCondition(g), torn);
  assert.ok(bite(), 'the same roll can now break the torn lure');
  assert.equal(rolls, 2);
  assert.equal(lureCondition(g).stock, 1);
  assert.equal(lureCondition(g).left, torn.max);
  assert.equal(fishingPace(g, water).rate, fresh.rate);
});

test('only the selected worn lure can be replaced and bait never takes wear', () => {
  const g = angler(), { max } = lureCondition(g);
  assert.equal(replaceLure(g, 'grub'), false);
  wearLure(g, 'grub', 'raw_anchovy', 'anchovy', true, assert.fail);
  assert.equal(lureCondition(g).left, max - 3);
  g.fishingTackle = 'worm';
  assert.equal(replaceLure(g, 'grub'), false);
  assert.ok(wearLure(g, 'worm', 'raw_mackerel', 'mackerel', false, assert.fail));
  assert.equal(lureCondition(g), null);
  g.fishingTackle = 'grub';
  assert.ok(replaceLure(g, 'grub'));
  assert.equal(lureCondition(g).left, max);
  wearLure(g, 'grub', 'raw_anchovy', 'anchovy');
  assert.equal(replaceLure(g, 'grub'), false, 'keep the last worn copy');
});

test('the final feather cast keeps its fish, XP and double chance, then stops without switching', () => {
  const g = new Game({ wildTrees: false });
  const action = { type: 'fish', obj: g.world.objects.find(o => o.objId === 'sentosa_coast') };
  g.inventory.add('feather_lure', 1);
  g.inventory.add('soft_grub_lure', 1);
  g.fishingTackle = 'feather';
  g.lureWear = { feather: 2 };
  assert.equal(resolveFish(g, action), false, 'cannot cast without a rod');
  assert.equal(g.lureWear.feather, 2);
  g.inventory.add('fishing_rod', 1);
  const release = { ...action, releaseCatch: true };
  assert.equal(resolveFish(g, release), false);
  assert.equal(g.lureWear.feather, 1);
  const before = g.skills.xp.fishing;
  const random = Math.random;
  try {
    Math.random = () => 0.99; // single ordinary catch
    g._unlockSeed = 1; // first unlock roll is below the feather's 10%
    assert.equal(runSkillAction(g, action, () => resolveFish(g, action)), false);
  } finally { Math.random = random; }
  const landed = action.obj.def.catches.reduce((n, f) => n + g.inventory.count(f.id), 0);
  assert.equal(landed, 2);
  assert.ok(g.skills.xp.fishing > before);
  assert.equal(g.fishingTackle, 'feather');
  assert.equal(g.inventory.count('feather_lure'), 0);
  assert.deepEqual(fishingPool(g, action.obj.def), []);
  assert.deepEqual(g.lureWear, {});
});

test('save and restore preserve valid wear in the bag and bank and reject malformed or unowned entries', () => {
  const g = new Game({ wildTrees: false });
  g.newGame();
  g.bank.deposit('feather_lure', 1);
  g.inventory.add('egi_jig', 1);
  assert.deepEqual(readLureWear(g, undefined), {});
  assert.deepEqual(readLureWear(g, { grub: -1, feather: 0, egi: 1.5, worm: 1, unknown: 2 }), {});
  assert.deepEqual(readLureWear(g, { grub: 9999, feather: '2', deep: 2 }), {});
  g.lureWear = { grub: 42, feather: 3 };
  const save = snapshot(g);
  g.lureWear.grub = 1;
  const loaded = new Game({ wildTrees: false });
  assert.ok(restoreSnapshot(loaded, save));
  assert.deepEqual(loaded.lureWear, { grub: 42, feather: 3 });
});
