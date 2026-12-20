import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { comboGuide, manualComboCue, MANUAL_COMBO_MS } from '../src/game/manualCombos.js';
import { paintThumbCombo, thumbChoice, thumbPayoff } from '../src/ui/thumbCombo.js';

test('every class has a compact stat and the correct units for all link and finish effects', () => {
  for (const { id } of CLASSES) {
    for (const row of comboGuide(null, id)) {
      for (const prize of [row.effect, ...row.finishes.flatMap(f => [f.normal, f.enhanced])]) {
        const [amount, stat] = thumbPayoff(prize).split('\n');
        assert.ok(stat && stat.length <= 7, id + ' / ' + prize.type);
        assert.equal(amount, prize.text.split(' ')[0], prize.text);
      }
    }
  }
});

function linked() {
  const row = comboGuide(null, 'pistoler').find(r => r.opener.id === 'quickdraw' && r.link.id === 'fan_the_hammer');
  const foe = {};
  return {
    player: { alive: true, target: foe }, jobClass: 'pistoler',
    _classAbilityTarget() { return this.player.target; },
    manualCombo: { cls: 'pistoler', stage: 'link', row, foe, ms: MANUAL_COMBO_MS },
    abilityUnlocked: () => true, abilityTiming: ab => ({ castMs: ab.key === 'B' ? 750 : 0 }),
  };
}

test('the Pistoler labels track fast finishes and target changes using the live payout', () => {
  const game = linked();
  const labels = () => manualComboCue(game).options.map(o => thumbPayoff(o.effect));
  assert.deepEqual(labels(), ['+15%\nCrit', '+14%\nDmg']);
  game.manualCombo.ms -= 2001;
  game.player.target = {};
  assert.deepEqual(labels(), ['+10%\nCrit', '+21%\nDmg']);
});

test('the thumb prompt yields to an arm, queue, cast or a release later than the window', () => {
  const game = linked();
  const option = manualComboCue(game).options[1];
  const choose = () => thumbChoice(game, option, 1000);
  assert.equal(choose(), option.effect);
  game.armedAbility = option.skill.id;
  assert.equal(choose(), null);
  game.armedAbility = null;
  game.queuedAbility = { id: option.skill.id };
  assert.equal(choose(), null);
  game.queuedAbility = null;
  game.casting = { id: 'other' };
  assert.equal(choose(), null);
  game.casting = null;
  game._attackMotion = { basic: true, ms: 250 };
  assert.equal(choose(), null);
  game._attackMotion.ms--;
  assert.equal(choose(), option.effect);
});

test('the same button retains its rim and updates only on a new clock step', () => {
  const writes = [];
  const node = () => ({
    classList: { toggle() {} }, append() {}, setAttribute() {},
    style: { setProperty: (name, value) => writes.push([name, value]) },
  });
  const button = { ...node(), ownerDocument: { createElement: node } };
  const parts = {};
  const prize = manualComboCue(linked()).options[0].effect;
  for (const ms of [4800, 4780, 2400]) paintThumbCombo(button, parts, prize, ms, true);
  assert.deepEqual(writes, [['--combo-left', '1turn'], ['--combo-left', '0.5turn']]);
  const rim = parts.rim;
  paintThumbCombo(button, parts, null);
  assert.ok(rim.hidden);
  paintThumbCombo(button, parts, prize, 100, true);
  assert.equal(parts.rim, rim);
  assert.equal(rim.hidden, false);
});
