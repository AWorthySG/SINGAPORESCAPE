import test from 'node:test';
import assert from 'node:assert/strict';
import { installWorldFolds } from '../src/ui/worldFolds.js';

function screen() {
  const nodes = new Map(), classes = new Set();
  const mount = {
    appendChild: b => nodes.set(b.id, b),
    querySelectorAll: () => [],
    querySelector: () => null,
  };
  for (const id of ['boss-bar-head', 'sidepanel', 'desk-effects', 'centre-hud']) nodes.set(id, mount);
  const root = {
    classList: { toggle: (key, on) => on ? classes.add(key) : classes.delete(key) },
    querySelectorAll: () => [],
    ownerDocument: {
      getElementById: id => nodes.get(id),
      createElement: () => ({
        setAttribute(key, value) { this[key] = value; },
        addEventListener(key, handler) { this[key] = handler; },
      }),
    },
  };
  installWorldFolds(root, () => {});
  return { nodes, classes };
}

test('3D HUD choices are independent and restored without saving a character', t => {
  const storage = new Map();
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, 'localStorage', prior);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value),
  } });
  const { nodes, classes } = screen();
  for (const kind of ['target', 'tray', 'menu', 'effects']) {
    const button = nodes.get('fold-' + kind);
    assert.equal(button['aria-expanded'], 'true');
    button.click();
    assert.equal(button['aria-expanded'], 'false');
    assert.ok(classes.has('folded-' + kind));
  }
  nodes.get('fold-target').click();
  assert.equal(nodes.get('fold-target')['aria-expanded'], 'true');
  assert.deepEqual([...screen().classes].sort(), ['folded-effects', 'folded-menu', 'folded-tray']);
  assert.equal(storage.size, 1);
});
