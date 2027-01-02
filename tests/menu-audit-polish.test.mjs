import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game/game.js';
import { classJobsFor, classJobsReady, freshClassJobs } from '../src/game/classquests.js';
import { PANEL_TABS, UI } from '../src/ui/ui.js';
import { pathJournalHTML } from '../src/ui/pathui.js';
import { QUESTS } from '../src/data/quests.js';
import { searchCommands } from '../src/game/cmdindex.js';
import { searchAll } from '../src/game/encyclopedia.js';
import { searchResultsHTML } from '../src/ui/searchui.js';
import { entryVerbs } from '../src/ui/cmdsearch.js';
import { questObjectiveAmount, otherJournalMatches } from '../src/ui/questjournal.js';

function withDocument(doc, check) {
  const original = globalThis.document;
  globalThis.document = doc;
  try { check(); } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
}

function element(tag) {
  const attributes = {}, events = {};
  return {
    tag, attributes, events, dataset: {},
    classList: { add() {}, toggle() {} },
    setAttribute(name, value) { attributes[name] = value; },
    removeAttribute(name) { delete attributes[name]; },
    addEventListener(name, listener) { events[name] = listener; },
    appendChild() {},
  };
}

test('opening Skills under a tap or a stationary cursor leaves the list clear until a mouse moves', () => {
  const cell = element('button'), seen = [];
  const ui = {
    showTooltip(_event, text, owner) { seen.push(text); this._tipOwner = owner; },
    moveTooltip() { seen.push('move'); },
    _lingerHide() { seen.push('leave'); },
  };
  UI.prototype._tip.call(ui, cell, () => 'Melee');
  cell.events.mouseenter?.({});
  cell.events.mousemove?.({});
  cell.events.pointermove({ pointerType: 'touch' });
  cell.events.pointermove({ pointerType: 'mouse', buttons: 1 });
  cell.events.pointerleave({});
  assert.deepEqual(seen, []);
  cell.events.pointermove({ pointerType: 'mouse' });
  cell.events.pointermove({ pointerType: 'mouse' });
  cell.events.pointerleave({});
  assert.deepEqual(seen, ['Melee', 'move', 'leave']);
  ui._cardOpen = true;
  cell.events.pointermove({ pointerType: 'mouse' });
  cell.events.pointerleave({});
  assert.equal(seen.length, 3);
  assert.equal(typeof cell.events.touchstart, 'function');
});

test('a Journal view only advertises a shortcut if it has one', () => {
  const row = element('div');
  row.querySelectorAll = () => [];
  row.after = (search) => { row.search = search; };   // the Journal's search button sits under its row
  const previous = PANEL_TABS.quests;
  PANEL_TABS.quests = [...new Set([...previous, 'regions'])];
  try {
    withDocument({ getElementById: () => row, createElement: element, querySelector: () => null }, () => UI.prototype._renderSubtabs.call({}, 'quests', 'quests'));
  } finally { PANEL_TABS.quests = previous; }
  assert.equal(row.search?.hidden, false);
  assert.match(row.innerHTML, /data-view="quests" aria-keyshortcuts="4"[^>]*>Quests<kbd[^>]*>4<\/kbd>/);
  assert.match(row.innerHTML, /data-view="regions" id="journal-tab-regions" aria-controls="panel-view-regions">Regions<\/button>/);
  assert.doesNotMatch(row.innerHTML, /undefined/);
});

