// A tidier screen: names never print over the hero's, the side panel folds to
// its tab icons on desktop, and the area caption stays alongside the minimap.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/game/game.js';
import { Renderer } from '../src/render/renderer.js';
import { wayfindingInfo } from '../src/game/wayfinding.js';
import { wayfindingSign } from '../src/render/wayfindingArt.js';
import { COLLAPSE_V, TIP_LINGER_MS, UI } from '../src/ui/ui.js';

function recordingCtx() {
  const calls = [];
  const t = { calls, font: '10px sans-serif', globalAlpha: 1 };
  return new Proxy(t, {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return () => ({ addColorStop() {} });
      if (k === 'getTransform') return undefined;
      if (k === 'measureText') return (s) => ({ width: String(s).length * (parseFloat(/(\d+(?:\.\d+)?)px/.exec(o.font)?.[1]) || 10) * 0.55 });
      return (...a) => { calls.push([k, ...a]); };
    },
    set(o, k, v) { o[k] = v; return true; },
  });
}

test("a townsperson's name beside you steps aside rather than printing over your name", () => {
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const g = new Game(); g.start();
  g.ui = new Proxy({}, { get: () => () => {} });
  g.worldLabels = 'all';   // (Smart labels leave your own name off altogether)
  g.camera.resize(800, 600);
  const n = g.npcs.find((x) => !x.attackable && x.alive && x.name);
  assert.ok(n, 'a townsperson to stand by');
  let checked = 0;
  for (const [dx, dy] of [[0, -1], [0, -2], [1, -1], [-1, -1], [0, 1]]) {
    n.x = g.player.x + dx; n.y = g.player.y + dy; n.wander = 0; n.path = [];
    g.hover = { npc: n };   // a hovered townsperson always shows their name
    const pc = g.player.renderCenter();
    g.camera.follow(pc.x, pc.y, 1);   // centred on you
    const ctx = recordingCtx();
    const r = new Renderer(g, { width: 800, height: 600 }, ctx);
    r.render(1000);
    const fills = ctx.calls.filter((c) => c[0] === 'fillText');
    const me = fills.find((c) => c[1] === g.player.name);
    assert.ok(me, 'your name is drawn');
    for (const c of fills.filter((c) => c[1] === n.name)) {
      checked++;
      const half = (n.name.length + g.player.name.length) * 10 * 0.55 / 2;
      const overlaps = Math.abs(c[2] - me[2]) < half && Math.abs(c[3] - me[3]) < 11;
      assert.ok(!overlaps, `${n.name} at (${dx}, ${dy}) prints clear of your name`);
    }
  }
  assert.ok(checked > 0, "the townsperson's name was drawn at least once");
});

test('Smart labels keep the interaction name and spare the hero from ambient chatter', () => {
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const g = new Game(); g.start();
  g.worldLabels = 'smart';
  g.camera.resize(800, 600);
  const pc = g.player.renderCenter();
  const makeNpc = (name, dx, dy) => ({
    name, alive: true, attackable: false, def: {},
    x: pc.x / 32, y: pc.y / 32, chatTimer: 20, chatText: `Chatter from ${name}`,
    renderCenter: () => ({ x: pc.x + dx, y: pc.y + dy }),
  });
  const focused = makeNpc('Active quest giver', 40, 25);
  const covered = makeNpc('Behind hero', 0, 35);
  const left = makeNpc('Left neighbour', -220, -40);
  const right = makeNpc('Right neighbour', 220, -40);
  const extra = makeNpc('Extra neighbour', 220, 70);
  g.hover = { npc: focused };
  g.nearbyNpcs = () => [focused, covered, left, right, extra];
  const ctx = recordingCtx();
  new Renderer(g, { width: 800, height: 600 }, ctx)._drawOverheads(pc.x - 400, pc.y - 300, []);
  const text = ctx.calls.filter(([op]) => op === 'fillText');
  const interaction = text.find(([, label]) => label === focused.name);
  assert.ok(interaction?.[3] > 330, 'the current interaction name moves below the hero');
  assert.deepEqual(text.map(([, label]) => label).filter((label) => label.startsWith('Chatter from')), [left.chatText, right.chatText]);
});

