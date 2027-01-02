import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bossAnatomy } from '../src/data/bossAnatomy.js';
import { ALL_BOSS_IDS, FIELD_BOSS_IDS, getNpc } from '../src/data/npcs.js';
import { ITEMS } from '../src/data/items.js';

const body = id => bossAnatomy(id, getNpc(id));
const targets = parts => [parts[0], parts[2], parts[4]];
const rewards = parts => [parts[1], parts[3], parts[5]];

test('every boss part has a compact label and an existing material', () => {
  for (const id of [...ALL_BOSS_IDS, ...FIELD_BOSS_IDS]) {
    const parts = body(id);
    assert.equal(parts.length, 6, id);
    assert.equal(new Set(targets(parts)).size, 3, id);
    for (const label of targets(parts)) assert.ok(label.length && label.length <= 20, id + ' / ' + label);
    for (const item of rewards(parts)) assert.ok(ITEMS[item] && !ITEMS[item].equip, id + ' / ' + item);
  }
});

test('boss anatomy follows the individual move even on a shared sprite', () => {
  assert.equal(body('tuas_crane_colossus')[4], 'Hoist cable');
  assert.equal(body('drydock_colossus')[4], 'Gantry hook');
  assert.equal(body('molten_golem')[4], 'Furnace');
  assert.equal(body('jago_rooster_king')[4], 'Throat');
  assert.equal(body('kenyalang_ubin')[4], 'Casque');
  assert.equal(body('parade_clockwork')[4], 'Cymbals');
});

test('a field signature changes only its source label and leaves the parent intact', () => {
  for (const id of FIELD_BOSS_IDS) {
    const parent = getNpc(id).fieldParent;
    const before = body(parent).slice(), variant = body(id);
    assert.deepEqual(variant.slice(0, 4), before.slice(0, 4), id);
    assert.notEqual(variant[4], before[4], id);
    assert.deepEqual(rewards(variant), rewards(before), id);
    assert.deepEqual(body(parent), before, id);
  }
});

test('the sprite and race fallbacks never expose parts on normal or champion monsters', () => {
  const monster = { sprite: 'crab' };
  assert.equal(bossAnatomy('crab', monster), null);
  assert.equal(bossAnatomy('crab', { ...monster, champion: true }), null);
  assert.equal(bossAnatomy('boar_king', { ...getNpc('boar_king'), champion: true }), null);
});

test('new bosses keep sprite and race fallbacks', () => {
  assert.deepEqual(targets(bossAnatomy('new_crab', { boss: true, sprite: 'crab' })), ['Shell', 'Pincer', 'Legs']);
  assert.deepEqual(targets(bossAnatomy('new_spirit', { boss: true, sprite: 'ghost' })), ['Veil', 'Grasp', 'Essence']);
});
