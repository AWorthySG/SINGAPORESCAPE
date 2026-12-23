import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abilitiesFor, CLASS_TECHNIQUES } from '../src/data/abilities.js';
import { JOB_TIPS } from '../src/game/jobs/tips.js';
import { jobPosition } from '../src/game/jobs/index.js';
import { JOB_KITS } from '../src/data/jobs/index.js';
import { PROFESSIONS } from '../src/data/professions.js';
import { classPlaystyle } from '../src/game/classTactics.js';
import { beginProfessionStrike, professionHit, professionPoints, FADE_TICKS } from '../src/game/professionCombat.js';

// Exercise the combat callbacks in the same order as the attack pipeline.
// No random rolls or game clock, so a beat or a deadline can be sampled exactly.
function encounter(jobClass) {
  const game = {
    jobClass, combatMode: () => style, tickCount: 0, playMs: 0, bus: { emit() {} },
    player: { x: 0, y: 0, hp: 100, alive: true }, maxHp: () => 100,
    abilityCd: {}, stackBuffs: {}, stackBuffUp: () => false, abilityUnlocked: () => true,
    nearbyNpcs: () => [], skills: { combatLevel: () => 50 },
  };
  const foe = { hp: 1000, maxHp: 1000, alive: true, x: 1, y: 0, def: {} };
  const style = PROFESSIONS.find(p => p.id === jobClass).style;
  const moves = Object.fromEntries(abilitiesFor(style, jobClass).map(a => [a.key, a]));
  const rules = classPlaystyle(game);
  const prepare = key => rules.prepare(game, foe, moves[key]);
  function strike(key) {
    const ab = beginProfessionStrike(game, foe, prepare(key));
    professionHit(game, foe, 10);
    rules.land(game, foe, 10, ab);
    game.tickCount++;
    return ab;
  }
  return { game, rules, moves, foe, prepare, strike };
}

test('each job has a playstyle guide, a complete set of moves and its own tactic', () => {
  const descriptions = new Set(), styles = new Set();
  for (const { id, style } of PROFESSIONS) {
    const moves = abilitiesFor(style, id).filter(ab => ab.cls === id);
    assert.deepEqual(moves.map(ab => ab.key), ['Z', 'X', 'C', 'B'], id);
    assert.equal(CLASS_TECHNIQUES[id].id, id + '_technique');
    const rules = classPlaystyle({ jobClass: id });
    assert.equal(typeof rules.status, 'function', id);
    assert.equal(typeof rules.autoPriority, 'function', id);
    assert.ok(JOB_KITS[id].summary, id);
    assert.ok(JOB_TIPS[id], id);
    descriptions.add(JOB_KITS[id].summary);
    styles.add(rules);
  }
  assert.equal(descriptions.size, PROFESSIONS.length);
  assert.equal(new Set(Object.values(JOB_TIPS)).size, PROFESSIONS.length);
  assert.equal(styles.size, PROFESSIONS.length);
});

test('a Grab booking rewards the marked foe once and expires after six seconds', () => {
  const { game, rules, foe, moves, strike, prepare } = encounter('grab_driver');
  assert.equal(rules.autoPriority(game, foe)[0], 'Z');
  strike('Z');
  assert.equal(prepare('X').aoe, 2);
  assert.equal(rules.previewStrike(game, { ...foe }, moves.X).aoe, 1);
  assert.equal(rules.status(game, foe).readyKey, 'X');
  rules.land(game, foe, 10, moves.C);
  assert.equal(professionPoints(game), 3);
  assert.equal(rules.autoPriority(game, foe)[0], 'X');
  const drop = strike('X');
  assert.equal(drop.professionSpent, 3);
  assert.equal(drop.dmgMul, moves.X.dmgMul * 1.2 * 1.24);
  assert.equal(prepare('X').aoe, 1);
  rules.land(game, foe, 10, CLASS_TECHNIQUES.grab_driver);
  assert.equal(prepare('X').aoe, 2);
  game.tickCount += 10;
  assert.equal(prepare('X').aoe, 1);
  strike('Z');
  rules.kill(game, foe);
  assert.equal(prepare('X').aoe, 1);
});

