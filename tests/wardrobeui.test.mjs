import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Equipment } from '../src/game/equipment.js';
import { openWardrobe } from '../src/ui/wardrobeui.js';

test('the character preview names the actual weapons and offers no cosmetic changes', (t) => {
  const node = (tag) => ({ tag, children: [], attrs: {}, dataset: {}, isConnected: true,
    setAttribute(key, value) { this.attrs[key] = value; }, getContext() { return null; },
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
  });
  t.mock.method(globalThis, 'setTimeout', () => { throw Error('No artwork loads without a canvas context'); });
  const original = globalThis.document;
  globalThis.document = { createElement: node };
  t.after(() => {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  });

  const equipment = new Equipment();
  equipment.set('head', 'aworthy_full_helm');
  equipment.set('weapon', 'bronze_dagger');
  equipment.set('shield', 'iron_dagger');
  const appearance = { head: 'equipped', weapon: 'aworthy_dagger', dye: 'pandan' };
  // (The preview draws the fighting stance too, from combatMode().)
  const game = { jobClass: 'rogue', equipment, appearance, saveSoon: false, combatMode: () => 'melee' };
  const body = node('div');
  const ui = { game, modal: {}, openModal(title, fill) { assert.equal(title, 'Character preview'); fill(body); } };
  openWardrobe(ui);
  assert.equal(ui.modal.kind, 'wardrobe');
  const [wrap] = body.children;
  const [canvas] = wrap.children;
  assert.deepEqual(wrap.children.map((child) => child.tag), ['canvas']);
  assert.equal(canvas.attrs.role, 'img');
  assert.equal(canvas.attrs['aria-label'], 'Rogue wielding Bronze dagger and Iron dagger');
  equipment.clearSlot('weapon');
  openWardrobe(ui);
  assert.equal(body.children[0].children[0].attrs['aria-label'], 'Rogue wielding Iron dagger');
  assert.equal(game.appearance, appearance);
  assert.equal(game.saveSoon, false);
  assert.equal(equipment.get('head'), 'aworthy_full_helm');
});
