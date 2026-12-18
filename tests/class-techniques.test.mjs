import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY, TICK_MS } from '../src/config.js';
import { ABILITY_BY_ID, CLASS_TECHNIQUES, CLASS_TECHNIQUE_LEVEL } from '../src/data/abilities.js';
import { CLASS_SKILL } from '../src/data/classPassives.js';
import { CLASSES } from '../src/data/classes.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { loadGame, saveGame, snapshot } from '../src/game/save.js';

// Skill cooldowns run on the frame clock and scale with Haste (#1205).
const cdTicks = (game, ab) => game.abilityTiming(ab).cdMs / TICK_MS;
const tick = (game) => { game.tickCount++; game._tickCombatResources(); game._advanceSkillClocks(TICK_MS); };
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
  const id = CLASS_SKILL[game.combatMode()];
  game.skills.xp[id] = skillXpForLevel(game.skills, id, 60);
}

const slot = (game) => game.currentAbilities().find(({ key }) => key === 'C');

test('each playable class has one extra technique in its own combat mode', () => {
  assert.equal(Object.keys(CLASS_TECHNIQUES).length, CLASSES.length);
  for (const { id, style } of CLASSES) {
    const technique = CLASS_TECHNIQUES[id];
    assert.ok(technique?.alternate, id);
    assert.equal(technique.key, 'Shift+Z', id);
    assert.equal(technique.mode, style, id);
    assert.equal(technique.unlock, id === 'samurai' ? 1 : CLASS_TECHNIQUE_LEVEL, id);
    assert.equal(ABILITY_BY_ID[technique.id], technique, id);
  }
});

test('the extra class skill appears beside C and unlocks at combat level 25', (t) => {
  const { game, notices, technique } = setup(t);
  const base = slot(game);
  assert.equal(base.id, 'camouflage');
  assert.deepEqual(game.currentAbilities().map(({ key }) => key), ['Z', 'X', 'C', 'V', 'B', 'Shift+Z']);
  assert.ok(game.currentAbilities().includes(technique));
  assert.equal(game.abilityUnlocked(technique), false);
  game.activateAbilityKey(technique.key);
  assert.match(notices.at(-1), /combat level 25/);
  assert.ok(!game.abilityCd[technique.id]);
  gainCombatLevel(game);
  assert.equal(game.abilityUnlocked(technique), true);
  assert.equal(slot(game), base);
  const combatMode = game.combatMode;
  game.combatMode = () => 'magic';
  assert.ok(!game.currentAbilities().includes(technique), 'the technique follows the class weapon mode');
  game.combatMode = combatMode;
});

test('each Ranger skill queues and cools independently while their buffs overlap', (t) => {
  const { game, technique } = setup(t);
  gainCombatLevel(game);
  const base = slot(game);
  game.abilityCd[technique.id] = 1;
  game.activateAbilityKey(technique.key);
  assert.equal(game.queuedAbility?.id, technique.id);
  tick(game);
  assert.equal(game.abilityCd[technique.id], cdTicks(game, technique));
  assert.equal(game.abilityActive(technique.id), true);
  assert.ok(!game.abilityCd[base.id]);

  game.abilityCd[base.id] = 1;
  game.activateAbilityKey('C');
  assert.equal(game.queuedAbility?.id, base.id);
  tick(game);
  assert.equal(game.abilityCd[base.id], cdTicks(game, base));
  assert.ok(Math.abs(game.abilityCd[technique.id] - (cdTicks(game, technique) - 1)) < 1e-9);
  assert.equal(game.abilityActive(base.id), true);
  assert.equal(game.abilityActive(technique.id), true);
  assert.equal(game.buffMod('dodge'), base.buff.dodge);
  assert.equal(game.buffMod('reduce'), technique.buff.reduce);
});

test('foreign extra techniques cannot activate, queue or choose a new target', (t) => {
  const { game } = setup(t);
  gainCombatLevel(game);
  const technique = CLASS_TECHNIQUES.archer;
  game.foeNearSpot = () => assert.fail('a rejected technique must not look for a new target');
  game.nearestFoe = game.foeNearSpot;
  const untouched = { id: 'unrelated', tick: game.tickCount };
  game._aimSpot = untouched;
  game.activateAbility(technique.id);
  assert.equal(game.armedAbility, null);
  game.abilityCd[technique.id] = 1;
  game.requestAbility(technique);
  assert.equal(game.queuedAbility, null);
  game.abilityCd[technique.id] = 0;
  game.useSkillAt(technique.id);
  game.aimSkillAt(technique.id, { x: 5, y: 5 });
  assert.equal(game._aimSpot, untouched);
  assert.equal(game.armedAbility, null);
});