test('a stir-fry can fuel crowd attacks or be served for life, but not both afterwards', () => {
  const { game, rules, moves, foe, strike, prepare } = encounter('hawker');
  strike('Z'); strike('Z'); strike('X');
  assert.equal(prepare('Z').aoe, 1);
  game.player.hp = 50;
  rules.activate(game, moves.C, foe);
  assert.equal(game.player.hp, 58);
  assert.ok(!prepare('Z').aoe);
  rules.activate(game, moves.C, foe);
  assert.equal(game.player.hp, 58);
});

test('Nurse packs only excess healing and the dressing works just once', () => {
  const { game, rules, moves } = encounter('staff_nurse');
  game.player.hp = 99;
  rules.activate(game, moves.C, null);
  game.player.hp = 40;
  rules.tick(game);
  const recovered = 40 + Math.min(18, Math.round(moves.C.healFrac * 100) - 1);
  assert.equal(game.player.hp, recovered);
  rules.tick(game);
  assert.equal(game.player.hp, recovered);
});

test('a full pitch opens the Startup Founder’s funding window on an empty meter', () => {
  const { game, strike, prepare, moves, rules, foe } = encounter('startup_founder');
  strike('Z'); strike('Z'); strike('Z');
  strike('X');
  assert.equal(professionPoints(game), 1);
  assert.equal(rules.autoPriority(game, foe)[0], 'B');
  assert.equal(prepare('B').dmgMul, moves.B.dmgMul * 1.4);
  strike('B');
  assert.equal(professionPoints(game), 5);
  assert.equal(prepare('B').dmgMul, moves.B.dmgMul);
});

test('Karaoke cues follow the original beat and viewing them cannot keep the song alive', () => {
  const { game, rules, foe, moves, strike, prepare } = encounter('karaoke_host');
  rules.activate(game, moves.Z, foe);
  assert.ok(!prepare('X').crit, 'arming without landing cannot start the song');
  strike('Z');
  assert.ok(!prepare('X').crit);
  game.tickCount++;
  assert.equal(prepare('X').crit, true);
  rules.reset(game);
  assert.ok(!prepare('X').crit);
  strike('Z');
  game.tickCount++;
  assert.equal(rules.status(game, foe).readyKey, 'X');
  game.tickCount += FADE_TICKS;
  assert.equal(rules.status(game, foe).readyKey, 'Z');
});

test('MRT signals depend on the distance at Platform Signal and clear after dispatch', () => {
  const { foe, prepare, strike } = encounter('mrt_controller');
  strike('Z');
  foe.x = 5;
  assert.equal(strike('X').stun, 2);
  assert.ok(!prepare('X').stun);
  strike('Z');
  foe.x = 1;
  assert.equal(strike('X').hits, 2);
  assert.ok(!prepare('X').hits);
});

test('the pickup marker, preview and drop-off agree at both edges of the driving band', () => {
  const { game, foe, rules, strike, prepare } = encounter('grab_driver');
  game.player.action = { type: 'attack', npc: foe };
  strike('Z');
  const expiry = rules.status(game, foe).until;
  for (const [distance, ready] of [[1, false], [2, true], [6, true], [7, false]]) {
    game.player.x = distance;
    assert.equal(jobPosition(game).ready, ready);
    assert.equal(prepare('X').pierce === 16, ready);
  }
  game.tickCount = expiry;
  assert.equal(jobPosition(game), null);
  assert.notEqual(prepare('X').pierce, 16);
});

test('alternating ice orders widens the next Extra Pearls only', () => {
  const { game, foe, rules, moves, prepare, strike } = encounter('bubble_tea_barista');
  rules.land(game, foe, 10, moves.C);
  strike('X');
  rules.land(game, foe, 10, CLASS_TECHNIQUES.bubble_tea_barista);
  assert.equal(prepare('X').aoe, 2);
  assert.equal(prepare('X').dmgMul, moves.X.dmgMul * 1.1);
  strike('X');
  assert.equal(prepare('X').dmgMul, moves.X.dmgMul);
});
