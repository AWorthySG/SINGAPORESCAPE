// A UI clean-up: a short hover line for monsters, tips that put themselves
// away, a capped objectives list, shop prices, "⇧1" key badges, the Skills
// tab's skills first, one Compendium button fewer, and the overhead labels
// (boss names and the target tag kept apart, your own name off in Smart mode,
// "weak!" once per foe). Headless: a stand-in DOM and canvas where needed.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { clearSave } from '../src/game/save.js';
import { Renderer } from '../src/render/renderer.js';
import { xpForLevel } from '../src/data/xp.js';
import { GOLDEN } from '../src/data/skillhours.js';
import { NoticeLane } from '../src/ui/noticelane.js';
import { TIP_MS } from '../src/ui/tips.js';
import { trackerHTML } from '../src/ui/hudease.js';
import { slotKeyLabel } from '../src/ui/quickbar.js';
import { UI } from '../src/ui/ui.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}
/** A UI stand-in: the real methods, no-ops for everything else. */
function uiFor(g, el = {}, own = {}) {
  const t = { game: g, el, ...own };
  return new Proxy(t, { get: (o, k) => (k in o ? o[k] : typeof UI.prototype[k] === 'function' ? UI.prototype[k].bind(o) : () => {}) });
}
// A 2D context that only notes the text it is asked to draw.
function textCtx() {
  const noop = () => {}, grad = { addColorStop: noop };
  const texts = [];
  const ctx = {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, font: '', textAlign: '', textBaseline: '', lineJoin: '',
    measureText: (s) => ({ width: String(s).length * 6 }), createRadialGradient: () => grad, createLinearGradient: () => grad,
    fillText: (s, x, y) => texts.push({ s: String(s), x, y }), texts,
  };
  for (const k of ['save', 'restore', 'translate', 'scale', 'rotate', 'clip', 'setLineDash', 'transform', 'beginPath', 'closePath', 'drawImage',
    'strokeText', 'clearRect', 'setTransform', 'moveTo', 'lineTo', 'arc', 'ellipse', 'rect', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo',
    'fill', 'stroke', 'fillRect', 'strokeRect']) ctx[k] = noop;
  return ctx;
}
function rendererFor(g) {
  g.camera.resize(800, 600);
  g.camera.follow(g.player.x * 32 + 16, g.player.y * 32 + 16);
  const ctx = textCtx();
  return { r: new Renderer(g, {}, ctx), ctx, ox: g.camera.originX, oy: g.camera.originY };
}

// ---------------- Hover text ----------------
test('a monster in reach offers Attack while the portrait identifies it', () => {
  const g = newGame();
  const p = g.player;
  const foe = g.npcs.find((n) => n.alive && n.attackable && !n.def.boss && !n.def.fixed);
  foe.x = foe.tx = p.x + 1; foe.y = foe.ty = p.y; foe.target = null;
  g._near = null; g._around = null;
  const label = g._interactLabel({ kind: 'npc', ref: foe });
  assert.equal(label[0], 'Attack');
  assert.equal(label[1], '');
  assert.equal(label.length, 5, 'the fifth entry (keep the Interact button) is still there');
});

// ---------------- Tips ----------------
test('a tip card puts itself away after about six seconds', () => {
  const g = newGame();
  const ui = { game: g, el: {} };
  g.tipsOn = true;
  UI.prototype.showTip.call(ui, 'move');
  assert.ok(ui.lane instanceof NoticeLane);
  const tip = ui.lane.queue.items.find((x) => x.kind === 'tip');
  assert.ok(tip, 'the tip is in the lane');
  assert.equal(tip.ttl, TIP_MS);
  assert.ok(TIP_MS > 0 && TIP_MS <= 6000, `${TIP_MS}ms`);
});

