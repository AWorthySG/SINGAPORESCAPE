// How many to make at a station (the owner's ask: a recipe always used every
// material in the pack). The station windows' "1 · 5 · 10 · All · Custom" sets
// game.makeQty for the session; a make stops after that many, "All" and
// "Do all" still make everything, and an amount past what the pack holds
// makes what it can.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { resourceLevel } from '../src/data/resourcelevels.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel } from '../src/data/xp.js';
import { COOKING, makeXp } from '../src/game/skilling.js';
import { DISHES } from '../src/data/cooking.js';
import { SMELT, SMITH } from '../src/data/smithing.js';
import { CRAFT } from '../src/data/crafting.js';
import { tradeRecipes, makeCap } from '../src/game/autoprocess.js';
import { makeLabel, makeQtyOf } from '../src/ui/makeqty.js';
import { openTradeStation, recipeDetails } from '../src/ui/stationui.js';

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
  g.npcs = [];   // nothing to interrupt the work
  return g;
}
const setLevel = (g, skill, lvl) => { g.skills.xp[skill] = xpForLevel(lvl); };
const ADJ = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
function standBy(g, obj) {
  for (const [dx, dy] of ADJ) {
    const x = obj.x + dx, y = obj.y + dy;
    if (!g.world.isBlocked(x, y) && !g.world.objectAt(x, y)) { g.player.x = g.player.tx = x; g.player.y = g.player.ty = y; return; }
  }
  throw new Error(`no room beside ${obj.objId}`);
}
function listen(g) {
  const said = [];
  const msg = g.msg.bind(g);
  g.msg = (m, c) => { said.push(m); return msg(m, c); };
  return said;
}
const station = (g, type) => g.world.objects.find((o) => o.def?.type === type);
function xpEach(g, skill, amount) {
  const xp0 = g.skills.xp[skill];
  g.skills.addXp(skill, makeXp(g, skill, amount), 'resource');
  const got = g.skills.xp[skill] - xp0;
  g.skills.xp[skill] = xp0;
  return got;
}
const oneTick = (g) => g.update(600);

// One kind of station each: how to set it up with `lots` makes' worth of
// inputs, start it, and what one make uses, gives and pays. Level 99 so no
// level-up part-way changes the XP each (or the making multiple).
const KINDS = {
  cook: (g) => {
    const raw = 'raw_sardine', c = COOKING[raw];
    return { skill: 'cooking', type: 'range', result: c.result, ins: [[raw, 1]], out: 1, xp: c.xp, perfect: Math.round(c.xp * 1.5),
      start: (obj, n) => g.startCooking(obj, raw, n) };
  },
  dish: (g) => {
    const d = DISHES.find((x) => x.level <= 20) || DISHES[0];
    return { skill: 'cooking', type: 'range', result: d.result, ins: d.inputs.map((i) => [i.id, i.qty]), out: 1, xp: d.xp,
      start: (obj, n) => g.startDish(obj, d, n) };
  },
  smelt: (g) => {
    const r = SMELT.find((x) => x.result === 'bronze_bar');
    return { skill: 'smithing', type: 'furnace', result: r.result, ins: r.inputs.map((i) => [i.id, i.qty]), out: 1, xp: r.xp, extras: true,
      start: (obj, n) => g.startSmelt(r, obj, n) };
  },
  smith: (g) => {
    if (!g.hasTool('hammer')) g.inventory.add('hammer', 1);
    const r = SMITH.find((x) => x.result === 'bronze_dagger') || SMITH.find((x) => x.level === 1 && !x.upgrade);
    return { skill: 'smithing', type: 'anvil', result: r.result, ins: [[r.bar, r.barCount]], out: r.qty || 1, xp: r.xp, extras: true,
      start: (obj, n) => g.startSmith(r, obj, n) };
  },
  craft: (g) => {
    const r = CRAFT.find((x) => !x.upgrade && x.level <= 10 && (!x.tool || g.hasTool(x.tool)));
    return { skill: 'crafting', type: 'craft', result: r.result, ins: r.inputs.map((i) => [i.id, i.qty]), out: r.qty || 1, xp: r.xp,
      start: (obj, n) => g.startCraft(r, obj, n) };
  },
  fletching: (g) => {
    const r = tradeRecipes('fletching').find((x) => !x.upgrade && x.level <= 5);
    if (r.tool && !g.hasTool(r.tool)) g.inventory.add(r.tool, 1);
    return { skill: 'fletching', type: 'fletch', result: r.result, ins: r.inputs, out: r.qty || 1, xp: r.xp,
      start: (obj, n) => g.startRecipe('fletching', r, obj, n) };
  },
  herblore: (g) => {
    const r = tradeRecipes('herblore').find((x) => !x.upgrade && x.level <= 5);
    return { skill: 'herblore', type: 'herblore', result: r.result, ins: r.inputs, out: r.qty || 1, xp: r.xp,
      start: (obj, n) => g.startRecipe('herblore', r, obj, n) };
  },
};

