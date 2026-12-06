import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { airborne, shotLift } from '../src/render/airdepth.js';
import { censerBolt, trackCenserShot } from '../src/render/censerSwing.js';
import { drawRodHook, isSpellShot } from '../src/render/fxdepth.js';
import { heroAnimFrame, projectileRelease, strikeClock } from '../src/render/heroanim.js';
import { releasedItem } from '../src/render/heldWeapons.js';
import { Renderer } from '../src/render/renderer.js';
import { drawProfessionShot } from '../src/render/professionShots.js';

test('a crossbow shot keeps its bolt appearance if the hero switches to a bow', () => {
  const game = new Game();
  game.start();
  game.chooseClass('archer');
  const from = game.player.renderCenter();
  const target = { renderCenter: () => ({ x: from.x + 100, y: from.y }) };

  game.equipment.set('weapon', 'iron_crossbow');
  game._projectile(target, '#fff', game._shotKind({ weaponType: game.weaponType() }));
  const bolt = game.effects.at(-1);

  game.equipment.set('weapon', 'shortbow');
  game._projectile(target, '#fff', game._shotKind({ weaponType: game.weaponType() }));
  const arrow = game.effects.at(-1);

  assert.equal(bolt.crossbow, true);
  assert.equal(arrow.crossbow, false);
  assert.equal(bolt.kind, arrow.kind);
  assert.equal(bolt.life, arrow.life, 'both use the existing physical shot clock');
  assert.ok(shotLift(bolt, 0.5) < shotLift(arrow, 0.5));
});

test('thrown projectiles remember the exact item and which hand threw it', () => {
  const game = new Game();
  game.start();
  game.chooseClass('ninja');
  const from = game.player.renderCenter();
  const target = { renderCenter: () => ({ x: from.x + 100, y: from.y }) };
  game.equipment.set('weapon', 'iron_shuriken');
  game.equipment.set('shield', 'steel_shuriken');
  game._projectile(target, '#fff', 'shuriken');
  assert.equal(game.effects.at(-1).thrown, 'iron_shuriken');
  game._hand = 'off';
  game._projectile(target, '#fff', 'shuriken');
  assert.equal(game.effects.at(-1).thrown, 'steel_shuriken');
  game._hand = null;
  game.equipment.set('weapon', 'iron_chakram');
  game._projectile(target, '#fff', 'shuriken');
  assert.equal(game.effects.at(-1).thrown, 'iron_chakram');
});

test('player shot arts wait for their own clip release and keep a full flight', () => {
  const game = new Game();
  const renderer = { game };
  const target = { renderCenter: () => ({ x: game.player.renderCenter().x + 100, y: game.player.renderCenter().y }) };
  const cases = [
    ['archer', 'shortbow', 'arrow', 'bow_quick'], ['ranger', 'longbow', 'arrow', 'bow'],
    ['archer', 'iron_crossbow', 'arrow', 'crossbow'], ['sniper', 'iron_rifle', 'bullet', 'rifle'],
    ['pistoler', 'iron_pistol', 'bullet', 'pistol_one'], ['ninja', 'iron_shuriken', 'shuriken', 'throw'],
    ['ninja', 'iron_chakram', 'shuriken', 'throw_wide'], ['merchant', 'iron_cane', 'coin', 'coin_toss'],
    ['fisher', 'bronze_casting_rod', 'rod_hook', 'rod_cast'],
    ['tailor', 'bronze_thread_spool', 'sewing_needle', 'spool_cast'],
    ['tuition_teacher', 'bronze_workbook', 'marking_pen', 'workbook_cast'],
    ['wizard', 'staff', 'bolt', 'cast'], ['sorcerer', 'apprentice_wand', 'bolt', 'flick'],
    ['priest', 'iron_orb', 'bolt', 'orb'], ['zealot', 'iron_censer', 'bolt', 'censer'],
  ];
  for (const [i, [cls, id, kind, clip]] of cases.entries()) {
    game.jobClass = cls;
    game.equipment.set('weapon', id);
    game.effects = [];
    game._swingToward(game.player, target);
    game._projectile(target, '#fff', kind);
    const shot = game.effects[0], start = 1000 + i * 500;
    const frame = heroAnimFrame(game, start);
    assert.equal(frame.id, clip);
    const release = start + frame.hits[0] * game.player.swingDur;
    assert.deepEqual(projectileRelease(game, shot), { time: release, serial: game.player.attackSerial });
    shot.life -= 12;
    Renderer.prototype._holdForStrike.call(renderer, start);
    assert.equal(shot._showAt, release);
    assert.equal(shot.life, shot.maxLife, `${clip} keeps the projectile before launch`);
    const before = heroAnimFrame(game, release - 1);
    assert.ok(shot._showAt > release - 1);
    assert.equal(releasedItem(id, { anim: before }), false);
    const launched = heroAnimFrame(game, release + 1);
    Renderer.prototype._holdForStrike.call(renderer, release + 1);
    assert.equal(shot._launched, true, `${clip} shows its projectile on release`);
    assert.equal(shot.life, shot.maxLife);
    if (kind === 'shuriken') assert.equal(releasedItem(id, { anim: launched }), true);
  }
});

