import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { REGION_LINES } from '../src/data/regionQuests.js';
import { Game } from '../src/game/game.js';
import { localStoryGoal, whatNext } from '../src/game/whatnext.js';
import { districtStory, storyHTML, storyScene, takeStoryStep } from '../src/ui/districtguide.js';
import { regionsPanelHTML } from '../src/ui/reputationui.js';
import { scrollToQuestCard } from '../src/ui/questjournal.js';
import { runJourneyGoal, visitDistrictGiver } from '../src/ui/journeyui.js';
import { whatNextHTML, whatNextTrackerRows, wireWhatNext } from '../src/ui/whatnextui.js';
import { FIRST_JOURNEY_PLACES, chooseFirstDestination, chooseFirstJourney, firstJourneyGoal, loadFirstJourney, resumeFirstJourney, skipFirstJourney } from '../src/game/firstjourney.js';
import { captureResumeTask, finishResumeTask } from '../src/game/resumetask.js';
import { saveGame, snapshot } from '../src/game/save.js';
import { regionAction, regionDialogue } from '../src/game/regionquests.js';
import { regionTone } from '../src/game/consequences.js';
import { makePracticeDrill, practiceHit, practiceResponse, knownBossMove } from '../src/game/bosspractice.js';
import { drawLayeredObject, isDepthShop } from '../src/render/streetdepth.js';

function fresh() {
  const data = new Map();
  globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  const game = new Game();
  game.start();
  game.chooseClass('rogue');
  return game;
}

test('opening journey tracks gathering, a bank deposit and arrival exactly once across a reload', () => {
  const game = fresh();
  assert.match(firstJourneyGoal(game).text, /Choose combat or gathering/);
  assert.equal(chooseFirstJourney(game, 'gather'), true);
  game.skills.addXp('woodcutting', 10);
  assert.equal(game.firstJourney.phase, 'bank');
  game.deposit('coins', 1);
  assert.equal(game.firstJourney.phase, 'explore');
  assert.equal(saveGame(game), true);
  const resumed = new Game();
  resumed.start();
  assert.equal(resumed.firstJourney.phase, 'explore');
  resumed.travelToTile = () => false;
  assert.equal(chooseFirstDestination(resumed, 'Chinatown'), false);
  assert.equal(resumed.firstJourney.destination, undefined);
  resumed.travelToTile = () => true;
  assert.equal(chooseFirstDestination(resumed, 'Chinatown'), true);
  const before = resumed.inventory.count('coins');
  const region = resumed.world.zones.find((z) => z.name === 'Chinatown');
  resumed.player.x = region.x0 + 1;
  resumed.player.y = region.y0 + 1;
  resumed.updateRegion();
  resumed.updateRegion();
  assert.equal(resumed.firstJourney.phase, 'done');
  assert.equal(resumed.inventory.count('coins'), before + 250);
  assert.equal(firstJourneyGoal(resumed), null);
  skipFirstJourney(resumed);
  assert.equal(resumeFirstJourney(resumed), false, 'a completed quest cannot pay out a second time');
  assert.equal(resumed.firstJourney.phase, 'done');
});

test('the combat route counts an actual rat defeat and the journey can be skipped', () => {
  const game = fresh();
  assert.equal(chooseFirstJourney(game, 'combat'), true);
  const rat = game.npcs.find((n) => n.npcId === 'rat' && !n.champion);
  rat.hp = 0;
  game.killNpc(rat);
  assert.equal(game.firstJourney.phase, 'bank');
  skipFirstJourney(game);
  game.deposit('coins', 1);
  assert.equal(game.firstJourney.phase, 'skipped');
  assert.equal(firstJourneyGoal(game), null);
});

