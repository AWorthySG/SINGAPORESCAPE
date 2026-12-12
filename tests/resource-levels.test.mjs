import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resourceLevel, resourceTier, spaceResources } from '../src/data/resourcelevels.js';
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

test('ore, smelting and tools open together from iron through Empyrean', () => {
  for (const [id, metal, level] of [['iron_rock', 'iron', 60], ['coal_rock', 'steel', 225],
    ['mithril_rock', 'mithril', 650], ['empyrean_lode', 'empyrean', 23500]]) {
    assert.equal(OBJECTS[id].level, level);
    assert.equal(SMELT.find((r) => r.result === metal + '_bar').level, level);
    assert.equal(TOOL_TIERS.find((t) => t.metal === metal).level, level);
  }
});
