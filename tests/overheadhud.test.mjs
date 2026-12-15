// The touch HUD's boxes (overheadhud.js) keep name plates and health bars off
// the HUD. A notice card or a fight's skill buttons coming and going makes it
// look the HUD up again; it then starts watching only what is new and stops
// watching only what has gone, instead of watching all forty or so afresh
// (which also made the size watcher report every one of them again).
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { installOverheadHud } from '../src/ui/overheadhud.js';

const saved = {};
for (const k of ['document', 'window', 'ResizeObserver', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle']) saved[k] = globalThis[k];
afterEach(() => { for (const [k, v] of Object.entries(saved)) { if (v === undefined) delete globalThis[k]; else globalThis[k] = v; } });

function fake(id = '') {
  return {
    id, parentElement: null,
    classList: { contains: () => false },
    closest: () => null,
    getAttribute: () => null,
    addEventListener() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }),
  };
}

test('the touch HUD watcher watches only what is new when the HUD\'s pieces come and go', () => {
  const sized = { observed: [], unobserved: [], disconnects: 0 };
  const mutations = { observed: [], callback: null };
  globalThis.ResizeObserver = class {
    observe(el) { sized.observed.push(el); }
    unobserve(el) { sized.unobserved.push(el); }
    disconnect() { sized.disconnects++; }
  };
  globalThis.MutationObserver = class {
    constructor(f) { mutations.callback = f; }
    observe(el) { mutations.observed.push(el); }
    disconnect() {}
  };
  const frames = [];
  globalThis.requestAnimationFrame = (f) => frames.push(f);
  globalThis.getComputedStyle = () => ({ visibility: 'visible', opacity: '1' });
  globalThis.window = { addEventListener() {} };

  const root = fake('game-root'), canvas = fake('game-canvas');
  const hp = fake('hp-bar'), lane = fake('notice-lane'), centre = fake('centre-hud');
  const cardA = fake(), cardB = fake();
  let cards = [cardA];
  root.querySelectorAll = (sel) => (sel.startsWith('#hp-bar') ? [hp, ...cards] : [centre, lane]);
  // (No root element: the boxes are measured on the next frame, not after layout.)
  globalThis.document = { getElementById: (id) => ({ 'game-root': root, 'game-canvas': canvas })[id] || null, body: fake(), documentElement: undefined };
  const ticks = [];
  const ui = { _touchLayout: { matches: true, addEventListener() {} }, game: { bus: { on: (e, f) => { if (e === 'tick') ticks.push(f); } } } };

  installOverheadHud(ui);
  const first = new Set(sized.observed);
  for (const el of [root, centre, lane, hp, cardA, globalThis.document.body]) assert.ok(first.has(el), `${el.id || 'a card'} is watched`);
  frames.splice(0).forEach((f) => f());
  assert.deepEqual(ui.game.overheadHud, [], 'measured (nothing on screen here)');

  // A notice card goes and another comes: the lane's children change.
  cards = [cardB];
  sized.observed.length = 0;
  mutations.observed.length = 0;
  mutations.callback([{ type: 'childList', target: lane }]);
  ticks.forEach((f) => f());
  assert.deepEqual(sized.observed, [cardB], 'only the new card starts being watched');
  assert.deepEqual(sized.unobserved, [cardA], 'only the card that went stops');
  assert.equal(sized.disconnects, 0, 'nothing else is dropped and watched again');
  assert.deepEqual(mutations.observed, [], 'a card without an id has no attributes to watch');
  frames.splice(0).forEach((f) => f());
  assert.deepEqual(ui.game.overheadHud, []);
});