test('without a target the two Staff Nurse skills preserve a paid strike until a foe is in reach', (t) => {
  const { game, notices, technique } = setup(t, 'staff_nurse');
  gainCombatLevel(game);
  const basic = slot(game);
  assert.equal(basic.id, 'nurse_first_aid');

  game.activateAbility(basic.id);
  const basicStrike = game._strikeAb;
  assert.equal(basicStrike?.id, basic.id);
  game.activateAbility(technique.id);
  assert.equal(game._strikeAb, basicStrike);
  assert.ok(!game.abilityCd[technique.id]);
  assert.equal(game.abilityActive(technique.id), false);
  assert.match(notices.at(-1), /First Aid is ready for your next hit/);

  assert.equal(game._takeAbility(), basicStrike);
  game.abilityCd[basic.id] = 0;
  game.activateAbility(technique.id);
  const alternateStrike = game._strikeAb;
  assert.equal(alternateStrike?.id, technique.id);
  game.activateAbility(basic.id);
  assert.equal(game._strikeAb, alternateStrike);
  assert.equal(game.abilityCd[basic.id], 0);
  assert.equal(game.abilityActive(basic.id), false);
  assert.match(notices.at(-1), /Triage Screen is ready for your next hit/);

  for (let i = 0; i < technique.cd; i++) tick(game);
  assert.equal(game.abilityActive(technique.id), false);
  assert.ok(!game.abilityCd[technique.id]);
  assert.equal(game._strikeAb, alternateStrike);
  const foe = new NPC('rat', game.player.x + 1, game.player.y, 0);
  foe.hp = foe.maxHp = 1e6;
  game.player.attackCooldown = 99;
  game.attackNpc(foe);
  assert.ok(foe.hp < foe.maxHp, 'the stored strike fires as soon as a target is in range');
  assert.equal(game._strikeAb, null);
});

test('Auto Battle saves an alternate guard for danger and strikes immediately when threatened', (t) => {
  const { game, technique } = setup(t, 'personal_trainer');
  gainCombatLevel(game);
  const player = game.player;
  player.hp = game.maxHp();
  const foe = new NPC('rat', player.x + 1, player.y, 0);
  foe.hp = foe.maxHp = 1e6;
  foe.def = { ...foe.def, maxHit: 4 };
  game.nearbyNpcs = () => [foe];
  game.attackNpc(foe, { swingNow: false });
  player.attackCooldown = 99;
  game.autoCfg.abilities = true;
  for (const ab of game.currentAbilities()) if (ab !== technique) game.abilityCd[ab.id] = 100;

  game._autoSkills(foe);
  assert.ok(!game.abilityCd[technique.id]);
  assert.ok(!game._strikeAb);
  assert.equal(foe.hp, foe.maxHp);

  foe.target = player;
  game._autoSkills(foe);
  assert.equal(game.braceAbility, technique.id);
  assert.equal(game.braceCounter, technique.counter);
  assert.equal(game._strikeAb, null);
  assert.ok(foe.hp < foe.maxHp);
  assert.equal(game.abilityCd[technique.id], cdTicks(game, technique));
});

test('Auto Battle uses both Ranger buffs when they are ready', (t) => {
  const { game, technique } = setup(t);
  gainCombatLevel(game);
  game.autoCfg.abilities = true;
  const base = slot(game);
  const foe = { x: game.player.x + 1, y: game.player.y, alive: true, def: { maxHit: 4 } };
  game.nearbyNpcs = () => [foe];
  for (const ab of game.currentAbilities()) if (ab !== base && ab !== technique) game.abilityCd[ab.id] = 100;

  game._autoSkills(foe);
  assert.equal(game.abilityCd[base.id], cdTicks(game, base));
  assert.equal(game.abilityCd[technique.id], cdTicks(game, technique));
  assert.equal(game.abilityActive(base.id), true);
  assert.equal(game.abilityActive(technique.id), true);
});

test('without a target a queued alternate can stay armed while Auto Battle heals', (t) => {
  const { game, technique } = setup(t, 'rogue');
  gainCombatLevel(game);
  game.abilityCd[technique.id] = 1;
  game.activateAbilityKey(technique.key);
  tick(game);
  const queued = game._queuedAbilityArm;
  assert.equal(queued?.id, technique.id);
  game.player.hp = 1;

  assert.equal(game._autoAbility((ab) => ab.kind === 'heal'), true);
  assert.ok(game.player.hp > 1);
  assert.equal(game._queuedAbilityArm, queued);
  assert.equal(game.armedAbility, technique.id);
  assert.equal(slot(game).id, 'vanish');
});

test('the Dancer gets a full Rhythm window when granting it between attacks', (t) => {
  const { game, technique } = setup(t, 'dancer');
  gainCombatLevel(game);
  game.tickCount = 50;
  game.activateAbilityKey(technique.key);
  assert.equal(game.danceRhythm, technique.rhythm);
  assert.equal(game._danceHitTick, game.tickCount);
});

test('old and new saves restore both skills regardless of the saved C choice', (t) => {
  const { game, technique } = setup(t);
  gainCombatLevel(game);
  assert.equal(saveGame(game), true);
  const data = JSON.parse(globalThis.localStorage.getItem(SAVE_KEY));
  assert.ok(!Object.hasOwn(data, 'classTechnique'));

  for (const id of [undefined, technique.id, CLASS_TECHNIQUES.swordsman.id]) {
    globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify({ ...data, classTechnique: id }));
    const restored = new Game();
    assert.equal(loadGame(restored), true);
    assert.equal(snapshot(restored).version, data.version);
    assert.equal(slot(restored).id, 'camouflage');
    assert.ok(restored.currentAbilities().includes(technique));
    assert.equal(restored.abilityUnlocked(technique), true);
  }
});
