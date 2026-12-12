import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY } from '../src/config.js';
import { ABILITY_BY_ID, CLASS_TECHNIQUES, CLASS_TECHNIQUE_LEVEL } from '../src/data/abilities.js';
import { CLASS_SKILL } from '../src/data/classPassives.js';
import { CLASSES } from '../src/data/classes.js';
import { xpForLevel } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { loadGame, saveGame, snapshot } from '../src/game/save.js';
import { fakeStorage } from '../tools/balance/common.mjs';

function setup(t, cls = 'ranger') {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: fakeStorage() });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  const game = new Game();
  game.start();
  game.chooseClass(cls);
  const notices = [];
  game.msg = (message) => notices.push(message);
  return { game, notices, technique: CLASS_TECHNIQUES[cls] };
}

function gainCombatLevel(game) {
  game.skills.xp[CLASS_SKILL[game.combatMode()]] = xpForLevel(60);
}

const slot = (game) => game.currentAbilities().find(({ key }) => key === 'C');

test('each playable class has one optional technique in its own combat mode', () => {
  assert.equal(Object.keys(CLASS_TECHNIQUES).length, CLASSES.length);
  for (const { id, style } of CLASSES) {
    const technique = CLASS_TECHNIQUES[id];
    assert.ok(technique?.alternate, id);
    assert.equal(technique.key, 'C', id);
    assert.equal(technique.mode, style, id);
    assert.equal(technique.unlock, id === 'samurai' ? 1 : CLASS_TECHNIQUE_LEVEL, id);
    assert.equal(ABILITY_BY_ID[technique.id], technique, id);
  }
});

test('the class technique unlocks at combat level 25 and can take the existing C hotkey', (t) => {
  const { game, notices, technique } = setup(t);
  const base = slot(game);
  assert.equal(base.id, 'camouflage');
  assert.equal(game.classTechnique, null);
  assert.equal(game.setClassTechnique(technique.id), false);
  assert.match(notices.at(-1), /combat level 25/);
  gainCombatLevel(game);
  assert.equal(game.setClassTechnique(CLASS_TECHNIQUES.swordsman.id), false);
  game.saveSoon = false;
  let changed = 0;
  game.bus.on('ability', () => { changed++; });
  assert.equal(game.setClassTechnique(technique.id), true);
  assert.equal(game.saveSoon, true);
  assert.equal(changed, 1);
  assert.equal(slot(game), technique);
  assert.deepEqual(game.currentAbilities().map(({ key }) => key), ['Z', 'X', 'C', 'V', 'B']);
  const combatMode = game.combatMode;
  game.combatMode = () => 'magic';
  assert.notEqual(slot(game), technique, 'the technique follows the class weapon mode');
  game.combatMode = combatMode;
  game.abilityCd[technique.id] = 1;
  game.activateAbilityKey('C');
  assert.equal(game.queuedAbility?.id, technique.id, 'the normal cooldown buffer sees the equipped choice');
  game.tickCount++;
  game._tickCombatResources();
  assert.equal(game.abilityCd[technique.id], technique.cd, 'C uses the equipped Ranger buff');
  assert.equal(game.abilityActive(technique.id), true);
  assert.ok(!game.abilityCd[base.id]);
});

test('changing technique cannot skip a cooldown or carry the other choice into battle', (t) => {
  const { game, notices, technique } = setup(t);
  gainCombatLevel(game);
  const base = slot(game);
  game.abilityCd[technique.id] = 2;
  assert.equal(game.setClassTechnique(technique.id), false);
  assert.match(notices.at(-1), /cooling down/);
  game.abilityCd[technique.id] = 0;
  game.abilityCd[base.id] = 2;
  assert.equal(game.setClassTechnique(technique.id), false);
  game.abilityCd[base.id] = 0;
  game.player.action = { type: 'attack', npc: { alive: true } };
  assert.equal(game.setClassTechnique(technique.id), false);
  assert.match(notices.at(-1), /out of combat/);
  game.player.action = null;

  for (const [field, pending] of [
    ['armedAbility', base.id], ['queuedAbility', { id: base.id }],
    ['_queuedAbilityArm', { id: base.id }], ['_aimSpot', { id: base.id, tick: game.tickCount }],
  ]) {
    game[field] = pending;
    assert.equal(game.setClassTechnique(technique.id), false, field);
    game[field] = null;
  }
  game.braceTicks = 1;
  game.braceAbility = base.id;
  assert.equal(game.setClassTechnique(technique.id), false, 'an active guard still counts');
  game.braceTicks = 0;
  game.stackBuffs[base.id] = { id: base.id, until: game.tickCount + 2 };
  assert.equal(game.setClassTechnique(technique.id), false, 'an active buff still counts');
  delete game.stackBuffs[base.id];
  assert.equal(game.setClassTechnique(technique.id), true);

  game.activateAbilityKey('C');
  assert.equal(game.setClassTechnique(null), false);
  game.abilityCd[technique.id] = 0;
  game.tickCount += technique.ticks + 1;
  assert.equal(game.setClassTechnique(null), true);
  assert.equal(slot(game), base);
});

