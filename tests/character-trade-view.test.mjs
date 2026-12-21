import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacterTrade, tradeAmount } from '../src/ui/characterTrade.js';

test('exact trade quantities cannot silently round, truncate or exceed the chosen stack', () => {
  for (const text of ['', '0', '-1', '3.9', '1e3', '0x10', '1,500', '9007199254740992', '501']) {
    assert.equal(tradeAmount(text, 500), 0);
  }
  assert.equal(tradeAmount('500', 500), 500);
  assert.equal(tradeAmount('2147483648', 3_000_000_000), 2_147_483_648);
});

function openView(t) {
  const original = globalThis.document;
  const node = () => ({
    children: [], classList: { toggle() {} }, style: {},
    append(child) { this.children.push(child); },
    replaceChildren() { this.children = []; },
    setAttribute() {}, remove() {}, scrollIntoView() {},
  });
  globalThis.document = { createElement: node };
  const panel = node();
  const sent = [];
  const view = createCharacterTrade(panel, msg => { sent.push(msg); return true; }, {
    inventory: { slots: [{ id: 'coins', qty: 50 }] }, bank: { items: [] },
  });
  t.after(() => {
    view.destroy();
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  });
  function find(text, root = panel) {
    if (root.textContent === text) return root;
    for (const child of root.children) {
      const item = find(text, child);
      if (item) return item;
    }
  }
  return { view, sent, find };
}

test('a changed offer requires another review, including a gift, and settlement has no controls', t => {
  const { view, sent, find } = openView(t);
  const trade = { id: 'pair', rev: 1, kind: 'character', status: 'open', peer: { name: 'Kaya' },
    expires: Date.now() + 20_000, offer: [{ source: 'bag', id: 'coins', qty: 25 }], dest: 'bank',
    theirOffer: [{ source: 'bank', id: 'bronze_sword', q: 'epic', qty: 1 }] };
  view.update(trade);
  find('Review').onclick();
  const previous = find('Confirm trade');
  assert.ok(previous);
  const gift = { ...trade, rev: 2, theirOffer: [] };
  view.update(gift);
  previous.onclick();
  assert.deepEqual(sent, []);
  assert.equal(find('Confirm gift'), undefined);
  find('Review').onclick();
  find('Confirm gift').onclick();
  assert.deepEqual(sent, [{ op: 'trade.confirm', id: 'pair', rev: 2 }]);
  view.update({ ...gift, status: 'settling' });
  assert.equal(find('Cancel trade'), undefined);
  assert.equal(find('Confirm gift'), undefined);
});
