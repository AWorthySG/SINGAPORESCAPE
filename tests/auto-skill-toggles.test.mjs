// Auto Battle's per-skill switches (game/autoSkillPrefs.js), its
// specialisation combo priority (game/autoCombo.js) and the PvP Auto's
// switched-off slots (arena/liveAuto.js).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { clearSave, snapshot, restoreSnapshot } from '../src/game/save.js';
import { getNpc } from '../src/data/npcs.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { AWAKENINGS } from '../src/data/awakenings.js';
import { chooseAwakening, awakeningCue } from '../src/game/awakenings.js';
import { autoSkillAllowed, autoSkillChoices, readAutoSkillOff, setAutoSkillAllowed, allowAllAutoSkills } from '../src/game/autoSkillPrefs.js';
import { autoComboPlan, comboSkillsOff } from '../src/game/autoCombo.js';
import { skillCost } from '../src/game/skillTiming.js';
import { createLiveMatch, advanceLiveMatch } from '../src/arena/liveCombat.js';
import { practiceInput } from '../src/arena/livePractice.js';
import { AUTO_SKILL_SLOTS, autoSkipFor, createAutoPilot, forgetAutoSkip, setAutoSkip } from '../src/arena/liveAuto.js';

function fakeStorage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }

/** A strong character on open ground, with a harmless, unkillable foe beside it. */
function arena(cls, { path = null } = {}) {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  g.msg = () => {};
  for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = skillXpForLevel(g.skills, s, 80);
  const spot = { x: 48, y: 26 };
  for (let dy = -12; dy <= 12; dy++) for (let dx = -14; dx <= 14; dx++) g.world.baseBlocked[g.world.idx(spot.x + dx, spot.y + dy)] = 0;
  g.npcs = [];
  g._placePlayer(spot.x, spot.y);
  g.autoCfg.eatAt = 0;
  if (path !== null) assert.ok(chooseAwakening(g, cls, path));
  const n = g.spawnNpc('goblin', g.player.x + 1, g.player.y, { wander: 0 });
  if (n.champion) { n.champion = false; n.def = getNpc('goblin'); }
  n.def = { ...n.def, level: g.fightLevel(), maxHit: 0, aggressive: false };
  n.hp = n.maxHp = 1e9;
  n.respawnTicks = 1e9;
  n.target = g.player;
  return g;
}

/** Auto battle for `ticks` game ticks; every skill it starts is recorded. */
function fight(g, ticks) {
  const used = [];
  const activate = g.activateAbility.bind(g);
  g.activateAbility = (id, ...rest) => { used.push(id); return activate(id, ...rest); };
  g.toggleAutoBattle(true);
  for (let i = 0; i < ticks * 6; i++) { g.update(100); g.player.hp = g.maxHp(); }
  g.toggleAutoBattle(false);
  g.activateAbility = activate;
  return used;
}

test('every skill starts allowed; choices are per class and survive a save, old saves allow all', () => {
  const g = arena('swordsman');
  const choices = autoSkillChoices(g);
  assert.ok(choices.length >= 4);
  assert.ok(choices.every((ab) => ab.kind !== 'passive' && !ab.setSkill));
  assert.ok(choices.every((ab) => autoSkillAllowed(g, ab)));
  const [a, b] = choices;
  setAutoSkillAllowed(g, a.id, false);
  setAutoSkillAllowed(g, b.id, false);
  setAutoSkillAllowed(g, b.id, true);
  assert.equal(autoSkillAllowed(g, a), false);
  assert.equal(autoSkillAllowed(g, b), true);
  const saved = snapshot(g);
  assert.deepEqual(saved.autoSkillOff, { swordsman: [a.id] });
  const restored = new Game();
  assert.ok(restoreSnapshot(restored, saved));
  assert.equal(autoSkillAllowed(restored, a), false);
  // Another class keeps its own (empty) list.
  restored.jobClass = 'wizard';
  assert.equal(autoSkillAllowed(restored, a.id), true);
  // A save from before the switches: everything allowed, nothing saved back.
  const old = { ...saved };
  delete old.autoSkillOff;
  const fresh = new Game();
  assert.ok(restoreSnapshot(fresh, old));
  assert.equal(autoSkillAllowed(fresh, a), true);
  assert.equal(snapshot(fresh).autoSkillOff, undefined);
  // Malformed values are cleaned up on load.
  assert.deepEqual(readAutoSkillOff({ swordsman: [a.id, a.id, 4, ''], wizard: 'x', knight: [] }), { swordsman: [a.id] });
  assert.deepEqual(readAutoSkillOff([1]), {});
  allowAllAutoSkills(g);
  assert.ok(choices.every((ab) => autoSkillAllowed(g, ab)));
});

test('auto battle never uses a switched-off skill, still uses the others, and a manual press still works', () => {
  for (const cls of ['swordsman', 'wizard', 'pistoler']) {
    const g = arena(cls);
    const choices = autoSkillChoices(g).filter((ab) => g.abilityUnlocked(ab));
    // Leave the basic Z on; switch off the rest bar one.
    const off = choices.filter((ab) => ab.key !== 'Z').slice(1);
    for (const ab of off) setAutoSkillAllowed(g, ab.id, false);
    const used = fight(g, 200);
    for (const ab of off) assert.ok(!used.includes(ab.id), `${cls}: auto used switched-off ${ab.id}`);
    assert.ok(used.some((id) => !off.some((ab) => ab.id === id)), `${cls}: auto used no skill at all`);
    // The player can still press a switched-off skill.
    g.skillPoints = 100;
    for (const id of Object.keys(g.abilityCd)) g.abilityCd[id] = 0;
    const manual = off.find((ab) => !ab.strike && ab.kind !== 'attack') || off[0];
    g.activateAbility(manual.id);
    assert.ok(g.abilityCd[manual.id] > 0 || g.armedAbility === manual.id || g.casting?.id === manual.id, `${cls}: manual ${manual.id}`);
  }
});

