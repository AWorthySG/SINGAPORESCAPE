import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { Skills } from '../src/game/skillset.js';
import { maxLevelFor, skillXpForLevel } from '../src/data/xp.js';
import { UI } from '../src/ui/ui.js';
import { agilityBonusHTML } from '../src/ui/agilityBonuses.js';

function hero(level, dancer = false) {
  const game = Object.create(Game.prototype);
  game.player = { danceStyle: 'balanced' };
  game.goldenSkills = () => [];
  game.skills = new Skills({}, () => dancer);
  game.skills.xp.agility = skillXpForLevel(game.skills, 'agility', level);
  return game;
}

test('the card and tip give live Agility bonuses including taper and the extra growth above level 1000', () => {
  for (const level of [1, 99, 1000, 5000, maxLevelFor('agility')]) {
    const game = hero(level);
    for (const tip of [false, true]) {
      const html = agilityBonusHTML(game, tip);
      assert.ok(html.includes('+' + Number(game.agilitySpeed().toFixed(2)) + '%'));
      assert.ok(html.includes('+' + Number(game.agilityAttackSpeed().toFixed(2)) + '%'));
      assert.ok(html.includes(Number((game.agilityXpScale(level) / game.agilityXpScale(1)).toFixed(2)) + '×'));
      assert.doesNotMatch(html, /Dance only|dodge/);
    }
  }
});

test('Dancers see only what their own Agility gives, including both evasion rolls and chance limits', () => {
  const card = agilityBonusHTML(hero(200, true));
  assert.match(card, /\+100 Dance/);
  assert.match(card, /32% critical chance/);
  assert.match(card, /\+7% damage/);
  assert.match(card, /3% extra hit chance/);
  const late = agilityBonusHTML(hero(maxLevelFor('agility'), true));
  assert.match(late, /330% critical chance \(every hit crits, ×6\.6 normal, ×13\.2 mega\)/);
  assert.match(late, /20% stun chance/);
  assert.match(late, /100% chance to hit another foe/);
  assert.match(agilityBonusHTML(hero(160, true)), /41.2% dodge \(20.8% vs heavy blows\)/);
});

test('Agility shows both crit multipliers at and above 100% chance in the card and tip', () => {
  for (const tip of [false, true]) {
    const exact = agilityBonusHTML(hero(7000, true), tip);
    assert.match(exact, /100% critical chance \(every hit crits, ×2 normal, ×4 mega\)/);
    assert.match(agilityBonusHTML(hero(12000, true), tip), /150% critical chance \(every hit crits, ×3 normal, ×6 mega\)/);
  }
});

test('the same Skills row receives new values when Agility levels up', () => {
  const game = hero(1);
  const grid = {}, row = { id: 'agility', agility: {}, levelText: {}, bar: { style: {} } };
  const ui = Object.assign(Object.create(UI.prototype), {
    game, el: { skillsGrid: grid }, _skillsPanel: { grid, rows: [row] },
    _panelHidden: () => false, renderAlignment() {},
  });
  ui.renderSkills();
  assert.match(row.agility.innerHTML, /\+0\.09%/);
  game.skills.xp.agility = skillXpForLevel(game.skills, 'agility', 5000);
  ui.renderSkills();
  assert.match(row.agility.innerHTML, /\+76\.5%/);
  assert.equal(row.level, 5000);
});
