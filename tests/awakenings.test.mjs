import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { CLASSES } from '../src/data/classes.js';
import { CLASS_TECHNIQUE_SHORTCUT, CLASS_TECHNIQUES, abilitiesFor } from '../src/data/abilities.js';
import { AWAKENINGS, AWAKEN_LEVEL, COMBO_TICKS, FINISHER_TICKS } from '../src/data/awakenings.js';
import { advanceAwakening, awakeningCue, awakeningOrder, chooseAwakening, readAwakening, resetAwakening } from '../src/game/awakenings.js';
import { signatureCondition, signatureDefence, signatureHit, signatureRewards } from '../src/game/awakeningSignatures.js';
import { professionPoints } from '../src/game/professionCombat.js';
import { Game } from '../src/game/game.js';
import { snapshot, restoreSnapshot } from '../src/game/save.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { fakeStorage } from '../tools/balance/common.mjs';

function hero(cls = 'pistoler', level = 45) {
  const style = CLASSES.find(c => c.id === cls).style;
  return { jobClass: cls, player: { alive: true, x: 10, y: 20, hp: 100, renderCenter: () => ({ x: 10, y: 20 }) },
    tickCount: 100, effects: [], stackBuffs: {}, abilityCd: {}, skills: { combatLevel: () => level },
    abilityUnlocked: ab => level >= ab.unlock, combatMode: () => style,
    _inCombat: () => false, msg() {}, bus: { emit() {} }, buffMod: Game.prototype.buffMod };
}

function startFinisher(cls, index) {
  const g = hero(cls);
  g.skipPresentation = true;
  const path = AWAKENINGS[cls][index];
  assert.ok(chooseAwakening(g, cls, index));
  advanceAwakening(g, path.skills[path.opener]);
  advanceAwakening(g, path.skills[path.closer]);
  assert.equal(g.awakeningSignature.path, path);
  return g;
}

test('every path has original art, named skills and a working combo in the class style', () => {
  const names = new Set(), finishers = new Set(), art = new Set();
  for (const { id, style } of CLASSES) {
    const paths = AWAKENINGS[id];
    assert.equal(paths.length, 3, id);
    const set = [...abilitiesFor(style, id), CLASS_TECHNIQUES[id]];
    const pairs = new Set(), signatures = new Set();
    for (const p of paths) {
      names.add(p.name);
      finishers.add(p.finisher);
      const bytes = readFileSync(new URL('../' + p.art, import.meta.url));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      art.add(createHash('sha256').update(bytes).digest('hex'));
      assert.equal(p.style, style);
      assert.equal(p.skills[CLASS_TECHNIQUE_SHORTCUT], CLASS_TECHNIQUES[id]);
      assert.notEqual(p.opener, p.closer);
      for (const k of [p.opener, p.closer]) assert.ok(['Z', 'X', 'C', CLASS_TECHNIQUE_SHORTCUT].includes(k));
      pairs.add([p.opener, p.closer].join('/'));
      assert.equal(Object.keys(p.passive).length, 1);
      assert.equal(p.rewards.length, 2);
      assert.notEqual(p.rewards[0], p.rewards[1]);
      assert.ok(signatureCondition(p).length > 0);
      assert.doesNotMatch(signatureRewards(p), /undefined|NaN/);
      signatures.add([p.trigger, ...p.rewards.slice().sort()].join('/'));
      for (const k of [p.opener, p.closer, 'B']) assert.ok(set.includes(p.skills[k]), id + ' ' + k);
      const g = hero(id);
      assert.ok(chooseAwakening(g, id, p.path));
      assert.equal(awakeningCue(g).key, p.opener);
      for (const [k, n] of Object.entries(p.passive)) assert.equal(g.buffMod(k), n);
      advanceAwakening(g, p.skills[p.opener]);
      assert.equal(awakeningCue(g).key, p.closer);
      g.tickCount += COMBO_TICKS - 1;
      advanceAwakening(g, p.skills[p.closer]);
      const boost = p.skills.B.kind === 'passive' ? 'Z' : 'B';
      assert.equal(awakeningCue(g).key, boost);
      if (boost !== 'B') {
        advanceAwakening(g, p.skills.B);
        assert.equal(g.stackBuffs.awakening.enhanced, false);
      }
      assert.equal(Object.keys(p.buff).length, 2);
      for (const [k, n] of Object.entries(p.buff)) assert.equal(g.buffMod(k), n + (p.passive[k] || 0));
      g.tickCount += 4;
      advanceAwakening(g, p.skills[boost]);
      const until = g.tickCount + FINISHER_TICKS;
      for (const [k, n] of Object.entries(p.buff)) assert.equal(g.buffMod(k), n * 1.5 + (p.passive[k] || 0));
      g.tickCount++;
      advanceAwakening(g, p.skills[boost]);
      assert.equal(g.stackBuffs.awakening.until, until);
      assert.deepEqual(g.effects.map(e => [e.cls, e.path, e.ultimate]), [[id, p.path, false], [id, p.path, true]]);
      g.tickCount = until;
      assert.equal(awakeningCue(g).stage, 'start');
      assert.equal(g.awakening.combos[p.path], 1);
      assert.equal(g.awakening.ultimates[p.path], 1);
    }
    assert.equal(pairs.size, paths.length, id + ' has three different ordered skill pairs');
    assert.equal(signatures.size, paths.length, id + ' has three different signature effects');
  }
  for (const s of [names, finishers, art]) assert.equal(s.size, CLASSES.length * 3);
});

