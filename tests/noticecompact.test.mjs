// The notification lane is one line tall: one card shows, the rest take turns
// behind it, and a "+N" button opens them as a list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NoticeLane, LANE_SHOWN, LANE_CYCLE_MS, laneTtl, cardHTML, fitLane, noticeHTML, chipIcon } from '../src/ui/noticelane.js';

test('one card shows at a time; the rest wait their turn', () => {
  const lane = new NoticeLane({});
  assert.equal(LANE_SHOWN, 1);
  for (const h of ['Upgrade: Mythic ring', 'Legendary drop! Dragonhide vambraces', 'Rare drop! Pearl', 'Level 50!']) lane.push({ html: h, ttl: 6000 });
  assert.equal(lane.queue.visible().length, 1);
  assert.equal(lane.queue.queued().length, 3);
});

test('while others wait, a showing note moves on after the cycle; a tip keeps its reading time', () => {
  assert.equal(laneTtl({ kind: 'note', ttl: 6000 }, 2), LANE_CYCLE_MS);
  assert.equal(laneTtl({ kind: 'banner', ttl: 1500 }, 2), 1500, 'never longer than it asked for');
  assert.equal(laneTtl({ kind: 'note', ttl: 6000 }, 0), 6000, 'alone, it keeps its full time');
  assert.equal(laneTtl({ kind: 'tip', ttl: 9000 }, 3), 9000);
});

