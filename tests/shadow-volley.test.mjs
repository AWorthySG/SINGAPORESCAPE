import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { skillXpForLevel } from '../src/data/xp.js';
import { heroAnimFrame, projectileRelease } from '../src/render/heroanim.js';
import { Renderer } from '../src/render/renderer.js';

function duel(clone = true) {
  const game = new Game({ wildTrees: false });
  game.newGame();
  game.chooseClass('ninja');
  for (const skill of ['ranged', 'defence', 'hitpoints']) {
    game.skills.xp[skill] = skillXpForLevel(game.skills, skill, 100);
  }
  game.player.hp = game.maxHp();
  const foe = new NPC('rat', game.player.x + 1, game.player.y, 0);
  foe.hp = foe.maxHp = 1e6;
  game.npcs = [foe];
  if (clone) game.activateAbility('shadow_clone');
  game.attackNpc(foe, { swingNow: false });
  return { game, foe };
}

function paint(game, shot, now, { hands, calm = false, lowFx = false } = {}) {
  const positions = [], turns = [], sizes = [], colours = [], noop = () => {};
  const ctx = { save: noop, restore: noop, scale: size => sizes.push(size), beginPath: noop, closePath: noop,
    moveTo: noop, lineTo: noop, quadraticCurveTo: noop, arc: noop, stroke: noop, fill: () => colours.push(ctx.fillStyle), drawImage: noop,
    translate: (...xy) => positions.push(xy), rotate: a => turns.push(a) };
  const view = { effects: [shot], stackBuffs: game.stackBuffs, shadowCloneActive: () => game.shadowCloneActive(), lowFx };
  Renderer.prototype._drawProjectiles.call({ ctx, game: view, _now: now, _shadowHands: hands }, 0, 0, calm);
  return { positions, turns, sizes, colours };
}

test('Shadow Stars has a large, contrasting paired throw even without a clone', () => {
  const { game, foe } = duel(false);
  const hp = foe.hp;
  game.activateAbility('shadow_stars');
  const volleys = game.effects.filter(e => e.type === 'shadowVolley');
  assert.equal(volleys.length, 1);
  const [shot] = volleys;
  assert.equal(shot.skill, 'shadow_stars');
  assert.equal(shot.shadowClone, null);
  assert.ok(foe.hp < hp, 'the hit was immediate');
  shot.life /= 2;
  const art = paint(game, shot, 1000);
  assert.equal(art.positions.length, 2);
  assert.ok(art.sizes.every(size => size > 1.3));
  assert.ok(art.turns[0] * art.turns[1] < 0, 'opposite spins');
  assert.ok(art.colours.includes('#66fff4'));
  const calm = paint(game, shot, 1000, { calm: true });
  assert.equal(calm.positions.length, 1);
  assert.ok(calm.colours.includes('#66fff4'));
  assert.deepEqual(calm.turns, []);
});

test('both hands release from the mirrored grips on their own clocks and keep the original target', () => {
  const { game, foe } = duel();
  game.doPlayerAttack(foe);
  const shots = game.effects.filter(e => e.kind === 'shuriken');
  assert.deepEqual(shots.map(e => e.shotHand), ['main', 'off']);
  const frame = heroAnimFrame(game, 1000);
  Renderer.prototype._holdForStrike.call({ game }, 1000);
  assert.notEqual(shots[0]._showAt, shots[1]._showAt);
  const hands = { x: 100, y: 70, bob: -2, face: -1,
    main: { serial: frame.attackSerial, x: 13, y: -4 }, off: { serial: frame.attackSerial, x: 7, y: 1 } };
  for (const shot of shots) {
    assert.equal(shot.shadowClone, game.stackBuffs.shadow_clone);
    const at = projectileRelease(game, shot).time;
    assert.deepEqual(paint(game, shot, at - 1, { hands }).positions, []);
    const start = paint(game, shot, at, { hands }).positions;
    assert.equal(start.length, 2);
    const [x, y] = shot.shotHand === 'main' ? [118, 58] : [124, 63];
    assert.deepEqual(start[0], [x, y]);
    shot.life /= 2;
    const moved = { ...hands, x: 240, face: 1 };
    const midway = paint(game, shot, at + shot.life, { hands: moved, calm: true });
    assert.deepEqual(midway.positions[0], [(x + shot.ex) / 2, (y + shot.ey) / 2]);
  }
});

test('Thousand Blades keeps the original golden fan when its clone expires', () => {
  const { game, foe } = duel();
  game.activateAbility('thousand_blades');
  // The ultimate winds up first (#1205): release the cast.
  if (game.casting) game._advanceSkillClocks(game.casting.remaining);
  const shots = game.effects.filter(e => e.type === 'shadowVolley');
  assert.equal(shots.length, 1);
  const [shot] = shots;
  assert.equal(shot.count, 7);
  const hp = foe.hp, size = game.effects.length;
  assert.ok(hp < foe.maxHp);
  heroAnimFrame(game, 1000);
  Renderer.prototype._holdForStrike.call({ game }, 1000);
  const at = projectileRelease(game, shot).time;
  assert.equal(shot._showAt, at);
  shot.life /= 2;
  const now = at + shot.life;
  const art = paint(game, shot, now);
  assert.equal(art.positions.length, 14);
  assert.ok(art.colours.includes('#ffce40') && art.colours.includes('#ff9fed'));
  assert.equal(paint(game, shot, now, { lowFx: true }).positions.length, 2);
  const quiet = paint(game, shot, now, { calm: true });
  assert.equal(quiet.positions.length, 2);
  assert.deepEqual(quiet.turns, []);
  assert.equal(foe.hp, hp);
  assert.equal(game.effects.length, size);
  game.tickCount = game.stackBuffs.shadow_clone.until;
  assert.equal(paint(game, shot, now).positions.length, 7);
  game.stackBuffs.shadow_clone = { ...game.stackBuffs.shadow_clone, until: game.tickCount + 5 };
  assert.ok(game.shadowCloneActive());
  assert.equal(paint(game, shot, now).positions.length, 7);
});