test('a marking pen flies slower and draws a red cross on the target at contact', () => {
  const game = new Game();
  const from = game.player.renderCenter();
  const target = { alive: true, renderCenter: () => ({ x: from.x + 100, y: from.y }) };
  const penFlight = game._projectile(target, '#f00', 'marking_pen', 0, false, { landed: true });
  const paperFlight = game._projectile(target, '#f00', 'quiz_paper');
  assert.ok(penFlight > paperFlight);
  const shot = game.effects.find((e) => e.kind === 'marking_pen');
  shot.life = shot.contact;
  target.renderCenter = () => ({ x: from.x + 110, y: from.y + 8 });
  const points = [], strokes = [], positions = [], noop = () => {};
  const ctx = { globalAlpha: 1, save: noop, restore: noop, beginPath: noop,
    translate: (...xy) => positions.push(xy), moveTo: (...xy) => points.push(xy),
    lineTo: (...xy) => points.push(xy), stroke: () => strokes.push(ctx.strokeStyle) };
  drawProfessionShot(ctx, shot, 0, 0, { calm: true });
  assert.deepEqual(positions, [[from.x + 110, from.y]]);
  assert.deepEqual(points, [[-5, -5], [5, 5], [5, -5], [-5, 5]]);
  assert.equal(strokes.at(-1), '#cf2439');
});

test('the hook launches at the rod tip and the line follows the moving tip during flight', () => {
  const points = [];
  const quad = [];
  const translations = [];
  const noop = () => {};
  const ctx = { getTransform: () => ({ a: 2, d: 3, e: 9, f: 12 }), globalAlpha: 1,
    save: noop, restore: noop, beginPath: noop, stroke: noop, arc: noop, lineTo: noop, rotate: noop, scale: noop,
    moveTo: (...p) => points.push(p), quadraticCurveTo: (...p) => quad.push(p), translate: (...p) => translations.push(p) };
  const shot = { type: 'projectile', kind: 'rod_hook', x: 40, y: 42, ex: 170, ey: 90, arc: 12 };
  assert.ok(!isSpellShot(shot) && !airborne(shot), 'the compact hook uses the physical projectile layer');
  drawRodHook(ctx, shot, 0, 10, 20, { x: 109, y: 87 }, false);
  assert.deepEqual(points[0], [50, 25]);
  assert.deepEqual(translations[0], [50, 25], 'the hook starts exactly at the drawn tip');
  assert.deepEqual([shot.rodX, shot.rodY], [60, 45]);
  points.length = quad.length = translations.length = 0;
  drawRodHook(ctx, shot, 0.5, 20, 30, { x: 79, y: 48 }, false);
  assert.deepEqual(points[0], [35, 12], 'the line follows the new tip after the camera and arm move');
  assert.deepEqual(translations[0], [95, 25.5], 'the hook still flies from its original position');
  assert.deepEqual(quad[0].slice(2), translations[0], 'the line reaches the hook eye');
});