test('only the equipped C choice can use manual, queued and aimed entry points', (t) => {
  const { game, technique } = setup(t);
  gainCombatLevel(game);
  const base = slot(game);
  game.foeNearSpot = () => assert.fail('a rejected technique must not look for a new target');
  game.nearestFoe = game.foeNearSpot;
  const untouched = { id: 'unrelated', tick: game.tickCount };
  game._aimSpot = untouched;
  game.activateAbility(technique.id);
  game.abilityCd[technique.id] = 1;
  game.requestAbility(technique);
  assert.equal(game.queuedAbility, null);
  game.abilityCd[technique.id] = 0;
  game.useSkillAt(technique.id);
  game.aimSkillAt(technique.id, { x: 5, y: 5 });
  assert.equal(game._aimSpot, untouched);
  assert.ok(!game.abilityActive(technique.id));

  assert.equal(game.setClassTechnique(technique.id), true);
  game.activateAbility(base.id);
  game.useSkillAt(base.id);
  game.aimSkillAt(base.id, { x: 5, y: 5 });
  assert.equal(game._aimSpot, untouched);
  assert.ok(!game.abilityActive(base.id));
  game.activateAbility('second_wind');
  assert.equal(game.abilityCd.second_wind, ABILITY_BY_ID.second_wind.cd, 'other keys are unchanged');
});

test('manual strike skills preserve a paid rider when an alternate is involved', (t) => {
  const { game, notices, technique } = setup(t, 'staff_nurse');
  gainCombatLevel(game);
  assert.equal(game.setClassTechnique(technique.id), true);
  const basic = ABILITY_BY_ID.mana_flow;

  game.activateAbility(basic.id);
  const basicStrike = game._strikeAb;
  assert.equal(basicStrike?.id, basic.id);
  game.activateAbility(technique.id);
  assert.equal(game._strikeAb, basicStrike);
  assert.ok(!game.abilityCd[technique.id]);
  assert.equal(game.abilityActive(technique.id), false);
  assert.match(notices.at(-1), /Mana Flow is ready for your next hit/);

  assert.equal(game._takeAbility(), basicStrike);
  game.tickCount += basic.ticks + 1;
  game.abilityCd[basic.id] = 0;
  game.activateAbility(technique.id);
  const alternateStrike = game._strikeAb;
  assert.equal(alternateStrike?.id, technique.id);
  game.activateAbility(basic.id);
  assert.equal(game._strikeAb, alternateStrike);
  assert.equal(game.abilityCd[basic.id], 0);
  assert.equal(game.abilityActive(basic.id), false);
  assert.match(notices.at(-1), /Triage Screen is ready for your next hit/);

  assert.equal(game.setClassTechnique(null), false, 'the active guard still prevents swapping');
  for (let tick = 0; tick < technique.guardTicks; tick++) game._tickCombatResources();
  assert.equal(game.setClassTechnique(null), false, 'the cooldown still prevents swapping');
  assert.equal(game._strikeAb, alternateStrike);
  for (let tick = technique.guardTicks; tick < technique.cd; tick++) game._tickCombatResources();
  assert.equal(game.setClassTechnique(null), true, 'a cooled skill can put away an unused rider');
  assert.equal(game._strikeAb, null);
});

test('Auto Battle saves an alternate guard with a strike for incoming danger', (t) => {
  const { game, technique } = setup(t, 'personal_trainer');
  gainCombatLevel(game);
  assert.equal(game.setClassTechnique(technique.id), true);
  const player = game.player;
  player.hp = game.maxHp();
  const foe = { x: player.x + 1, y: player.y, alive: true, def: { maxHit: 4 } };
  game.nearbyNpcs = () => [foe];
  for (const ab of game.currentAbilities()) if (ab !== technique) game.abilityCd[ab.id] = 100;

  game._autoSkills(foe);
  assert.ok(!game.abilityCd[technique.id]);
  assert.ok(!game._strikeAb);

  foe.target = player;
  game._autoSkills(foe);
  assert.equal(game.braceAbility, technique.id);
  assert.equal(game.braceCounter, technique.counter);
  assert.equal(game._strikeAb?.id, technique.id);
  assert.equal(game.abilityCd[technique.id], technique.cd);
});

test('a queued alternate can stay armed while Auto Battle heals', (t) => {
  const { game, technique } = setup(t, 'rogue');
  gainCombatLevel(game);
  assert.equal(game.setClassTechnique(technique.id), true);
  game.abilityCd[technique.id] = 1;
  game.activateAbilityKey('C');
  game.tickCount++;
  game._tickCombatResources();
  const queued = game._queuedAbilityArm;
  assert.equal(queued?.id, technique.id);
  game.player.hp = 1;

  assert.equal(game._autoAbility((ab) => ab.kind === 'heal'), true);
  assert.ok(game.player.hp > 1);
  assert.equal(game._queuedAbilityArm, queued);
  assert.equal(game.armedAbility, technique.id);
  assert.equal(game.setClassTechnique(null), false, 'an armed attack still prevents swapping');
});

test('the Dancer gets a full Rhythm window when granting it between attacks', (t) => {
  const { game, technique } = setup(t, 'dancer');
  gainCombatLevel(game);
  assert.equal(game.setClassTechnique(technique.id), true);
  game.tickCount = 50;
  game.activateAbilityKey('C');
  assert.equal(game.danceRhythm, technique.rhythm);
  assert.equal(game._danceHitTick, game.tickCount);
});

test('saves restore the valid choice and keep old saves or foreign technique choices on the original skill', (t) => {
  const { game, technique } = setup(t);
  gainCombatLevel(game);
  assert.equal(game.setClassTechnique(technique.id), true);
  assert.equal(saveGame(game), true);
  const data = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  assert.equal(data.classTechnique, technique.id);

  const restored = new Game();
  assert.equal(loadGame(restored), true);
  assert.equal(restored.classTechnique, technique.id);
  assert.equal(snapshot(restored).version, data.version);
  assert.equal(slot(restored).id, technique.id);

  for (const id of [undefined, CLASS_TECHNIQUES.swordsman.id]) {
    globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify({ ...data, classTechnique: id }));
    const legacy = new Game();
    assert.equal(loadGame(legacy), true);
    assert.equal(legacy.classTechnique, null);
    assert.equal(slot(legacy).id, 'camouflage');
  }
});