test('the Journal shows the actual Auto quest target, a blocked step and Slayer even across filters', async () => {
  const game = new Game();
  game.quests.life_skills_adv.state = 'active';
  game.quests.bone_collector.state = 'active';
  game.primaryQuestId = 'bone_collector';
  game.autoQuest = true;
  let target = 'life_skills_adv';
  game.autoQuestPick = () => target;
  const guide = game.questGuide.bind(game);
  game.questGuide = id => id === 'life_skills_adv'
    ? { kind: 'none', text: 'Reach Woodcutting 15' } : guide(id);
  const questPanel = { querySelector: () => null, querySelectorAll: () => [] };
  const ui = { game, el: { questPanel }, _panelHidden: () => false, _filterPanelList() {} };
  const render = () => { UI.prototype.renderQuestPanel.call(ui); return questPanel.innerHTML; };
  const html = render();
  assert.ok(html.indexOf('class="q-auto on"') < html.indexOf('class="quest-row journal-card'));
  assert.match(html, /class="ab-status">Master of Trades<\/span><span class="jp-auto-step blocked">Requirement · Reach Woodcutting 15/);
  assert.match(html, /Master of Trades <span class="jp-auto-flag">Auto/);
  assert.equal(html.match(/class="jp-auto-flag"/g)?.length, 1);
  target = 'slayer';
  ui._journalView = 'done';
  assert.match(render(), /class="ab-status">Slayer<\/span><span class="jp-auto-step">Next · Get a Slayer task/);
  await classJobsReady;
  game.jobClass = 'swordsman';
  const job = classJobsFor(game)[0];
  game.classJobs = { ...freshClassJobs(), active: { id: job.id, step: 0, n: 0 } };
  target = job.id;
  ui._journalView = 'classJobs';
  const jobs = render();
  assert.ok(jobs.includes(`class="ab-status">${job.name}</span>`));
  assert.equal(jobs.match(/class="jp-auto-flag"/g)?.length, 1);
  game.autoQuest = false;
  target = null;
  assert.match(render(), /No available quest/);
});