// ---------------- Objectives ----------------
test('the tracker shows the chosen objectives and keeps the picker available when all are tracked', () => {
  const rows = [1, 2, 3, 4, 5].map((i) => `<div class="trk-row">Row ${i}</div>`);
  const visible = [rows[4], rows[1]];
  const selected = trackerHTML(rows, false, { visible });
  assert.match(selected, /Row 5[\s\S]*Row 2/);
  assert.doesNotMatch(selected, /Row [134]/);
  assert.match(selected, /class="trk-more[^"]*" data-more="3"[^>]*aria-haspopup="dialog"[^>]*>Track</);
  assert.match(selected, /class="trk-rows trk-multiple" role="region" aria-label="Tracked objectives" tabindex="0"/);
  const all = trackerHTML(rows, false, { visible: rows });
  assert.match(all, /class="trk-more[^"]*"/);
  assert.doesNotMatch(all, /data-more=/);
  assert.ok(!trackerHTML(rows.slice(0, 1), false).includes('trk-more'), 'nothing to switch to');
  const folded = trackerHTML(rows, true, { visible });
  assert.match(folded, /2 objectives/);
  assert.doesNotMatch(folded, /trk-more|Row [1-5]/, 'a folded tracker is one line');
});

// ---------------- Shop, quick bar ----------------
test('shops show unit prices and transaction totals; quick-bar badges say Shift', () => {
  assert.equal(slotKeyLabel(0), '⇧1');
  assert.equal(slotKeyLabel(5), '⇧6');
  const shop = readFileSync(new URL('../src/ui/tradeui.js', import.meta.url), 'utf8');
  assert.match(shop, /detail: .*coins\(price\).* each/, 'each row shows the unit price');
  // (Overflow-safe, and with any premium the quantity carries.)
  assert.match(shop, /total: amount > 0 && Number\.isSafeInteger\(amount \* price\) \? coins\(amount \* price \+ premium\(amount\)\)/, 'each row shows the chosen quantity’s total');
});

