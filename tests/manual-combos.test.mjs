import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TICK_MS } from '../src/config.js';
import { abilitiesFor, ABILITY_BY_ID, CLASS_TECHNIQUES } from '../src/data/abilities.js';
import { CLASSES } from '../src/data/classes.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { comboGuide, manualComboCue } from '../src/game/manualCombos.js';
import { setAutoSkillAllowed } from '../src/game/autoSkillPrefs.js';

function fight(cls = 'swordsman') {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass(cls);
  game.abilityUnlocked = () => true;
  const foe = new NPC('goblin', game.player.x + 1, game.player.y, 0, {});
  foe.maxHp = foe.hp = 1000000;
  game.npcs = [foe];
  game.player.setAction({ type: 'attack', npc: foe });
  game.player.attackCooldown = 99; // isolate the manual chain from due weapon attacks
  return game;
}

function advance(game, ms) {
  game.playMs += ms;
  game._advanceSkillClocks(ms);
}

const { parry, riposte, battle_focus: focus, heroic_strike: ultimate } = ABILITY_BY_ID;

test('all class guides offer six different routes using real, playable skills', () => {
  const game = fight();
  assert.equal(CLASSES.length, 57);
  for (const { id, style } of CLASSES) {
    const skills = [...abilitiesFor(style, id), CLASS_TECHNIQUES[id]];
    const pairs = new Set(), paths = new Set();
    let starter = 0;
    const guide = comboGuide(game, id);
    assert.equal(guide.length, 3, id);
    for (const { opener, link, reward, finishes } of guide) {
      pairs.add(opener.id + '/' + link.id);
      assert.notEqual(opener, link, id);
      assert.ok(reward, id);
      assert.equal(finishes.length, 2, id);
      for (const finish of finishes) {
        const path = [opener, link, finish.skill];
        for (const ab of path) {
          assert.ok(skills.includes(ab), id);
          assert.notEqual(ab.kind, 'passive', id);
        }
        assert.notEqual(link, finish.skill, id);
        paths.add(path.map(ab => ab.id).join('/'));
        if (path.every(ab => ab.unlock <= 1)) starter++;
        for (const field of ['name', 'reward', 'condition', 'bonus']) {
          assert.ok(finish[field]?.trim(), id + ' ' + field);
          assert.doesNotMatch(finish[field], /undefined|NaN/, id);
        }
      }
    }
    assert.equal(pairs.size, 3, id);
    assert.equal(paths.size, 6, id);
    assert.ok(starter >= 2, id + ' has a choice from the start');
  }
});

test('cancelled arms and expired openers earn no combo link', () => {
  const game = fight();
  const foe = game.player.target;
  game.player.clearAction();
  game.requestAbility(riposte);
  assert.equal(game.armedAbility, riposte.id);
  assert.equal(manualComboCue(game), null);
  game.requestAbility(riposte);
  assert.equal(game.armedAbility, null);
  game.player.setAction({ type: 'attack', npc: foe });
  game.requestAbility(parry);
  assert.equal(manualComboCue(game).stage, 'open');
  advance(game, 4801);
  assert.equal(manualComboCue(game), null);
  game.requestAbility(riposte);
  assert.ok(!game.stackBuffs.manualLink);
});

test('a queued attack advances only on use and an ultimate finishes the combo immediately', () => {
  const game = fight();
  game.requestAbility(parry);
  game.abilityCd[riposte.id] = 1;
  game.requestAbility(riposte);
  assert.equal(game.queuedAbility?.id, riposte.id);
  assert.equal(manualComboCue(game).stage, 'open');
  game.requestAbility(riposte);
  assert.equal(game.queuedAbility, null);
  assert.equal(manualComboCue(game).stage, 'open');
  game.requestAbility(riposte);
  advance(game, TICK_MS);
  const link = manualComboCue(game);
  assert.equal(link.stage, 'link');
  assert.ok(game.stackBuffs.manualLink.thorns > 0);
  assert.deepEqual(new Set(link.options.map(o => o.skill.id)), new Set([focus.id, ultimate.id]));
  const finisher = link.options.find(o => o.skill.id === ultimate.id);
  game.requestAbility(ultimate);
  assert.equal(game.casting, null);
  const done = manualComboCue(game);
  assert.equal(done.stage, 'finish');
  assert.equal(done.label, finisher.name);
  assert.equal(done.boosted, true, 'the same foe was targeted at release');
  assert.ok(game.stackBuffs.manualFinish.dmg > 0);
});

test('cancelling Pop Quiz keeps both finishes available until a paid release', () => {
  const game = fight('tuition_teacher');
  const { worked_example, study_break, pop_quiz, full_marks } = ABILITY_BY_ID;
  game.requestAbility(worked_example);
  game.requestAbility(study_break);
  const sp = game.skillPoints;
  game.requestAbility(pop_quiz);
  assert.equal(game.casting?.id, pop_quiz.id);
  game.requestAbility(pop_quiz);
  assert.equal(game.casting, null);
  assert.deepEqual(manualComboCue(game).options.map(o => o.skill.id), [pop_quiz.id, full_marks.id]);
  assert.equal(game.skillPoints, sp);
  assert.ok(!game.stackBuffs.manualFinish);
  game.requestAbility(pop_quiz);
  advance(game, game.casting.remaining - 1);
  assert.equal(manualComboCue(game).stage, 'link');
  advance(game, 1);
  assert.equal(manualComboCue(game).stage, 'finish');
  assert.equal(manualComboCue(game).skill.id, pop_quiz.id);
});

