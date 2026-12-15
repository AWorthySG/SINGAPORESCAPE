import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { CLASSES } from '../src/data/classes.js';
import { CLASS_TECHNIQUES, abilitiesFor } from '../src/data/abilities.js';
import { AWAKENINGS, AWAKEN_LEVEL, COMBO_TICKS, FINISHER_TICKS } from '../src/data/awakenings.js';
import { advanceAwakening, awakeningCue, awakeningOrder, chooseAwakening, readAwakening, resetAwakening } from '../src/game/awakenings.js';
import { Game } from '../src/game/game.js';
import { snapshot, restoreSnapshot } from '../src/game/save.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { fakeStorage } from '../tools/balance/common.mjs';

function hero(cls = 'pistoler', level = 45) {
  const style = CLASSES.find(c => c.id === cls).style;
  return { jobClass: cls, player: { alive: true, renderCenter: () => ({ x: 10, y: 20 }) },
    tickCount: 100, effects: [], stackBuffs: {}, skills: { combatLevel: () => level },
    abilityUnlocked: ab => level >= ab.unlock, combatMode: () => style,
    _inCombat: () => false, msg() {}, bus: { emit() {} }, buffMod: Game.prototype.buffMod };
}

test('every path has original art, named skills and a working combo in the class style', () => {
  const names = new Set(), finishers = new Set(), art = new Set();
  for (const { id, style } of CLASSES) {
    const paths = AWAKENINGS[id];
    assert.equal(paths.length, 3, id);
    const set = abilitiesFor(style, id);
    for (const p of paths) {
      names.add(p.name);
      finishers.add(p.finisher);
      const bytes = readFileSync(new URL('../' + p.art, import.meta.url));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      art.add(createHash('sha256').update(bytes).digest('hex'));
      assert.equal(p.style, style);
      assert.equal(p.skills['Shift+Z'], CLASS_TECHNIQUES[id]);
      for (const k of [p.opener, p.closer, 'B']) assert.ok(set.includes(p.skills[k]), id + ' ' + k);
      const g = hero(id);
      assert.ok(chooseAwakening(g, id, p.path));
      assert.equal(awakeningCue(g).key, p.opener);
      for (const [k, n] of Object.entries(p.passive)) assert.equal(g.buffMod(k), n);
      advanceAwakening(g, p.skills[p.opener]);
      assert.equal(awakeningCue(g).key, p.closer);
      g.tickCount += COMBO_TICKS - 1;
      advanceAwakening(g, p.skills[p.closer]);
      assert.equal(awakeningCue(g).key, 'B');
      assert.equal(Object.keys(p.buff).length, 2);
      for (const [k, n] of Object.entries(p.buff)) assert.equal(g.buffMod(k), n + (p.passive[k] || 0));
      g.tickCount += 4;
      advanceAwakening(g, p.skills.B);
      const until = g.tickCount + FINISHER_TICKS;
      for (const [k, n] of Object.entries(p.buff)) assert.equal(g.buffMod(k), n * 1.5 + (p.passive[k] || 0));
      g.tickCount++;
      advanceAwakening(g, p.skills.B);
      assert.equal(g.stackBuffs.awakening.until, until);
      assert.deepEqual(g.effects.map(e => [e.cls, e.path, e.ultimate]), [[id, p.path, false], [id, p.path, true]]);
      g.tickCount = until;
      assert.equal(awakeningCue(g).stage, 'start');
      assert.equal(g.awakening.combos[p.path], 1);
      assert.equal(g.awakening.ultimates[p.path], 1);
    }
  }
  for (const s of [names, finishers, art]) assert.equal(s.size, CLASSES.length * 3);
});

test('level, class and combat restrictions also apply to changes from the gallery', () => {
  assert.equal(chooseAwakening(hero('rogue', AWAKEN_LEVEL - 1), 'rogue', 1), false);
  const g = hero('rogue', AWAKEN_LEVEL);
  assert.equal(chooseAwakening(g, 'wizard', 0), false);
  assert.equal(chooseAwakening(g, 'rogue', 3), false);
  assert.ok(chooseAwakening(g, 'rogue', 1));
  for (const key of ['queuedAbility', 'armedAbility', '_strikeAb', 'arenaDuel']) {
    assert.equal(chooseAwakening({ ...g, [key]: {} }, 'rogue', 2), false);
  }
  g._inCombat = () => true;
  assert.equal(chooseAwakening(g, 'rogue', 2), false);
  assert.equal(g.awakening.path, 1);
});

test('the alternate opener works in background play and cannot carry over to another path', () => {
  const g = hero('pistoler', 25);
  g.skipPresentation = true;
  const { skills } = AWAKENINGS.pistoler[2];
  chooseAwakening(g, 'pistoler', 2);
  advanceAwakening(g, CLASS_TECHNIQUES.rogue);
  assert.equal(awakeningCue(g).stage, 'start');
  advanceAwakening(g, skills.C);
  g.tickCount += COMBO_TICKS;
  advanceAwakening(g, skills.Z);
  assert.equal(g.stackBuffs.awakening, undefined);
  advanceAwakening(g, CLASS_TECHNIQUES.pistoler);
  advanceAwakening(g, skills.Z);
  advanceAwakening(g, skills.B);
  assert.equal(awakeningCue(g).stage, 'active');
  assert.equal(awakeningCue(g).key, null);
  assert.equal(g.effects.length, 0);
  chooseAwakening(g, 'pistoler', 0);
  assert.equal(g.stackBuffs.awakening, undefined);
  assert.deepEqual(g.awakening.combos, [0, 0, 1]);
  advanceAwakening(g, skills.Z);
  resetAwakening(g);
  assert.equal(awakeningCue(g).stage, 'start');
});

test('auto battle brings the relevant ready cast forward and respects filtered priorities', () => {
  const g = hero();
  const order = ['B', 'C', 'X', 'Shift+Z', 'Z'];
  const ready = k => AWAKENINGS.pistoler[0].skills[k];
  chooseAwakening(g, 'pistoler', 0);
  assert.deepEqual(awakeningOrder(g, order, ready).slice(0, 2), ['Z', 'X']);
  assert.equal(awakeningOrder(g, order, k => k !== 'Z' && ready(k))[0], 'Shift+Z');
  advanceAwakening(g, ready('Z'));
  assert.equal(awakeningOrder(g, order, ready)[0], 'X');
  assert.deepEqual(awakeningOrder(g, ['B', 'C'], ready), ['B', 'C']);
  advanceAwakening(g, ready('X'));
  assert.equal(awakeningOrder(g, ['Z', 'B'], ready)[0], 'B');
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
  const saved = snapshot(g);
  const restored = new Game();
  assert.ok(restoreSnapshot(restored, saved));
  assert.deepEqual(restored.awakening, g.awakening);
  assert.equal(restored.stackBuffs.awakening, undefined);
  assert.equal(restored.awakeningChain, null);
});