// ---------------- Skills tab ----------------
test('the Skills tab keeps its rows and perk links mounted while XP and Golden Hours change', () => {
  const g = newGame();
  const wasGolden = GOLDEN.on;
  let hour = 20;
  g.gameHour = () => hour;
  const made = (tag) => {
    const classes = new Set(), fields = new Map();
    const el = { tag, className: '', title: '', children: [], dataset: {}, style: {}, _html: '',
      appendChild(c) { this.children.push(c); return c; }, addEventListener() {}, closest: () => null,
      focus() { document.activeElement = this; },
      querySelector(selector) {
        const name = selector.slice(1);
        if (![...this._html.matchAll(/class="([^"]+)"/g)].some((m) => m[1].split(' ').includes(name))) return null;
        if (!fields.has(name)) fields.set(name, made('span'));
        return fields.get(name);
      },
      classList: {
        add: (name) => classes.add(name), contains: (name) => classes.has(name),
        toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
      },
    };
    Object.defineProperty(el, 'innerHTML', { get() { return this._html; }, set(v) { this._html = v; if (v === '') this.children = []; } });
    Object.defineProperty(el, 'textContent', { get() { return this._html; }, set(v) { this._html = String(v); } });
    return el;
  };
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = { createElement: made };
  try {
    GOLDEN.on = true;
    const grid = made('div');
    const panel = made('section');
    grid.closest = (selector) => selector === '.panel-view' ? panel : null;
    const tooltip = made('div');
    const ui = Object.assign(Object.create(UI.prototype), {
      game: g, el: { skillsGrid: grid, skillsTotal: made('div'), tooltip },
      _tip(cell, get) { cell._tipGet = get; }, renderAlignment() {},
    });
    ui.renderSkills();
    assert.equal(grid.children[0].className, 'skill-group', 'a group heading comes first');
    assert.ok(grid.children.some((c) => c.className === 'skill-cell'), 'the skills are there');
    const links = grid.children[grid.children.length - 1];
    assert.equal(links.className, 'skill-links', 'the links come last');
    // (Hidden Trails keeps its label in a child, updated with its count.)
    const label = (c) => (c.innerHTML || c.children.map((x) => x.textContent).join('')).replace(/<[^>]+>/g, '');
    assert.deepEqual(links.children.map(label), ['Passive perks', 'Life skill perks', 'Activities', 'Hidden Trails', 'Class awakening', 'Resources']);
    // The petrol summary banner: total level, how many skills, the fighting perks.
    const total = () => Number(ui.el.skillsTotal.innerHTML.match(/sk-count">([\d,]+)</)[1].replace(/,/g, ''));
    assert.equal(total(), g.skills.totalLevel());
    assert.match(ui.el.skillsTotal.innerHTML, /Skills <b>\d+<\/b><\/span><span>Perks <b>\d+ \/ 50<\/b>/);

    const fish = ui._skillsPanel.rows.find((row) => row.id === 'fishing');
    // A card: the XP bar in its own track, the perks together as pills.
    assert.match(fish.cell.innerHTML, /<span class="skill-tags"><span class="skill-perks life life-perk"><\/span><span class="skill-perks golden"><\/span><\/span>/);
    assert.match(fish.cell.innerHTML, /<span class="skill-xp" aria-hidden="true"><span class="xp-bar"><\/span><\/span>/);
    const mine = ui._skillsPanel.rows.find((row) => row.id === 'mining');
    const mounted = grid.children;
    mine.cell.hidden = true;  // a row hidden by the existing filters
    fish.cell.focus();
    panel.scrollTop = 120;
    ui._tipOwner = fish.cell;
    tooltip.innerHTML = fish.cell._tipGet();
    g.skills.xp.fishing = (xpForLevel(20) + xpForLevel(21)) / 2;
    hour = 10;
    ui.renderSkills();
    assert.equal(grid.children, mounted);
    assert.equal(document.activeElement, fish.cell);
    assert.equal(panel.scrollTop, 120);
    assert.equal(mine.cell.hidden, true);
    assert.equal(fish.levelText.textContent, '20');
    assert.equal(fish.bar.style.width, '50%');
    assert.equal(total(), g.skills.totalLevel(), 'the banner follows a new level');
    assert.equal(fish.golden.classList.contains('on'), true);
    assert.match(tooltip.innerHTML, /level 20/);
    assert.equal(fish.bonuses.total, 1.5);
    assert.ok(ui._skillsPanel.rows.every(row => !!row.bonus === (row.cell.dataset.group !== 'combat')));
    g.lifePlay.setMode('fishing', 'active');
    g.lifePlay.finish('fishing', 'active', 1);
    ui._renderSkillBonuses();
    assert.match(fish.bonus.innerHTML, /\+200%/);
    assert.match(fish.bonus.innerHTML, /3× XP/);
    assert.match(fish.bonus.innerHTML, /1:00 left/);
    const timer = fish.timerNodes.quiz;
    g.playMs += 1000;
    ui._renderSkillBonuses();
    assert.equal(fish.timerNodes.quiz, timer, 'same timer element while the bonus runs');
    assert.equal(timer.textContent, '0:59 left');
    g.playMs += 59000;
    ui._renderSkillBonuses();
    assert.equal(fish.bonuses.total, 1.5, 'quiz expires while idle');

    panel.classList.add('hidden');
    hour = 20;
    ui.renderSkills();
    assert.equal(ui._skillsStale, true);
    assert.equal(fish.golden.classList.contains('on'), true, 'the hidden view waits');
    panel.classList.toggle('hidden', false);
    ui._catchUpPanels();
    assert.equal(ui._skillsStale, false);
    assert.equal(fish.golden.classList.contains('on'), false, 'the badge catches up without new XP');
    assert.equal(fish.bonuses.total, 1);
    assert.equal(grid.children, mounted);
  } finally {
    GOLDEN.on = wasGolden;
    if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document;
  }
});

test('the Journal has no Compendium button of its own (the Codex and Settings keep theirs)', () => {
  const src = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /addCompendiumButton/);
  assert.match(src, /mk\('Compendium: how the game works'/, 'Settings still opens it');
  assert.match(src, /mk\('Postcard mode/, 'and postcard mode is in Settings too (its badge is off on touch screens)');
});

// ---------------- Overheads ----------------
test('a locked boss keeps its name in the portrait when another foe is targeted', () => {
  const g = newGame();
  const p = g.player;
  const boss = new NPC('chilli_crab', p.x + 3, p.y, 0, {});
  const other = new NPC('goblin', p.x + 3, p.y + 2, 0, {});
  g.npcs = [boss, other];
  g.ui = { _battleCardFoe: boss };
  p.target = boss;
  const { r, ctx, ox, oy } = rendererFor(g);
  r._drawOverheads(ox, oy, []);
  assert.ok(!ctx.texts.some((t) => t.s === boss.name));
  p.target = other;
  r._drawOverheads(ox, oy, []);
  assert.ok(ctx.texts.every((t) => t.s !== boss.name && t.s !== other.name));
});

test('your own name is off in Smart mode, on in All and in postcard mode', () => {
  const g = newGame();
  const { r, ctx, ox, oy } = rendererFor(g);
  const mine = () => ctx.texts.filter((t) => t.s === g.player.name).length;
  g.worldLabels = 'smart';
  r._drawOverheads(ox, oy, []);
  assert.equal(mine(), 0, 'Smart: no name over your head');
  g.photoMode = true;
  r._drawOverheads(ox, oy, []);
  assert.equal(mine(), 1, 'postcard mode shows it');
  g.photoMode = false;
  ctx.texts.length = 0;
  g.worldLabels = 'all';
  r._drawOverheads(ox, oy, []);
  assert.equal(mine(), 1, 'All shows it');
});

test('two champions side by side leave room for the target tag', () => {
  const g = newGame();
  const p = g.player;
  const a = new NPC('goblin', p.x + 3, p.y, 0, {});
  const b = new NPC('goblin', p.x + 3, p.y, 0, {});
  for (const n of [a, b]) { n.champion = true; n.hp = n.maxHp = 1e6; }
  g.npcs.push(a, b);
  g._near = null; g._around = null;
  p.target = a;
  const { r, ctx, ox, oy } = rendererFor(g);
  g.worldLabels = 'smart';
  r._drawOverheads(ox, oy, []);
  assert.ok(ctx.texts.every((t) => t.s !== `★ ${a.name}`), 'Smart draws no champion name pills');
  assert.ok(r._overhead.count >= 2, 'the target health bar and tag still reserve space');
  ctx.texts.length = 0;
  g.worldLabels = 'all';
  r._drawOverheads(ox, oy, []);
  assert.ok(ctx.texts.every((t) => t.s !== `★ ${a.name}`), 'All draws no champion name pills either');
  assert.ok(r._overhead.count >= 2, 'All still draws the target health bar and tag');
  // Drawing again places afresh (the list is reused, not grown).
  const { count, boxes } = r._overhead, len = boxes.length;
  r._drawOverheads(ox, oy, []);
  assert.equal(r._overhead.count, count);
  assert.equal(boxes.length, len, 'no new spots made on the next frame');
});

test('"weak!" shows on the first weak hit on a foe, not on every one', () => {
  const g = newGame();
  const p = g.player;
  const foe = new NPC('goblin', p.x + 2, p.y, 0, {});
  foe.hp = foe.maxHp = 1e6;
  g.npcs.push(foe);
  const { r, ctx, ox, oy } = rendererFor(g);
  g.addHitsplat(foe, 5, { weak: true, noMerge: true });
  g.addHitsplat(foe, 6, { weak: true, noMerge: true });
  g.addHitsplat(foe, 7, { weak: true, noMerge: true });
  r._drawOverheads(ox, oy, []);
  assert.equal(ctx.texts.filter((t) => t.s === 'weak!').length, 1, 'one tag for three weak hits');
  // A respawned foe is a new one: its first weak hit says so again.
  foe.die?.(g);
  foe.respawn();
  for (const e of g.effects) e.life = 0;
  g.effects.length = 0;
  ctx.texts.length = 0;
  g.addHitsplat(foe, 5, { weak: true, noMerge: true });
  r._drawOverheads(ox, oy, []);
  assert.equal(ctx.texts.filter((t) => t.s === 'weak!').length, 1);
});

test('the clean-up rules keep the Interact button on touch screens', () => {
  const css = readFileSync(new URL('../styles/compact.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length, 'braces balanced');
  // Mouse screens only: on touch a monster beside you keeps its Attack there.
  assert.match(css, /@media \(hover: hover\) and \(pointer: fine\) \{\s*#interact-btn \{ display: none; \}/);
  assert.match(css, /#sidepanel:not\(\.collapsed\) #panel-body \{ height: min\(520px, calc\(100dvh - 420px\)\); \}/, 'a taller desktop panel');
});