test('a paused first quest resumes at the same step without walking or depositing on reload', () => {
  const game = fresh();
  assert.ok(chooseFirstJourney(game, 'gather'));
  game.skills.addXp('woodcutting', 10);
  skipFirstJourney(game);
  assert.ok(saveGame(game));
  const resumed = new Game();
  resumed.start();
  assert.equal(firstJourneyGoal(resumed), null);
  assert.ok(resumeFirstJourney(resumed));
  assert.equal(resumed.firstJourney.phase, 'bank');
  assert.equal(resumed.firstJourney.route, 'gather');
  assert.equal(firstJourneyGoal(resumed).step, 2);
  assert.equal(resumeFirstJourney(resumed), false);
  assert.equal(resumed.player.isMoving, false);
  assert.equal(resumed.bank.count('coins'), 0);
  resumed.deposit('coins', 1);
  assert.equal(firstJourneyGoal(resumed).step, 3);
  skipFirstJourney(resumed);
  assert.ok(resumeFirstJourney(resumed));
  assert.equal(resumed.firstJourney.phase, 'explore');
  assert.equal(resumed.firstJourney.destination, undefined);
});

test('every district offered after banking has a real route to dry ground in that district', () => {
  for (const name of FIRST_JOURNEY_PLACES) {
    const game = fresh();
    loadFirstJourney(game, { phase: 'explore', route: 'gather' });
    const travel = game.travelToTile.bind(game);
    let target;
    game.travelToTile = tile => {
      target = tile;
      return travel(tile);
    };
    assert.equal(chooseFirstDestination(game, name), true, name);
    assert.ok(target && !game.world.isBlocked(target.x, target.y), name);
    assert.equal(game.world.zoneAt(target.x, target.y)?.name, name);
    assert.equal(game.firstJourney.destination, name);
  }
});

test('only a paused step adds a Journal shortcut and it never starts moving', () => {
  const game = fresh();
  skipFirstJourney(game);
  assert.doesNotMatch(whatNextHTML(game, []), /data-wn-return/);
  resumeFirstJourney(game);
  chooseFirstJourney(game, 'combat');
  skipFirstJourney(game);
  assert.match(whatNextHTML(game, []), /data-wn-return>Resume first quest/);
  let click, opens = 0;
  const root = { querySelector(selector) {
    if (selector === '[data-wn-return]') return { addEventListener(type, fn) { if (type === 'click') click = fn; } };
  } };
  wireWhatNext({ game, renderQuestPanel() {}, openFirstJourney() { opens++; } }, root, []);
  click({ stopPropagation() {} });
  click({ stopPropagation() {} });
  assert.equal(opens, 1);
  assert.equal(game.player.isMoving, false);
  assert.equal(game.firstJourney.phase, 'field');
  assert.equal(game.firstJourney.route, 'combat');
  assert.doesNotMatch(whatNextHTML(game, []), /data-wn-return/);
});

test('a previous skip or invalid checkpoint returns to the offer by explicit request', () => {
  const game = fresh();
  for (const record of [{ phase: 'skipped' }, { phase: 'skipped', route: 'combat', paused: 'done' }]) {
    loadFirstJourney(game, record);
    assert.equal(firstJourneyGoal(game), null);
    assert.ok(resumeFirstJourney(game));
    assert.equal(game.firstJourney.phase, 'offer');
  }
  chooseFirstJourney(game, 'gather');
  skipFirstJourney(game);
  game.skills.addXp('woodcutting', 12);
  assert.ok(resumeFirstJourney(game));
  assert.equal(game.firstJourney.phase, 'field');
  assert.equal(game.firstJourney.baseline, game.skills.xp.woodcutting);
  game.skills.addXp('woodcutting', 2);
  assert.equal(game.firstJourney.phase, 'bank');
});

test('a first route dismisses an unpinned touch journal only on successful movement', () => {
  const game = fresh();
  chooseFirstJourney(game, 'gather');
  game.inventory.add('iron_dagger', 1);
  const goal = whatNext(game, 1)[0];
  assert.equal(goal.kind, 'journey');
  assert.match(whatNextHTML(game, [goal]), /Step 1 of 3.*Find a tree.*Quest steps/);
  const calls = [];
  const ui = { game, _touchLayout: { matches: true }, _collapse: {}, _closeSidePanel() { calls.push('close'); } };
  let success = false;
  game.goToNearest = ids => { calls.push(ids[0]); return success; };
  assert.equal(runJourneyGoal(ui, goal), false);
  success = true;
  assert.equal(runJourneyGoal(ui, goal), true);
  ui._collapse.panelPinned = true;
  assert.ok(runJourneyGoal(ui, goal));
  ui._collapse.panelPinned = false;
  ui._touchLayout.matches = false;
  assert.ok(runJourneyGoal(ui, goal));
  game.skills.addXp('woodcutting', 10);
  assert.equal(runJourneyGoal(ui, goal), false, 'a stale field button cannot start a bank trip');
  assert.deepEqual(calls, ['tree', 'tree', 'close', 'tree', 'tree']);
  assert.match(whatNextTrackerRows(ui, firstJourneyGoal(game))[0], /Step 2 of 3.*Go to bank/);
  game.deposit('coins', 1);
  assert.doesNotMatch(whatNextHTML(game, [firstJourneyGoal(game)]), /data-wn-journey/);
});