test('auto battle finishes the specialisation combo and amplifies nearly every one', () => {
  // Paths where auto used to waste the amplifier (or the opener) on other turns.
  for (const [cls, path] of [['swordsman', 0], ['pistoler', 2], ['ninja', 0], ['monk', 0], ['wizard', 1]]) {
    const g = arena(cls, { path });
    fight(g, 300);
    const combos = g.awakening.combos[path], ultimates = g.awakening.ultimates[path];
    assert.ok(combos >= 10, `${cls} ${path}: ${combos} combos`);
    assert.ok(ultimates >= combos * 0.8, `${cls} ${path}: ${ultimates} of ${combos} amplified`);
  }
});

test('the combo keeps its SP: other SP skills wait while it would leave too little for the closer', () => {
  const g = arena('pistoler', { path: 2 });
  const p = AWAKENINGS.pistoler[2];
  const bar = g.currentAbilities();
  const skill = (key) => bar.find((ab) => ab.key === key);
  const opener = skill(p.opener), closer = skill(p.closer);
  const other = bar.find((ab) => ![p.opener, p.closer, 'B'].includes(ab.key) && skillCost(ab) > 0 && ab.kind !== 'passive');
  assert.ok(other, 'a skill outside the combo that costs SP');
  for (const id of Object.keys(g.abilityCd)) g.abilityCd[id] = 0;
  const ready = (key) => bar.find((ab) => ab.key === key && (g.abilityCd[ab.id] || 0) <= 0 && g.canAffordAbility(ab) && autoSkillAllowed(g, ab));
  // Plenty of SP: the opener goes now, others may spend what is left over the reserve.
  g.skillPoints = 100;
  let plan = autoComboPlan(g, ready);
  assert.equal(awakeningCue(g).stage, 'start');
  assert.equal(plan.press, opener);
  assert.equal(plan.spare(closer), false, 'the closer waits for its opener');
  // Just enough for the combo and amplifier: nothing else may be spent.
  g.skillPoints = skillCost(opener) + skillCost(closer) + skillCost(skill('B'));
  plan = autoComboPlan(g, ready);
  assert.equal(plan.spare(other), false);
  // The closer on a cooldown longer than the combo window: the opener waits too.
  g.abilityCd[closer.id] = 20;
  g.skillPoints = 100;
  plan = autoComboPlan(g, ready);
  assert.equal(plan.press, null);
  assert.equal(plan.spare(opener), false);
});

test('a switched-off combo skill is never used and the combo priority steps aside', () => {
  const g = arena('swordsman', { path: 0 });
  const p = AWAKENINGS.swordsman[0];
  const closer = g.currentAbilities().find((ab) => ab.key === p.closer);
  setAutoSkillAllowed(g, closer.id, false);
  assert.deepEqual(comboSkillsOff(g).map((ab) => ab.id), [closer.id]);
  assert.equal(autoComboPlan(g, () => null), null);
  const used = fight(g, 150);
  assert.ok(!used.includes(closer.id));
  assert.equal(g.awakening.combos[0], 0);
  assert.ok(used.length > 0, 'auto still fights with its other skills');
});

test('PvP Auto never presses a switched-off slot; practice bots ignore the switches', () => {
  globalThis.localStorage = fakeStorage();
  forgetAutoSkip();
  assert.deepEqual([...autoSkipFor('swordsman')], []);
  setAutoSkip('swordsman', 'X', true);
  setAutoSkip('swordsman', 'G', true);
  setAutoSkip('swordsman', 'Z', true);   // the basic attack can't be switched off
  forgetAutoSkip();
  assert.deepEqual([...autoSkipFor('swordsman')].sort(), ['G', 'X']);
  assert.ok(!AUTO_SKILL_SLOTS.includes('Z'));
  const skip = autoSkipFor('swordsman');
  const T0 = 1_000_000;
  const s = createLiveMatch(['swordsman', 'swordsman'], T0);
  const pilot = createAutoPilot({ seat: 0, seed: 11, on: true, cls: 'swordsman' });
  const pressed = new Set(), botPressed = new Set();
  for (let now = T0; now < T0 + 60_000 && s.winner === null; now += 50) {
    const mine = pilot.next(s, now);
    const bot = practiceInput(s, 1, now);
    if (mine.key) pressed.add(mine.key);
    if (bot.key) botPressed.add(bot.key);
    advanceLiveMatch(s, [mine, bot], now);
  }
  for (const key of skip) assert.ok(!pressed.has(key), 'Auto pressed switched-off ' + key);
  assert.ok(pressed.size > 0, 'Auto still fights');
  assert.ok(botPressed.has('X') || botPressed.has('G'), 'the practice bot uses its full kit');
  setAutoSkip('swordsman', 'X', false);
  setAutoSkip('swordsman', 'G', false);
  assert.deepEqual([...autoSkipFor('swordsman')], []);
});
