import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY } from '../src/config.js';
import { Game } from '../src/game/game.js';
import { clearSave, loadGame, saveGame } from '../src/game/save.js';
import { readQuestQueue } from '../src/game/questOrder.js';
import { abandonClassJob, classJobsFor, classJobsReady, startClassJob } from '../src/game/classquests.js';

function player() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: key => store.delete(key),
  };
  clearSave();
  const g = new Game();
  g.start();
  g.chooseClass('wizard');
  return g;
}

test('queue keeps first occurrences of unfinished quests, including locked ones', () => {
  const g = player();
  g.quests.bone_collector.state = 'done';
  const ids = ['life_skills_adv', 'redemption', 'slayer', undefined, 'pillars', 'corruption',
    'life_skills_adv', 'bone_collector', 'cq_missing', 'unknown', 'toString', {}, 'rq_kampong_glam'];
  g.setAutoQuestQueue(ids);
  assert.deepEqual(g.autoQuestQueue, ['life_skills_adv', 'pillars', 'rq_kampong_glam']);
  assert.deepEqual(readQuestQueue(g, 'pillars'), []);
  assert.deepEqual(readQuestQueue(g, null), []);
  assert.equal(g.autoQuestPick(), 'life_skills_adv');
});

test('save restores the order and the accepted job separately from the main quest', async () => {
  await classJobsReady;
  const g = player();
  const [job, other] = classJobsFor(g);
  assert.equal(g.canQueueQuest(job.id), false);
  assert.ok(startClassJob(g, job.id));
  g.handleDialogueAction('pestStart');
  g.setPrimaryQuest('pest_control');
  g.setAutoQuestQueue([job.id, 'pillars', other.id, 'pest_control']);
  saveGame(g);
  const data = JSON.parse(localStorage.getItem(SAVE_KEY));
  assert.deepEqual(data.autoQuestQueue, [job.id, 'pillars', 'pest_control']);
  data.autoQuestQueue.push('pillars', 'slayer', other.id, 'unknown');
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  const restored = new Game();
  assert.ok(loadGame(restored));
  assert.deepEqual(restored.autoQuestQueue, [job.id, 'pillars', 'pest_control']);
  assert.equal(restored.primaryQuestId, 'pest_control');
  assert.equal(restored.autoQuestPick(), job.id);
  assert.ok(abandonClassJob(restored));
  assert.equal(restored.autoQuestPick(), 'pillars');

  delete data.autoQuestQueue;
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  const legacy = new Game();
  assert.ok(loadGame(legacy));
  assert.deepEqual(legacy.autoQuestQueue, []);
  assert.equal(legacy.autoQuestPick(), 'pest_control');
});

test('completing a queued class job removes it rather than taking it again', async () => {
  await classJobsReady;
  const g = player(), [job] = classJobsFor(g);
  assert.ok(startClassJob(g, job.id));
  g.classJobs.active.step = job.steps.length - 1;
  g.setAutoQuestQueue([job.id, 'pillars']);
  g.toggleAutoQuest(true);
  const { npcId } = g.questGuide(job.id);
  g._autoQuestTalk(job.id, g.npcs.find(n => n.npcId === npcId));
  assert.equal(g.classJobs.times[job.id], 1);
  assert.deepEqual(g.autoQuestQueue, ['pillars']);
  assert.ok(g.autoQuest);
});

test('editing the lead cancels its trip, while editing later entries leaves it alone', () => {
  const g = player();
  g.setAutoQuestQueue(['pillars', 'pest_control', 'bone_collector']);
  g.toggleAutoQuest(true);
  g._autoQuestCurrent = 'pillars';
  const trip = { type: 'questtalk', questTrip: 'pillars', quest: 'pillars' };
  g.player.setAction(trip);
  g.setAutoQuestQueue(['pillars', 'bone_collector', 'pest_control']);
  assert.equal(g.player.action, trip);
  g.setAutoQuestQueue(['bone_collector', 'pillars', 'pest_control']);
  assert.ok(!g.player.action);
  assert.equal(g.autoQuestPick(), 'bone_collector');
  g.handleDialogueAction('pestStart');
  g.setPrimaryQuest('pest_control');
  assert.deepEqual(g.autoQuestQueue, ['pest_control', 'bone_collector', 'pillars']);
  g.autoSlayer();
  assert.equal(g.autoQuestPick(), 'slayer');
  g.toggleAutoQuest(false);
  assert.equal(g.autoQuestPick(), 'pest_control');
  g.toggleAutoQuest(true);
  g.setAutoQuestQueue([]);
  assert.equal(g.autoQuest, false);
});