test('level, class, knock-out and duel restrictions apply to gallery changes, but a fight does not', () => {
  assert.equal(chooseAwakening(hero('rogue', AWAKEN_LEVEL - 1), 'rogue', 1), false);
  const g = hero('rogue', AWAKEN_LEVEL);
  assert.equal(chooseAwakening(g, 'wizard', 0), false);
  assert.equal(chooseAwakening(g, 'rogue', 3), false);
  assert.ok(chooseAwakening(g, 'rogue', 1));
  for (const key of ['queuedAbility', 'armedAbility', '_strikeAb', 'arenaDuel']) {
    assert.equal(chooseAwakening({ ...g, [key]: {} }, 'rogue', 2), false);
  }
  // A path can change mid-fight and during waves; the combo in progress is dropped.
  g._inCombat = () => true;
  g.waves = { active: true };
  g.awakeningChain = { until: g.tickCount + 5 };
  g.stackBuffs.awakening = { id: 'awakening', until: g.tickCount + 5 };
  assert.ok(chooseAwakening(g, 'rogue', 2));
  assert.equal(g.awakening.path, 2);
  assert.equal(g.awakeningChain, null);
  assert.equal(g.stackBuffs.awakening, undefined);
  g.player = { ...g.player, alive: false };
  assert.equal(chooseAwakening(g, 'rogue', 0), false, 'not while knocked out');
  assert.equal(g.awakening.path, 2);
});

test('class techniques participate only in their assigned slots, including in background play', () => {
  const g = hero('pistoler', 25);
  g.skipPresentation = true;
  const { skills } = AWAKENINGS.pistoler[0];
  chooseAwakening(g, 'pistoler', 0);
  advanceAwakening(g, CLASS_TECHNIQUES.rogue);
  advanceAwakening(g, CLASS_TECHNIQUES.pistoler);
  advanceAwakening(g, skills.X);
  assert.equal(awakeningCue(g).stage, 'start');
  advanceAwakening(g, skills.Z);
  g.tickCount += COMBO_TICKS;
  advanceAwakening(g, skills.X);
  assert.equal(g.stackBuffs.awakening, undefined);
  chooseAwakening(g, 'pistoler', 2);
  advanceAwakening(g, CLASS_TECHNIQUES.pistoler);
  assert.equal(awakeningCue(g).key, 'C');
  advanceAwakening(g, skills.C);
  advanceAwakening(g, skills.B);
  assert.equal(awakeningCue(g).stage, 'active');
  assert.equal(awakeningCue(g).key, null);
  assert.equal(g.effects.length, 0);
  chooseAwakening(g, 'pistoler', 0);
  assert.equal(g.stackBuffs.awakening, undefined);
  assert.equal(g.awakeningSignature, null);
  assert.deepEqual(g.awakening.combos, [0, 0, 1]);
  advanceAwakening(g, skills.Z);
  resetAwakening(g);
  assert.equal(awakeningCue(g).stage, 'start');

  const wizard = hero('wizard');
  chooseAwakening(wizard, 'wizard', 1);
  advanceAwakening(wizard, AWAKENINGS.wizard[1].skills.X);
  assert.equal(awakeningCue(wizard).key, CLASS_TECHNIQUE_SHORTCUT);
  advanceAwakening(wizard, CLASS_TECHNIQUES.wizard);
  assert.equal(awakeningCue(wizard).stage, 'active');
});

