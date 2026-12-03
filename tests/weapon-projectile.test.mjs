import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { shotLift } from '../src/render/airdepth.js';
import { censerBolt, trackCenserShot } from '../src/render/censerSwing.js';
import { heroAnimFrame, projectileRelease, strikeClock } from '../src/render/heroanim.js';
import { releasedItem } from '../src/render/heldWeapons.js';
import { Renderer } from '../src/render/renderer.js';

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

test('alternating dual shots keep their hand order even at identical sampled swing progress', () => {
  const game = new Game();
  game.jobClass = 'pistoler';
  game.equipment.set('weapon', 'iron_pistol');
  game.equipment.set('shield', 'iron_pistol');
  const target = { renderCenter: () => ({ x: game.player.renderCenter().x + 100, y: game.player.renderCenter().y }) };
  assert.equal(heroAnimFrame(game, 1500).kind, 'pose');
  game._swingToward(game.player, target);
  assert.equal(heroAnimFrame(game, 1516).id, 'pistols');
  // Both frames read swingProgress() === 0. The attack marker still restarts
  // the animation, and groups the shots from attacks between those frames.
  game._swingToward(game.player, target);
  game._projectile(target, '#fff', 'bullet');
  game._swingToward(game.player, target);
  game._hand = 'off';
  game._projectile(target, '#fff', 'bullet');
  game._hand = null;
  const [main, off] = game.effects;
  const frame = heroAnimFrame(game, 1532);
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
