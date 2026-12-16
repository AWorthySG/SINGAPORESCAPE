import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OBJECTS } from '../src/data/objects.js';
import { COOKING } from '../src/data/cooking.js';
import { NEW_FISH } from '../src/data/freshCatches.js';
import { fishingCatchReward, TACKLE, WATER_SITES, selectCatches } from '../src/data/fishingWaters.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { fishingPace } from '../src/game/fishingConditions.js';
import { measurements } from '../src/game/lifePlay.js';
import { WEATHER_SLOT_MS, slotWeather } from '../src/render/weather.js';
import { fishingRecommendation } from '../src/ui/fishingui.js';
import { itemArtSrc } from '../src/render/icons.js';

function angler(hour, playMs = 0) {
  return { gameHour: () => hour, playMs, skills: { level: () => 30000 }, inventory: { count: () => 1 } };
}

test('twilight favours surface lures, coastal tides favour different baits and never affect ponds', () => {
  const coast = OBJECTS.sentosa_coast, pond = OBJECTS.kampong_pond;
  const dawn = angler(6), noon = angler(12), high = angler(12, 75000);
  assert.ok(fishingPace(dawn, coast, 'popper').rate > fishingPace(noon, coast, 'popper').rate);
  assert.ok(fishingPace(noon, coast, 'worm').rate > fishingPace(high, coast, 'worm').rate);
  assert.ok(fishingPace(noon, coast, 'prawn').rate < fishingPace(high, coast, 'prawn').rate);
  assert.deepEqual(fishingPace(noon, pond, 'grub'), fishingPace(high, pond, 'grub'));
  assert.equal(fishingPace(noon, pond, 'grub').tide, '');
});

test('every tackle responds to the forecast and schools double its current pace', () => {
  const slots = Array.from({ length: 256 }, (_, i) => i);
  for (const key of Object.keys(TACKLE)) {
    const def = Object.keys(WATER_SITES).map(id => OBJECTS[id]).find(d => selectCatches(d, key).length);
    const rates = [0, 1, 2].map(kind => {
      const ms = slots.find(i => slotWeather(i) === kind) * WEATHER_SLOT_MS;
      const game = angler(12, ms), p = fishingPace(game, def, key);
      assert.equal(p.weather, ['Dry', 'Rain', 'Storm'][kind]);
      assert.equal(p.pct, p.factors.reduce((sum, f) => sum + f.pct, 0));
      assert.equal(fishingPace(game, def, key, true).seconds, p.seconds / 2);
      assert.ok(p.rate > 0 && Math.abs(p.seconds * p.perMinute - 60) < 1e-8);
      return p.factors.find(f => f.name === p.weather).pct;
    });
    assert.equal(new Set(rates).size, 3, key);
  }
});

test('target recommendations combine cast rate with the probability of that catch and respect supplies', () => {
  const g = angler(12), d = OBJECTS.kampong_pond, id = 'raw_harlequin_rasbora';
  g.inventory.count = item => Number(item === TACKLE.grub.itemId);
  const best = fishingRecommendation(g, d, null, 'grub', id);
  assert.equal(best.id, 'grub');
  const pool = selectCatches(d, 'grub');
  const odds = pool.find(c => c.id === id).weight / pool.reduce((w, c) => w + c.weight, 0);
  assert.equal(best.perMinute, fishingPace(g, d, 'grub').perMinute * odds);
  const spot = { def: d };
  g.fishSchools = { at: () => ({ until: 12, fishId: id }) };
  const school = fishingRecommendation(g, d, spot, 'grub', id);
  assert.equal(school.chance, 1);
  assert.equal(school.seconds, best.seconds / 2);
  const missing = fishingRecommendation(g, OBJECTS.sentosa_coast, null, 'grub', 'raw_bigfin_reef_squid');
  assert.equal(missing.id, 'egi');
  assert.equal(missing.stocked, false);
});

test('catch rewards scale by species unlock level and every new catch has a record, dish and stickers', () => {
  assert.equal(fishingCatchReward(10, 1), 600);
  assert.equal(fishingCatchReward(10, 400), 600);
  assert.equal(fishingCatchReward(10, 2900), 1200);
  assert.equal(new Set(NEW_FISH.map(f => f.id)).size, 20);
  for (const f of NEW_FISH) {
    const def = Object.keys(WATER_SITES).map(id => OBJECTS[id]).find(d => d.catches.some(c => c.id === f.id));
    assert.equal(def.catches.find(c => c.id === f.id).level, resourceLevel(f.tier));
    assert.equal(COOKING[f.id].result, f.result);
    assert.ok(measurements(f.id, 0).grams > 0);
    assert.equal(measurements(f.id, 1).cm, f.size[1]);
    for (const id of [f.id, f.result]) assert.equal(itemArtSrc(id).split('?')[0], 'assets/icons/item-' + id + '.webp');
  }
});