test('out-of-order completions drop out and the last hand-in stops Auto Quest', () => {
  const g = player(), guide = g.npcs.find(n => n.npcId === 'guide');
  g.handleDialogueAction('pillarsStart');
  g.markPillar('monument');
  g.markPillar('obelisk');
  g.handleDialogueAction('bigGameStart');
  g.totalKills += 50;
  g.setAutoQuestQueue(['big_game_hunter', 'pest_control', 'pillars']);
  g.toggleAutoQuest(true);
  g.quests.pest_control.state = 'done';
  g.bus.emit('quest');
  assert.deepEqual(g.autoQuestQueue, ['big_game_hunter', 'pillars']);
  g._autoQuestTalk('big_game_hunter', guide);
  assert.equal(g.autoQuestPick(), 'pillars');
  assert.equal(g.autoQuest, true);
  g._autoQuestTalk('pillars', guide);
  assert.deepEqual(g.autoQuestQueue, []);
  assert.equal(g.autoQuest, false);
  g._autoQuestTick();
  assert.equal(g.quests.life_skills.state, 'notStarted');
});

test('empty queue suggests ready hand-ins before active work, then introductory lessons', () => {
  const g = player();
  assert.equal(g.autoQuestPick(), 'life_skills');
  g.handleDialogueAction('pestStart');
  assert.equal(g.autoQuestPick(), 'pest_control');
  g.handleDialogueAction('bigGameStart');
  g.totalKills += 50;
  assert.equal(g.autoQuestPick(), 'big_game_hunter');
  g.setPrimaryQuest('pest_control');
  assert.equal(g.autoQuestPick(), 'pest_control', 'explicit main quest takes precedence');
});

test('the resume button restarts a paused quest hunt without starting a separate battle loop', () => {
  const g = player();
  g.handleDialogueAction('pestStart');
  g.setAutoQuestQueue(['pest_control', 'life_skills']);
  g.toggleAutoQuest(true);
  g._autoBattleStoppedByMove = true;
  g._autoQuestTick();
  assert.equal(g.autoQuestHuntPaused(), true);
  g.resumeQuestHunt();
  assert.equal(g.autoQuestHuntPaused(), false);
  assert.equal(g.autoBattle, false);
  assert.deepEqual(g.autoQuestQueue, ['pest_control', 'life_skills']);
});

test('nearby active work wins a tie but crossing a border keeps the current hunt', () => {
  const g = player();
  g.quests.rq_chinatown.state = g.quests.rq_kampong_glam.state = 'active';
  g.currentZoneName = 'Chinatown';
  g.toggleAutoQuest(true);
  g._autoBattleStoppedByMove = true; // pause the hunt after selection
  g._autoQuestTick();
  assert.equal(g.autoQuestPick(), 'rq_chinatown');
  g.currentZoneName = 'Kampong Glam';
  assert.equal(g.autoQuestPick(), 'rq_chinatown');
  g.toggleAutoQuest(false);
  assert.equal(g.autoQuestPick(), 'rq_kampong_glam');
});

test('level requirements are skipped in suggestions but pause a chosen list without reordering', () => {
  const g = player();
  g.handleDialogueAction('smithStart');
  assert.equal(g.questGuide('smith_apprentice').kind, 'none');
  assert.equal(g.autoQuestPick(), 'life_skills');
  g.setAutoQuestQueue(['smith_apprentice', 'life_skills']);
  g.toggleAutoQuest(true);
  g._autoQuestTick();
  assert.equal(g.autoQuest, false);
  assert.deepEqual(g.autoQuestQueue, ['smith_apprentice', 'life_skills']);
  assert.equal(g.autoQuestPick(), 'smith_apprentice');
});

test('an unreachable hand-in yields to other suggestions but never skips a chosen first quest', () => {
  const g = player();
  g.handleDialogueAction('pillarsStart');
  g.markPillar('monument');
  g.markPillar('obelisk');
  g.handleDialogueAction('pestStart');
  g._questNpcTravel = () => null;
  g.toggleAutoQuest(true);
  assert.equal(g.autoQuestPick(), 'pillars');
  g._autoQuestTick();
  assert.equal(g.autoQuest, true);
  assert.equal(g.autoQuestPick(), 'pest_control');
  g.toggleAutoQuest(false);
  g.setAutoQuestQueue(['pillars', 'pest_control']);
  g.toggleAutoQuest(true);
  g._autoQuestTick();
  assert.equal(g.autoQuest, false);
  assert.deepEqual(g.autoQuestQueue, ['pillars', 'pest_control']);
});