test('direction signs use world nameplates and keep a distinct Wilderness warning', () => {
  // Direction signs are painted boards now (wayfindingArt.js, #1004/#1034),
  // not name pills: each board carries its destination, and the Wilderness
  // board keeps a warning of its own in a different wood.
  const boards = [];
  for (const text of ['Bukit Timah ↑', 'The Wilderness ↑']) {
    const labels = [], colours = [];
    const paint = new Proxy({
      measureText: (s) => ({ width: s.length * 6 }),
      createLinearGradient: () => ({ addColorStop: (_, colour) => colours.push(colour) }),
      fillText: (s) => labels.push(s),
    }, { get: (o, k) => o[k] ?? (() => {}) });
    const ctx = { canvas: { ownerDocument: { createElement: () => ({ getContext: () => paint }) } } };
    const obj = { x: 3, y: 3, sign: text, def: { type: 'scenery' } };
    const info = wayfindingInfo({}, obj);
    assert.ok(wayfindingSign(ctx, obj, info), text);
    assert.equal(labels.join(' '), text.replace(' ↑', ''));
    boards.push({ warning: info.warning, colours: colours.join() });
  }
  assert.deepEqual(boards.map((b) => b.warning), [false, true]);
  assert.notEqual(boards[0].colours, boards[1].colours);
});

