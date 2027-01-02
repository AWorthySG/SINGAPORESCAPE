// Less work for the HUD in a busy late-game fight, the same on screen: bursts
// of events redraw the objectives, the quick bar, the chat peek and the Faith
// orb once per task; the tracker's pointers look only among the NPCs they could
// point at; the notice lane is measured after the browser's own layout; hidden
// panels catch up when shown (at once, even mid-tap); the region labels and the
// boss portrait's hit flash stop forcing work; and the "What next?" helpers give
// the very answers they gave before, sooner. All headless.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { UI } from '../src/ui/ui.js';
import { NoticeLane, afterLayout } from '../src/ui/noticelane.js';
import { QuickBar } from '../src/ui/quickbar.js';
import { CompactHud } from '../src/ui/compacthud.js';
import { watchGoals } from '../src/ui/whatnextui.js';
import { packUpgrades, packUpgrade, firstPackUpgrade, fightTarget } from '../src/game/whatnext.js';
import { ITEMS } from '../src/data/items.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function freshGame() {
  globalThis.localStorage = fakeStorage();
  const g = new Game();
  g.ui = new Proxy({}, { get: () => () => {} });
  g.start(); g.chooseStartingStyle('melee');
  return g;
}
const microtasks = () => new Promise((r) => setTimeout(r, 0));

// ---------------- Objectives tracker ----------------
test('a burst of tracker events redraws it once, at the end of the task; a tick redraw covers what came first', async () => {
  const g = freshGame();
  let drawn = 0;
  const ui = { game: g, el: { tracker: {} } };
  ui._coalesce = UI.prototype._coalesce;
  ui._trackerSoon = UI.prototype._trackerSoon;
  ui.renderTracker = () => { drawn++; ui._trkDirty = false; };
  ui._trackerSoon(); ui._trackerSoon(); ui._trackerSoon();
  assert.equal(drawn, 0, 'not drawn mid-task');
  await microtasks();
  assert.equal(drawn, 1, 'drawn once for the burst');
  // A kill's event, then the tick's own redraw in the same task: nothing more to do.
  ui._trackerSoon();
  ui.renderTracker();
  await microtasks();
  assert.equal(drawn, 2, 'the queued redraw found nothing left to draw');
  // A failing redraw is logged, never thrown at the page, and the next one still runs.
  const err = console.error;
  const said = [];
  console.error = (...a) => said.push(a.join(' '));
  try {
    ui._coalesce('boom', () => { throw new Error('bad'); });
    await microtasks();
  } finally { console.error = err; }
  assert.equal(said.length, 1);
  ui._trackerSoon();
  await microtasks();
  assert.equal(drawn, 3);
});

test('the tracker pointer looks only among the NPCs it could point at, and sees the world change', () => {
  const g = freshGame();
  const ui = { game: g };
  ui._trkCandidates = UI.prototype._trkCandidates;
  const ptr = (pred, key) => UI.prototype._trkPointer.call(ui, pred, key);
  const ids = [...new Set(g.npcs.filter((n) => n.attackable).map((n) => n.npcId))].slice(0, 25);
  const fams = [...new Set(g.npcs.filter((n) => n.attackable).map((n) => n.def.family))].slice(0, 10);
  for (const id of ids) assert.equal(ptr((n) => n.npcId === id, `id:${id}`), ptr((n) => n.npcId === id), id);
  for (const f of fams) assert.equal(ptr((n) => n.def.family === f, `fam:${f}`), ptr((n) => n.def.family === f), f);
  assert.equal(ptr(() => false, 'id:nobody'), '');
  // One that joins the world (right beside you) is pointed at straight away...
  const id = ids.find((x) => !/here/.test(ptr((n) => n.npcId === x, `id:${x}`)) && ptr((n) => n.npcId === x, `id:${x}`));
  assert.ok(id, 'a target some way off');
  const near = new NPC(id, Math.round(g.player.x) + 2, Math.round(g.player.y));
  g.npcs.push(near);
  assert.match(ptr((n) => n.npcId === id, `id:${id}`), /here/, 'a new arrival counts');
  // ...one that dies is passed over, and one that leaves the world is forgotten.
  near.alive = false;
  assert.equal(ptr((n) => n.npcId === id, `id:${id}`), ptr((n) => n.npcId === id));
  near.alive = true;
  g.npcs = g.npcs.filter((n) => n !== near);
  assert.equal(ptr((n) => n.npcId === id, `id:${id}`), ptr((n) => n.npcId === id));
  assert.doesNotMatch(ptr((n) => n.npcId === id, `id:${id}`), /here/);
});

