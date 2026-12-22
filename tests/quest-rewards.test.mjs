import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { questXp } from '../src/game/questRewards.js';
import { regionAction } from '../src/game/regionquests.js';
import { classJobsReady, classJobPayout, completeClassJob } from '../src/game/classquests.js';
import { QUESTS } from '../src/data/quests.js';
import { CHAPTERS } from '../src/data/story.js';
import { CLASSES } from '../src/data/classes.js';
import { CLASS_SKILL } from '../src/data/classPassives.js';
import { LIFE_SKILLS } from '../src/data/xp.js';
import { SKILL_BY_ID } from '../src/data/skills.js';

test('every quest and chapter has class XP and a separate named life skill for each class', () => {
  for (const entry of [...QUESTS, ...CHAPTERS]) {
    const payout = entry.payout || entry.reward;
    for (const { id, style } of CLASSES) {
      const combat = CLASS_SKILL[style];
      const xp = questXp({ jobClass: id }, payout);
      assert.ok(xp[combat] > 0, entry.id + ' ' + id);
      assert.ok(Object.keys(xp).some(skill => skill !== combat && LIFE_SKILLS.has(skill)), entry.id);
      for (const [skill, amount] of Object.entries(xp)) {
        assert.ok(SKILL_BY_ID[skill] && Number.isFinite(amount) && amount > 0, entry.id + ' ' + skill);
      }
    }
  }
});

function player(cls) {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(cls);
  game.checkAchievements = () => {};
  game.skills.timeMult = () => 1;
  return game;
}

test('a Dancer earns Agility and Music only on the final town errand hand-in', () => {
  const g = player('dancer');
  const id = 'town_marina_set_list';
  const { xp } = QUESTS.find(q => q.id === id).payout;
  const before = { ...g.skills.xp };
  const combat = g.skills.xpAtLevel('agility', xp.combat);
  const life = g.skills.xpAtLevel('music', xp.music);
  assert.ok(regionAction(g, 'rq:start:' + id));
  assert.ok(regionAction(g, 'rq:talk:' + id));
  assert.deepEqual(g.skills.xp, before);
  assert.ok(regionAction(g, 'rq:talk:' + id));
  assert.equal(regionAction(g, 'rq:auto:' + id), false);
  assert.equal(g.skills.xp.agility, before.agility + combat);
  assert.equal(g.skills.xp.music, before.music + life);
  assert.equal(g.skills.xp.attack, before.attack);
});

test('a class job pays the existing level-based award just once per run', async () => {
  const { CLASS_QUEST_BY_ID } = await classJobsReady;
  const g = player('dancer');
  const job = CLASS_QUEST_BY_ID.cq_dancer_costume_fitting;
  assert.ok(regionAction(g, 'rq:cqstart:' + job.id));
  for (const step of job.steps.slice(0, -1)) {
    g.inventory.add(step.item, step.qty);
    assert.ok(regionAction(g, 'rq:talk:' + job.id));
  }
  const expected = classJobPayout(g, job).xp;
  const before = { ...g.skills.xp };
  assert.ok(regionAction(g, 'rq:talk:' + job.id));
  completeClassJob(g, job);
  assert.equal(g.classJobs.times[job.id], 1);
  for (const skill of [job.combat, job.life]) {
    assert.ok(Math.abs(g.skills.xp[skill] - before[skill] - expected[skill]) < .001, skill);
  }
});

test('revisiting a completed chapter cannot grant its XP again', () => {
  const g = player('wizard'), first = CHAPTERS[0];
  const before = { ...g.skills.xp };
  for (const id of first.quests) g.quests[id].state = 'done';
  g.story._checkChapters(true);
  assert.ok(g.skills.xp.magic > before.magic && g.skills.xp.crafting > before.crafting);
  const paid = { ...g.skills.xp };
  g.story._complete(first, true);
  assert.deepEqual(g.skills.xp, paid);
});
