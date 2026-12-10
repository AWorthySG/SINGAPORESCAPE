// The gear windows (Gear Mastery, Enchant, Refine, Sacrifice, Dismantle, the
// shrine's "Offer gear") on a phone: a tap redraws the window in place without
// losing its scroll, a new window starts at its top, and auto battle's own MRT
// trips no longer close a window the player is using.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { ITEMS } from '../src/data/items.js';
import { STATIONS, MRT_FARE } from '../src/data/transport.js';
import { xpForLevel } from '../src/data/xp.js';
import { gearSlotLabel } from '../src/ui/gearcompareui.js';
import { redraw } from '../src/ui/salvageui.js';
import { UI } from '../src/ui/ui.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame(jobClass = 'swordsman') {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseClass(jobClass);
  const ui = { closed: 0 };
  g.ui = new Proxy(ui, { get: (t, k) => (k === 'closeModal' ? () => { t.closed++; } : k in t ? t[k] : () => {}) });
  return { g, ui };
}

test('the Fisher Gear Guide recommends tackle boxes and armour the class can wear', (t) => {
  const { g } = newGame('fisher');
  assert.equal(g.equipment.get('body'), 'hide_vest');
  assert.ok(g._canEquipNow('hide_vest'), 'the starter can put the vest back on');
  assert.equal(g.inventory.count('studded_body'), 1, 'save the next body upgrade for later');
  const element = () => ({ children: [], appendChild(child) { this.children.push(child); }, addEventListener() {}, querySelector() { return null; } });
  const before = globalThis.document;
  globalThis.document = { createElement: element };
  t.after(() => { if (before === undefined) delete globalThis.document; else globalThis.document = before; });
  const body = element();
  const ui = { game: g, _gearStats: UI.prototype._gearStats, openModal: (_title, render) => render(body) };
  UI.prototype.openGearGuide.call(ui, 'shield');
  const tabs = body.children.find((node) => node.className === 'gear-tabs');
  assert.equal(tabs.children.find((button) => button.className.endsWith(' active')).textContent, 'Tackle box');
  const rows = body.children.find((node) => node.className === 'gear-list').children;
  const itemIds = rows.map((row) => row.innerHTML.match(/data-guide-item="([^"]+)"/)[1]);
  assert.ok(itemIds.includes('bronze_tackle_box') && itemIds.includes('aworthy_tackle_box'));
  assert.ok(itemIds.every((id) => ITEMS[id]?.equip.tackleBox));
  assert.equal(gearSlotLabel('shield', 'archer'), 'Off-hand');
  assert.match(UI.prototype._gearTip.call(ui, 'bronze_casting_rod'), /Fits a Fisher’s tackle box/);
  assert.match(UI.prototype._gearTip.call(ui, 'bronze_crossbow'), /a tackle box fits for Fishers/);

  g.skills.xp.ranged = g.skills.xp.defence = xpForLevel(150);
  body.children.length = 0;
  UI.prototype.openGearGuide.call(ui, 'head');
  const helms = body.children.find((node) => node.className === 'gear-list').children.map((row) => row.innerHTML);
  const plate = helms.find((html) => html.includes('data-guide-item="jade_full_helm"'));
  assert.match(plate, /Not for your class/);
  assert.doesNotMatch(plate, /★ Best/);
  assert.match(helms.find((html) => html.includes('★ Best in slot')), /data-guide-item="(?:fieldwork_)?aworthy_hide_coif(?:_kit)?"/);
  assert.match(helms.find((html) => html.includes('★ Best you can wear now')), /data-guide-item="(?:fieldwork_)?starhide_coif(?:_kit)?"/);
});

/** A stand-in for #modal-body: rebuilding its contents (as a window's render
 *  does) throws the scroll back to the top, as a browser does. */
function fakeBody(details = []) {
  return {
    scrollTop: 0, html: '', details,
    set innerHTML(v) { this.html = v; this.scrollTop = 0; this.details = this.details.map(() => ({ open: false })); },
    querySelectorAll(sel) { return sel === 'details' ? this.details : []; },
  };
}

test('a tap redraws a gear window in place: same scroll, open notes stay open', () => {
  const body = fakeBody([{ open: true }, { open: false }]);
  body.scrollTop = 413;
  let renders = 0;
  redraw(body, (b) => { renders++; b.innerHTML = '<p>rebuilt</p>'; });
  assert.equal(renders, 1, 'drawn once');
  assert.equal(body.html, '<p>rebuilt</p>');
  assert.equal(body.scrollTop, 413, 'the list stays where the finger was');
  assert.deepEqual(body.details.map((d) => d.open), [true, false], 'the open "How it works" note stays open');
  // At the top it stays at the top (nothing to restore).
  const top = fakeBody();
  redraw(top, (b) => { b.innerHTML = 'x'; });
  assert.equal(top.scrollTop, 0);
});

test('a new window opens at its top, not part-way down from the last one', () => {
  const body = fakeBody();
  body.scrollTop = 894;   // Gear Mastery scrolled down to a piece
  const ui = {
    el: { modalBody: body, modalTitle: { textContent: '' }, modalOverlay: { classList: { remove() {}, add() {} } } },
    _dropTips() {},
  };
  let seen = null;
  UI.prototype.openModal.call(ui, 'Dismantle gear', (b) => { seen = b.scrollTop; b.innerHTML = 'rows'; });
  assert.equal(seen, 0, 'the new window is drawn from its top');
  assert.equal(ui.modal.title, 'Dismantle gear');
});

test('an MRT hop auto battle makes on its own leaves the open window alone; one you choose closes it', () => {
  const { g, ui } = newGame();
  g.inventory.add('coins', MRT_FARE * 10);
  const p = g.player;
  // The station farthest from the start: a trip long enough to ride the MRT.
  const far = STATIONS.reduce((b, s) => (Math.hypot(s.x - p.x, s.y - p.y) > Math.hypot(b.x - p.x, b.y - p.y) ? s : b));
  const start = { x: p.x, y: p.y };
  assert.ok(g._autoRun(() => g.travelToTile(far)));
  assert.ok(Math.hypot(p.x - start.x, p.y - start.y) > 30, 'auto battle rode the MRT');
  assert.equal(ui.closed, 0, 'the window the player had open stayed open');
  assert.equal(g._autoTrip, false, 'the flag never outlives the auto step');
  // The same ride chosen by the player (MRT window, world map) closes the window.
  g.travelTo(STATIONS.find((s) => s !== far).id);
  assert.equal(ui.closed, 1);
});

test('the auto step clears its flag even if it throws', () => {
  const { g } = newGame();
  assert.throws(() => g._autoRun(() => { throw new Error('boom'); }));
  assert.equal(g._autoTrip, false);
});
