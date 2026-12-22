import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game/game.js';
import { classJobsFor, classJobsReady, freshClassJobs } from '../src/game/classquests.js';
import { UI } from '../src/ui/ui.js';
import { questFooterHTML, queuePanelHTML, restoreQueueEdit, wireQuestQueue } from '../src/ui/questqueue.js';

test('order is independent of the visible cards, with blocked steps and accepted jobs identified', async () => {
  await classJobsReady;
  const game = new Game();
  game.jobClass = 'swordsman';
  game.classJobs = freshClassJobs();
  const job = classJobsFor(game)[0];
  assert.equal(questFooterHTML(game, job, 'Details'), 'Details');
  game.classJobs.active = { id: job.id, state: 'active', step: 0, n: 0 };
  game.setAutoQuestQueue(['life_skills_adv', job.id, 'pest_control']);
  const html = queuePanelHTML(game, true, false);
  assert.match(html, /Locked · Finish Trades of the Island first/);
  assert.ok(html.indexOf('Master of Trades') < html.indexOf(job.name));
  assert.ok(html.indexOf(job.name) < html.indexOf('Pest Control'));
  assert.match(html, /data-journal-focus="order-up-life_skills_adv" disabled/);
  assert.match(html, /data-journal-focus="order-down-pest_control" disabled/);
  assert.match(questFooterHTML(game, job, 'Details'), /Remove #2/);
  assert.equal(questFooterHTML(game, { id: 'redemption' }, 'Details'), 'Details');
});

test('queue controls use current IDs after a completion, and keep the edited card in place', () => {
  const game = new Game(), ui = { game };
  const click = (action, id, card = false) => {
    let run;
    const button = {
      classList: { contains: () => card }, getBoundingClientRect: () => ({ top: 80 }),
      dataset: { queueAction: action, queueId: id, journalFocus: 'queue-' + id },
      addEventListener: (_, fn) => { run = fn; },
    };
    wireQuestQueue(ui, { querySelectorAll: () => [button] });
    return run;
  };
  click('add', 'pest_control', true)();
  const scroller = { scrollTop: 100 };
  let focused = false;
  restoreQueueEdit(ui, { closest: () => scroller, querySelector: () => ({
    focus: () => { focused = true; }, getBoundingClientRect: () => ({ top: 170 }),
  }) });
  assert.equal(scroller.scrollTop, 190);
  assert.equal(focused, true);
  click('add', 'pillars', true)();
  click('add', 'bone_collector', true)();
  const move = click('up', 'bone_collector');
  game.setAutoQuestQueue(['pillars', 'bone_collector']);
  move();
  assert.deepEqual(game.autoQuestQueue, ['bone_collector', 'pillars']);
  click('down', 'bone_collector')();
  assert.deepEqual(game.autoQuestQueue, ['pillars', 'bone_collector']);
  click('remove', 'pillars')();
  assert.deepEqual(game.autoQuestQueue, ['bone_collector']);
  click('clear')();
  assert.deepEqual(game.autoQuestQueue, []);
  assert.match(queuePanelHTML(game, true, false), /prioritises hand-ins and active quests/);
});

test('HUD follows queue edits and Slayer without overwriting the main shortcut or saved pins', () => {
  const game = {
    tickCount: 0, player: { x: 0, y: 0 }, primaryQuestId: 'pillars', autoQuest: true,
    autoQuestQueue: ['pest_control', 'pillars'],
    quests: { pest_control: { state: 'active', kills: 2 }, pillars: { state: 'active' } },
  };
  const ui = new UI(game);
  ui.el.tracker = { classList: { toggle() {} } };
  ui._trkChoices = new Set();
  ui._trkFolded = true;
  ui.renderTracker();
  assert.deepEqual(ui._trkVisible.map(r => r.id), ['quest:pest_control', 'quest:pillars']);
  game.autoQuestQueue.reverse();
  ui.renderTracker(true);
  assert.equal(ui._trkVisible[0].id, 'quest:pillars');
  game.autoQuestId = 'slayer';
  game.slayer = { task: { family: 'rat', remaining: 2, name: 'rats' } };
  ui.renderTracker(true);
  assert.equal(ui._trkVisible[0].id, 'slayer:rat');
  assert.equal(game.primaryQuestId, 'pillars');
  assert.equal(ui._trkChoices.size, 0);
});
