import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { QUESTS } from '../src/data/quests.js';
import { CHAPTERS } from '../src/data/story.js';
import { maxXpFor } from '../src/data/xp.js';
import { Skills, xpText } from '../src/game/skillset.js';
import { RESTED_MULT } from '../src/game/playbalance.js';
import { classJobPayout } from '../src/game/classquests.js';
import { questXpHTML } from '../src/ui/questXp.js';

function player(jobClass) {
  const skills = new Skills(new EventBus(), () => jobClass === 'dancer');
  skills.timeMult = () => assert.fail('preview must never consume rested time');
  return { jobClass, skills, fightLevel: () => 40, gameHour: () => 10 };
}

test('quest, course, town, region and chapter previews name both kinds of XP', () => {
  const game = player('wizard');
  for (const reward of [...QUESTS.map(q => q.payout), ...CHAPTERS.map(c => c.reward)]) {
    const html = questXpHTML(game, reward);
    assert.match(html, /<b>Combat<\/b>/);
    assert.match(html, /<b>Life skills<\/b>/);
    assert.equal(html.match(/ Magic XP/g)?.length, 1);
    assert.doesNotMatch(html, /class XP|undefined|NaN/);
  }
});

test('XP previews account for timed bonuses, merged class XP and skill caps without changing progress', () => {
  const game = player('dancer');
  game.play = { focus: 100, rested: 90, xpTick: false };
  game.gathering = { xpMult: skill => skill === 'hunter' ? 1.25 : 1 };
  game.skills.xp.mining = maxXpFor('mining', game.skills) - 5;
  const before = { ...game.skills.xp };
  const html = questXpHTML(game, { xp: { combat: 90, agility: 10, hunter: 40, mining: 100 } });
  assert.equal(html.match(/ Agility XP/g)?.length, 1);
  assert.ok(html.includes(`+${xpText(game.skills.xpAtLevel('agility', 100) * RESTED_MULT)} Agility XP`));
  assert.ok(html.includes(`+${xpText(game.skills.xpAtLevel('hunter', 40) * RESTED_MULT * 1.25)} Hunter XP`));
  assert.ok(html.includes('+5 Mining XP'));
  assert.deepEqual(game.skills.xp, before);
  assert.equal(game.play.xpTick, false);
});

test('the class job preview uses its level-scaled pay once and still identifies maxed skills', () => {
  const game = player('archer');
  const job = { combat: 'ranged', life: 'fletching', steps: [] };
  const pay = classJobPayout(game, job);
  const html = questXpHTML(game, pay, job);
  assert.ok(html.includes(`+${xpText(pay.xp.ranged)} Ranged XP`));
  assert.ok(html.includes(`+${xpText(pay.xp.fletching)} Fletching XP`));
  game.skills.xp.fletching = maxXpFor('fletching', game.skills);
  assert.match(questXpHTML(game, classJobPayout(game, job), job), /Fletching · Max level/);
});
