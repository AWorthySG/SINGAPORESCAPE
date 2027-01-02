import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chebyshev } from '../src/core/utils.js';
import { TERRAIN } from '../src/data/world.js';
import { Game } from '../src/game/game.js';
import { captureResumeTask } from '../src/game/resumetask.js';
import { UI } from '../src/ui/ui.js';
import { eventDestination, eventHudState, eventsPanelHTML, wireEventsPanel } from '../src/ui/worldeventsui.js';

function setup(options) {
  const game = new Game(options);
  game.npcs = [];   // Nobody interrupts the route under test.
  for (const item of ['bronze_axe', 'bronze_pickaxe', 'fishing_rod', 'soft_grub_lure']) game.inventory.add(item, 1);   // (tackle is a bag item)
  const notices = [], maps = [];
  const ui = {
    game, el: {}, modal: null,
    lane: { push: (notice) => notices.push(notice) },
    showBanner: UI.prototype.showBanner,
    noticeAct: UI.prototype.noticeAct,
    startMapTravel: UI.prototype.startMapTravel,
    openWorldMap(focus, { back } = {}) { maps.push(focus); this.modal = { back }; },
    closeModal() { this.modal = null; },
    renderQuestPanel() {},
    hideContextMenu() {},
    setRegion() {},
    setHoverText() {},
  };
  game.ui = ui;
  return { game, events: game.worldEvents, ui, notices, maps };
}

function eventControl(html, name) {
  const act = html.match(new RegExp(`data-act="(${name}:[^"]+)"`))?.[1];
  assert.ok(act, `shows the ${name} control`);
  return act;
}

function moveTo(game, tile) {
  const p = game.player;
  p.stopNow();
  p.clearAction();
  p.x = p.tx = tile.x;
  p.y = p.ty = tile.y;
}

function arriveBeside(game, node) {
  assert.ok(game.routeInfo(), 'the route is visible while travelling');
  for (let i = 0; i < 350 && (game.routeInfo() || game.player.isMoving); i++) game.update(600);
  const tile = game.playerTile();
  assert.equal(chebyshev(tile.x, tile.y, node.x, node.y), 1, 'arrived next to the resource');
  assert.equal(game.world.isBlocked(tile.x, tile.y), false);
  assert.equal(game.player.isMoving, false);
}