test('alternating dual shots keep their hand order even at identical sampled swing progress', () => {
  const game = new Game();
  game.jobClass = 'pistoler';
  game.equipment.set('weapon', 'iron_pistol');
  game.equipment.set('shield', 'iron_pistol');
  const target = { renderCenter: () => ({ x: game.player.renderCenter().x + 100, y: game.player.renderCenter().y }) };
  assert.equal(heroAnimFrame(game, 1500).kind, 'pose');
  game._swingToward(game.player, target);
  assert.equal(heroAnimFrame(game, 1516).id, 'pistols');
  const marker = { attackSerial: game.player.attackSerial };
  const afterContact = Math.max(projectileRelease(game, marker).time,
    projectileRelease(game, { ...marker, shotHand: 'off' }).time) + 50;
  // Both frames read swingProgress() === 0. The attack marker still restarts
  // after the release, and groups the shots from attacks between frames.
  game._swingToward(game.player, target);
  game._projectile(target, '#fff', 'bullet');
  game._swingToward(game.player, target);
  game._hand = 'off';
  game._projectile(target, '#fff', 'bullet');
  game._hand = null;
  const [main, off] = game.effects;
  const frame = heroAnimFrame(game, afterContact);
  assert.equal(frame.id, 'pistols_b');
  assert.equal(frame.u, 0);
  assert.equal(main.shotHand, 'main');
  assert.equal(off.shotHand, 'off');
  assert.ok(projectileRelease(game, off).time < projectileRelease(game, main).time);
  assert.equal(projectileRelease(game, main).serial, frame.attackSerial);
  assert.equal(projectileRelease(game, { type: 'projectile', kind: 'bullet' }), null, 'untagged shots are unaffected');
});

test('a close dual strike uses the same slowed clock for the off-hand marker and pose', () => {
  const game = new Game();
  game.jobClass = 'rogue';
  game.equipment.set('weapon', 'iron_dagger');
  game.equipment.set('shield', 'steel_dagger');
  const target = { renderCenter: () => ({ x: game.player.renderCenter().x + 16, y: game.player.renderCenter().y }) };
  game._swingToward(game.player, target);
  heroAnimFrame(game, 1000);
  game._swingToward(game.player, target);
  game.hitStop = 120;
  const first = heroAnimFrame(game, 1500);
  const clock = strikeClock(game);
  assert.equal(first.id, 'cross_dual');
  assert.equal(clock.firstHitAt, clock.hitTimes[0]);
  assert.ok(clock.hitTimes[1] - clock.firstHitAt < 120, 'the contact occurs during the slow phase');
  const frame = heroAnimFrame(game, clock.hitTimes[1]);
  assert.ok(Math.abs(frame.u - first.hits[1]) < 1e-9, 'the off-hand strikes when its impact shows');
});

test('a staged censer bolt uses its own recorded flame without shortening the flight', () => {
  const ctx = { getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) };
  const game = { camera: { dpr: 1, zoom: 1, tilt: 0 } };
  trackCenserShot(ctx, 0.48, 2500, 30, 20, 21);
  const bolt = { kind: 'bolt', censer: true, x: 0, y: 0, _launchSerial: 21 };
  const launched = censerBolt(bolt, 0.1, game, 2500, 0, 0);
  assert.equal(launched.t, 0.1);
  assert.equal(launched.e.x, 30);
  assert.equal(launched.e.y, 20);
  const stale = { kind: 'bolt', censer: true, x: 0, y: 0, _launchSerial: 20 };
  assert.equal(censerBolt(stale, 0.1, game, 2500, 0, 0), null);
});