test('active quest cards are rendered once above the optional Journal details', () => {
  const game = new Game();
  const target = 'rq_kampong_glam';
  game.quests[target] = { state: 'active', step: 1, n: 0 };
  game.zonesVisited.delete('Kampong Glam');
  const questPanel = { querySelector: () => null, querySelectorAll: () => [] };
  // (The journal's search and filter bar is not part of this check.)
  const ui = { game, el: { questPanel }, _panelHidden: () => false, _filterPanelList() {} };
  UI.prototype.renderQuestPanel.call(ui);
  const html = questPanel.innerHTML;
  assert.ok(html.indexOf('Active quests') >= 0);
  assert.ok(html.indexOf(`data-quest="${target}"`) < html.indexOf('class="path-card'));
  assert.equal(html.match(/class="quest-row[^"]*" data-quest="rq_kampong_glam"/g).length, 1);
  assert.match(html, /<details class="path-card [^"]+" data-tier="neutral"><summary/);
  assert.match(html, /<details class="quest-row cross-card"><summary/);
  assert.match(html, /data-journal-view="active"[^>]*aria-pressed="true"/);
  assert.match(html, /data-main-quest="rq_kampong_glam"[^>]*aria-pressed="false"[^>]*>Set main/);
  game.quests.bone_collector.state = 'active';
  game.setPrimaryQuest(target);
  game.shortcutBindings = { J: 'Shift+J' };
  UI.prototype.renderQuestPanel.call(ui);
  const pinned = questPanel.innerHTML.indexOf('data-quest="rq_kampong_glam"');
  assert.ok(pinned >= 0 && pinned < questPanel.innerHTML.indexOf('class="journal-plan"'));
  assert.ok(pinned < questPanel.innerHTML.indexOf('data-quest="bone_collector"'));
  assert.match(questPanel.innerHTML, /data-main-quest="rq_kampong_glam"[^>]*aria-pressed="true"[^>]*>Main quest/);
  assert.match(questPanel.innerHTML, /<kbd>Shift\+J<\/kbd> or <kbd>Shift\+Q<\/kbd> · Next step for/);
  assert.doesNotMatch(html, /class="journal-art"/);
  game.zonesVisited.add('Kampong Glam');
  UI.prototype.renderQuestPanel.call(ui);
  assert.match(questPanel.innerHTML, /class="journal-art"[^>]*><img src="assets\/world\/obj-golden_dome_hall\.webp" alt=""/);
  assert.doesNotMatch(html, /class="quest-row journal-card" data-quest="life_skills"/);
  ui._journalView = 'notStarted';
  UI.prototype.renderQuestPanel.call(ui);
  assert.match(questPanel.innerHTML, /data-journal-view="notStarted"[^>]*aria-pressed="true"/);
  assert.match(questPanel.innerHTML, /class="quest-row journal-card" data-quest="life_skills"/);
  assert.doesNotMatch(questPanel.innerHTML, /class="quest-row journal-card" data-quest="rq_kampong_glam"/);
  const open = pathJournalHTML({ game, _pathOpen: true, _crossOpen: true });
  assert.match(open, /data-tier="neutral" open><summary/);
  assert.match(open, /class="quest-row cross-card" open><summary/);
});

test('journal meters report counts for an objective without treating a step number as progress', () => {
  assert.deepEqual(questObjectiveAmount('3/8 rats'), { have: 3, need: 8 });
  assert.equal(questObjectiveAmount('Step 2/5'), null);
  assert.deepEqual(questObjectiveAmount('Step 2/5 4/12'), { have: 4, need: 12 });
  assert.deepEqual(questObjectiveAmount('Lesson 2/12: Fishing — 1,200/4,500 xp'), { have: 1200, need: 4500 });
  assert.deepEqual(questObjectiveAmount('10/8'), { have: 8, need: 8 });
  assert.equal(questObjectiveAmount('0/0'), null);
});

test('skill group links jump within the Skills scroller and focus the heading', () => {
  const nav = { children: [], appendChild(button) { this.children.push(button); }, getBoundingClientRect: () => ({ bottom: 75 }) };
  Object.defineProperty(nav, 'childElementCount', { get: () => nav.children.length });
  const panel = { scrollTop: 20 };
  let target, focused;
  const grid = {
    closest: (selector) => { assert.equal(selector, '#panel-body'); return panel; },
    querySelector: (selector) => {
      target = selector;
      return { getBoundingClientRect: () => ({ top: 450 }), focus: (opts) => { focused = opts; } };
    },
  };
  const ui = { el: { skillsJump: nav } };
  withDocument({ createElement: element }, () => {
    UI.prototype._initSkillJumps.call(ui, grid);
    UI.prototype._initSkillJumps.call(ui, grid);
  });
  assert.deepEqual(nav.children.map((button) => button.textContent), ['Combat', 'Gathering', 'Production', 'Other']);
  // The pill of the group in view is the chosen one (petrol): the first, then the tapped one.
  const current = () => nav.children.map((button) => button.attributes['aria-current'] === 'true');
  assert.deepEqual(current(), [true, false, false, false]);
  nav.children[2].events.click();
  assert.equal(target, '#skills-group-making');
  assert.equal(panel.scrollTop, 389);
  assert.deepEqual(focused, { preventScroll: true });
  assert.deepEqual(current(), [false, false, true, false]);
});

test('bank items are native named buttons with keyboard access to the amount menu', () => {
  const calls = [];
  const ui = { _tip() {}, showContextMenu(...args) { calls.push(args); } };
  const options = [{ label: 'Withdraw 5' }];
  withDocument({ createElement: element }, () => {
    const button = UI.prototype._cell.call(ui, 'kaya_toast', 5, { action: 'Withdraw one', menu: () => options });
    assert.equal(button.tag, 'button');
    assert.equal(button.type, 'button');
    assert.equal(button.attributes['aria-label'], 'Withdraw one Kaya toast, 5 available');
    button.getBoundingClientRect = () => ({ left: 10, bottom: 20 });
    let prevented = false;
    button.events.keydown({ shiftKey: true, key: 'F10', preventDefault() { prevented = true; }, stopPropagation() {} });
    assert.equal(prevented, true);
    assert.deepEqual(calls[0], [10, 20, options, 'Amounts', button]);
    assert.equal(UI.prototype._cell.call(ui, 'kaya_toast', 5).tag, 'div', 'non-bank item cells keep their existing interaction');
  });
});

test('materials open their sources from the Bag and offer sources alongside bank amounts', () => {
  const titles = [], menus = [];
  const ui = {
    game: { inventory: { slotAt: () => ({ id: 'kaolin', qty: 2 }) } },
    openModal(title) { titles.push(title); },
    el: { modalBody: { contains: () => true } }, modal: { title: 'Bank' },
    _tip() {}, showContextMenu(_x, _y, choices) { menus.push(choices.map(({ label }) => label)); },
  };
  UI.prototype._invDefault.call(ui, 0);
  assert.deepEqual(titles, ['Kaolin']);
  withDocument({ createElement: element }, () => {
    const cell = UI.prototype._cell.call(ui, 'kaolin', 2, { action: 'Withdraw one', menu: () => [{ label: 'Withdraw all' }] });
    cell.events.contextmenu({ preventDefault() {}, clientX: 0, clientY: 0 });
  });
  assert.deepEqual(menus, [['Withdraw all', 'Where to get']]);
});

test('the opening Journal gives the first task its own action before the queue', () => {
  const game = new Game();
  game.jobClass = 'swordsman';
  game.firstJourney = { phase: 'offer' };
  const questPanel = { querySelector: () => null, querySelectorAll: () => [] };
  const ui = { game, el: { questPanel }, _panelHidden: () => false, _filterPanelList() {} };
  UI.prototype.renderQuestPanel.call(ui);
  const html = questPanel.innerHTML;
  assert.match(html, /<details class="journal-browse">/);
  assert.match(html, /status counts include one raid/);
  assert.match(html, /wn-journey[\s\S]*?>Pick a task<\/button>/);
  assert.ok(html.indexOf('>Pick a task<') < html.indexOf('class="journal-plan"'));
  assert.doesNotMatch(html, /data-wn-journey>Options/);
});

test('remembering the person, place or title finds the same quest across statuses and search surfaces', () => {
  const game = new Game();
  const q = QUESTS.find(d => d.id === 'rq_chinatown');
  const lists = { active: [], notStarted: [q], done: [], classJobs: [] };
  for (const query of ['Madam Tan', 'Chinatown', 'Lanterns of Pagoda Street', 'Tan lanterns']) {
    const words = query.toLowerCase().split(' ');
    assert.deepEqual(otherJournalMatches({ lists, id: 'active' }, words), [{ key: 'notStarted', name: 'Not started', count: 1 }]);
    assert.ok(searchCommands(game, query).some(e => e.kind === 'quest' && e.id === q.id), query);
    assert.ok(searchAll(game, query).quests.some(e => e.id === q.id), query);
  }
  lists.done.push(lists.notStarted.pop());
  assert.equal(otherJournalMatches({ lists, id: 'notStarted' }, ['tan'])[0].key, 'done');
  assert.deepEqual(otherJournalMatches({ lists, id: 'done' }, ['tan']), []);
  const town = searchAll(game, 'Jia Min').quests;
  assert.ok(town.some(row => row.id === 'town_tea_under_the_verandah'));
  game.jobClass = 'swordsman';
  game.fightLevel = () => 3;
  const high = searchCommands(game, 'The Highest Hill').find(e => e.id === 'rq_bukit_timah');
  assert.deepEqual(entryVerbs(game, high), ['Journal']);
  const html = searchResultsHTML({ game }, 'The Highest Hill');
  assert.match(html, /Fight level 14 needed/);
  assert.doesNotMatch(html, /data-questgo="rq_bukit_timah"/);
});

test('the active story card separates the step number from one measured objective', () => {
  const game = new Game();
  game.quests.rq_chinatown = { state: 'active', step: 0, n: 2 };
  game.zonesVisited.add('Chinatown');
  const questPanel = { querySelector: () => null, querySelectorAll: () => [] };
  UI.prototype.renderQuestPanel.call({ game, el: { questPanel }, _panelHidden: () => false, _filterPanelList() {} });
  const card = questPanel.innerHTML.slice(questPanel.innerHTML.indexOf('data-quest="rq_chinatown"')).split('</article>')[0];
  assert.match(card, /Madam Tan · Chinatown/);
  assert.match(card, /Step 1\/4/);
  assert.equal(card.match(/2\/5/g)?.length, 1);
  assert.match(card, /progress[^>]+value="2" max="5"/);
  assert.match(card, /class="ds-stamp">.*class="qc-badge"/);
  assert.match(card, /data-district="Chinatown"/);
  assert.match(card, /Open story with Madam Tan/);
  assert.ok(card.indexOf('data-district="Chinatown"') < card.indexOf('class="q-desc"'), 'a short screen shows the story button before the description');
});