test('an Ancient tree announcement starts a walk to the tree and can open its live map pin', () => {
  const { game, events, ui, notices, maps } = setup();
  const tree = events.start('grove', { region: 'Bukit Timah' });
  assert.ok(tree);
  assert.equal(events.current(tree.id), tree);
  const node = tree.objs[0];
  assert.ok(game.world.isBlocked(node.x, node.y));
  const announcement = notices.find((note) => note.tag === 'worldevent');
  assert.ok(announcement);
  const go = eventControl(announcement.html, 'eventgo');
  const map = eventControl(announcement.html, 'eventmap');
  assert.equal(go, `eventgo:${tree.id}`);
  assert.equal(map, `eventmap:${tree.id}`);
  const back = () => {};
  ui.rememberModal = () => back;
  ui.modal = { title: 'Gear Guide' };
  assert.equal(ui.noticeAct(map), true);
  assert.equal(ui.modal.back, back, 'the event map keeps the open window as Back');
  assert.deepEqual(maps.at(-1), { x: node.x, y: node.y, label: tree.name, eventId: tree.id });
  assert.equal(game.routeInfo(), null, 'opening a pin does not move the player');

  assert.equal(ui.startMapTravel(maps.at(-1)), true);
  assert.equal(ui.modal, null);
  arriveBeside(game, node);

  moveTo(game, game.world.spawnPoint);
  assert.equal(ui.noticeAct(go), true);
  assert.equal(captureResumeTask(game), null, 'event travel has no saved destination');
  arriveBeside(game, node);
  assert.ok(events.current(tree.id), 'the tree is still in play after both walks');
  game.defaultObjectAction(node);
  assert.equal(game.player.action?.obj, node);
  assert.equal(captureResumeTask(game), null, 'temporary event gathering does not resume from a save');

  tree.gathers = 6;
  assert.ok(events.end(true).length);
  const reward = notices.at(-1);
  assert.match(reward.html, /Ancient tree complete!/);
  assert.doesNotMatch(reward.html, /data-act="event(?:go|map):/);
});

test('the tracker and Journal lead to a meteor beside its blocked tile', () => {
  const { game, events, ui, maps } = setup();
  const meteor = events.start('meteor', { region: 'Bukit Timah' });
  assert.ok(meteor);
  const node = meteor.objs[0];
  assert.ok(game.world.isBlocked(node.x, node.y));

  const trackerClicks = [];
  ui.el.tracker = {
    addEventListener(type, listener) { if (type === 'click') trackerClicks.push(listener); },
    classList: { toggle() {} },
  };
  ui._trkChoices = new Set([`event:${meteor.id}`]);
  // renderTracker delegates its visible rows to the same painter used by
  // normal quest goals. Exercise that real markup and the actual click.
  ui._paintTracker = UI.prototype._paintTracker;
  UI.prototype.renderTracker.call(ui);
  assert.match(ui.el.tracker.innerHTML, /trk-event-go/);
  const go = eventControl(ui.el.tracker.innerHTML, 'eventgo');
  assert.equal(go, `eventgo:${meteor.id}`);
  const trackerButton = { dataset: { act: go } };
  for (const click of trackerClicks) click({ target: { closest: (selector) => selector === '.trk-event-go' ? trackerButton : null } });
  arriveBeside(game, node);

  moveTo(game, game.world.spawnPoint);
  const html = eventsPanelHTML(game);
  assert.match(html, /Meteor strike/);
  const journalGo = eventControl(html, 'eventgo');
  const journalMap = eventControl(html, 'eventmap');
  assert.equal(journalGo, `eventgo:${meteor.id}`);
  assert.equal(journalMap, `eventmap:${meteor.id}`);
  let rowClick;
  const row = { addEventListener(type, listener) { if (type === 'click') rowClick = listener; } };
  wireEventsPanel(ui, { querySelector: (selector) => selector === '.we-row' ? row : null });
  const click = (act) => {
    let stopped = false;
    const button = { dataset: { act } };
    rowClick({ target: { closest: (selector) => selector === 'button[data-act]' ? button : null }, stopPropagation() { stopped = true; } });
    assert.ok(stopped, 'a Journal action consumes its click');
  };
  click(journalMap);
  assert.deepEqual(maps.at(-1), { x: node.x, y: node.y, label: meteor.name, eventId: meteor.id });
  click(journalGo);
  arriveBeside(game, node);
});

test('a fish shoal can use the MRT and routes to dry ground beside its water tile', () => {
  const { game, events } = setup({ layout: 'singapore', wildTrees: false });
  game.inventory.add('coins', 500);
  const chat = [];
  game.bus.on('chat', ({ text }) => chat.push(text));
  const shoal = events.start('shoal', { region: 'Sentosa Beach' });
  assert.ok(shoal);
  const node = shoal.objs[0];
  assert.equal(game.world.terrainAt(node.x, node.y), TERRAIN.WATER);
  assert.equal(events.travel(shoal.id), true);
  arriveBeside(game, node);
  assert.ok(chat.some((text) => text.startsWith('You take the MRT to Sentosa Beach')));
  const { x, y } = game.playerTile();
  assert.notEqual(game.world.terrainAt(x, y), TERRAIN.WATER);
});

test('the live meteor card locates the event and can start mining in one action', () => {
  const { game, events, ui } = setup();
  const meteor = events.start('meteor', { region: 'Bukit Timah' });
  assert.ok(meteor);
  const node = meteor.objs[0];
  const state = eventHudState(game);
  assert.equal(state.place, 'Bukit Timah');
  assert.equal(state.verb, 'Mine');
  assert.match(state.detail, /tiles · 4:00 left/);
  assert.deepEqual(eventDestination(game), { x: node.x, y: node.y, label: meteor.name, eventId: meteor.id });

  game.autoBattle = true;
  game.autoQuest = true;
  assert.equal(ui.noticeAct(`eventjoin:${meteor.id}`), true);
  assert.equal(eventHudState(game).label, 'On the way');
  assert.equal(game.travelDestination().eventId, meteor.id);
  for (let i = 0; i < 350 && !meteor.gathers && events.current(meteor.id); i++) game.update(600);
  assert.equal(game.player.action?.obj, node, 'starts mining on arrival even with auto modes on');
  assert.ok(meteor.gathers > 0);
  assert.equal(eventHudState(game).label, 'Gathering');
  assert.equal(captureResumeTask(game), null);
  events.end(false);
  assert.equal(eventHudState(game), null);
  assert.equal(eventDestination(game), null);
  assert.equal(game.player.action, null);
});

test('expiry cancels the event route and an old announcement or map cannot send you to its replacement', () => {
  const { game, events, ui, maps } = setup();
  const tree = events.start('grove', { region: 'Bukit Timah' });
  assert.ok(tree);
  const go = `eventgo:${tree.id}`, map = `eventmap:${tree.id}`;
  assert.equal(ui.noticeAct(map), true);
  const oldPin = maps.at(-1);
  assert.ok(oldPin);
  assert.equal(ui.noticeAct(go), true);
  assert.ok(game.routeInfo());

  tree.endTick = game.tickCount;
  assert.equal(events.current(tree.id), null, 'the cutoff applies before the next cleanup tick');
  assert.equal(ui.noticeAct(map), true);
  assert.equal(maps.length, 1);
  assert.equal(ui.startMapTravel(oldPin), false);
  events.tick();
  assert.equal(events.active, null);
  assert.equal(game.routeInfo(), null);
  assert.equal(game.player.path.length, 0);
  game.update(600);   // A step in progress may finish.
  assert.equal(game.player.isMoving, false);

  const replacement = events.start('meteor', { region: 'Bukit Timah' });
  assert.ok(replacement);
  assert.ok(replacement.id > tree.id);
  assert.equal(ui.noticeAct(go), true);
  assert.equal(ui.noticeAct(map), true);
  assert.equal(ui.startMapTravel(oldPin), false);
  assert.equal(game.routeInfo(), null);
  assert.equal(maps.length, 1);
  assert.equal(events.current(replacement.id), replacement);
  assert.equal(ui.noticeAct(`eventgo:${replacement.id}`), true);
  arriveBeside(game, replacement.objs[0]);
});

test('ending an event after the player picks another destination leaves that walk in place', () => {
  const { game, events } = setup();
  const tree = events.start('grove', { region: 'Bukit Timah' });
  assert.ok(tree);
  assert.equal(events.travel(tree.id), true);
  const original = game.routeInfo();
  assert.ok(original);

  const x = game.world.spawnPoint.x + 8, y = game.world.spawnPoint.y;
  assert.equal(game.walkToFar({ x, y, label: 'Town walk' }), true);
  const walk = game.routeInfo();
  assert.equal(walk?.label, 'Town walk');
  assert.notEqual(walk, original);
  const path = [...game.player.path];
  assert.ok(path.length);
  assert.deepEqual(captureResumeTask(game), { kind: 'walk', ...path.at(-1) }, 'an ordinary route can still be saved');

  events.end(false);
  assert.equal(game.routeInfo(), walk);
  assert.deepEqual(game.player.path, path);
});