test('gathering destination resumes after reload and dismissal removes the checkpoint', () => {
  const game = fresh();
  const tree = game.world.objects.find((o) => o.objId === 'tree');
  game.player.action = { type: 'woodcut', obj: tree };
  const expected = { kind: 'work', x: tree.x, y: tree.y, id: 'tree' };
  assert.deepEqual(captureResumeTask(game), expected);
  saveGame(game);
  const loaded = new Game();
  loaded.start();
  assert.deepEqual(loaded.resumeTask, expected);
  let target;
  loaded.goToObject = (o) => { target = o; return true; };
  assert.equal(finishResumeTask(loaded, true), true);
  assert.equal(target.objId, 'tree');
  loaded.resumeTask = expected;
  assert.equal(finishResumeTask(loaded, false), false);
  assert.equal(snapshot(loaded).resumeTask, undefined);
});

test('Construction is an explicit quest hand-in and only consumes the chosen materials', () => {
  const game = fresh();
  const id = 'rq_kampong_glam';
  game.quests[id] = { state: 'active', step: 1, n: 0 };
  const npc = game.npcs.find((n) => n.npcId === 'rq_zainab');
  const action = `rq:alternative:${id}`;
  assert.equal(regionAction(game, action), false);
  game.inventory.add('plank', 3);
  game.inventory.add('logs', 5);
  assert.ok(regionDialogue(game, npc).start.options.some((o) => o.action === action));
  assert.equal(regionAction(game, action), true);
  assert.equal(regionAction(game, action), false);
  assert.equal(game.quests[id].step, 2);
  assert.equal(game.inventory.count('plank'), 0);
  assert.equal(game.inventory.count('logs'), 5);
});

test('a quest choice changes the local mood derived from existing save fields', () => {
  const game = fresh();
  game.quests.rq_chinatown.state = 'done';
  assert.equal(regionTone(game, 'Chinatown'), 1);
  game.story.picks.rq_chinatown = 'good';
  assert.equal(regionTone(game, 'Chinatown'), 2);
  game.story.picks.rq_chinatown = 'evil';
  assert.equal(regionTone(game, 'Chinatown'), -1);
});

test('boss drills use actual attack geometry and a defeat reports the fatal pattern', () => {
  const game = fresh();
  const line = makePracticeDrill(game, 'line');
  assert.ok(practiceHit(line, { x: 5, y: 5 }));
  assert.equal(practiceHit(line, { x: 5, y: 6 }), false);
  assert.equal(practiceResponse(knownBossMove('boar_king')), 'strike');
  let lesson;
  game.bus.on('bosslesson', (next) => { lesson = next; });
  game.playerDeath({ boss: 'boar_king', pattern: 'line' });
  assert.equal(lesson.name, 'line ground attack');
  assert.match(lesson.tip, /sideways/);
});

test('Kampong Glam shophouses use the depth treatment and the lower layer stays opaque', () => {
  const { world } = fresh();
  for (const [objId, x, y] of [['shophouse_row_mint', 47, 79], ['shophouse_row_peach', 53, 82]]) {
    const row = world.objectAt(x, y);
    assert.equal(row?.objId, objId, 'the shophouse sits clear of the workshop courtyards');
    assert.ok(isDepthShop(row));
    assert.ok(world.landmarks.includes(row), 'the relocated row still uses the landmark draw pass');
  }
  const slices = [];
  const ctx = { globalAlpha: 1, save() {}, restore() { this.globalAlpha = 1; }, drawImage(...args) { slices.push([this.globalAlpha, ...args.slice(1)]); } };
  const expected = [[.4, 0, 0, 200, 80, 0, 0, 100, 40], [1, 0, 80, 200, 20, 0, 40, 100, 10]];
  drawLayeredObject(ctx, { naturalWidth: 200, naturalHeight: 100 }, 0, 0, 100, 50, .4, .2);
  drawLayeredObject(ctx, { width: 200, height: 100 }, 0, 0, 100, 50, .4, .2);
  assert.deepEqual(slices, [...expected, ...expected]);
});

