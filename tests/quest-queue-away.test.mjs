import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TICK_MS } from '../src/config.js';
import { Game } from '../src/game/game.js';
import { advanceAway, validSave } from '../src/game/away.js';
import { classJobsFor, classJobsReady, startClassJob } from '../src/game/classquests.js';
import { captureResumeTask, finishResumeTask, readResumeTask, resumeTaskText } from '../src/game/resumetask.js';
import { captureAwayWork, restoreSnapshot, snapshot } from '../src/game/save.js';

function player() {
  const game = new Game();
  game.newGame();
  game.jobClass = 'swordsman';
  game.pendingStyleChoice = game.pendingClassChoice = false;
  game.backgroundEnabled = game.awayEnabled = true;
  return game;
}
const checkpoint = game => JSON.parse(JSON.stringify(snapshot(game)));

test('a queue captures the quest rather than a gathering leg and needs an explicit Resume', () => {
  const game = player();
  game.quests.pillars.state = 'active';
  game.setPrimaryQuest('pillars');
  game.setAutoQuestQueue(['life_skills', 'pillars']);
  game.toggleAutoQuest(true);
  game.player.action = { type: 'woodcut', obj: game.world.objects.find(o => o.objId === 'tree') };
  const data = checkpoint(game);
  assert.equal(data.awayWork.id, 'life_skills');
  assert.equal(validSave(data), true);
  assert.deepEqual(data.resumeTask, { kind: 'quest', id: 'life_skills', queued: true });
  const restored = new Game();
  assert.equal(restoreSnapshot(restored, data), true);
  assert.equal(restored.autoQuest, false);
  assert.match(resumeTaskText(restored), /Resume Auto quest · Trades of the Island/);
  assert.equal(finishResumeTask(restored, true), true);
  assert.equal(restored.autoQuest, true);
  assert.equal(restored.autoQuestPick(), 'life_skills');
  assert.equal(restored.primaryQuestId, 'pillars');
  assert.deepEqual(restored.autoQuestQueue, ['life_skills', 'pillars']);
  restored.toggleAutoQuest(false);
  restored.resumeTask = data.resumeTask;
  assert.equal(finishResumeTask(restored, false), false);
  assert.equal(restored.autoQuest, false);
  assert.deepEqual(restored.autoQuestQueue, ['life_skills', 'pillars']);
});

test('a queued away slice resumes only the selected head, even before the first conversation', () => {
  const game = player();
  game.quests.pillars.state = 'active';
  game.setAutoQuestQueue(['pest_control', 'pillars']);
  game.toggleAutoQuest(true);
  const data = checkpoint(game);
  assert.equal(data.awayWork.id, 'pest_control');
  assert.equal(validSave(data), true);
  const slice = advanceAway(data, TICK_MS, { deadline: Date.now() + 30000 });
  assert.deepEqual(slice.save.autoQuestQueue, data.autoQuestQueue);
  assert.equal(slice.save.awayWork.id, 'pest_control');
  for (const id of ['pillars', 'unknown', 'toString', 'corruption', null, 7]) {
    assert.equal(validSave({ ...data, awayWork: { ...data.awayWork, id } }), false);
  }
  assert.equal(validSave({ ...data, autoQuestQueue: [] }), false);
  for (const id of ['redemption', 'corruption', 'unknown']) {
    const altered = { ...data, quests: { ...data.quests, [id]: { state: 'active' } },
      autoQuestQueue: [id], awayWork: { ...data.awayWork, id } };
    assert.equal(validSave(altered), false);
  }
  game.setAutoQuestQueue(['pillars', 'pest_control']);
  assert.equal(readResumeTask(game, data.resumeTask), null);
  assert.equal(captureAwayWork(game).id, 'pillars');
});

test('a blocked head cannot silently start an unrelated fight or the next quest', () => {
  const game = player();
  game.setAutoQuestQueue(['life_skills_adv', 'pillars']);
  game.toggleAutoQuest(true);
  game.autoBattle = true;
  assert.equal(captureAwayWork(game), undefined);
  game.resumeTask = captureResumeTask(game);
  game.toggleAutoQuest(false);
  assert.equal(finishResumeTask(game, true), false);
  assert.equal(game.autoQuest, false);
  assert.equal(game.autoQuestQueue[0], 'life_skills_adv');
});

test('only the accepted job of this class can resume at a valid step', async () => {
  await classJobsReady;
  const game = player();
  const [job, other] = classJobsFor(game);
  assert.ok(startClassJob(game, job.id));
  game.setAutoQuestQueue([job.id, 'pillars']);
  game.toggleAutoQuest(true);
  const data = checkpoint(game);
  assert.equal(data.awayWork.id, job.id);
  assert.equal(validSave(data), true);
  assert.equal(validSave({ ...data, jobClass: 'wizard' }), false);
  for (const active of [null, { ...data.classJobs.active, id: other.id }, { ...data.classJobs.active, step: job.steps.length }]) {
    assert.equal(validSave({ ...data, classJobs: { ...data.classJobs, active } }), false);
  }
  const restored = new Game();
  restoreSnapshot(restored, data);
  assert.ok(finishResumeTask(restored, true));
  assert.equal(restored.autoQuestPick(), job.id);
});

test('suggested work stays unpinned across away slices', () => {
  const game = player();
  game.quests.pest_control.state = 'active';
  game.toggleAutoQuest(true);
  const data = checkpoint(game);
  assert.equal(data.awayWork.suggested, true);
  const slice = advanceAway(data, TICK_MS, { deadline: Date.now() + 30000 });
  assert.equal(slice.save.awayWork.suggested, true);
  assert.deepEqual(slice.save.autoQuestQueue, []);
  assert.equal(slice.save.primaryQuestId, null);
});
