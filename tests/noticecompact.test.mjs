// The notification lane is one line tall: one card shows, the rest take turns
// behind it, and a "+N" button opens them as a list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NoticeLane, LANE_SHOWN, LANE_CYCLE_MS, laneTtl, cardHTML, fitLane } from '../src/ui/noticelane.js';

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