// ---------------- Notice lane ----------------
test('the notice lane is measured once the browser has laid the page out (a ResizeObserver), once per frame', async () => {
  const saved = { RO: globalThis.ResizeObserver, doc: globalThis.document, raf: globalThis.requestAnimationFrame, st: globalThis.setTimeout };
  const observers = [];
  const frames = [];
  const timers = [];
  globalThis.setTimeout = (f, ms) => { timers.push({ f, ms }); return timers.length; };
  globalThis.ResizeObserver = class {
    constructor(cb) { this.cb = cb; this.watching = new Set(); observers.push(this); }
    observe(t) { this.watching.add(t); }
    disconnect() { this.watching.clear(); }
    fire() { if (this.watching.size) this.cb([...this.watching].map((target) => ({ target }))); }
  };
  globalThis.document = { documentElement: { id: 'root' } };
  globalThis.requestAnimationFrame = (f) => frames.push(f);
  try {
    const lane = new NoticeLane({});
    let placed = 0;
    lane.place = () => { placed++; };
    lane.placeSoon(); lane.placeSoon(); lane.placeSoon();
    assert.equal(observers.length, 1);
    const ro = observers[0];
    assert.equal(ro.watching.size, 1, 'watching the root for the next layout');
    assert.equal(frames.length, 0, 'no animation frame needed');
    assert.equal(placed, 0, 'not measured mid-tick');
    ro.fire();
    assert.equal(placed, 1, 'measured once, after layout');
    assert.equal(ro.watching.size, 0, 'and it stops watching');
    ro.fire();
    assert.equal(placed, 1, 'nothing more until asked again');
    // Asked again: a fresh observation (each is reported once, after the next layout).
    lane.placeSoon();
    assert.equal(ro.watching.size, 1);
    // A job that asks again while being run waits for the next frame, never
    // re-observing inside the observer's own callback.
    lane.place = () => { placed++; if (placed === 2) lane.placeSoon(); };
    ro.fire();
    assert.equal(placed, 2);
    assert.equal(ro.watching.size, 0, 'not re-observed inside the callback');
    assert.equal(frames.length, 1, 'armed on the next frame instead');
    frames.shift()();
    assert.equal(ro.watching.size, 1);
    ro.fire();
    assert.equal(placed, 3);
    // A browser that never answers: after a second the lane is placed anyway.
    timers.length = 0;
    lane.placeSoon();
    assert.equal(timers.length, 1);
    assert.equal(timers[0].ms, 1000);
    timers[0].f();
    assert.equal(placed, 4, 'placed by the watchdog');
    assert.equal(ro.watching.size, 0);
    lane.placeSoon();
    ro.fire();
    assert.equal(placed, 5, 'and the next one goes the quick way again');
    timers.at(-1).f();
    assert.equal(placed, 5, 'a watchdog with nothing left to do does nothing');
    // Every job waiting reads before any of them changes the page: a job hands
    // back its changes as a function, run once all have read. The lane moving
    // first made the touch HUD's reads (overheadhud.js) lay the page out again.
    const order = [];
    lane.place = (defer) => { order.push(`lane reads${defer ? '' : ' and moves'}`); return () => order.push('lane moves'); };
    lane.placeSoon();
    assert.ok(afterLayout(() => { order.push('HUD reads'); }));
    ro.fire();
    assert.deepEqual(order, ['lane reads', 'HUD reads', 'lane moves']);
  } finally {
    for (const [k, v] of [['ResizeObserver', saved.RO], ['document', saved.doc], ['requestAnimationFrame', saved.raf], ['setTimeout', saved.st]]) {
      if (v) globalThis[k] = v; else delete globalThis[k];
    }
  }
});

