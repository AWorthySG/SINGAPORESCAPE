// The HUD's tick redraws write to the page only when a value changes
// (src/ui/uifx.js): a same-value write still restyles the HUD in the browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setHidden, setAttr, setStyle } from '../src/ui/uifx.js';
import { nextTip, markTipSeen } from '../src/ui/tips.js';
import { Game } from '../src/game/game.js';

/** A stand-in element that counts every write. */
function fakeEl() {
  const writes = [];
  const attrs = {};
  const style = new Proxy({}, { set(t, k, v) { writes.push(`style.${String(k)}`); t[k] = String(v); return true; } });
  const el = {
    writes, style,
    _hidden: false,
    get hidden() { return this._hidden; },
    set hidden(v) { writes.push('hidden'); this._hidden = v; },
    getAttribute(n) { return n in attrs ? attrs[n] : null; },
    setAttribute(n, v) { writes.push(`attr.${n}`); attrs[n] = String(v); },
  };
  return el;
}

test('setHidden, setAttr and setStyle write only when the value is new', () => {
  const el = fakeEl();
  for (let i = 0; i < 5; i++) { setHidden(el, true); setAttr(el, 'aria-pressed', 'false'); setStyle(el, 'width', '40%'); }
  assert.deepEqual(el.writes, ['hidden', 'attr.aria-pressed', 'style.width']);
  setHidden(el, false); setAttr(el, 'aria-pressed', true); setStyle(el, 'width', '41%');
  setHidden(el, 0); setAttr(el, 'aria-pressed', 'true'); setStyle(el, 'width', '41%');
  assert.equal(el.writes.length, 6);
  assert.equal(el.hidden, false);
  assert.equal(el.getAttribute('aria-pressed'), 'true');
  // Headless (no element): nothing happens, nothing throws.
  setHidden(null, true); setAttr(undefined, 'x', 1); setStyle(null, 'width', '1px');
});

test('the champion tip looks only at the crowd near you, and still finds one', () => {
  const g = new Game(); g.start();
  for (const id of ['move', 'calm', 'dodge']) markTipSeen(g, id);
  g.tickCount = 10;
  const p = g.player;
  const champ = g.npcs.find((n) => n.alive && n.attackable && !n.def.boss);
  champ.champion = true; champ.x = Math.round(p.x) + 3; champ.y = Math.round(p.y);
  g.cine.title = null; g.cine.intro = null;   // (no region title card in the way)
  // It asks the game for the crowd near you rather than reading every monster.
  let near = 0;
  const nearby = g.nearbyNpcs.bind(g);
  g.nearbyNpcs = () => { near++; return nearby(); };
  assert.equal(nextTip(g), 'champion');
  assert.ok(near > 0);
  champ.x += 30;
  g.tickCount++;
  assert.notEqual(nextTip(g), 'champion', 'one far away does not count');
});
