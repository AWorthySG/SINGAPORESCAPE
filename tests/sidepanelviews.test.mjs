// The side panel's own views in the dock's new look (styles/sidepanelviews.css
// and blessings.css): Skills, Blessings, Gear, the Bag, the item tip and the
// chosen bottom tab. No browser here: the sheets are checked as text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const css = strip(read('styles/sidepanelviews.css'));

test('the sheet loads after the panel sheets it restyles', () => {
  const links = [...read('index.html').matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  const at = links.indexOf('styles/sidepanelviews.css');
  assert.ok(at > 0, 'linked');
  for (const before of ['styles/hud-panels.css', 'styles/combatpanel.css', 'styles/journalpanel.css', 'styles/trade.css', 'styles/gearcompare.css', 'styles/objectivecard.css']) {
    assert.ok(links.indexOf(before) < at, `after ${before}`);
  }
});

test('every rule is scoped to the game and wins by weight, not !important', () => {
  assert.doesNotMatch(css, /!important/);
  // Each selector in a rule (outside the @media / @container wrappers) starts at #game-root.
  for (const [, selectors] of css.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{/g)) {
    if (/^(from|to|\d+%)$/.test(selectors)) continue;
    for (const sel of selectors.split(/,(?![^(]*\))/)) assert.match(sel.trim(), /^#game-root\b/, sel.trim());
  }
});

test('Skills: a petrol banner, coloured group filters and cards with a mint XP bar', () => {
  assert.match(css, /#game-root #sidepanel #skills-total \{[^}]*background: var\(--sv-banner\)/);
  assert.match(css, /#skills-jump button\[aria-current="true"\] \{[^}]*background: var\(--sv-group-ink/);
  assert.match(css, /#game-root #skills-grid \.skill-cell \{[^}]*display: grid;[^}]*border: 2px solid var\(--sv-ink\)/);
  assert.match(css, /#game-root #skills-grid \.skill-desc \{[^}]*text-overflow: ellipsis;[^}]*white-space: nowrap;/, 'one line');
  assert.match(css, /#game-root #skills-grid \.skill-xp \.xp-bar \{[^}]*background: var\(--sv-mint\)/);
});

test('Gear, Bag and tips: a mint Equip best, cream slots that keep their tints, a cream tip with a petrol strip', () => {
  assert.match(css, /\.eq-bestbar \.eq-best \{ background: var\(--sv-mint\)/);
  assert.match(css, /\.eq-bestbar \.as-opt\.active \{[^}]*background: var\(--sv-petrol\)/);
  assert.match(css, /#inventory-grid \.inv-slot\.filled \{[^}]*border: 2px solid var\(--sv-ink\);[^}]*var\(--bag-item-tint/, 'the item kind still tints its square');
  // The quality ring and the ▲ / ▼ stickers stay (main.css, hud-panels.css).
  assert.match(css, /\.inv-slot\.filled:has\(> \.q-pip\) \{ box-shadow: inset 0 0 0 2\.5px var\(--qc/);
  assert.doesNotMatch(css, /gear-(up|down)|gm-badge/, 'the arrow stickers keep their own corner rules');
  assert.match(css, /#game-root #tooltip::after \{ content: none; \}/, 'no dotted paper corners');
  assert.match(css, /#game-root #tooltip \.item-tip-title \{[^}]*background: var\(--sv-banner\)/);
  const palette = strip(read('styles/interface-colours.css'));
  assert.match(palette, /#game-root #sidepanel #panel-tabs \.tab-btn\.active \{[^}]*background: var\(--panel-wash\)/, 'the open tab uses its section colour');
});

test('Blessings: pill filters that fit, a mint Faith meter, locked slots as cream with a lock pill', () => {
  const bless = strip(read('styles/blessings.css'));
  assert.match(bless, /#prayer-panel \.bl-filters \{[^}]*display: flex;[^}]*flex-wrap: wrap;/);
  assert.match(bless, /#prayer-panel \.bl-filters button \{[^}]*border-radius: 999px;[^}]*white-space: nowrap;/);
  assert.match(bless, /#prayer-panel \.bl-faith-bar i \{[^}]*background: var\(--bl-mint\)/);
  assert.match(bless, /#prayer-panel \.bl-slot\.locked small \{[^}]*border-radius: 999px;/);
  const sticker = bless.match(/\.bl-slot\.locked::before \{ background-image: url\('\.\.\/(assets\/icons\/[\w-]+\.webp)'\)/)?.[1];
  assert.ok(sticker && existsSync(new URL(`../${sticker}`, import.meta.url)), 'the padlock sticker is on disk');
});