test('desktop starts with the side panel folded to its shortcuts', () => {
  const css = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');
  assert.match(css, /@media \(pointer: fine\) and \(min-width: 541px\) and \(min-height: 501px\) \{\s*#sidepanel\.collapsed \{[^}]*grid-template-areas: "tabs"/);
  const ui = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /apply\(this\._collapse\[key\] \?\? \(key === 'panel'\)\)/);
  assert.equal(COLLAPSE_V, 3);
  assert.match(ui, /if \(c\.v !== COLLAPSE_V\) \{ delete c\.panel; c\.v = COLLAPSE_V; \}/, 'a fold saved before is cleared once');
});

test('Minimal HUD folds the menu to its tab icons instead of hiding it', () => {
  const css = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');
  assert.ok(!/#game-root\.hud-min #sidepanel:not\(:hover\) \{ opacity: 0; \}/.test(css), 'the menu no longer fades out entirely');
  assert.match(css, /@media \(pointer: fine\) \{\s*#game-root\.hud-min #sidepanel:not\(:hover, :focus-within, \.collapsed, \.panel-pinned\) \{[^}]*grid-template-areas: "tabs"/);
  assert.match(css, /#game-root\.hud-min #sidepanel:not\(:hover, :focus-within, \.collapsed, \.panel-pinned\) #panel-body \{ display: none; \}/);
});

test('item descriptions stay up: through the bag redrawing under the mouse, and a moment after it leaves', (t) => {
  assert.ok(TIP_LINGER_MS >= 500 && TIP_LINGER_MS <= 1500, 'a short linger');
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const listenerTarget = () => ({
    events: {}, addEventListener(name, fn) { this.events[name] = fn; },
  });
  for (const key of ['document', 'window']) {
    const previous = globalThis[key];
    t.after(() => {
      if (previous === undefined) delete globalThis[key];
      else globalThis[key] = previous;
    });
    globalThis[key] = listenerTarget();
  }
  const classes = new Set(['hidden']);
  const tooltip = { classList: {
    toggle() {}, contains: name => classes.has(name),
    add: name => classes.add(name), remove: name => classes.delete(name),
  } };
  const ui = Object.assign(Object.create(UI.prototype), { el: { tooltip }, moveTooltip() {} });
  function slot(label) {
    const cell = { ...listenerTarget(), dataset: {}, isConnected: true,
      closest: selector => selector === '[data-tip-host]' ? cell : null };
    ui._tip(cell, () => label);
    return cell;
  }
  const first = slot('Kaya toast × 2');
  first.events.pointermove({ pointerType: 'mouse', buttons: 0 });
  assert.equal(tooltip.innerHTML, 'Kaya toast × 2');
  assert.ok(!classes.has('hidden'));
  first.events.pointerleave();
  t.mock.timers.tick(TIP_LINGER_MS - 1);
  assert.ok(!classes.has('hidden'), 'leaving an item lingers rather than closing at once');

  first.isConnected = false;
  const fresh = slot('Kaya toast × 3');
  document.events.mousemove({ type: 'mousemove', target: fresh, buttons: 0 });
  t.mock.timers.tick(TIP_LINGER_MS);
  assert.equal(ui._tipOwner, fresh, 'the redrawn copy takes over the tip');
  assert.equal(tooltip.innerHTML, 'Kaya toast × 3');
  assert.ok(!classes.has('hidden'), 'the original timer was cancelled');
  fresh.events.pointerleave();
  t.mock.timers.tick(TIP_LINGER_MS);
  assert.ok(classes.has('hidden'), 'the tip closes after the second leave');
});

test('the collapsed log loot preview uses the header foreground colour', () => {
  const css = readFileSync(new URL('../styles/hud-information.css', import.meta.url), 'utf8');
  assert.match(css, /#chatbox\.collapsed #chat-peek:not\(:empty\) \{[^}]*color: inherit;/);
});

test('the locked ability badge explains its level and returns to the normal cooldown when unlocked', () => {
  const ability = { id: 'ultimate', name: 'Ultimate', key: 'B', unlock: 45, cd: 8 };
  const cooldown = { style: {} }, meter = { style: {} };
  const state = { hidden: true }, progress = { hidden: true, style: {} };
  const children = { '.ab-cd': cooldown, '.ab-meter': meter, '.ab-state': state, '.ab-queue-progress': progress };
  const attributes = new Map();
  const classes = new Map();
  const button = {
    classList: { toggle: (k, v) => classes.set(k, v) }, querySelector: (selector) => children[selector],
    getAttribute: (k) => attributes.get(k), setAttribute: (k, v) => attributes.set(k, v),
  };
  let unlocked = false;
  let active = false;
  const g = {
    currentAbilities: () => [ability], abilityCd: { ultimate: 6 }, abilityUnlocked: () => unlocked,
    canAffordAbility: () => true, abilityActive: () => active,
    abilityQueueCandidate: () => g.abilityCd.ultimate <= 2,
    // #1205: each skill's SP and cooldown come from its timing, and the
    // button's label names the cost.
    abilityTiming: () => ({ sp: 0, cdMs: ability.cd * 600 }), skillPoints: 100, abilityCostText: () => 'free',
  };
  const ui = Object.assign(Object.create(UI.prototype), { game: g, el: {}, _abilitySig: ability.id, _abilityBtns: { ultimate: button } });
  UI.prototype.renderAbilities.call(ui);
  assert.equal(cooldown.textContent, 'Lv 45');
  assert.equal(meter.style.transform, 'scaleY(0)');
  assert.equal(state.hidden, true);
  assert.equal(attributes.get('aria-label'), 'Ultimate (B), free, unlocks at combat level 45');
  unlocked = true;
  UI.prototype.renderAbilities.call(ui);
  assert.equal(cooldown.textContent, '3.6s');
  assert.equal(meter.style.transform, 'scaleY(0.75)');
  assert.equal(attributes.get('aria-label'), 'Ultimate (B), free');

  // The frame clock already counts the part-tick since the last update.
  g.abilityCd.ultimate = 2;
  UI.prototype.renderAbilities.call(ui);
  assert.equal(cooldown.textContent, '1.2s');
  assert.equal(state.textContent, 'Queue');
  assert.equal(classes.get('queueable'), true);
  assert.equal(attributes.get('aria-label'), 'Ultimate (B), free, press to queue');
  assert.equal(attributes.get('aria-description'), 'Cooldown remaining 1.2s');
  g.queuedAbility = { id: ability.id };
  UI.prototype.renderAbilities.call(ui);
  assert.equal(state.textContent, 'Queued');
  assert.equal(attributes.get('aria-label'), 'Ultimate (B), free, queued, press again to cancel');
  assert.equal(classes.get('queueable'), false);
  assert.equal(classes.get('queued'), true);
  assert.equal(progress.hidden, false);
  assert.equal(progress.style.animationDuration, '1200ms');

  g.queuedAbility = null;
  g.armedAbility = ability.id;
  g.abilityCd.ultimate = 0;
  UI.prototype.renderAbilities.call(ui);
  assert.equal(state.textContent, 'Armed');
  assert.equal(classes.get('queued'), false);
  assert.equal(classes.get('armed'), true);
  assert.equal(progress.hidden, true);

  g.armedAbility = null;
  active = true;
  UI.prototype.renderAbilities.call(ui);
  assert.equal(state.textContent, 'Active');
  assert.equal(classes.get('active'), true);
  active = false;
  UI.prototype.renderAbilities.call(ui);
  assert.equal(classes.get('ready'), true);
  assert.equal(state.hidden, true);
  assert.equal(cooldown.textContent, '');
  assert.equal(meter.style.transform, 'scaleY(0)');
  assert.equal(attributes.get('aria-description'), '');
});

test('locked skill-guide requirements retain the same text opacity as unlocked rows', () => {
  const css = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');
  assert.match(css, /\.sg-row\.locked \.sg-lvl \{ background: var\(--aw-locked\); \}/);
  assert.doesNotMatch(css, /\.sgx?-row\.locked[^\n{]*\{[^}]*opacity:/);
});

test("the chat log scrolling as lines arrive no longer closes an item's description", () => {
  const ui = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /if \(ev\.type === 'scroll'\) \{[\s\S]{0,300}!sc\.contains\?\.\(o\)\) return;/, 'only a scroll that moves the item closes it');
});
