import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openCustomPurchase, purchaseQuote } from '../src/ui/purchaseui.js';

test('an exact order rejects fractions, exponents, unsafe numbers and amounts above the current limit', () => {
  const offer = { price: 13, available: () => 3500 };
  for (const raw of ['', '-5', '1.25', '1e2', '1,000', '0', '3501', 'Infinity', 'foo', '0xA']) {
    assert.equal(purchaseQuote(offer, raw).ok, false, raw);
  }
  assert.equal(purchaseQuote(offer, '3127').cost, 40651);
  assert.equal(purchaseQuote(offer, '3500').ok, true);
  const rich = { price: 1, available: () => Infinity };
  assert.equal(purchaseQuote({ ...rich, price: 3 }, String(Number.MAX_SAFE_INTEGER)).ok, false);
  assert.equal(purchaseQuote({ ...rich, bundle: 5000 }, String(Number.MAX_SAFE_INTEGER)).ok, false);
});

function open(t) {
  const elements = new Map();
  const field = (key) => {
    if (!elements.has(key)) elements.set(key, {
      value: '', classList: { toggle() {} }, focus() {}, select() {}, setAttribute() {}, querySelector: field,
    });
    return elements.get(key);
  };
  const form = field('form'), body = { scrollTop: 77, replaceChildren() {} };
  const doc = globalThis.document;
  t.after(() => { if (doc === undefined) delete globalThis.document; else globalThis.document = doc; });
  globalThis.document = { createElement: () => form };
  const shop = { title: 'Store', render() {} };
  const ui = {
    modal: shop, el: { modalBody: body },
    rememberModal: () => () => { ui.modal = shop; },
    openModal(title, render, options) { this.modal = { title, ...options }; render(body); },
  };
  const orders = [];
  const state = { price: 7, limit: 45 };
  openCustomPurchase(ui, null, {
    name: 'Rice', bundle: 5, currency: 'tokens', price: () => state.price,
    available: () => state.limit, buy: (n) => orders.push(n),
  });
  return {
    ui, shop, field, orders, state,
    enter(value) { field('input').value = value; field('input').oninput(); },
    submit() { form.onsubmit({ preventDefault() {} }); },
  };
}

test('custom purchase shows batch yield and price, rechecks funds and only confirms once', (t) => {
  const { field, ui, shop, state, orders, enter, submit } = open(t);
  assert.ok(field('.purchase-buy').disabled);
  enter('13');
  assert.equal(field('strong').textContent, '65 × Rice · 91 tokens');
  assert.deepEqual(orders, []);
  state.limit = 11;
  submit();
  assert.deepEqual(orders, []);
  field('.purchase-max').onclick();
  assert.equal(field('input').value, '11');
  state.price = 8;
  submit();
  assert.deepEqual(orders, []);
  assert.equal(field('strong').textContent, '55 × Rice · 88 tokens');
  submit();
  submit();
  assert.deepEqual(orders, [11]);
  assert.equal(ui.modal, shop);
});

test('cancelling a custom order restores the shop without placing it', (t) => {
  const { field, enter, ui, shop, orders, submit } = open(t);
  enter('17');
  field('.purchase-cancel').onclick();
  assert.equal(ui.modal, shop);
  submit();
  assert.deepEqual(orders, []);
});
