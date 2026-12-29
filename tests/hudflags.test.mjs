// HUD state flags instead of :has() (style-recalc pass, December 2026). A
// rule such as #game-root:has(#minimap-panel.collapsed) made Chrome re-check
// it, and restyle every element under #game-root, whenever anything a :has()
// names changed anywhere in the HUD: a third of a throttled phone's main
// thread in a fight. The code that changes those states now sets a class the
// rules read directly (src/ui/hudflags.js).
import './seed.mjs';
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

import { hudFlag, bodyFlag, panelFlags, lowFxFlag } from '../src/ui/hudflags.js';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const sheets = readdirSync(new URL('../styles/', import.meta.url)).filter((f) => f.endsWith('.css'));

afterEach(() => { delete globalThis.document; });

// A stand-in element: a class list that counts real changes, a dataset, a query.
function el(id, classes = [], extra = {}) {
  const set = new Set(classes);
  const e = {
    id, isConnected: true, dataset: {}, writes: 0,
    classList: {
      contains: (c) => set.has(c),
      toggle(c, force) {
        const on = force === undefined ? !set.has(c) : !!force;
        if (on !== set.has(c)) { e.writes++; if (on) set.add(c); else set.delete(c); }
        return on;
      },
    },
    get className() { return [...set].join(' '); },
    ...extra,
  };
  return e;
}

