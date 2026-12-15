import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { SKILLS, startLevel } from '../src/data/skills.js';
import { COMBAT_MAX_LEVEL, SKILL_XP_REVISION, XP_TABLE, legacyLevelForXp, legacyXpForLevel,
  maxLevelFor, skillLevelForXp, skillProgress, skillXpForLevel, skillXpToNext, xpForLevel } from '../src/data/xp.js';
import { saveSummary } from '../src/game/cloud.js';
import { Skills } from '../src/game/skillset.js';

test('combat scales the cost of each level against revision 1, including both ramps and the plateau', () => {
  const sk = new Skills(null);
  const threshold = level => skillXpForLevel(sk, 'ranged', level);
  assert.equal(SKILL_XP_REVISION, 2);
  assert.equal(xpForLevel(2), 83);
  assert.equal(threshold(1), 0);
  assert.equal(threshold(2), 104);
  for (const [level, multiplier] of [[2, 1.25], [51, 1.375], [100, 1.5], [300, 1.75],
    [500, 2], [501, 2], [COMBAT_MAX_LEVEL, 2]]) {
    const cost = xpForLevel(level) - xpForLevel(level - 1);
    assert.equal(threshold(level) - threshold(level - 1), Math.round(cost * multiplier), 'cost to reach ' + level);
    assert.equal(skillLevelForXp(sk, 'ranged', threshold(level) - 1), level - 1);
    assert.equal(skillLevelForXp(sk, 'ranged', threshold(level)), level);
  }
});

test('all combat skills including Prayer and Slayer use the new curve, and only Dancers switch Agility', () => {
  const combat = skillXpForLevel(new Skills(null), 'ranged', 500);
  assert.ok(combat > XP_TABLE[500]);
  for (const dancer of [false, true]) {
    const sk = new Skills(null, () => dancer);
    for (const { id, group } of SKILLS) {
      const boosted = group === 'combat' || (dancer && id === 'agility');
      assert.equal(skillXpForLevel(sk, id, 500), boosted ? combat : XP_TABLE[500], id);
      assert.equal(sk.level(id), startLevel(id), id);
      assert.equal(skillProgress(sk, id), 0, id);
    }
  }
});

test('a Strength award crosses the new Melee threshold once and keeps both records together', () => {
  const bus = new EventBus(), sk = new Skills(bus), events = [];
  bus.on('levelup', e => events.push(e));
  const next = skillXpForLevel(sk, 'attack', 100);
  sk.xp.strength = sk.xp.attack = next - 1;
  assert.equal(sk.strength, 99);
  assert.equal(skillXpToNext(sk, 'strength'), 1);
  sk.addXp('strength', 1, 'combat');
  assert.equal(sk.attack, 100);
  assert.equal(sk.strength, 100);
  assert.equal(sk.xp.strength, sk.xp.attack);
  assert.deepEqual(events, [{ skill: 'attack', level: 100 }]);
});

test('the last XP fits once and the progress bar stops at each skill cap', () => {
  for (const dancer of [false, true]) {
    const sk = new Skills(new EventBus(), () => dancer);
    for (const id of ['magic', 'slayer', 'agility', 'fishing']) {
      const cap = maxLevelFor(id), xp = skillXpForLevel(sk, id, cap);
      assert.ok(Number.isSafeInteger(xp));
      sk.xp[id] = xp - 1;
      assert.equal(sk.level(id), cap - 1);
      assert.equal(skillXpToNext(sk, id), 1);
      assert.equal(sk.addXp(id, 10), 1);
      assert.equal(sk.addXp(id, 10), 0);
      assert.equal(sk.level(id), cap);
      assert.equal(skillProgress(sk, id), 1);
      assert.equal(skillXpToNext(sk, id), 0);
    }
  }
});

const at = (threshold, level, part) => threshold(level) + part * (threshold(level + 1) - threshold(level));

for (const [revision, threshold] of [[0, legacyXpForLevel], [1, xpForLevel]]) {
  test('revision ' + revision + ' keeps progress, combat rating and cloud totals through a save round trip', () => {
    const combined = at(legacyXpForLevel, 210, .25) + at(legacyXpForLevel, 245, .75);
    const previousRating = legacyLevelForXp(combined, COMBAT_MAX_LEVEL);
    for (const jobClass of ['archer', 'dancer']) {
      const dancer = jobClass === 'dancer', sk = new Skills(null, () => dancer);
      const save = { jobClass, skills: {
        attack: at(threshold, 47, .5), strength: at(threshold, 61, .75),
        ranged: at(threshold, 210, .25), agility: at(threshold, 245, .75),
        prayer: at(threshold, 91, .5), slayer: at(threshold, 501, .125), mining: at(threshold, 350, .25),
      } };
      if (revision) save.skillXpRevision = revision;
      sk.loadSave(save);
      for (const [id, level, progress] of [['attack', 61, .75], ['strength', 61, .75],
        ['ranged', 210, .25], ['agility', 245, .75], ['prayer', 91, .5], ['slayer', 501, .125], ['mining', 350, .25]]) {
        assert.equal(sk.level(id), level, id);
        assert.ok(Math.abs(skillProgress(sk, id) - progress) < 1e-8, id);
      }
      if (revision === 1) {
        assert.equal(sk.xp.mining, save.skills.mining);
        if (!dancer) assert.equal(sk.xp.agility, save.skills.agility);
      }
      const rating = dancer ? 245 : previousRating;
      assert.equal(sk.agilityForCombatRating(), rating);
      const base = .25 * (sk.defence + sk.hitpoints + Math.floor(sk.prayer / 2));
      assert.equal(sk.combatLevel(), Math.floor(base + .325 * Math.floor(rating * 1.5)));
      const current = { jobClass, skillXpRevision: SKILL_XP_REVISION, skills: sk.serialize() };
      const reopened = new Skills(null, () => dancer);
      reopened.loadSave(current);
      assert.deepEqual(reopened.xp, sk.xp);
      for (const snapshot of [save, current]) {
        const summary = saveSummary(snapshot);
        assert.equal(summary.totalLevel, sk.totalLevel());
        assert.equal(summary.totalXp, Math.floor(sk.totalXp()));
      }
    }
  });
}
