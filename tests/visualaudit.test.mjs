// The visual audit's fixes (phone first): title cards kept clear of a phone's
// HUD column, world map lettering sized for the screen, the minimap's long area
// names set smaller, and the CSS for the standing pill, the chat, the empty
// blessing slot and the tip during a story scene. The styles are checked as
// text, as tests/layout.test.mjs does.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { titleRoom, arrivalSize, PHONE_HUD_COLUMN } from '../src/render/postcard.js';
import { UI, MINIMAP_LONG_NAME } from '../src/ui/ui.js';
import { mapFrame, placeMapLabel, zoomMapAt } from '../src/ui/mapviewport.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('a title card keeps left of a portrait phone\'s HUD column, and has the whole width elsewhere', () => {
  // iPhone 13 upright: 390 x 664 CSS px at zoom 1.
  const phone = titleRoom(390, 664, 1);
  assert.ok(phone.cx + phone.w / 2 <= 390 - PHONE_HUD_COLUMN + 0.01, 'its right end stops at the HUD column');
  assert.ok(phone.cx - phone.w / 2 >= 0, 'and its left end on screen');
  assert.ok(phone.cx < 195, 'so it centres left of the middle');
  // The arrival postcard baked for that room fits inside it (the renderer adds back its 24px margin).
  assert.ok(arrivalSize(Math.min(390, phone.w + 24)).w + 16 <= phone.w + 24);
  // A zoomed-in phone (view units are CSS px over the zoom) keeps the same column clear.
  const zoomed = titleRoom(390 / 1.2, 664 / 1.2, 1.2);
  assert.ok((zoomed.cx + zoomed.w / 2) * 1.2 <= 390 - PHONE_HUD_COLUMN + 0.01);
  // A desktop (1440 x 900 at the camera's 1.875 zoom), a tablet and a phone held sideways: centred, full width.
  for (const [vw, vh, z] of [[768, 480, 1.875], [820, 1180, 1], [844, 390, 1]]) {
    assert.deepEqual(titleRoom(vw, vh, z), { cx: vw / 2, w: vw });
  }
});

