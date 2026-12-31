import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Game } from '../src/game/game.js';
import { snapshot } from '../src/game/save.js';
import { trialLane } from '../src/ui/classtrial.js';
import { CLASS_SEARCH_EXAMPLES, classSearch, classSearchText } from '../src/ui/newcomer.js';
import { CLASSES, CLASS_BY_ID, starterWeapon } from '../src/data/classes.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { CHANGE_WINDOW, changeTime, changeBlock, guideRank, readGuide, recommendClasses } from '../src/game/newcomer.js';

test('the class finder ranks three different trials, omitting a player’s current class', () => {
  const picks = ['ranged', '3', 'damage', 'fishing', 'active'];
  const ranked = recommendClasses(picks);
  assert.equal(ranked[0].cls.id, 'fisher');
  assert.equal(new Set(ranked.map(row => row.cls.id)).size, 3);
  assert.ok(ranked.every(row => row.score <= 100 && row.reasons.length > 0));
  assert.ok(recommendClasses(picks, 'fisher').every(row => row.cls.id !== 'fisher'));
  assert.equal(recommendClasses(['melee', '1', 'guard', 'mining', 'relaxed'])[0].cls.id, 'knight');
});

test('the picker can find every class by name, its weapon, combat attribute or a move', () => {
  const finds = (query, cls, attr) => classSearch(query)(classSearchText(cls, attr));
  for (const cls of CLASSES) {
    assert.ok(finds(cls.name, cls), cls.name);
    assert.ok(finds(cls.weapon, cls), cls.weapon);
    assert.ok(finds('  ', cls));
  }
  assert.ok(finds('sweep WOK', CLASS_BY_ID.hawker));
  assert.ok(finds(' two handed  ', CLASS_BY_ID.gladiator));
  assert.ok(finds('dexterity reel', CLASS_BY_ID.fisher, 'Dexterity'));
  assert.ok(finds('riposte', CLASS_BY_ID.swordsman));
  assert.ok(!finds('wok', CLASS_BY_ID.swordsman));
  assert.ok(!finds('missing class name', CLASS_BY_ID.fisher));
});

test('every suggested search leads back to a real class and uses an existing illustration', () => {
  const words = CLASSES.map(cls => classSearchText(cls, ''));
  assert.ok(CLASS_SEARCH_EXAMPLES.length);
  for (const [term, icon] of CLASS_SEARCH_EXAMPLES) {
    assert.ok(words.some(classSearch(term)), term);
    assert.ok(existsSync(new URL('../assets/icons/' + icon + '.webp', import.meta.url)), icon);
  }
});

test('practice taps land on the drawn tile, with space to see the melee and crowd drills', () => {
  for (const id of ['swordsman', 'sorcerer']) {
    const lane = trialLane(id);
    let prev = -1;
    for (let i = 0; i <= 170; ++i) {
      const x = lane.position(i / 10);
      assert.ok(x > prev && x <= 1);
      assert.ok(Math.abs(lane.tileAt(x) - i / 10) < 1e-8);
      prev = x;
    }
    assert.equal(lane.position(-2), 0);
    assert.equal(lane.position(22), 1);
  }
  const close = trialLane('swordsman'), crowd = trialLane('sorcerer');
  assert.ok(close.position(14) - close.position(12.8) > .18);
  assert.ok(crowd.position(11) - crowd.position(10) > .18);
});

function player(id) {
  const g = new Game({ wildTrees: false });
  g.newGame();
  g.checkAchievements(true); // Same baseline as Game.start, before any class awards.
  g.chooseClass(id);
  return g;
}

test('a class change banks both hands, their grades and ammo exactly once', () => {
  const g = player('pistoler'), gun = starterWeapon('pistoler');
  g.equipment.set('weapon', gun, 'epic');
  const { id, qty } = g.equipment.ammo;
  const coins = g.inventory.count('coins');
  g.attrs.dex = 4;
  g.skills.xp.mining = skillXpForLevel(g.skills, 'mining', 8);
  const rank = guideRank(g);
  assert.equal(changeTime(g), CHANGE_WINDOW);
  assert.equal(g.changeBeginnerClass('pistoler'), false);
  g.classJobs = { active: { id: 'cq_pistoler' }, ready: {}, times: {} };
  assert.match(changeBlock(g, 'wizard'), /class job/);
  g.classJobs.active = null;
  assert.equal(g.changeBeginnerClass('wizard'), true);
  assert.equal(g.equipment.get('weapon'), starterWeapon('wizard'));
  assert.equal(g.equipment.get('shield'), null);
  assert.equal(g.bank.count(gun), 2);
  assert.equal(g.bank.items.find(row => row.id === gun && row.q === 'epic').qty, 1);
  assert.equal(g.bank.count(id), qty);
  assert.equal(g.inventory.count('coins'), coins);
  assert.equal(g.skills.level('mining'), 8);
  assert.equal(guideRank(g), rank);
  assert.equal(g.attrs.dex, 0);
  const data = snapshot(g);
  g.newcomer = readGuide(g, data.newcomer, 0);
  assert.equal(g.changeBeginnerClass('sniper'), false);
  assert.equal(g.jobClass, 'wizard');
});

test('the three-hour deadline survives saves and Dance switches retain the Agility level', () => {
  const g = player('dancer');
  const level = g.skills.agility;
  g.playMs += CHANGE_WINDOW - 1;
  const saved = snapshot(g);
  g.newcomer = readGuide(g, saved.newcomer, 0);
  assert.equal(changeTime(g), 1);
  assert.equal(g.changeBeginnerClass('archer'), true);
  assert.equal(g.skills.agility, level);
  g.newcomer = readGuide(g, saved.newcomer, 0);
  g.playMs++;
  assert.equal(changeTime(g), 0);
  assert.equal(g.changeBeginnerClass('dancer'), false);
});
