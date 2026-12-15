import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY } from '../src/config.js';
import { EventBus } from '../src/core/events.js';
import { CARE_ACTIONS, CARE_TICKS, FAMILY_CHAPTERS, PARENTING_MILESTONES } from '../src/data/parenting.js';
import { Inventory } from '../src/game/inventory.js';
import { LIFE_MAX_LEVEL, maxLevelFor, xpForLevel } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { lifePerkValue } from '../src/game/lifeperks.js';
import { Parenting } from '../src/game/parenting.js';
import { SKILL_PETS } from '../src/game/pets.js';
import { importSaveCode, saveCodeFromRaw, snapshot } from '../src/game/save.js';
import { Skills } from '../src/game/skillset.js';

function setup() {
  const bus = new EventBus();
  const game = { bus, inventory: new Inventory(bus), skills: new Skills(bus), player: { alive: true }, msg() {} };
  game.parenting = new Parenting(game);
  return game;
}
function advance(parenting, ticks = CARE_TICKS) {
  for (let i = 0; i < ticks; i++) parenting.tick();
}

test('all five activities work from the start and the shared cooldown protects the quoted XP', () => {
  for (const { id } of CARE_ACTIONS) {
    const { parenting: p, skills } = setup();
    assert.equal(p.visible, true);
    assert.equal(p.auto, false);
    assert.equal(p.need, 'bottle');
    assert.equal(p.xpFor('bottle'), p.xpFor('cuddle') * 1.25);
    const expected = p.xpFor(id);
    assert.equal(p.care(id), true);
    assert.equal(skills.xp.parenting, expected);
    assert.equal(p.need, id === 'bottle' ? 'cuddle' : 'bottle');
    assert.equal(p.counts[id], 1);
    advance(p, CARE_TICKS - 1);
    assert.equal(p.care('story'), false);
    assert.equal(p.total, 1);
    assert.equal(skills.xp.parenting, expected);
    advance(p, 1);
    assert.equal(p.care('story'), true);
  }
});

test('auto-care follows the requests without replacing the current task or penalising a break', () => {
  const { parenting: p, player, skills, bus } = setup();
  const job = player.action = { type: 'mine' };
  const requests = [];
  bus.on('parenting', (event) => { if (event?.auto) requests.push(event.id); });
  p.setAuto(true);
  advance(p, (CARE_ACTIONS.length - 1) * CARE_TICKS);
  assert.deepEqual(requests, ['bottle', 'cuddle', 'play', 'story', 'nap']);
  assert.equal(p.need, 'bottle');
  assert.equal(p.total, 5);
  assert.equal(player.action, job);
  const earned = skills.xp.parenting;
  player.alive = false;
  advance(p, 500);
  assert.equal(p.care('play'), false);
  p.setAuto(false);
  player.alive = true;
  advance(p, 1000);
  assert.equal(skills.xp.parenting, earned);
  assert.equal(p.total, 5);
  assert.equal(p.need, 'bottle');
});

test('milestones raise care XP, apply temporary bonuses once and respect the life cap', () => {
  const { parenting: p, skills } = setup();
  assert.equal(maxLevelFor('parenting'), LIFE_MAX_LEVEL);
  assert.equal(PARENTING_MILESTONES.at(-1).level, LIFE_MAX_LEVEL);
  let previous = 0;
  skills.timeMult = () => 1.5;
  for (const row of PARENTING_MILESTONES) {
    const start = skills.xp.parenting = xpForLevel(row.level);
    assert.equal(p.milestone, row);
    const expected = p.xpFor(p.need);
    const full = expected * (p.decisionDue ? 4 : 1);
    assert.ok(full > previous);
    previous = full;
    assert.equal(p.care(p.need), true);
    assert.equal(skills.xp.parenting, Math.min(xpForLevel(LIFE_MAX_LEVEL), start + expected * 1.5));
    advance(p);
  }
  assert.ok(lifePerkValue('parenting', 200) > lifePerkValue('parenting', 1));
});

test('old and malformed care data restore a valid request without granting XP', () => {
  const { parenting: p, skills } = setup();
  const initial = p.serialize();
  p.load({ index: -5, last: 'unknown', auto: 'true', counts: { play: -4, story: 3.5 }, cooldown: -3 });
  assert.deepEqual(p.serialize(), initial);
  assert.equal(p.care('constructor'), false);
  p.setVisible(false);
  p.load();
  assert.deepEqual(p.serialize(), initial);
  assert.equal(skills.xp.parenting, 0);
});

