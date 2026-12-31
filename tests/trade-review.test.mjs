import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshGame } from '../tools/balance/common.mjs';
import { UI } from '../src/ui/ui.js';
import { depositJourneyItem, journeyDeposit, chooseTradeAmount, openSaleReview, reviewSale, tradeFilter } from '../src/ui/tradeui.js';

function shopGame() {
  const game = freshGame('archer');
  game.inventory.clear();
  return game;
}

test('the guided deposit moves one plain item once, never a tool or a replacement for a stale choice', () => {
  const game = shopGame();
  game.inventory.add('bronze_sword', 1, 'epic');
  game.inventory.add('coins', 12);
  game.inventory.add('logs', 4);
  const before = game.bank.count('logs');
  game.firstJourney = { phase: 'bank', route: 'gather', baseline: 0 };
  assert.equal(journeyDeposit(game), 'logs');
  game.bankKeep = new Set(['logs']);
  assert.equal(depositJourneyItem(game, 'logs'), false);
  assert.equal(journeyDeposit(game), 'coins');
  assert.equal(game.inventory.count('coins'), 12);
  game.bankKeep.clear();
  assert.equal(depositJourneyItem(game, 'bronze_sword'), false);
  assert.equal(depositJourneyItem(game, 'logs'), true);
  assert.equal(depositJourneyItem(game, 'logs'), false);
  assert.equal(game.bank.count('logs'), before + 1);
  assert.equal(game.inventory.count('logs'), 3);
  assert.equal(game.inventory.countQ('bronze_sword', 'epic'), 1);
  assert.equal(game.firstJourney.phase, 'explore');
});

test('a first combat deposit can use bones, with no automatic choice of equipment or food', () => {
  const game = shopGame();
  game.firstJourney = { phase: 'bank', route: 'combat', baseline: 0 };
  game.inventory.add('kaya_toast', 2);
  assert.equal(journeyDeposit(game), null);
  game.inventory.add('bones', 1);
  assert.equal(journeyDeposit(game), 'bones');
  assert.ok(depositJourneyItem(game, 'bones'));
  assert.equal(game.inventory.count('kaya_toast'), 2);
  assert.equal(journeyDeposit(game), null);
});

test('sales, bank searches and shop searches distinguish copies by quality', () => {
  const game = shopGame();
  const bag = game.inventory;
  bag.add('coins', 100);
  bag.add('bronze_sword', 3);
  bag.add('bronze_sword', 2, 'fine');
  bag.add('bronze_sword', 1, 'mythic');
  const rows = game.saleStacks('general');
  assert.deepEqual(rows.map(({ q, qty }) => [q, qty]), [[null, 3], ['fine', 2], ['mythic', 1]]);
  assert.deepEqual(rows.filter(tradeFilter('sword  MYTHIC')), [rows[2]]);
  assert.deepEqual(rows.filter(tradeFilter('   ')), rows);
  assert.deepEqual(rows.filter(tradeFilter('fine bronze')), [rows[1]]);
  assert.equal(game.sellItem('general', 'bronze_sword', 99), 3 * rows[0].price);
  assert.equal(game.sellItem('general', 'bronze_sword', 1), 0);
  assert.equal(bag.countQ('bronze_sword', 'fine'), 2);
  assert.equal(game.sellItem('general', 'bronze_sword', 99, false, 'mythic'), rows[2].price);
  assert.equal(bag.countQ('bronze_sword', 'mythic'), 0);
  assert.equal(bag.countQ('bronze_sword', 'fine'), 2);
  assert.equal(bag.count('coins'), 100 + 3 * rows[0].price + rows[2].price);
});

test('a partial sale creates a new coin stack even when every starting slot is occupied', () => {
  const game = shopGame();
  const bag = game.inventory;
  bag.slots.fill(null);
  bag.slots = bag.slots.map(() => ({ id: 'logs', qty: 2 }));
  const count = bag.count('logs');
  const price = game.shopUnitPrice('general', 'logs', 'sell');
  assert.equal(game.sellItem('general', 'logs', 1), price);
  assert.equal(bag.count('coins'), price);
  assert.equal(bag.count('logs'), count - 1);
});

test('bulk sales require exact approved stacks, with no partial sale on a stale review', () => {
  const game = shopGame();
  const bag = game.inventory;
  bag.add('bronze_sword', 2);
  bag.add('bronze_sword', 3, 'mythic');
  bag.add('iron_dagger', 1);
  const [plain, rare, dagger] = game.saleStacks('general');
  assert.equal(game.sellUnrelated('general', [plain, { ...dagger, price: dagger.price + 1 }]), 0);
  assert.equal(game.sellUnrelated('general', [plain, plain]), 0);
  bag.remove('iron_dagger');
  assert.equal(game.sellUnrelated('general', [plain, dagger]), 0);
  assert.equal(bag.count('coins'), 0);
  assert.equal(bag.countQ(plain.id, null), 2);
  assert.equal(game.sellUnrelated('general'), plain.price * 2);
  assert.equal(bag.countQ(rare.id, rare.q), 3);
  bag.add(rare.id, 1, rare.q);
  assert.equal(game.sellUnrelated('general', [rare]), rare.price * 3);
  assert.equal(bag.countQ(rare.id, rare.q), 1, 'a new pickup was not included in the review');
});