test('a buff and its paid strike count once, and a quick repeated strike earns the stronger finish', () => {
  function finishAfter(ms) {
    const game = fight();
    game.requestAbility(riposte);
    // Time the link one tick before the opener recovers.
    advance(game, game.abilityDuration[riposte.id] - TICK_MS);
    game.requestAbility(focus);
    assert.equal(manualComboCue(game).stage, 'link');
    assert.ok(game.stackBuffs.manualLink.crit > 0);
    advance(game, ms);
    const choice = manualComboCue(game).options.find(o => o.skill.id === riposte.id);
    game.requestAbility(riposte);
    const done = manualComboCue(game);
    assert.equal(done.stage, 'finish');
    assert.equal(done.boosted, choice.boosted);
    return game.stackBuffs.manualFinish.pierce;
  }
  const quick = finishAfter(TICK_MS), late = finishAfter(2600);
  assert.ok(quick > late && late > 0);
});

test('a well-timed High Guard can link a second combo without casting it twice', () => {
  const game = fight();
  game.requestAbility(riposte);
  advance(game, game.abilityDuration[riposte.id] - TICK_MS);
  game.requestAbility(focus);
  const technique = CLASS_TECHNIQUES.swordsman;
  const before = game.skillPoints;
  game.player.target.windup = 2;
  game.requestAbility(technique);
  const chain = manualComboCue(game);
  assert.equal(chain.boosted, true);
  assert.deepEqual(chain.options.map(o => o.skill.id), [riposte.id]);
  assert.equal(game.skillPoints, before - game.abilityTiming(technique).sp + 10);
  advance(game, TICK_MS);
  game.requestAbility(riposte);
  const second = manualComboCue(game);
  assert.equal(second.stage, 'link');
  assert.deepEqual(second.options.map(o => o.skill.id), [parry.id, ultimate.id]);
  game.requestAbility(parry);
  assert.equal(manualComboCue(game).label, 'Sword Catch');
});

for (const manualStart of [false, true]) {
  test('Auto Battle earns Reversal after ' + (manualStart ? 'a player Parry' : 'a windup triggers Parry'), () => {
    const game = fight();
    game.autoBattle = game.autoCfg.abilities = true;
    setAutoSkillAllowed(game, focus.id, false);
    setAutoSkillAllowed(game, CLASS_TECHNIQUES.swordsman.id, false);
    const foe = game.player.target;
    if (manualStart) game.requestAbility(parry);
    else {
      foe.target = game.player;
      foe.windup = 2;
    }
    // A guard can share a decision with the first strike. The second
    // strike needs a fresh motion, even when both attacks are ready.
    for (let i = 0; i < 3 && !game.stackBuffs.manualFinish; i++) {
      game._autoSkills(foe);
      if (game._attackMotion) advance(game, game._attackMotion.ms);
    }
    const done = manualComboCue(game);
    assert.equal(done?.stage, 'finish');
    assert.equal(done.label, 'Reversal');
    assert.equal(done.boosted, true);
    assert.ok(game.stackBuffs.manualLink.thorns > 0);
    assert.ok(game.stackBuffs.manualFinish.dmg > 0);
    for (const ab of [parry, riposte, ultimate]) assert.ok(game.abilityCd[ab.id] > 0, ab.id);
    assert.ok(!game.abilityCd[focus.id]);
  });
}

test('catch-up advances paid Auto Battle steps with the HUD hidden', () => {
  const game = fight();
  game.autoBattle = game.autoCfg.abilities = game.backgroundProgress = true;
  game.activateAbility(parry.id);
  advance(game, TICK_MS);
  game.activateAbility(riposte.id);
  assert.ok(game.stackBuffs.manualLink);
  assert.equal(manualComboCue(game), null);
  game.backgroundProgress = false;
  assert.equal(manualComboCue(game)?.stage, 'link');
});

test('a disabled finisher stays available to the player while Auto Battle is on', () => {
  const game = fight();
  game.autoBattle = game.autoCfg.abilities = true;
  for (const ab of [focus, ultimate, CLASS_TECHNIQUES.swordsman]) setAutoSkillAllowed(game, ab.id, false);
  game.requestAbility(parry);
  game.requestAbility(riposte);
  advance(game, game._attackMotion.ms);
  game._autoSkills(game.player.target);
  assert.equal(manualComboCue(game)?.stage, 'link');
  assert.ok(!game.abilityCd[ultimate.id] && !game.abilityCd[focus.id]);
  game.requestAbility(ultimate);
  assert.equal(manualComboCue(game)?.label, 'Reversal');
});

for (const option of ['abilities', 'combos']) {
  test('disabling auto ' + option + ' leaves a player combo alone until an off-style swap', () => {
    const game = fight();
    game.autoBattle = true;
    game.autoCfg[option] = false;
    game.requestAbility(parry);
    game._autoSkills(game.player.target);
    assert.equal(game.abilityCd[riposte.id], undefined);
    assert.equal(manualComboCue(game)?.stage, 'open');
    game.requestAbility(riposte);
    assert.ok(game.stackBuffs.manualLink);
    game.equipment.set('weapon', 'shortbow');
    game.bus.emit('equipment');
    assert.equal(manualComboCue(game), null);
    assert.ok(!game.stackBuffs.manualLink);
  });
}