/** Make `ask` (a number, or undefined to use game.makeQty) with `lots` makes'
 *  worth in the pack; returns what was used, made and paid. */
function run(kind, lots, ask, qty) {
  const g = newGame();
  const k = KINDS[kind](g);
  const obj = station(g, k.type);
  assert.ok(obj, `a ${k.type} in the world`);
  standBy(g, obj);
  setLevel(g, k.skill, 99);
  if (qty !== undefined) g.makeQty = qty;
  const said = listen(g);
  for (const [id, n] of k.ins) g.inventory.add(id, n * lots);
  const per = xpEach(g, k.skill, k.xp), perfect = k.perfect ? xpEach(g, k.skill, k.perfect) : per;
  const xp0 = g.skills.xp[k.skill], had = g.inventory.count(k.result);
  const before = Object.fromEntries(k.ins.map(([id]) => [id, g.inventory.count(id)]));
  k.start(obj, ask);
  oneTick(g);
  const used = Object.fromEntries(k.ins.map(([id]) => [id, before[id] - g.inventory.count(id)]));
  return { g, k, per, perfect, said, used, made: g.inventory.count(k.result) - had, xp: g.skills.xp[k.skill] - xp0 };
}

/** Exactly `n` makes: n lots of inputs gone, n outputs (plus any free extras
 *  a hot crucible or flawless work adds), n makes' XP, one chat line saying so. */
function assertMade(r, n, label) {
  const { k } = r;
  for (const [id, q] of k.ins) assert.equal(r.used[id], q * n, `${label}: ${q * n} ${id} used`);
  if (k.extras) assert.ok(r.made >= n * k.out && r.made <= n * k.out * 3, `${label}: ${r.made} made from ${n} (extras are free)`);
  else assert.equal(r.made, n * k.out, `${label}: ${n * k.out} made`);
  assert.ok(r.xp >= n * r.per - 1e-6 && r.xp <= n * r.perfect + 1e-6, `${label}: ${r.xp} XP for ${n} makes (${r.per} each)`);
  const line = r.said.find((m) => /^You \w+ \d+ /.test(m));
  assert.ok(line, `${label}: a summary line (${r.said.join(' | ')})`);
  assert.equal(Number(line.match(/^You \w+ (\d+) /)[1]), r.made, `${label}: the line counts what was made: ${line}`);
  assert.equal(r.g.player.action, null, `${label}: the station is done`);
}

for (const kind of Object.keys(KINDS)) {
  test(`${kind}: making 1, 5 and X (7) of a recipe uses exactly that many lots`, () => {
    for (const n of [1, 5, 7]) assertMade(run(kind, 20, n), n, `${kind} x${n}`);
  });
  test(`${kind}: the remembered amount (game.makeQty) is used when none is passed, and All is unchanged`, () => {
    assertMade(run(kind, 20, undefined, 5), 5, `${kind} remembered 5`);
    assertMade(run(kind, 12, undefined, Infinity), 12, `${kind} All`);
    assertMade(run(kind, 12, undefined, undefined), 12, `${kind} untouched (All)`);
  });
  test(`${kind}: an amount past what the pack holds makes what it can`, () => {
    assertMade(run(kind, 6, 50), 6, `${kind} 50 of 6`);
  });
}

test('smelting 1 bar uses one lot of ore and says so', () => {
  const r = run('smelt', 10, 1);
  assertMade(r, 1, 'smelt 1');
  assert.ok(r.said.some((m) => /^You smelt [12] bronze bars?/.test(m)), r.said.join(' | '));
});

test('endgame smelting needs one granite per bar, including in Smelt all', () => {
  const g = newGame(), furnace = station(g, 'furnace');
  const obsidian = SMELT.find((recipe) => recipe.result === 'obsidian_bar');
  standBy(g, furnace);
  setLevel(g, 'smithing', obsidian.level);
  g.inventory.clear();
  g.inventory.add('obsidian_shard', 2);
  g.inventory.add('coal', 20);
  g.inventory.add('fine_ash', 1);
  g.inventory.add('limestone', 1);
  g.startSmelt(obsidian, furnace, Infinity);
  oneTick(g);
  assert.equal(g.inventory.count('obsidian_bar'), 0);

  g.inventory.add('granite', 1);
  g.startAll('smelt', furnace);
  oneTick(g);
  assert.ok(g.inventory.count('obsidian_bar') >= 1);
  assert.equal(g.inventory.count('obsidian_shard'), 1);
  assert.equal(g.inventory.count('granite'), 0);
  assert.equal(g.inventory.count('limestone'), 1);
  assert.equal(g.inventory.count('fine_ash'), 1);
  assert.equal(g.inventory.count('coal'), 20);
});

