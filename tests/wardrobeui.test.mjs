import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openWardrobe } from '../src/ui/wardrobeui.js';

test('the wardrobe defaults to equipped gear, while class and item looks are explicit overrides', (t) => {
  const node = () => ({ children: [], options: [],
    setAttribute() {}, getContext() { return null; },
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
    add(option) { this.options.push(option); },
  });
  t.mock.method(globalThis, 'setTimeout', () => { throw Error('No artwork loads without a canvas context'); });
  const original = { document: globalThis.document, Option: globalThis.Option };
  globalThis.document = { createElement: node };
  globalThis.Option = class { constructor(text, value) { this.text = text; this.value = value; } };
  t.after(() => {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });

  const slots = { head: 'iron_helm', cape: 'batik_cape' };
  const game = {
    equipment: { slots }, inventory: { slots: [{ id: 'bronze_helm' }] }, bank: { items: [] },
    appearance: { head: 'equipped' }, saveSoon: false,
  };
  const body = node();
  const ui = { game, modal: {}, openModal(_title, fill) { fill(body); } };
  openWardrobe(ui);
  const [, choices] = body.children[0].children;
  const [[head], [cape]] = choices.children.map((row) => row.children);
  assert.equal(ui.modal.kind, 'wardrobe');
  assert.deepEqual(head.options.slice(0, 2).map(({ text, value }) => [value, text]), [
    ['', 'Show equipped gear'], ['class', 'Class look'],
  ]);
  assert.equal(head.value, '', 'a legacy equipped preference selects the default');
  assert.equal(cape.value, '', 'a new cape preference also defaults to equipped');
  assert.ok(head.options.some(({ value }) => value === 'bronze_helm'));

  head.value = 'class';
  head.onchange();
  assert.equal(game.appearance.head, 'class');
  assert.equal(game.saveSoon, true);
  head.value = 'bronze_helm';
  head.onchange();
  assert.equal(game.appearance.head, 'bronze_helm');
  head.value = '';
  head.onchange();
  assert.equal(game.appearance.head, undefined);
  assert.deepEqual(slots, { head: 'iron_helm', cape: 'batik_cape' });
});
