import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS } from '../src/data/skills.js';
import { Game } from '../src/game/game.js';
import { QuickBar } from '../src/ui/quickbar.js';
import { openIslandSkill } from '../src/ui/islandlifeui.js';
import { autoPreviewHTML, runAutoControl } from '../src/ui/lifeautoui.js';

function lifeWindow(game) {
  const modes = ['shortcuts', 'auto'].map((lifeMode) => ({
    dataset: { lifeMode },
    addEventListener(type, listener) { if (type === 'click') this.click = listener; },
  }));
  const body = { querySelectorAll: (s) => s === '[data-life-mode]' ? modes : [],
    querySelector: (s) => (s === '[data-training-plan]' ? {} : null) };   // (its Training plan button)
  const ui = { game, openModal(title, draw) { this.modal = { title }; draw(body); } };
  new QuickBar(ui).openLife();
  return { body, modes };
}

test('Auto lists every noncombat skill without spending anything or replacing existing shortcuts', () => {
  const g = new Game();
  g.inventory.add('raw_chicken', 3);
  const bag = g.inventory.serialize();
  const { body, modes } = lifeWindow(g);
  const original = body.innerHTML;
  modes[1].click();
  assert.match(body.innerHTML, /data-life-mode="auto" aria-pressed="true"/);
  const listed = [...body.innerHTML.matchAll(/data-life="([^"]+)" data-life-auto="(start|stop|check)"/g)].map((m) => m[1]);
  assert.deepEqual(listed.sort(), SKILLS.filter((s) => s.group !== 'combat').map((s) => s.id).sort());
  assert.match(body.innerHTML, /Raw chicken ×3/);
  assert.deepEqual(g.inventory.serialize(), bag);
  modes[0].click();
  assert.equal(body.innerHTML, original);
});

test('island skills expose Auto without entering a manual lesson', () => {
  const game = new Game(), body = { querySelectorAll: () => [] };
  const ui = { game, openModal: (_, render) => render(body) };
  for (const skill of ['sailing', 'photography', 'textile_arts', 'music']) {
    assert.equal(openIslandSkill(ui, skill), true);
    assert.ok(body.innerHTML.includes(`data-auto-skill="${skill}"`), skill);
    assert.match(body.innerHTML, /data-life-auto="/);
  }
});

test('Auto shows both the sale warning and quantity on touch screens', () => {
  const preview = autoPreviewHTML({}, 'hawkering', { hint: 'Sells from bag & bank', detail: '3 dishes' });
  assert.match(preview, /Sells from bag &amp; bank/);
  assert.match(preview, /3 dishes/);
});

test('the running activity is stoppable from either view and a stale Stop leaves a different job alone', () => {
  const game = new Game();
  game.autoGather = true;
  game._autoLife = { kind: 'gather', objId: 'tree', picks: 'woodcutting' };
  const { body, modes } = lifeWindow(game);
  assert.match(body.innerHTML, /data-life-stop="woodcutting"/);
  modes[1].click();
  assert.match(body.innerHTML, /data-life="woodcutting" data-life-auto="stop"/);
  runAutoControl({ game }, 'mining', 'stop');
  assert.equal(game.autoGather, true);
  runAutoControl({ game }, 'woodcutting', 'stop');
  assert.equal(game.autoGather, false);
});

test('checking supplies cannot start a fire, and starting leaves the quantity window open', () => {
  const game = new Game();
  game.inventory.add('tinderbox', 1);
  game.inventory.add('logs', 3);
  const ui = {
    game, modal: { title: 'Life skills' },
    askFireLogs() { this.modal = { title: 'Light a fire' }; },
    closeModal() { this.modal = null; },
  };
  runAutoControl(ui, 'firemaking', 'check');
  assert.equal(ui.modal.title, 'Life skills');
  runAutoControl(ui, 'firemaking', 'start');
  assert.equal(ui.modal.title, 'Light a fire');
  assert.equal(game.inventory.count('logs'), 3);
});
