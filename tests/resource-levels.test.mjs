import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resourceLevel, resourceTier, spaceResources, workshopLevel, workshopTier } from '../src/data/resourcelevels.js';
import { LIFE_SKILLS, LIFE_MAX_LEVEL } from '../src/data/xp.js';
import { OBJECTS } from '../src/data/objects.js';
import { TOOL_TIERS } from '../src/data/tooltiers.js';
import { SMELT } from '../src/data/smithing.js';
import { guideEntries } from '../src/game/skillguide.js';

test('each resource tier has a distinct requirement and its exact lower boundary', () => {
  for (let tier = 1; tier <= 1000; tier++) {
    const level = resourceLevel(tier);
    assert.equal(resourceTier(level), tier);
    assert.equal(resourceTier(level - 1), tier - 1);
  }
  assert.equal(resourceLevel(1), 1);
  assert.equal(resourceLevel(100), 3000);
  assert.equal(resourceLevel(1000), LIFE_MAX_LEVEL);
  const row = { level: 15, xp: 100, burnStop: 50 };
  spaceResources([row]);
  spaceResources([row]);
  spaceResources([row], 'burnStop');
  assert.deepEqual(row, { level: 60, xp: 100, burnStop: 650 });
});

test('each life skill has late unlocks, and the guide stays within the level cap', () => {
  for (const skill of LIFE_SKILLS) {
    const levels = guideEntries(skill).map((entry) => entry.level);
    assert.ok(levels.some((level) => level > 100), skill);
    assert.ok(levels.every((level) => Number.isInteger(level) && level >= 1 && level <= LIFE_MAX_LEVEL), skill);
    assert.deepEqual(levels, [...levels].sort((a, b) => a - b), skill);
  }
});

test('ores and tool use retain their levels as workshop requirements spread out', () => {
  for (const [id, metal, level, smith] of [['iron_rock', 'iron', 60, 60], ['coal_rock', 'steel', 225, 225],
    ['mithril_rock', 'mithril', 650, 900], ['empyrean_lode', 'empyrean', 23500, 18000]]) {
    assert.equal(OBJECTS[id].level, level);
    assert.equal(SMELT.find((r) => r.result === metal + '_bar').level, smith);
    assert.equal(TOOL_TIERS.find((t) => t.metal === metal).level, level);
  }
});

test('workshop tiers from Adamant through A-Worthy are 2,000 levels apart', () => {
  const tiers = [70, 85, 100, 130, 160, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000];
  tiers.forEach((tier, index) => assert.equal(workshopLevel(tier), (index + 1) * 2000));
  for (let tier = 1; tier <= 1000; tier++) {
    const level = workshopLevel(tier);
    assert.equal(workshopTier(level), tier);
    assert.equal(workshopTier(level - 1), tier - 1);
  }
});