test('only explicit, affordable family choices spend coins, once per chapter', () => {
  const { parenting: p, skills, inventory, bus } = setup();
  const chapter = p.chapter, [option, other] = chapter.options;
  inventory.add('coins', option.cost);
  assert.equal(p.choose(chapter.id, option.id), false);
  skills.xp.parenting = xpForLevel(chapter.level);
  assert.equal(p.decisionDue, true);
  p.setAuto(true);
  advance(p, CARE_TICKS * 5);
  p.setAuto(false);
  assert.equal(inventory.count('coins'), option.cost);
  assert.equal(p.choice, null);
  assert.equal(p.choose(chapter.id, other.id), false);
  const pending = p.xpFor(p.need);
  let during;
  bus.on('inventory', () => { during = p.choose(chapter.id, option.id); });
  assert.ok(p.choose(chapter.id, option.id));
  assert.equal(during, false);
  assert.equal(p.xpFor(p.need), pending * 4);
  assert.equal(inventory.count('coins'), 0);
  assert.equal(p.spent, option.cost);
  inventory.add('coins', other.cost);
  assert.equal(p.choose(chapter.id, other.id), false);
  assert.equal(inventory.count('coins'), other.cost);
});

test('a paid activity resumes, completes through Auto-care, and grants its group bonus once', () => {
  const { parenting: p, skills, inventory } = setup();
  const chapter = p.chapter, option = chapter.options.find(o => o.focus === 'gathering');
  skills.xp.parenting = xpForLevel(chapter.level);
  const mine = skills.xpAtLevel('mining', 100, 'resource');
  const cook = skills.xpAtLevel('cooking', 100, 'resource');
  inventory.add('coins', option.cost);
  assert.ok(p.choose(chapter.id, option.id));
  p.care(option.care);
  p.load(JSON.parse(JSON.stringify(p.serialize())));
  assert.equal(p.progress, 1);
  assert.equal(p.choice, option);
  assert.equal(skills.xpAtLevel('mining', 100, 'resource'), mine);
  p.setAuto(true);
  advance(p, CARE_TICKS * 5);
  assert.equal(p.journal.length, 1);
  assert.equal(p.choice, null);
  p.load(p.serialize());
  assert.equal(p.spent, option.cost);
  assert.equal(skills.xpAtLevel('mining', 100, 'resource'), mine * 1.01);
  assert.equal(skills.xpAtLevel('cooking', 100, 'resource'), cook);
  assert.equal(p.choose(chapter.id, option.id), false);
});

test('a capped parent can finish every chapter but cannot skip ahead or duplicate memories on load', () => {
  const { parenting: p, skills, inventory } = setup();
  skills.xp.parenting = xpForLevel(LIFE_MAX_LEVEL);
  const memory = c => ({ chapter: c.id, option: c.options[0].id });
  p.load({ completed: [memory(FAMILY_CHAPTERS[1])] });
  assert.equal(p.journal.length, 0);
  p.load({ completed: [memory(p.chapter), memory(p.chapter)] });
  assert.equal(p.journal.length, 1);
  p.load();
  for (const chapter of FAMILY_CHAPTERS) {
    assert.deepEqual(new Set(chapter.options.map(o => o.focus)), new Set(['combat', 'gathering', 'making']));
    const option = chapter.options.find(o => o.focus === 'combat');
    inventory.add('coins', option.cost);
    assert.ok(p.choose(chapter.id, option.id));
    const goal = p.goal;
    for (let i = 0; i < goal; i++) { assert.ok(p.care(option.care)); advance(p); }
  }
  p.load(p.serialize());
  assert.equal(p.chapter, null);
  assert.equal(p.decisionDue, false);
  assert.equal(p.bonuses.combat, FAMILY_CHAPTERS.length);
  assert.equal(inventory.count('coins'), 0);
});

test('a portable save keeps the baby and active pet independently, including time left until the next care', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k),
  };
  const g = new Game();
  g.start();
  g.chooseClass('rogue');
  g.pets.grant(SKILL_PETS.mining.id);
  // Settle the awards now (the first pet, then the pocket money its coins
  // reach): the first XP event would pay them into the bag.
  for (let n = -1; n !== g.achievements.size;) { n = g.achievements.size; g.checkAchievements(); }
  const before = JSON.stringify(g.inventory.slots);
  g.parenting.setAuto(true);
  g.parenting.setVisible(false);
  g.doTick();
  assert.equal(g.parenting.cooldown, CARE_TICKS - 1);
  assert.equal(JSON.stringify(g.inventory.slots), before);
  const code = saveCodeFromRaw(JSON.stringify(snapshot(g)));
  store.delete(SAVE_KEY);
  assert.equal(importSaveCode(code).ok, true);
  const restored = new Game();
  restored.start();
  assert.deepEqual(restored.parenting.serialize(), g.parenting.serialize());
  assert.equal(restored.skills.xp.parenting, g.skills.xp.parenting);
  assert.equal(restored.pets.active, SKILL_PETS.mining.id);
  advance(restored.parenting, CARE_TICKS - 1);
  assert.equal(restored.parenting.last, 'cuddle');
  assert.equal(restored.parenting.total, 2);
});
