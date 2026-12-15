import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UI } from '../src/ui/ui.js';

function element() {
  const attributes = new Map(), classes = new Set();
  return {
    attributes, classes, textContent: '', style: { setProperty() {} },
    classList: { toggle(key, on) { if (on) classes.add(key); else classes.delete(key); } },
    setAttribute(key, value) { attributes.set(key, value); },
  };
}

test('the Special orb and Combat panel reflect the armed hand and energy without replacing choice buttons', () => {
  const ui = Object.create(UI.prototype);
  ui.el = { specOrb: element(), specOrbVal: element() };
  ui._specialPanel = {};
  ui._specialEnergy = element();
  const buttons = [element(), element()];
  for (const button of buttons) {
    button.state = element();
    button.querySelector = () => button.state;
  }
  let writes = 0, html = '', available = [], selected = null;
  ui._specialList = { set innerHTML(value) { writes++; html = value; }, querySelectorAll: () => buttons.slice(0, available.length) };
  ui.game = { specEnergy: 30, specArmed: false, weaponSpecials: () => available, selectedWeaponSpecial: () => selected };

  ui.renderSpec();
  assert.equal(ui._specialPanel.hidden, true);
  assert.equal(ui.el.specOrb.classes.has('disabled'), true);

  const main = { weaponId: 'dragon_dagger', hand: 'main', spec: { name: 'Puncture', cost: 25 } };
  available = [main]; selected = main;
  ui.renderSpec();
  assert.equal(ui._specialPanel.hidden, false);
  assert.equal(ui.el.specOrb.classes.has('disabled'), false);
  assert.match(ui.el.specOrb.title, /Puncture \(25% energy\).*\nTap or press Q to strike now or arm/);
  assert.doesNotMatch(ui.el.specOrb.title, /different special/);

  const off = { weaponId: 'sig_boar_king', hand: 'off', spec: { name: 'Boar Charge Stab', cost: 40, desc: 'Strikes twice.' } };
  available = [main, off];
  ui.renderSpec();
  assert.match(html, /data-weapon-special="sig_boar_king"[\s\S]*Off hand · 40% energy[\s\S]*Strikes twice\./);
  assert.match(ui.el.specOrb.title, /different special in the Combat panel/);
  assert.equal(buttons[0].state.textContent, 'Use special · Selected');
  assert.equal(buttons[1].attributes.get('aria-disabled'), 'true');
  assert.equal(buttons[1].state.textContent, 'Not enough energy');
  const built = writes;

  selected = off;
  ui.game.specArmed = true;
  ui.game.specEnergy = 44;
  ui.renderSpec();
  assert.equal(writes, built, 'updates energy and selection without removing the focused button');
  assert.equal(ui.el.specOrb.attributes.get('aria-pressed'), 'true');
  assert.match(ui.el.specOrb.attributes.get('aria-label'), /Boar Charge Stab \(40% energy\), 44% available/);
  assert.equal(ui._specialEnergy.textContent, '44% energy');
  assert.equal(buttons[0].attributes.get('aria-pressed'), 'false');
  assert.equal(buttons[1].attributes.get('aria-pressed'), 'true');
  assert.equal(buttons[1].attributes.get('aria-disabled'), 'false');
  assert.equal(buttons[1].state.textContent, 'Armed');

  ui.game.specArmed = false;
  ui.game.specEnergy = 4;
  ui.renderSpec();
  assert.equal(buttons[1].attributes.get('aria-pressed'), 'false');
  assert.equal(buttons[1].state.textContent, 'Not enough energy · Selected');
});