// ---------------- Hidden panels ----------------
test('hidden panels skip their redraws and catch up when they show', () => {
  const g = freshGame();
  const classes = (...on) => ({ contains: (c) => on.includes(c) });
  // Inside a side-panel view; a view pinned in a desk window (.dw-window) is its own case.
  const view = (hidden) => ({ closest: (sel) => (sel === '.panel-view' ? { classList: classes(...(hidden ? ['hidden'] : [])) } : null) });
  const hidden = (folded, viewHidden) => UI.prototype._panelHidden.call({ el: { sidepanel: { classList: classes(...(folded ? ['collapsed'] : [])) } } }, view(viewHidden));
  assert.equal(hidden(false, false), false, 'open, on this view: showing');
  assert.equal(hidden(true, false), true, 'the panel folded');
  assert.equal(hidden(false, true), true, 'another view showing');
  const pinned = (mini) => ({ closest: (sel) => (sel === '.dw-window' ? { classList: classes(...(mini ? ['dw-mini'] : [])) } : null) });
  assert.equal(UI.prototype._panelHidden.call({ el: { sidepanel: { classList: classes('collapsed') } } }, pinned(false)), false, 'a pinned window shows while the panel is folded');
  assert.equal(UI.prototype._panelHidden.call({ el: {} }, pinned(true)), true, 'unless it is minimised');
  // Out of sight, once drawn: noted, not drawn (and "What next?" is not worked out).
  for (const [fn, el, flag] of [['renderQuestPanel', { questPanel: {} }, '_questStale'], ['renderAchievementPanel', { achievementPanel: {} }, '_achStale'],
    ['renderEquipment', { equipLayout: {} }, '_equipStale'], ['renderAlignment', { alignment: {} }, '_alignStale']]) {
    const ui = { game: g, el, _questDrawn: true, _achDrawn: true, _equipDrawn: true, _alignDrawn: true, _panelHidden: () => true };
    assert.doesNotThrow(() => UI.prototype[fn].call(ui), fn);
    assert.equal(ui[flag], true, `${fn} notes it is out of date`);
  }
  const combat = { game: g, _styleRow: {}, _combatDrawn: true, _panelHidden: () => true };
  UI.prototype.renderCombatPanel.call(combat);
  assert.equal(combat._combatStale, true);
  // Catching up draws exactly the ones that missed a redraw.
  const drawn = [];
  const ui = { _equipStale: true, _combatStale: false, _questStale: true, _achStale: false, _alignStale: true };
  for (const fn of ['renderEquipment', 'renderCombatPanel', 'renderQuestPanel', 'renderAchievementPanel', 'renderAlignment']) ui[fn] = () => drawn.push(fn);
  UI.prototype._catchUpPanels.call(ui);
  assert.deepEqual(drawn, ['renderEquipment', 'renderQuestPanel', 'renderAlignment']);
});

test('a view coming into sight is drawn at once, even while its tab is still pressed', () => {
  // Redraws wait while a finger is down on the panel (_initPressHold): the
  // catch-up must not, or the view's first frame shows its old state.
  const saved = globalThis.document;
  const on = {};
  globalThis.document = { addEventListener: (ev, fn) => { (on[ev] ||= []).push(fn); } };
  try {
    const drawn = [];
    const ui = {};
    for (const fn of ['renderEquipment', 'renderCombatPanel', 'renderQuestPanel', 'renderAchievementPanel']) ui[fn] = () => drawn.push(fn);
    UI.prototype._initPressHold.call(ui);
    for (const f of on.pointerdown) f({ target: { closest: () => true } });   // a finger down on the side panel
    ui.renderQuestPanel();
    assert.deepEqual(drawn, [], 'an ordinary redraw waits for the press to end');
    ui._equipStale = true; ui._questStale = true;
    UI.prototype._catchUpPanels.call(ui);
    assert.deepEqual(drawn, ['renderEquipment', 'renderQuestPanel'], 'the views coming into sight are drawn now');
  } finally {
    if (saved) globalThis.document = saved; else delete globalThis.document;
  }
});

