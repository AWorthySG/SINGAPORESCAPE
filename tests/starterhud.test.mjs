import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UI } from '../src/ui/ui.js';
import { chooseFirstJourney } from '../src/game/firstjourney.js';
import { trackerHTML } from '../src/ui/hudease.js';
import { tipText } from '../src/ui/tips.js';
import { whatNextTrackerRows } from '../src/ui/whatnextui.js';

test('the first quest gives the fresh class one objective with its real action', () => {
  const game = { firstJourney: { phase: 'offer' }, tickCount: 10 };
  const ui = { game, _starterHud: true };
  assert.deepEqual(whatNextTrackerRows(ui), []);

  game.jobClass = 'swordsman';
  const rows = whatNextTrackerRows(ui);
  const html = trackerHTML([...rows, '<div>Bandit bounty</div>'], false, { starter: true });
  assert.match(html, /Your first quest.*Pick a task/);
  assert.doesNotMatch(html, /Bandit bounty|trk-more|trk-fold/);
});

test('choosing a first task folds only an untouched default desktop Bag', () => {
  const make = ({ starter = true, preference, touched = false, compact = false } = {}) => {
    const game = { jobClass: 'swordsman', firstJourney: { phase: 'offer' }, kills: {}, bus: {} };
    const folded = [];
    const ui = {
      game, _starterHud: starter, _starterBagTouched: touched, _panelView: 'inventory',
      _collapse: { panel: preference }, _collapseApply: { panel: (value) => folded.push(value) },
      el: { sidepanel: { classList: { contains: (name) => name === 'collapsed' && compact } } }, _minimalHudTick() {},
    };
    game.bus.emit = () => UI.prototype._finishStarterHud.call(ui);
    return { game, ui, folded };
  };
  const fresh = make();
  UI.prototype._finishStarterHud.call(fresh.ui);
  assert.deepEqual(fresh.folded, []);
  assert.equal(fresh.ui._starterHud, true);
  assert.ok(chooseFirstJourney(fresh.game, 'combat'));
  assert.equal(fresh.ui._starterHud, false);
  fresh.game.bus.emit();
  assert.deepEqual(fresh.folded, [true]);

  for (const options of [{ preference: false }, { preference: true }, { touched: true }, { compact: true }, { starter: false }]) {
    const state = make(options);
    assert.ok(chooseFirstJourney(state.game, 'combat'));
    assert.deepEqual(state.folded, [], JSON.stringify(options));
  }
});

test('movement guidance matches the player input without changing other tips', () => {
  assert.match(tipText('move', true), /joystick.*Tap.*Talk/);
  assert.doesNotMatch(tipText('move', true), /WASD|<b>E<\/b>/);
  assert.match(tipText('move', false), /WASD.*Press <b>E<\/b>/);
  assert.equal(tipText('gear', true), tipText('gear', false));
});