test('auto battle brings the relevant ready cast forward and respects filtered priorities', () => {
  const g = hero();
  const order = ['B', 'C', 'X', 'Shift+Z', 'Z'];
  const ready = k => AWAKENINGS.pistoler[0].skills[k];
  chooseAwakening(g, 'pistoler', 0);
  assert.deepEqual(awakeningOrder(g, order, ready).slice(0, 2), ['Z', 'X']);
  assert.deepEqual(awakeningOrder(g, order, k => k !== 'Z' && ready(k)), order);
  assert.deepEqual(awakeningOrder(g, order, k => k !== 'X' && ready(k)), order);
  advanceAwakening(g, ready('Z'));
  assert.equal(awakeningOrder(g, order, ready)[0], 'X');
  assert.deepEqual(awakeningOrder(g, ['B', 'C'], ready), ['B', 'C']);
  advanceAwakening(g, ready('X'));
  assert.equal(awakeningOrder(g, ['Z', 'B'], ready)[0], 'B');
  chooseAwakening(g, 'pistoler', 2);
  assert.deepEqual(awakeningOrder(g, order, ready).slice(0, 2), [CLASS_TECHNIQUE_SHORTCUT, 'C']);
});

test('Sharpshooter waits for a critical and does not trigger again after an ultimate refresh', () => {
  const g = startFinisher('pistoler', 1), foe = {};
  const riders = [];
  g._applyRider = (n, dmg, effect) => riders.push([n, effect]);
  assert.equal(signatureHit(g, foe, 100, false), 100);
  assert.equal(riders.length, 0);
  assert.equal(signatureHit(g, foe, 100, true), 145);
  assert.deepEqual(riders, [[foe, { sunder: .1 }]]);
  g.tickCount++;
  advanceAwakening(g, AWAKENINGS.pistoler[1].skills.B);
  assert.equal(awakeningCue(g).stage, 'enhanced');
  assert.equal(signatureHit(g, foe, 100, true), 100);
  assert.equal(riders.length, 1);
  assert.equal(g.effects.length, 0);
});

test('Phantom Duelist needs an evade, then stuns once and never reduces a cooldown below zero', () => {
  const g = startFinisher('pistoler', 2), foe = {};
  const roll = AWAKENINGS.pistoler[2].skills.C.id;
  const stuns = [];
  g._stunFoe = (n, ticks) => stuns.push([n, ticks]);
  g.abilityCd[roll] = 2;
  signatureHit(g, foe, 10);
  assert.equal(g.abilityCd[roll], 2);
  g.awakeningSignature.dodged = true;
  signatureHit(g, foe, 10);
  assert.equal(g.abilityCd[roll], 0);
  signatureHit(g, foe, 10);
  assert.deepEqual(stuns, [[foe, 2]]);
});

test('a Wizard counters only after taking damage and the ward absorbs one positive blow', () => {
  const g = startFinisher('wizard', 2), foe = {};
  g._stunFoe = () => {};
  assert.equal(signatureDefence(g, 0), 0);
  signatureHit(g, foe, 10);
  assert.equal(g.awakeningSignature.spent, false);
  assert.equal(signatureDefence(g, 13), 13);
  signatureHit(g, foe, 10);
  assert.ok(g.awakeningSignature.ward);
  assert.equal(signatureDefence(g, 0), 0);
  assert.equal(signatureDefence(g, 13), 6);
  assert.equal(signatureDefence(g, 13), 13);
  resetAwakening(g);
  assert.equal(g.awakeningSignature, null);
  assert.equal(signatureDefence(g, 13), 13);
});

test('repeat hits extend the Financial Advisor finisher and credit Interest only to the same target', () => {
  const g = startFinisher('financial_advisor', 0);
  const a = { hp: 50, alive: true }, b = { hp: 50, alive: true };
  const until = g.stackBuffs.awakening.until;
  signatureHit(g, a, 5);
  signatureHit(g, b, 5);
  assert.equal(professionPoints(g, b), 0);
  signatureHit(g, b, 5);
  assert.equal(professionPoints(g, b), 2);
  assert.equal(professionPoints(g, a), 0);
  assert.equal(g.stackBuffs.awakening.until, until + 3);
  signatureHit(g, b, 5);
  assert.equal(professionPoints(g, b), 2);
  assert.equal(g.stackBuffs.awakening.until, until + 3);
});