// Use the event order of a tap without needing a mounted game.
function pressWindow(modal) {
  const ui = Object.assign(Object.create(UI.prototype), { modal, el: { modalBody: {} } });
  const saved = globalThis.document;
  const on = {};
  globalThis.document = { addEventListener: (event, fn) => { on[event] = fn; } };
  try {
    ui._initPressHold();
  } finally {
    if (saved) globalThis.document = saved; else delete globalThis.document;
  }
  on.pointerdown({ target: { closest: () => true } });
  on.pointerup();
  return { ui, release: on.click };
}

test('the first deposit still redraws the bank after an unrelated weather tick', async () => {
  let draws = 0;
  const { ui, release } = pressWindow({ kind: 'bank', render() { draws++; } });
  ui._refreshModalIfOpen(['bank', 'crafting-tracker']);
  ui._refreshModalIfOpen(['bank']);
  ui._refreshModalIfOpen(['field-weather']);
  assert.equal(draws, 0, 'keep the button under the pointer until the click');
  release();
  await microtasks();
  assert.equal(draws, 1, 'show the new bank contents and Choose a district together');
  ui._refreshModalIfOpen(['bank']);
  assert.equal(draws, 2, 'a keyboard action outside the press redraws immediately');
});

test('a queued bank refresh cannot redraw a replacement window of the same kind', async () => {
  let draws = 0;
  const bank = () => ({ kind: 'bank', render() { draws++; } });
  const { ui, release } = pressWindow(bank());
  ui._refreshModalIfOpen(['bank']);
  ui.modal = bank();
  release();
  await microtasks();
  assert.equal(draws, 0);
  ui._refreshModalIfOpen(['bank']);
  assert.equal(draws, 1, 'the new bank still handles its own redraws');
});

test('the journal goals are not worked out while the journal is out of sight', () => {
  const g = freshGame();
  let drawn = 0;
  const ui = { game: g, el: { questPanel: {} }, _wnGoals: [], renderQuestPanel() { drawn++; }, _soon: (k, fn) => fn(), _panelHidden: () => true };
  watchGoals(ui);
  g.inventory.add('iron_dagger', 1);
  assert.equal(drawn, 0, 'no redraw while hidden');
  assert.equal(ui._questStale, true, 'but it will catch up when shown');
  ui._panelHidden = () => false;
  ui._questStale = false;
  g.bus.emit('inventory');
  assert.equal(drawn, 1, 'showing: new goals redraw it as before');
});

// ---------------- Per-burst HUD redraws ----------------
test('the quick bar does no work on a burst of bag changes', () => {
  const on = {};
  const game = new Game();
  game.bus = { on: (ev, fn) => { (on[ev] ||= []).push(fn); }, emit() {} };
  const queued = new Map();
  const ui = { game, _coalesce: (k, fn) => queued.set(k, fn) };
  const bar = new QuickBar(ui);
  let drawn = 0;
  bar.render = () => { drawn++; };
  // Eat, the one slot that showed what was in the bag, is left off the dock
  // (the food button does it), so the bar no longer listens to the bag.
  assert.equal(on.inventory, undefined, 'not drawn per change');
  assert.equal(queued.size, 0);
  on.autobattle[0]();
  assert.equal(drawn, 1, 'its own switches still redraw at once');
});

test('the folded log previews the latest loot in a burst, checked once', async () => {
  const on = {};
  const game = { bus: { on: (ev, fn) => { (on[ev] ||= []).push(fn); } } };
  // (A still clock: the burst all lands within one preview's time.)
  const hud = new CompactHud({ game, _coalesce: UI.prototype._coalesce }, { clock: () => 0 });
  let ticks = 0;
  hud.tick = () => { ticks++; };
  on.chat[0]({ text: 'You loot: a Rune scimitar.', cls: 'level' });
  on.chat[0]({ text: 'You pick up 2 x Logs.', cls: 'game' });
  on.chat[0]({ text: 'You hit 12.', cls: 'combat' });
  on.chat[0]({ text: 'Kill streak 5!', cls: 'level' });
  // Several pickups in one burst are previewed as a count (the HUD simplification, #837).
  assert.equal(hud._lootText, 'Loot · 2 pickups');
  assert.equal(ticks, 0, 'the HUD waits until the burst is over');
  await microtasks();
  assert.equal(ticks, 1);
});