test('the renderer draws its title cards and the boss banner in that room', () => {
  const src = read('src/render/renderer.js');
  assert.equal(src.match(/titleRoom\(vw, vh, this\.game\.camera\?\.zoom \|\| 1\)/g)?.length, 2, 'the region card and the boss entrance banner');
  assert.match(src, /drawStrip\(ctx, 'banner', tone, cx, y, Math\.min\(room\.w \* 0\.98,/);
  assert.match(src, /this\.postcards\.draw\(ctx, tc, vw, vh, a, room\) \|\| this\._titlePlaque\(tc, room, y, size\)/);
});

test('map labels keep their screen size and fit around nearby labels and the edges', () => {
  const frame = { width: 310, height: 200 }, used = [];
  const top = placeMapLabel(used, frame, 13, 80, 100, 18, 8);
  const next = placeMapLabel(used, frame, 19, 82, 110, 18, 8);
  assert.ok(top.left >= 4 && next.left >= 4, 'both labels stay inside the edge');
  assert.equal(top.right - top.left, 100);
  assert.equal(next.right - next.left, 110);
  assert.ok(top.bottom < next.top);
  assert.equal(placeMapLabel(used, frame, 13, 80, 305, 18, 8), null, 'leave off a label too wide for the frame');
});

test('map zoom preserves the point under the pointer and clamps at the coast of the map', () => {
  const fr = mapFrame(500, 300, 1000, 600, { x: 500, y: 300, zoom: 1 });
  assert.equal(fr.left, 0);
  assert.equal(fr.top, 0);
  const z = zoomMapAt(fr, 180, 122, 2);
  const result = mapFrame(500, 300, 1000, 600, z);
  assert.equal((180 - fr.left) / fr.scale, (180 - result.left) / result.scale);
  assert.equal((122 - fr.top) / fr.scale, (122 - result.top) / result.scale);
  const pinched = mapFrame(500, 300, 1000, 600, zoomMapAt(fr, 213, 129, 2.5, 180, 122));
  assert.equal((213 - pinched.left) / pinched.scale, (180 - fr.left) / fr.scale);
  const edge = mapFrame(500, 300, 1000, 600, { x: -200, y: 900, zoom: 2 });
  assert.equal(edge.left, 0);
  assert.equal(edge.top + 600 * edge.scale, 300);
});

test('a long area name under the minimap is marked to be set smaller', () => {
  const box = () => { const on = new Set(); return { on, classList: { toggle(c, v) { if (v) on.add(c); else on.delete(c); } } }; };
  const ui = { el: { region: { classList: { toggle() {} } }, minimapRegion: box() } };
  UI.prototype.setRegion.call(ui, 'Kampong Glam', 0);
  assert.ok(!ui.el.minimapRegion.on.has('long'));
  UI.prototype.setRegion.call(ui, 'Sungei Buloh Wetlands', 0);
  assert.ok(ui.el.minimapRegion.on.has('long'));
  UI.prototype.setRegion.call(ui, 'Chinatown', 3);   // "Chinatown (Lvl 3)" is just over
  assert.ok('Chinatown (Lvl 3)'.length > MINIMAP_LONG_NAME && ui.el.minimapRegion.on.has('long'));
  const css = read('styles/minimap.css');
  assert.match(css, /#minimap-panel #minimap-region\.long \{ font-size: var\(--fs-xs\);/);
  assert.match(css, /@media \(max-width: 540px\) \{ #minimap-panel #minimap-region\.long \{ font-size: var\(--fs-cap\);/);
});

test('phone CSS: the standing pill clears the quick-use slot, the chat shows its lines, the slot and tip stay tidy', () => {
  const compact = read('styles/compact.css');
  assert.match(compact, /@media \(pointer: coarse\) and \(max-width: 540px\) \{\s*#rep-pill \{ left: calc\(12px[^}]*transform: none; max-width: calc\(100vw - 166px\)/);
  const main = read('styles/main.css');
  assert.match(main, /\.chat-tab \{ display: flex; align-items: center; justify-content: center; padding-block: 0; \}/);
  assert.match(main, /#chatbox:not\(\.collapsed\) \{\s*left: calc\(6px \+ var\(--sa-l\)\);[^}]*height: 172px;/);
  const bless = read('styles/blessings.css');
  assert.match(bless, /#prayer-panel \.bl-slot\.empty \{ min-height: 52px; justify-content: flex-end;/);
  assert.match(read('styles/story.css'), /body:has\(\.story-scene:not\(\.hidden\)\) #notice-lane \.nl-tip \{ visibility: hidden; \}/);
});

test('wide mouse layouts give the log and menu more room beside the combat dock', () => {
  const desktop = read('styles/hud-desktop.css');
  const panels = read('styles/hud-panels.css');
  const log = read('styles/hud-information.css');
  const wideMouse = String.raw`@media \(min-width: 1280px\) and \(min-height: 601px\) and \(hover: hover\) and \(pointer: fine\)`;
  assert.match(desktop, new RegExp(`${wideMouse}\\s*\\{\\s*:root \\{ --panel-w: 400px;`));
  assert.match(desktop, /--dock-panel-w: var\(--panel-w\);/);
  assert.match(desktop, /--dock-log-min: 220px;/);
  assert.match(desktop, /--dock-left: min\(max\([^;]*var\(--dock-log-min\)[^;]*var\(--dock-right\)[^;]*\);/);
  assert.match(panels, new RegExp(`${wideMouse}\\s*\\{\\s*#game-root #sidepanel #panel-tabs \\{\\s*--panel-tab-icon-size: 34px;`));
  assert.match(log, new RegExp(`${wideMouse}\\s*\\{\\s*#game-root #chatbox:not\\(\\.collapsed\\):not\\(\\.quiet\\) \\{ --log-width: 540px; width: 540px; height: clamp\\(244px, 34dvh, 310px\\);`));
  assert.match(log, /--log-side-room: calc\(\(var\(--dock-left\) - var\(--dock-edge\) - var\(--dock-log-gap\)\) \/ var\(--log-scale\)\);/);
  assert.match(log, /--log-above-dock: max\(0, sign\(var\(--log-min-room, 118px\) - var\(--log-side-room\)\)\);/);
  assert.match(log, /--log-open-bottom: calc\(var\(--dock-bottom\) \/ var\(--log-scale\) \+ var\(--log-lift\) \* var\(--log-above-dock\)\);/);
  assert.match(log, /--log-side-right: calc\(\(100vw - var\(--dock-left\) \+ var\(--dock-log-gap\)\) \/ var\(--log-scale\)\);/);
  assert.match(log, /right: calc\(var\(--log-side-right\) \+ \(var\(--log-above-right\) - var\(--log-side-right\)\) \* var\(--log-above-dock\)\);/);
  assert.match(read('index.html'), /id="chat-tabs">[\s\S]*?id="chat-latest"[^>]* hidden>/);
});

test('combat control colours keep text and button outlines readable in every state', () => {
  const css = read('styles/combat-panel.css');
  const colours = Object.fromEntries([...css.matchAll(/--combat-([\w-]+): #([\da-f]{6});/gi)].map(([, role, hex]) => [role, hex]));
  const luminance = (role) => {
    const rgb = colours[role].match(/../g).map((part) => parseInt(part, 16) / 255);
    const [r, g, b] = rgb.map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const pairs = [
    ['control-ink', 'control-bg', 4.5], ['control-ink', 'control-hover', 4.5],
    ['selected-ink', 'selected-bg', 4.5], ['selected-ink', 'selected-hover', 4.5],
    ['locked-ink', 'locked-bg', 4.5], ['control-edge', 'paper', 3],
    ['control-edge', 'control-bg', 3], ['control-edge', 'control-hover', 3],
    ['locked-edge', 'locked-bg', 3], ['focus', 'paper', 3],
    ['action-ink', 'action-bg', 4.5], ['action-ink', 'action-hover', 4.5],
    ['action-edge', 'paper', 3], ['action-edge', 'action-bg', 3], ['action-edge', 'action-hover', 3],
  ];
  for (const [foreground, background, minimum] of pairs) {
    const a = luminance(foreground), b = luminance(background);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    assert.ok(ratio >= minimum, `${foreground} on ${background}: ${ratio.toFixed(2)}:1`);
  }
});