function withDocument(mock, run) {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = mock;
  try { run(); }
  finally {
    if (old) Object.defineProperty(globalThis, 'document', old);
    else delete globalThis.document;
  }
}

test('sale review excludes quality and kept copies until individually ticked, and reports the proceeds', () => {
  const game = shopGame();
  const bag = game.inventory;
  bag.add('bronze_sword', 2);
  bag.add('bronze_sword', 1, 'mythic');
  bag.add('iron_dagger', 1);
  game.bankKeep = new Set(['iron_dagger']);
  const rows = game.saleStacks('general');
  assert.equal(reviewSale(game, { id: 'logs', qty: 1 }), false);
  assert.equal(reviewSale(game, { id: 'logs', qty: 2 }), true);
  assert.ok(rows.every((row) => reviewSale(game, row)));
  const createElement = () => ({
    children: [], setAttribute() {},
    append(...nodes) { this.children.push(...nodes); },
    replaceChildren(...nodes) { this.children = nodes; },
    contains(node) { return this.children.includes(node); },
  });
  const body = createElement();
  const ui = {
    el: { modalBody: body }, game,
    modal: { title: 'Shop', render() {} },
    rememberModal() {
      const previous = this.modal;
      return () => { this.modal = previous; body.replaceChildren(); };
    },
    openModal(title, render) { this.modal = { title, render }; render(body); },
  };
  withDocument({ createElement }, () => {
    openSaleReview(ui, 'general', rows, null, true);
    const [, list, footer] = body.children[0].children;
    const [total, cancel, confirm] = footer.children;
    const checks = list.children.map((label) => label.children[0]);
    assert.deepEqual(checks.map((el) => el.checked), [true, false, false]);
    assert.equal(total.textContent, `2 items · ${rows[0].price * 2} coins`);
    cancel.onclick();
    assert.equal(bag.count('coins'), 0);
    confirm.onclick();
    assert.equal(bag.count('coins'), 0, 'the closed review cannot be reused');
    openSaleReview(ui, 'general', [rows[1]], null);
    const [, single, actions] = body.children[0].children;
    const checkbox = single.children[0].children[0];
    const [proceeds, , sell] = actions.children;
    assert.equal(sell.disabled, true);
    checkbox.checked = true;
    checkbox.onchange();
    assert.equal(proceeds.textContent, `1 item · ${rows[1].price} coins`);
    sell.onclick();
    assert.equal(bag.countQ('bronze_sword', null), 2);
    assert.equal(bag.countQ('bronze_sword', 'mythic'), 0);
    assert.equal(bag.count('coins'), rows[1].price);
  });
});

test('trade shortcuts choose a quantity on the focused row, block held Enter and leave shrine keys alone', () => {
  const listeners = {}, actions = [];
  const root = { contains: (node) => node === target };
  const target = {
    tagName: 'BUTTON', matches: (s) => s === '.trade-item:enabled',
    closest: () => ({ querySelector: (selector) => ({ click: () => actions.push(selector) }) }),
  };
  const ui = { el: {}, modal: { kind: 'shop', shopShortcut: (key, node) => chooseTradeAmount(root, key, node) } };
  const doc = {
    addEventListener(type, run) { listeners[type] = run; },
    elementFromPoint: () => ({ closest: () => ({ _hot: (n) => actions.push(n) }) }),
  };
  const press = (key, repeat = false) => {
    let prevented = false;
    listeners.keydown({ key, target, repeat, preventDefault() { prevented = true; }, stopImmediatePropagation() {} });
    return prevented;
  };
  withDocument(doc, () => {
    UI.prototype._initWindowHotkeys.call(ui);
    listeners.mousemove({ clientX: 10, clientY: 10 });
    assert.equal(press('a'), true);
    assert.equal(press('x', true), false);
    assert.equal(press('Enter'), false, 'the native button handles an intentional Enter');
    assert.deepEqual(actions, ['[aria-keyshortcuts="A"]']);
    for (const kind of ['bank', 'shop', 'sale-review']) {
      ui.modal.kind = kind;
      assert.equal(press('Enter', true), true);
    }
    ui.modal.kind = 'shrine';
    assert.equal(press('x'), true);
    assert.deepEqual(actions, ['[aria-keyshortcuts="A"]', 10]);
  });
});