test('no HUD container or page root asks for its state with :has()', () => {
  // Window-only rules (inside #modal-window / #modal-body) and small leaf
  // rules (a bag slot with a quality pip) may still use :has().
  const anchor = /(^|[\s,>(+~])(html|body|:root|#game-root|#sidepanel|#panel-body|#panel-head|#minimap-panel|#minimap-dock|#chatbox|#centre-hud|#ability-bar|#ability-buttons|#quest-tracker|#play-hud|#boss-bar|\.ability-btn)(?:[.#[][^\s,>+~(]*|:not\([^()]*\)|:is\([^()]*\))*:has\(/;
  for (const f of sheets) {
    const css = stripComments(read('styles/' + f));
    for (const sel of css.match(/[^{}]+(?=\{)/g) || []) {
      assert.doesNotMatch(sel.trim(), anchor, `${f}: ${sel.trim().slice(0, 120)}`);
    }
  }
});

test('every state class the stylesheets read is set by the code that changes the state', () => {
  const css = sheets.map((f) => stripComments(read('styles/' + f))).join('\n');
  const src = ['ui.js', 'skillAim.js', 'panelsize.js', 'wavehud.js', 'worldeventsui.js', 'lifeskillui.js', 'playhud.js', 'compacthud.js', 'bossbar.js', 'storyui.js', 'quickbar.js', 'hudflags.js']
    .map((f) => read('src/ui/' + f)).join('\n');
  const rootFlags = ['panel-open', 'panel-wide', 'panel-big', 'panel-full', 'map-collapsed', 'map-long-name', 'log-open', 'tp-grave-on',
    'world-event-on', 'route-on', 'task-return-on', 'auto-pause-on', 'grave-on', 'aim-on', 'life-measuring', 'spec-off', 'quickbar-open',
    'story-on', 'boss-normal', 'boss-warn', 'boss-has-target', 'boss-debuffs', 'boss-target-debuffs', 'low-fx'];
  for (const flag of rootFlags) {
    assert.match(css, new RegExp(`#game-root[^\\s{,]*\\.${flag}\\b`), `${flag} is read on #game-root`);
    assert.match(src, new RegExp(`hudFlag\\('${flag}'`), `${flag} is set`);
  }
  for (const flag of ['wave-on', 'story-shown']) {
    assert.match(css, new RegExp(`body[^\\s{,]*\\.${flag}\\b`), `body.${flag} is read`);
    assert.match(src, new RegExp(`bodyFlag\\('${flag}'`), `body.${flag} is set`);
  }
  // Flags kept on the element that owns the state.
  for (const [cls, where] of [['peek-on', 'compacthud.js'], ['ph-badge-on', 'playhud.js'], ['has-technique', 'ui.js'], ['has-set-skill', 'ui.js'],
    ['cd-on', 'ui.js'], ['trk-many', 'ui.js'], ['has-count', 'ui.js'], ['dw-has-float', 'deskWindows.js']]) {
    assert.match(css, new RegExp(`\\.${cls}\\b`), `.${cls} is read`);
    assert.match(read('src/ui/' + where), new RegExp(`'${cls}'`), `.${cls} is set in ${where}`);
  }
  assert.match(css, /#sidepanel\[data-active-tab="inventory"\]/);
  assert.match(css, /#sidepanel\[data-subtabs="combat"\]/);
});

test('hudFlag and bodyFlag touch the page only when a flag changes, and do nothing headless', () => {
  hudFlag('map-collapsed', true);   // no document: nothing to do, nothing thrown
  bodyFlag('wave-on', true);
  const root = el('game-root'), body = el('body');
  globalThis.document = { getElementById: (id) => (id === 'game-root' ? root : null), body };
  hudFlag('map-collapsed', true);
  hudFlag('map-collapsed', true);
  assert.equal(root.classList.contains('map-collapsed'), true);
  assert.equal(root.writes, 1, 'set once');
  hudFlag('map-collapsed', 0);
  assert.equal(root.classList.contains('map-collapsed'), false);
  bodyFlag('wave-on', 'yes');
  assert.equal(body.classList.contains('wave-on'), true);
  root.isConnected = false;   // a later page's root is looked up afresh
});

test('#game-root.low-fx follows the low graphics tier and holds the HUD\'s endless pulses still', () => {
  const root = el('game-root');
  globalThis.document = { getElementById: (id) => (id === 'game-root' ? root : null), body: el('body') };
  lowFxFlag({ lowFx: false, autoRenderStep: 0 });
  assert.equal(root.classList.contains('low-fx'), false, 'full graphics');
  lowFxFlag({ lowFx: true, autoRenderStep: 0 });
  assert.equal(root.classList.contains('low-fx'), true, 'Low or Battery saver');
  lowFxFlag({ lowFx: false, autoRenderStep: 1 });
  lowFxFlag({ lowFx: false, autoRenderStep: 3 });
  assert.equal(root.classList.contains('low-fx'), true, 'Automatic, stepped down');
  assert.equal(root.writes, 1, 'a tick with no change touches nothing');
  lowFxFlag({ lowFx: false, autoRenderStep: 0 });
  assert.equal(root.classList.contains('low-fx'), false);
  assert.match(read('src/ui/compacthud.js'), /lowFxFlag\(g\)/, 'set once a tick');
  // Shadows and filters can't move on the graphics chip: these pulses repainted every frame.
  const css = sheets.map((f) => stripComments(read('styles/' + f))).join('\n');
  assert.match(css, /#game-root\.low-fx #boss-bar:is\(\.warn, \.enraged\),\s*#game-root\.low-fx #boss-bar\.enraged :is\(#boss-bar-name, #boss-bar-portrait\) \{ animation: none; \}/);
  assert.match(css, /#game-root\.low-fx #prayer-orb\.ready \{ animation: none; \}/);
  assert.match(css, /#game-root\.low-fx #centre-hud #hp-bar\.low \{\s*animation: none;/);
  // Never a custom property on #game-root itself: that would restyle the whole HUD each time it flips.
  assert.doesNotMatch(css, /#game-root\.low-fx\s*\{/);
  root.isConnected = false;   // the next test's root is looked up afresh
});

test('panelFlags mirrors the side panel: open, wide, enlarged, full height and the lit tab', () => {
  const root = el('game-root');
  globalThis.document = { getElementById: (id) => (id === 'game-root' ? root : null), body: el('body') };
  const tab = { dataset: { view: 'skills' } };
  const panel = el('sidepanel', ['wide', 'ps-big', 'sheet-full'], { querySelector: (sel) => (sel === '#panel-tabs .tab-btn.active' ? tab : null) });
  panelFlags(panel);
  for (const f of ['panel-open', 'panel-wide', 'panel-big', 'panel-full']) assert.equal(root.classList.contains(f), true, f);
  assert.equal(panel.dataset.activeTab, 'skills');
  panel.classList.toggle('collapsed', true);
  tab.dataset.view = 'inventory';
  panelFlags(panel);
  for (const f of ['panel-open', 'panel-wide', 'panel-big', 'panel-full']) assert.equal(root.classList.contains(f), false, `${f} clears when folded`);
  assert.equal(panel.dataset.activeTab, 'inventory');
  // A phone sheet's slide-out copy keeps the open sheet's layout until it has
  // gone, as the old :has(#sidepanel:not(.collapsed)) matched the copy too.
  panel.nextElementSibling = el('sidepanel', ['sheet-ghost', 'sheet-full']);
  panelFlags(panel);
  assert.equal(root.classList.contains('panel-open'), true);
  assert.equal(root.classList.contains('panel-full'), true);
  panel.nextElementSibling = null;
  panelFlags(panel);
  assert.equal(root.classList.contains('panel-full'), false);
  panelFlags(null);   // no panel: nothing to do
});

// A custom property changed on #game-root or <body> is inherited by every
// element of the HUD, so Chrome restyles all of them (some 450 on a phone,
// 520 on a laptop; 30 to 70 ms on a slow phone). The flags that flip in play
// (a route card while gathering, the pause chip, the Endless Gate, a boss
// card swapping for a common foe) set their values on the rows that read them.
test('flags that flip in play set no custom property on #game-root or <body> itself', () => {
  const flips = ['route-on', 'task-return-on', 'world-event-on', 'map-long-name', 'map-collapsed', 'tp-grave-on', 'grave-on',
    'auto-pause-on', 'life-active', 'wave-on', 'boss-normal', 'boss-warn', 'boss-has-target', 'boss-debuffs', 'boss-target-debuffs', 'low-fx'];
  for (const f of sheets) {
    const css = stripComments(read('styles/' + f));
    for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/--[\w-]+\s*:/.test(body)) continue;
      for (const one of sel.split(/,(?![^(]*\))/)) {
        const subject = one.trim().split(/\s+|>/).filter(Boolean).pop() || '';
        if (!/^(#game-root|body|:root|html)\b/.test(subject)) continue;
        // (A gathering card's rate row makes the whole bottom bar taller, which
        // most of the HUD reads anyway; it shows once per job, not in a loop.)
        if (/\.life-measuring\b/.test(one)) continue;
        for (const flag of flips) {
          assert.doesNotMatch(one, new RegExp(`\\.${flag}\\b`), `${f}: ${one.trim().slice(0, 100)} sets a custom property on the page root`);
        }
      }
    }
  }
});

test('the touch rows work out the map row\'s sums exactly as #game-root does', () => {
  const touch = stripComments(read('styles/hud-touch.css'));
  const rootRule = touch.match(/@media \(pointer: coarse\) \{\s*#game-root \{([^}]*)\}/)[1];
  const rowsRule = touch.match(/#game-root :is\(#hp-bar, [^)]*#xp-hud\) \{([^}]*--hud-nav-top[^}]*)\}/)[1];
  const decl = (body, name) => body.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();
  for (const name of ['--hud-nav-top', '--hud-res-top', '--hud-strip-room', '--hud-strip-width', '--hud-tracker-top']) {
    assert.ok(decl(rowsRule, name), `${name} on the rows`);
    assert.equal(decl(rowsRule, name), decl(rootRule, name), `${name} matches #game-root's`);
  }
});