test('"Do all" ignores the amount: it still makes everything at the station', () => {
  const g = newGame();
  const range = station(g, 'range');
  standBy(g, range);
  setLevel(g, 'cooking', 99);
  g.makeQty = 1;
  g.inventory.add('raw_anchovy', 30); g.inventory.add('raw_sardine', 8);
  assert.ok(g.startAll('cook', range));
  oneTick(g);
  assert.equal(g.inventory.count('raw_anchovy') + g.inventory.count('raw_sardine'), 0, 'every fish cooked');
  assert.equal(g.inventory.count('anchovy'), 30);

  const g2 = newGame();
  const furnace = station(g2, 'furnace');
  standBy(g2, furnace);
  setLevel(g2, 'smithing', 99);
  g2.makeQty = 1;
  const bronze = SMELT.find((x) => x.result === 'bronze_bar');
  for (const i of bronze.inputs) g2.inventory.add(i.id, i.qty * 9);
  assert.ok(g2.startAll('smelt', furnace));
  oneTick(g2);
  for (const i of bronze.inputs) assert.equal(g2.inventory.count(i.id), 0, `"Smelt all": all the ${i.id} smelted`);
});

test('the window helpers: how many you can make, and the button label', () => {
  const g = newGame();
  const smith = SMITH.find((x) => x.result === 'bronze_dagger');
  g.inventory.add(smith.bar, smith.barCount * 37);
  const max = recipeDetails(g, 'smithing', 'smith', smith).batches;
  assert.equal(max, 37);
  assert.equal(makeQtyOf(g), Infinity, 'All until you choose');
  assert.equal(makeLabel(g, max), 'Make 37 batches');
  g.makeQty = 5;
  assert.equal(makeLabel(g, max), 'Make 5 batches');
  assert.equal(makeLabel(g, 3), 'Make 3 batches', 'the button shows the amount allowed by the pack');
  assert.equal(makeLabel(g, 1), 'Make 1 batch');
  assert.equal(makeLabel(g, 0), 'Unavailable');
  g.inventory.add('raw_sardine', 4);
  assert.equal(recipeDetails(g, 'cooking', 'cook', 'raw_sardine').batches, 4);
  const fl = tradeRecipes('fletching').find((x) => !x.upgrade && x.level <= 5);
  for (const [id, n] of fl.inputs) g.inventory.add(id, n * 3);
  assert.equal(recipeDetails(g, 'fletching', 'recipe', fl).batches, 3);
  assert.equal(makeCap({}), 100000, 'no limit: all (with the runaway guard)');
  assert.equal(makeCap({ limit: 5 }), 5);
});

test('station requirements report yield, missing materials, tool and skill independently', () => {
  const g = newGame();
  const recipe = tradeRecipes('fletching').find((r) => r.result === 'arrow_shaft');
  const pack = { counts: new Map(), count(id) { return this.counts.get(id) || 0; } };
  g.inventory = pack;
  g.hasTool = () => false;
  let details = recipeDetails(g, 'fletching', 'recipe', recipe);
  assert.equal(details.yield, recipe.qty);
  assert.equal(details.batches, 0);
  assert.equal(details.ready, false);
  assert.equal(details.tool.ready, false);
  assert.deepEqual(details.inputs, recipe.inputs.map(([id, qty]) => ({ id, qty, available: 0 })));
  g.hasTool = () => true;
  for (const [id, qty] of recipe.inputs) pack.counts.set(id, qty * 3);
  setLevel(g, 'fletching', recipe.level);
  details = recipeDetails(g, 'fletching', 'recipe', recipe);
  assert.equal(details.ready, true);
  assert.equal(details.batches, 3);
});

