// The HUD fitting on a phone: place names kept whole at the screen's sides
// (pillInView, namepill.js, a pure helper) and the touch layout's room-making
// rules (story.css, hud-touch.css, hud-information.css), checked as text since
// the tests have no browser.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pillInView } from '../src/render/namepill.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const touch = read('styles/hud-touch.css');

test('a place name by the side of the screen slides in to stay whole', () => {
  // No transform (a = 1, e = 0), a 390px canvas, 4px in from each side.
  assert.equal(pillInView(200, 80, 1, 0, 390, 4), 200);           // well inside: left alone
  assert.equal(pillInView(20, 80, 1, 0, 390, 4), 45);             // cut at the left: moves right to 4 + 41
  assert.equal(pillInView(380, 80, 1, 0, 390, 4), 345);           // cut at the right: moves left
  assert.equal(pillInView(-30, 80, 1, 0, 390, 4), 10);            // its spot off screen: half its width at most
  assert.equal(pillInView(20, 500, 1, 0, 390, 4), 20);            // wider than the screen: left as it was
  // Under a zoom of 2 and a shift of 100 device pixels (screen x = 2x + 100).
  const x = pillInView(-40, 60, 2, 100, 780, 8);
  assert.equal(2 * (x - 31) + 100, 8);                              // its left edge lands 8px in
});

test('a chapter scene clears the playing HUD from round its title bar and caption', () => {
  const story = read('styles/story.css');
  const rule = story.match(/#game-root\.story-on > :not\(([^)]*)\),\s*body #game-root\.story-on > #centre-hud > \* \{([^}]*)\}/);
  assert.ok(rule, 'the HUD-hiding rule is there');
  for (const kept of ['#game-canvas', '.story-scene', '#modal-overlay', '#notice-lane']) assert.ok(rule[1].includes(kept), `${kept} stays`);
  assert.match(rule[2], /visibility: hidden/);
  assert.match(rule[2], /pointer-events: none/);
});

test('the touch layout keeps the log, the map dock and the sheet clear of their neighbours', () => {
  const px = (re, text = touch) => Number(text.match(re)?.[1]);
  // The food slot (portrait): right + width and bottom + height, from the edges.
  const slotRight = px(/#game-root #quick-slot \{ right: calc\(var\(--pad-r\) \+ (\d+)px\)/);
  const slotBottom = px(/#game-root #quick-slot \{[^}]*bottom: calc\(var\(--pad-b\) \+ (\d+)px\)/);
  const slotSize = px(/#game-root #quick-slot \{[^}]*width: (\d+)px/);
  assert.ok(slotRight > 0 && slotBottom > 0 && slotSize >= 44);
  // The open log starts above the slot; the folded log with a preview stops short of it.
  const openBottom = px(/#chatbox:not\(\.collapsed\) \{ bottom: max\(var\(--hud-log-bottom\), calc\(var\(--pad-b\) \+ (\d+)px\)\)/);
  assert.ok(openBottom >= slotBottom + slotSize + 4, 'open log clears the food slot');
  const peekGap = px(/#chatbox\.collapsed\.peek-on \{[^}]*var\(--hud-right\) - (\d+)px\)\)/);
  assert.ok(peekGap >= slotRight + slotSize + 4, 'log preview stops short of the food slot');
  // The landscape layout keeps the folded log near the joystick and lifts the reading area above it.
  assert.match(touch, /bottom: var\(--hud-log-bottom\);\s+\/\* the food slot is over on the right here \*\//);
  // A two-line area name in the dock moves the row below it down.
  // (On the rows that read it, not #game-root: a value changed there restyles the whole HUD.)
  // The additional 52px leaves the row of travel controls free.
  assert.match(touch, /--hud-map-bottom: calc\(var\(--hud-map-size\) \+ 72px \+ 52px\)/);
  assert.match(touch, /#game-root\.map-long-name:not\(\.map-collapsed\) :is\([^)]*#quickbar[^)]*\) \{ --hud-map-bottom: calc\(var\(--hud-map-size\) \+ 86px \+ 52px\); \}/);
  // A full-height phone sheet hides what it would cut in half.
  assert.match(touch, /#game-root\.panel-full :is\(#minimap-panel #minimap-dock, #quest-tracker, #wave-hud\) \{ visibility: hidden;/);
  // The open log has full-size tap targets and sits above the joystick in landscape.
  const info = read('styles/hud-information.css');
  assert.match(info, /#game-root #chatbox :is\(#chat-pin, #chat-size, \.chat-tab, #chat-latest:not\(\[hidden\]\)\) \{ min-width: 44px; min-height: 44px; \}/);
  assert.match(info, /--log-open-bottom: calc\(var\(--pad-b\) \+ var\(--hud-stick\) \+ 8px\);/);
});