test('the region labels are rewritten only when the place changes', () => {
  let writes = 0;
  const label = { classList: { toggle() {} } };
  // The label is plain text now (the HUD simplification, #837), so count its text writes.
  Object.defineProperty(label, 'textContent', { set() { writes++; } });
  const ui = { el: { region: label, minimapRegion: { classList: { toggle() {} } } } };
  for (let i = 0; i < 5; i++) UI.prototype.setRegion.call(ui, 'Kampong Glam', 0);
  assert.equal(writes, 1, 'every tick asks; the first one writes');
  UI.prototype.setRegion.call(ui, 'Kampong Glam', 3);
  UI.prototype.setRegion.call(ui, 'Chinatown', 3);
  assert.equal(writes, 3);
  assert.equal(ui.el.minimapRegion.textContent, 'Chinatown (Lvl 3)');
});

test("the boss portrait's two hit flashes are the very same animation", () => {
  const css = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');
  const frames = (name) => new RegExp(`@keyframes ${name} \\{(.*)\\}\\s*$`, 'm').exec(css)?.[1];
  assert.ok(frames('bpHit'));
  assert.equal(frames('bpHit2'), frames('bpHit'));
  const rule = (cls) => new RegExp(`#boss-bar-portrait\\.${cls} \\.bp-img \\{ animation: \\w+ ([^;]+);`).exec(css)?.[1];
  assert.equal(rule('hit2'), rule('hit'), 'same length and easing');
  assert.equal(rule('hit'), '.22s ease-out');
});

// ---------------- Same answers, sooner ----------------
test('the first pack upgrade is the first of the whole list, found without weighing the rest', () => {
  const g = freshGame();
  assert.equal(packUpgrade(g), packUpgrades(g)[0] || null, 'the starter kit');
  const gear = Object.keys(ITEMS).filter((id) => ITEMS[id].equip && !ITEMS[id].tool);
  let most = 0;
  for (let round = 0; round < 6; round++) {
    for (let k = 0; k < 25; k++) g.inventory.add(gear[Math.floor(Math.random() * gear.length)], 1);
    g.skills.addXp(['attack', 'defence', 'strength', 'ranged', 'magic'][round % 5], 20000 * (round + 1));
    const all = packUpgrades(g);
    most = Math.max(most, all.length);
    assert.equal(packUpgrade(g), all[0] || null, `round ${round}`);
    const told = new Set(all.slice(0, round).map((s) => `${s.id}:${s.q || ''}`));
    const want = (x) => !told.has(`${x.id}:${x.q || ''}`);
    assert.equal(firstPackUpgrade(g, want), all.find(want) || null, `the first not yet told, round ${round}`);
  }
  assert.ok(most >= 3, `packs with several upgrades in them were tried (${most})`);
});

test('the fight suggestion uses a live local pack from the map guide', () => {
  const g = freshGame();
  for (const xp of [0, 3000, 40000, 400000, 4e6, 4e9]) {
    for (const s of ['attack', 'strength', 'defence', 'hitpoints']) g.skills.xp[s] = xp;
    const n = fightTarget(g);
    assert.ok(n?.alive && !n.champion && !n.def.boss && !n.temporary && !n.ally, `at ${xp} xp`);
    const z = g.world.zoneAt(n.spawnX, n.spawnY);
    assert.ok(z && !z.wilderness);
    assert.equal(n.def.level, g.regionalMonsters.get(z.name).get(n.npcId).level);
    assert.ok(n.def.level <= g.fightLevel() + 20);
  }
});