test('Pottery item sources return to the same recipe cards, focus and settings', (t) => {
  const g = newGame();
  setLevel(g, 'pottery', resourceLevel(55));   // (tiers on the 30,000-level life skill scale)
  setLevel(g, 'mining', resourceLevel(50));
  g.inventory.add('kaolin', 10);
  g.inventory.add('coal', 5);
  const element = (tag) => ({
    tag, dataset: {}, attrs: {}, children: [], handlers: {}, classList: { toggle() {} },
    get childNodes() { return this.children; },
    get isConnected() { return this.parentNode?.isConnected ?? !!this.connected; },
    append(...nodes) { for (const node of nodes) { node.parentNode = this; this.children.push(node); } },
    replaceChildren(...nodes) {
      for (const child of this.children) child.parentNode = null;
      this.children = []; this.scrollTop = 0; this.append(...nodes);
    },
    querySelector(selector) {
      if (selector !== 'h4' && selector !== 'input') return null;
      const node = element(selector); this.append(node); return node;
    },
    querySelectorAll(selector) {
      const rows = this.children.flatMap((child) => [child, ...child.querySelectorAll(selector)]);
      return selector === '[data-recipe-item], .recipe-pin'
        ? [...new Set(rows)].filter((node) => node.dataset.recipeItem || node.className === 'recipe-pin')
        : [];
    },
    contains(node) { return node === this || this.children.some((child) => child.contains(node)); },
    closest() { return null; },   // (no field-recipe list round these cards)
    addEventListener(type, fn) { this.handlers[type] = fn; },
    setAttribute(name, value) { this.attrs[name] = value; },
    focus() { this.focused = true; },
  });
  const find = (node, match) => match(node) ? node : node.children.map((child) => find(child, match)).find(Boolean);
  const click = (node, target = node) => node.handlers.click({ target, stopPropagation() {} });
  const previous = globalThis.document;
  globalThis.document = { createElement: element };
  t.after(() => { if (previous === undefined) delete globalThis.document; else globalThis.document = previous; });

  const body = element('div');
  body.ownerDocument = globalThis.document;
  body.connected = true;
  const ui = { game: g, el: { modalBody: body, modalTitle: {} } };
  let returnTask;
  ui.setSourceReturn = (task) => { returnTask = task; };
  ui.openModal = (title, render) => { ui.modal = { title, render }; ui.el.modalTitle.textContent = title; render(body); };
  ui.closeModal = () => { ui.modal = null; body.replaceChildren(); };
  ui.setModalBack = (back, backLabel) => { Object.assign(ui.modal, { back, backLabel }); };
  const pressSourceAction = (dataset) => {
    const [panel] = body.children;
    const button = element('button');
    button.dataset = dataset;
    button.closest = () => button;
    panel.append(button);
    click(panel, button);
  };
  openTradeStation(ui, 'pottery');
  const modal = ui.modal;
  const [recipes] = body.children;
  const filter = find(recipes, (node) => node.textContent === 'Ready only');
  click(filter);
  click(find(recipes, (node) => node.tag === 'button' && node.textContent === '10'));
  body.scrollTop = 300;

  const kaolin = find(recipes, (node) => node.dataset.recipeItem === 'kaolin');
  const product = find(recipes, (node) => node.dataset.recipeItem === 'porcelain_tea_cup');
  assert.equal(kaolin.attrs['aria-label'], 'Where to get Kaolin');
  const card = product.parentNode.parentNode.parentNode.parentNode;
  kaolin.closest = (selector) => selector === '[data-recipe-key]' ? card : null;
  assert.equal(find(card, (node) => node.className === 'recipe-status ready').textContent, 'Ready to make');
  assert.equal(find(card, (node) => node.className === 'recipe-make').textContent, 'Fire 5 batches');
  const details = find(card, (node) => node.tag === 'details');
  assert.equal(details.children[0].textContent, 'Materials and XP');
  assert.ok(!details.open);
  details.open = true;
  assert.equal(find(kaolin.parentNode.parentNode, (node) => node.tag === 'dd').textContent, '10 / 2');
  assert.equal(find(card, (node) => node.textContent === `Pottery ${resourceLevel(55)}`).parentNode.className, 'recipe-meta');
  click(kaolin);
  const [source] = body.children;
  assert.equal(ui.modal, modal, 'item sources open in the station window');
  assert.match(source.innerHTML, /Kaolin seam/);
  assert.match(source.innerHTML, /data-go="kaolin_seam"/);
  assert.equal(ui.modal.backLabel, 'Pottery');

  ui.modal.back();
  assert.equal(body.children[0], recipes);
  assert.equal(details.open, true);
  assert.equal(ui.modal.kind, 'pottery');
  assert.equal(body.scrollTop, 300);
  assert.equal(kaolin.focused, true);
  assert.equal(filter.attrs['aria-pressed'], 'true');
  assert.equal(g.makeQty, 10);

  click(product);
  assert.match(body.children[0].innerHTML, /Porcelain tea cup/);
  assert.match(body.children[0].innerHTML, /<h4>Made<\/h4>/);
  ui.modal.back();
  click(kaolin);
  let destination;
  g.goToNearest = (ids) => { destination = ids; return true; };
  pressSourceAction({ go: 'kaolin_seam' });
  assert.deepEqual(destination, ['kaolin_seam']);
  assert.equal(returnTask?.label, 'Return to recipe');
  assert.equal(ui.modal, null);
  g.makeQty = 1;
  let reopened = false;
  returnTask.resume(() => { reopened = true; }, () => true);
  assert.equal(reopened, true);
  assert.equal(ui.modal.kind, 'pottery');
  assert.equal(g.makeQty, 10);
  assert.equal(body.scrollTop, 300);
  assert.equal(find(body, (node) => node.dataset.recipeItem === 'kaolin').focused, true);
  assert.equal(find(body, (node) => node.textContent === 'Ready only').attrs['aria-pressed'], 'true');
});