test('all district paintings resolve from the game folder even when consumed by a bundled stylesheet', () => {
  for (const base of ['https://example.org/', 'https://example.org/SINGAPORESCAPE/index.html?view=2d']) {
    const sheet = new URL('styles/site-bundle.css', base);
    const root = new URL('.', base);
    for (const { region } of REGION_LINES) {
      const scene = storyScene(region, base);
      const image = scene.match(/--ds-image:url\('([^']+)'\)/)?.[1];
      assert.ok(image, region);
      const src = new URL(image, sheet);
      assert.ok(src.href.startsWith(root.href + 'assets/'), src.href);
      assert.ok(existsSync(new URL('../' + src.href.slice(root.href.length), import.meta.url)), src.href);
    }
  }
});

test('the first destination suggests its own story, respecting manual assignments and Auto', () => {
  const game = fresh();
  game.firstJourney = { phase: 'done', route: 'gather', destination: 'Chinatown' };
  game.currentZoneName = 'Chinatown';
  game.zonesVisited.add('Chinatown');
  game.fightLevel = () => 5;
  const goal = localStoryGoal(game);
  assert.equal(goal.quest, 'rq_chinatown');
  assert.match(whatNextHTML(game, [goal]), /Meet Madam Tan in Chinatown/);
  assert.match(whatNextTrackerRows({ game }, goal)[0], /Meet Madam Tan/);
  assert.ok(whatNext(game).some(g => g.key === goal.key));
  const calls = [];
  game.ui = { game, openDistrictGuide(region) { calls.push(region); return true; } };
  assert.ok(runJourneyGoal(game.ui, goal));
  game.currentZoneName = 'Kampong Glam';
  assert.equal(runJourneyGoal(game.ui, goal), false, 'a stale card cannot send you back');
  assert.deepEqual(calls, ['Chinatown']);
  game.currentZoneName = 'Chinatown';
  game.autoQuest = true;
  assert.equal(localStoryGoal(game), null);
  game.autoQuest = false;
  game.autoQuestQueue.push('life_skills');
  assert.equal(localStoryGoal(game), null);
  game.autoQuestQueue.length = 0;
  game.quests.bone_collector.state = 'active';
  assert.equal(localStoryGoal(game), null);
  game.quests.bone_collector.state = 'done';
  game.classJobs = { active: { id: 'another-job' } };
  assert.equal(localStoryGoal(game), null);
});

test('the local guide respects discovery, fight level, in-progress foes and earned unlocks', () => {
  const game = fresh();
  game.currentZoneName = 'Kampong Glam';
  game.zonesVisited = new Set(['Kampong Glam']);
  game.fightLevel = () => 5;
  assert.equal(districtStory(game, 'Bukit Timah'), null);
  assert.doesNotMatch(regionsPanelHTML(game, 'new'), /data-story=|ds-face/);
  game.zonesVisited.add('Bukit Timah');
  const locked = districtStory(game, 'Bukit Timah');
  assert.equal(locked.action, '');
  const html = storyHTML(game, locked);
  assert.match(html, /Fight level 14 needed/);
  assert.match(html, /Feathers on Arab Street/);
  assert.doesNotMatch(html, /data-depart/);
  assert.match(regionsPanelHTML(game, 'seen'), /data-story="Bukit Timah"/);
  game.zonesVisited.add('Chinatown');
  const q = game.quests.rq_chinatown;
  Object.assign(q, { state: 'active', step: 2 });
  const count = game.npcs.length;
  const active = districtStory(game, 'Chinatown');
  assert.equal(active.fight, true);
  assert.match(storyHTML(game, active), /Goblin Lantern-Snatcher/);
  assert.equal(game.npcs.length, count, 'reading a story does not create a foe');
  q.state = 'done';
  const done = storyHTML(game, districtStory(game, 'Chinatown'));
  assert.match(done, /Unlocked.*Madam Tan sells potions/);
  assert.doesNotMatch(done, /data-depart/);
  assert.match(done, /data-visit>Visit Madam Tan/);
});