test('expiry invalidates pending triggers and unused wards even before the next tick cleanup', () => {
  const g = startFinisher('wizard', 2);
  g._stunFoe = () => {};
  signatureDefence(g, 10);
  signatureHit(g, {}, 5);
  assert.ok(g.awakeningSignature.ward);
  g.tickCount = g.stackBuffs.awakening.until;
  assert.equal(signatureDefence(g, 10), 10);
  const expired = startFinisher('pistoler', 1);
  expired.tickCount += FINISHER_TICKS;
  assert.equal(signatureHit(expired, {}, 10, true), 10);
  assert.equal(expired.awakeningSignature.spent, false);
});

test('save migration tolerates absent, malformed or foreign path records', () => {
  for (const a of [null, undefined, {}, { cls: 'merchant', path: 0 }, { cls: 'rogue', path: '1' }, { cls: 'rogue', path: -1 }])
    assert.equal(readAwakening(a, 'rogue'), null);
  assert.deepEqual(readAwakening({ cls: 'rogue', path: 1, combos: [-1, 10, 2.4], ultimates: [7, 22] }, 'rogue'),
    { cls: 'rogue', path: 1, combos: [0, 10, 0], ultimates: [0, 10, 0] });
});

test('an armed attack advances only on payment, and only permanent progress survives a snapshot', t => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: fakeStorage() });
  t.after(() => old ? Object.defineProperty(globalThis, 'localStorage', old) : delete globalThis.localStorage);
  const g = new Game();
  g.start();
  g.chooseClass('pistoler');
  g.skills.xp.ranged = skillXpForLevel(g.skills, 'ranged', 90);
  assert.ok(chooseAwakening(g, 'pistoler', 0));
  g._fireReadyStrike = () => false;
  const { Z, X } = AWAKENINGS.pistoler[0].skills;
  g.activateAbility(Z.id);
  assert.equal(awakeningCue(g).stage, 'start');
  g.activateAbility(Z.id);
  assert.equal(g._takeAbility(null), null);
  g.activateAbility(Z.id);
  assert.equal(g._takeAbility(null).id, Z.id);
  assert.equal(awakeningCue(g).stage, 'primed');
  g.activateAbility(X.id);
  assert.equal(awakeningCue(g).stage, 'active');
  g._takeAbility(null);
  assert.equal(g.awakening.combos[0], 1);
  const foe = g.spawnNpc('wild_dog', g.player.x + 2, g.player.y, { wander: 0 });
  foe.maxHp = foe.hp = 100000;
  const splash = [];
  g._perkSplash = (n, dmg) => splash.push([n, dmg]);
  g.specEnergy = 50;
  g._applyPlayerHit(foe, 0);
  g._applyPlayerHit(foe, 100, { aoe: true });
  g._applyPlayerHit(foe, 100);
  g._applyPlayerHit(foe, 100);
  assert.equal(g.awakeningSignature.hits, 2, 'misses and secondary targets do not advance High Noon');
  assert.equal(splash.length, 0);
  g._applyPlayerHit(foe, 100);
  g._applyPlayerHit(foe, 100);
  assert.deepEqual(splash, [[foe, 60]], 'only the third direct hit ricochets');
  assert.equal(g.specEnergy, 62);
  const saved = snapshot(g);
  assert.equal(saved.awakeningSignature, undefined);
  assert.deepEqual(Object.keys(saved.awakening).sort(), ['cls', 'combos', 'path', 'ultimates']);
  const restored = new Game();
  assert.ok(restoreSnapshot(restored, saved));
  assert.deepEqual(restored.awakening, g.awakening);
  assert.equal(restored.stackBuffs.awakening, undefined);
  assert.equal(restored.awakeningChain, null);
  assert.equal(restored.awakeningSignature, null);
  g.tickCount = g.stackBuffs.awakening.until;
  g._tickCombatResources();
  assert.equal(g.awakeningSignature, null);
});