test('the compact notice styles are one line, with a big enough +N tap area', () => {
  const css = readFileSync(new URL('../styles/compact.css', import.meta.url), 'utf8');
  assert.match(css, /#notice-lane \.nl-card:not\(\.nl-tip\) \.nl-text \{[^}]*line-clamp: 1/);
  assert.match(css, /#notice-lane \.nl-more::before \{[^}]*inset: -12px -8px/);
});

test('a note\'s own button stays outside the one-line words, and +N rides on the line', () => {
  const html = cardHTML({ id: 1, kind: 'note', count: 1, html: '<b>Upgrade:</b> Ring beats what you wear. <button type="button" class="nl-act" data-act="wearbest">Wear it</button>' }, 6);
  const words = html.match(/<div class="nl-text">([\s\S]*?)<\/div>/)[1];
  assert.ok(!words.includes('nl-act'), 'the button is not inside the clipped words');
  assert.match(html, /class="nl-act" data-act="wearbest">Wear it<\/button>/);
  assert.match(html, /class="nl-more"[^>]*>\+6<\/button>/);
});

test('the queue button names a single remaining notice correctly', () => {
  const note = { id: 1, kind: 'note', count: 1, html: 'First quest complete' };
  assert.doesNotMatch(cardHTML(note, 0), /class="nl-more"/);
  assert.match(cardHTML(note, 1), /aria-label="1 more notice"/);
  assert.match(cardHTML(note, 2), /aria-label="2 more notices"/);
});

test('an illustrated notice fits beside a landscape sheet or waits for a full screen panel', () => {
  const anchor = { left: 220, top: 62, width: 260 };
  const sheet = { left: 320, right: 667, top: 10, bottom: 367 };
  const tracker = { left: 6, right: 170, top: 8, bottom: 74 };
  const boxes = { sidepanel: sheet, 'quest-tracker': tracker };
  const notice = fitLane(boxes, 667, 375, anchor, 60);
  assert.ok(notice.left + notice.width <= sheet.left - 6);
  assert.ok(notice.top >= tracker.bottom + 6);
  assert.equal(fitLane({ ...boxes, modal: true }, 667, 375, anchor, 60), null);
  assert.equal(fitLane({ sidepanel: { left: 0, top: 0, right: 390, bottom: 844 } }, 390, 844, anchor, 60), null);
});

test('an exceptional award takes the lane immediately and the interrupted hint returns', () => {
  const { queue } = new NoticeLane({});
  const hint = queue.push({ kind: 'tip', html: 'Try a ferry' }, 100);
  const victory = queue.push({ kind: 'celebration', html: 'First victory', priority: 4 }, 200);
  assert.deepEqual(queue.visible(), [victory]);
  assert.deepEqual(queue.queued(), [hint]);
  queue.dismiss(victory.id, 400);
  assert.deepEqual(queue.visible(), [hint]);
});

test('a note with nothing to show never takes the lane; plain text is shown escaped', () => {
  // One pushed as { text } with no html once drew as an empty pill with only its "+3".
  const lane = new NoticeLane({});
  assert.equal(lane.push({ kind: 'note', html: '' }), null);
  assert.equal(lane.push({ kind: 'note', html: '<b> </b>&nbsp;' }), null, 'tags and spaces alone are empty');
  assert.equal(lane.push({ kind: 'note' }), null);
  assert.equal(lane.queue.items.length, 0);
  const item = lane.push({ text: 'A <world> event', icon: 'ui-objective' });
  assert.equal(item.html, 'A &lt;world&gt; event');
  assert.equal(item.icon, 'ui-objective');
  assert.equal(noticeHTML({ html: '<img src="x.webp" alt="">' }), '<img src="x.webp" alt="">', 'a picture alone is something');
});

test('each card opens with a painted chip, unless it brings its own picture', () => {
  const html = cardHTML({ id: 1, kind: 'note', key: 'unlock:mining:20', count: 1, html: '<b>Unlocked: Iron rock</b> <button type="button" class="nl-act" data-act="unlock:mining">Go</button>' });
  assert.match(html, /^<div class="nl-card nl-note"[^>]*><span class="nl-chip" aria-hidden="true"><img[^>]*src="assets\/icons\/ui-skill_unlock\.webp"/);
  assert.equal(chipIcon({ kind: 'banner', html: '<span class="big">Oh dear, you are dead!</span>Respawning in town...' }), 'ui-grave');
  assert.equal(chipIcon({ kind: 'banner', html: '<span class="big">Achievement unlocked!</span>First Blood' }), 'tab-achievements');
  assert.equal(chipIcon({ kind: 'note', html: 'x', icon: 'ui-daily' }), 'ui-daily', 'its own icon first');
  assert.equal(chipIcon({ kind: 'level', key: 'level:mining', html: '<span class="nl-level-icon"><img src="s.webp"></span><span class="big">Mining 20</span>' }), null);
  assert.equal(chipIcon({ kind: 'banner', html: '<span class="big"><img src="e.webp"> Meteor shower</span>Go and look' }), null);
  assert.doesNotMatch(cardHTML({ id: 2, kind: 'tip', count: 1, html: 'hi' }), /nl-chip/);
  assert.doesNotMatch(cardHTML({ id: 3, kind: 'note', count: 1, html: 'hi' }, 0, true), /nl-chip/, 'not in the waiting list');
});

test('a Golden hours reminder moves to the log during combat without removing a warning', () => {
  const log = [];
  const ui = { game: { msg: text => log.push(text) } };
  const lane = new NoticeLane(ui);
  const reminder = { kind: 'banner', tag: 'golden-hours', html: '<b>Golden hours</b>Tinkering +50% XP' };
  lane.push(reminder);
  assert.equal(log.length, 0);
  lane.push({ kind: 'boss-warning', html: 'Guard', priority: 5 });
  ui._battleCardFoe = {};
  lane.onEngage();
  lane.onEngage();
  assert.deepEqual(log, ['Golden hours Tinkering +50% XP']);
  assert.equal(lane.has('banner'), false);
  assert.equal(lane.has('boss-warning'), true);
  lane.push({ ...reminder, html: '<b>Golden hours</b>Fishing +50% XP' });
  assert.equal(log[1], 'Golden hours Fishing +50% XP');
  assert.equal(lane.queue.items.length, 1);
  ui._battleCardFoe = null;
  lane.push(reminder);
  assert.equal(lane.has('banner'), true);
});

test('an arrival gets time to read over general tips and never covers a boss warning', () => {
  const q = new NoticeLane({}).queue;
  q.push({ kind: 'note', html: 'New tree', priority: 1 });
  const arrival = q.push({ kind: 'arrival', html: 'First quest', priority: 3, ttl: 8500 });
  assert.equal(q.visible()[0], arrival);
  assert.equal(laneTtl(arrival, 4), 8500);
  q.setWarning(true, 150);
  const warning = q.push({ kind: 'boss-warning', html: 'Move now', priority: 5 });
  assert.deepEqual(q.visible(), [warning]);
  assert.ok(q.queued().includes(arrival));
});