test('travelling from the guide checks the current objective, pin and replacement window', () => {
  const game = fresh();
  game.currentZoneName = 'Chinatown';
  game.fightLevel = () => 10;
  const model = districtStory(game, 'Chinatown');
  const events = [];
  const ui = { game, _touchLayout: { matches: true }, _collapse: {}, modal: {},
    closeModal() { events.push('close'); }, _closeSidePanel() { events.push('fold'); } };
  game.questTravel = () => false;
  assert.equal(takeStoryStep(ui, model), false);
  assert.deepEqual(events, []);
  game.questTravel = id => { events.push(id); return true; };
  assert.ok(takeStoryStep(ui, model));
  assert.deepEqual(events.splice(0), ['rq_chinatown', 'close', 'fold']);
  ui._collapse.panelPinned = true;
  game.questTravel = () => { ui.modal = { kind: 'fare' }; return true; };
  assert.ok(takeStoryStep(ui, model));
  assert.deepEqual(events, []);
  game.quests.rq_chinatown.state = 'active';
  assert.equal(takeStoryStep(ui, model), false, 'a meet button cannot start a new fight');
});

test('a long quest opened from a shop starts below the Journal tabs on short screens', () => {
  for (const [top, bottom, tabsEnd] of [[137, 510, 190], [54, 266, 106], [314, 676, 367]]) {
    const sheet = {
      scrollTop: 790, getBoundingClientRect: () => ({ top, bottom }),
      querySelector: sel => sel === '#panel-subtabs' ? { getBoundingClientRect: () => ({ bottom: tabsEnd }) } : null,
    };
    const card = {
      closest: () => sheet,
      getBoundingClientRect: () => ({ top: top + 1200 - sheet.scrollTop, height: 460 }),
    };
    scrollToQuestCard(card);
    assert.equal(card.getBoundingClientRect().top, tabsEnd + 8);
    scrollToQuestCard(card);
    assert.equal(card.getBoundingClientRect().top, tabsEnd + 8);
  }
});

test('a short quest remains centred in the readable part of a docked or detached Journal', () => {
  const sheet = { scrollTop: 550, getBoundingClientRect: () => ({ top: 80, bottom: 480 }) };
  const card = { closest: () => sheet, getBoundingClientRect: () => ({ top: 380 - sheet.scrollTop, height: 160 }) };
  for (const tabs of [null, { getBoundingClientRect: () => ({ bottom: 140 }) }]) {
    sheet.querySelector = () => tabs;
    scrollToQuestCard(card);
    assert.equal(card.getBoundingClientRect().top, tabs ? 230 : 200);
  }
});

test('a story visit preserves the return task, an open fare prompt and a pinned Journal', () => {
  const game = fresh(), events = [];
  const task = { title: 'Chinatown' };
  const ui = { game, modal: { returnTask: task }, _touchLayout: { matches: true }, _collapse: {},
    closeModal() { events.push('closed'); }, _closeSidePanel() { events.push('folded'); },
    setSourceReturn(source) { events.push(source); } };
  game.goToNpc = () => false;
  assert.equal(visitDistrictGiver(ui, 'rq_madam_tan'), false);
  assert.deepEqual(events, []);
  game.goToNpc = character => { events.push(character.npcId); return true; };
  assert.ok(visitDistrictGiver(ui, 'rq_madam_tan'));
  assert.deepEqual(events.splice(0), ['rq_madam_tan', 'closed', 'folded', task]);
  ui._collapse.panelPinned = true;
  game.goToNpc = () => { ui.modal = { kind: 'fare' }; return true; };
  assert.ok(visitDistrictGiver(ui, 'rq_madam_tan'));
  assert.deepEqual(events.splice(0), [task]);
  game.goToNpc = () => assert.fail('only an available, friendly district character can be visited');
  assert.equal(visitDistrictGiver(ui, 'goblin'), false);
  const id = 'rq_madam_tan';
  game._rqGivers[id] = { npcId: id, alive: true, attackable: true, def: { role: 'dialogue' } };
  assert.equal(visitDistrictGiver(ui, id), false);
  assert.deepEqual(events, []);
});
