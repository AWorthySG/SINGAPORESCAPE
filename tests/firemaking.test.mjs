// Firemaking: started from the Skills menu (best logs first) or a log in the bag,
// and it always catches, even when tapped mid-step or beside another fire.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { clearSave } from '../src/game/save.js';
import { startLifeSkill } from '../src/game/quickbar.js';
import { fireStartHTML } from '../src/ui/skillguideui.js';
import { UI } from '../src/ui/ui.js';

function fakeStorage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }
function game() {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];
  return g;
}
const fires = (g) => g.world.objects.filter((o) => o.def?.type === 'fire').length;

test('"Light a fire" burns every log, best kind first, moving on when one runs out', () => {
  const g = game();
  g.inventory.add('logs', 3); g.inventory.add('oak_logs', 2);
  g.skills.xp.firemaking = xpForLevel(resourceLevel(15) - 1);
  assert.deepEqual(g.burnableLogs(), ['logs']);
  g.skills.xp.firemaking = xpForLevel(resourceLevel(15));
  assert.deepEqual(g.burnableLogs(), ['oak_logs', 'logs']);
  assert.equal(g.burnableLogs()[0], 'oak_logs', 'oak first');
  const f0 = fires(g);
  assert.ok(g.startFiremaking());
  for (let i = 0; i < 60 && (g.inventory.count('logs') || g.inventory.count('oak_logs')); i++) g.update(600);
  assert.equal(g.inventory.count('oak_logs'), 0); assert.equal(g.inventory.count('logs'), 0, 'went on to the plain logs');
  assert.equal(fires(g) - f0, 1, 'all of them on one bonfire (bonfire.js)');
});

test('the Firemaking shortcut offers 100 logs and burns that many across log types', (t) => {
  const g = game();
  g.skills.xp.firemaking = xpForLevel(resourceLevel(15));
  g.inventory.add('oak_logs', 40);
  g.inventory.add('logs', 59);

  const previousDocument = globalThis.document;
  globalThis.document = { createElement: () => ({
    children: [], appendChild(child) { this.children.push(child); },
    addEventListener(type, listener) { if (type === 'click') this.click = listener; },
  }) };
  t.after(() => { globalThis.document = previousDocument; });
  let buttons;
  const ui = {
    game: g, askFireLogs: UI.prototype.askFireLogs, closeModal() {},
    openModal(title, render) {
      assert.equal(title, 'Light a fire');
      render({ appendChild: (row) => { buttons = row.children; } });
    },
  };
  const choices = () => {
    assert.ok(startLifeSkill(g, 'firemaking', ui));
    return buttons.map((button) => button.textContent);
  };
  assert.deepEqual(choices(), ['1', '5', '10', '25', 'All 99']);
  g.inventory.add('logs', 1);
  assert.deepEqual(choices(), ['1', '5', '10', '25', '100']);
  g.inventory.add('logs', 30);
  assert.deepEqual(choices(), ['1', '5', '10', '25', '100', 'All 130']);

  buttons.find((button) => button.textContent === '100').click();
  for (let i = 0; i < 20 && g.player.action; i++) g.update(600);
  assert.equal(g.inventory.count('oak_logs'), 0, 'higher-tier logs burn first');
  assert.equal(g.inventory.count('logs'), 30, 'the other logs stay in the bag');
  const fires = g.world.objects.filter((obj) => obj.def?.type === 'fire');
  assert.equal(fires.length, 1);
  assert.equal(fires[0].logs, 100);
});

test('a fire lights even when tapped mid-step, or while standing on another fire', () => {
  const g = game();
  g.inventory.add('logs', 2);
  // Mid-step: the walk carries the player one tile on before it stops.
  const p = g.player;
  p.setPath([{ x: p.x + 1, y: p.y }], true);
  g.update(100);
  const f0 = fires(g);
  g.startFiremaking('logs', 1);   // one log on this fire (the bag asks how many: ui.js askFireLogs)
  for (let i = 0; i < 20 && g.inventory.count('logs') === 2; i++) g.update(600);
  assert.equal(g.inventory.count('logs'), 1, 'the first log caught');
  assert.equal(fires(g), f0 + 1);
  // Standing on that fire's tile now? Lighting again piles the log onto it (bonfire.js).
  const fire = g.world.objects.filter((o) => o.def?.type === 'fire').pop();
  p.x = p.tx = fire.x; p.y = p.ty = fire.y; p.setPath?.([], false);
  assert.ok(g.startFiremaking());
  for (let i = 0; i < 20 && g.inventory.count('logs'); i++) g.update(600);
  assert.equal(g.inventory.count('logs'), 0, 'the second log caught');
  assert.equal(fires(g), f0 + 1, 'on the same fire');
  assert.equal(fire.logs, 2, 'which is bigger now');
});

test('the Skills menu button says what it will burn, or what is missing', () => {
  const g = game();
  assert.match(fireStartHTML(g), /No logs you can burn/);
  assert.match(fireStartHTML(g), /disabled/);
  g.inventory.add('logs', 4);
  assert.match(fireStartHTML(g), /Logs.*\(4 in your bag\)/);
  assert.doesNotMatch(fireStartHTML(g), /disabled/);
  g.inventory.remove('tinderbox', 1);
  assert.match(fireStartHTML(g), /need a tinderbox/);
  assert.equal(g.startFiremaking(), false);
});
