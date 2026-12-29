import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DepthView, shadowVec } from '../src/render/depthview.js';
import { BakeBudget } from '../src/render/governor.js';
import { bossShadowPose, drawBoardwalkContact, drawCreatureContact, heroShadowPose, sunShadow } from '../src/render/shadows.js';
import { STRIKE_AT, WIND_END } from '../src/render/motionkit.js';
import { playerSpriteOptions } from '../src/render/sprites.js';

test('a monster cast uses one reusable silhouette, follows facing and sun, and waits for the bake budget', () => {
  let canvases = 0;
  const painted = [];
  let pending = '';
  const doc = globalThis.document, prevImage = globalThis.Image;
  globalThis.document = {
    createElement() {
      canvases++;
      return { getContext: () => ({
        globalAlpha: 1, drawImage(image) { if (image.src) painted.push(image.src); }, fillRect() {},
        save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, beginPath() {}, ellipse() {}, fill() {}, stroke() {},
        // The mascot's sleeves are drawn as paths (appearanceart.js).
        moveTo() {}, lineTo() {}, quadraticCurveTo() {}, bezierCurveTo() {}, closePath() {}, arc() {},
      }) };
    },
  };
  globalThis.Image = class {
    get complete() { return this.src !== pending; }
    naturalWidth = 256;
    naturalHeight = 256;
  };
  try {
    const depth = new DepthView();
    depth.budget = new BakeBudget(1, 250, () => 0);
    const draws = [];
    let matrix, alpha, lean, stretch;
    const ctx = {
      globalAlpha: 0.8,
      save() { alpha = this.globalAlpha; },
      restore() { this.globalAlpha = alpha; },
      transform(...args) { matrix = args; lean = undefined; stretch = undefined; },
      rotate(angle) { lean = angle; },
      scale(...args) { stretch = args; },
      drawImage(image) { draws.push({ image, matrix, lean, stretch, alpha: this.globalAlpha }); },
    };
    const cast = (face, time) => depth.castCreatureShadow(ctx, 'shore_pit_viper', {
      family: 'shore_pit_viper', sprite: 'serpent',
    }, 120, 90, 1, face, shadowVec(time));
    depth.budget.frame();
    depth.budget.spend(1);
    assert.equal(cast(1, 0.3), false);
    assert.equal(canvases, 0);
    depth.budget.frame();
    assert.equal(cast(1, 0.3), true);
    assert.equal(canvases, 2);
    depth.budget.spend(1);
    assert.equal(cast(-1, 0.7), true, 'the cached outline needs no bake allowance');
    assert.equal(cast(1, 0), false, 'night only has the contact shadow');
    assert.equal(draws.length, 2, 'one blit per cast');
    assert.equal(draws[0].image, draws[1].image);
    assert.equal(draws[0].matrix[0], 1);
    assert.equal(draws[1].matrix[0], -1);
    assert.ok(draws[0].matrix[2] > 0 && draws[1].matrix[2] < 0, 'sun shear reverses between dawn and dusk');
    assert.deepEqual(draws[0].matrix.slice(4), [120, 90], 'the cast is rooted at the feet');
    assert.ok(draws[0].alpha > 0 && draws[0].alpha < 0.4);
    assert.equal(ctx.globalAlpha, 0.8);
    depth.budget.frame();
    assert.equal(depth.castCreatureShadow(ctx, 'banker', { attackable: false }, 80, 50, 1, -1, shadowVec(0.5)), true);
    const town = draws.at(-1);
    assert.deepEqual(town.matrix.slice(4), [80, 50]);
    const player = { facing: { dx: 1, dy: 0 }, faceX: 1, turnT: 0 };
    const game = { jobClass: 'rogue', player, equipment: new Map([['weapon', 'bronze_dagger']]) };
    const heroOpts = () => playerSpriteOptions(game, null, 1000, true);
    const castHero = (opacity = 1, lift = 0, pose = null) => depth.castHeroShadow(ctx, heroOpts(), 100, 60, 1, shadowVec(0.5), opacity, lift, pose);
    painted.length = 0;
    assert.equal(castHero(), true);
    assert.deepEqual(painted, ['assets/creatures/hero/mascot/rogue.webp?v=plated-helm', 'assets/icons/item-bronze_dagger.webp']);
    const hero = draws.at(-1);
    assert.deepEqual(hero.matrix.slice(4), [100, 60]);
    assert.notEqual(hero.image, town.image, 'the hero and the townsperson each cast their own outline');
    assert.equal(castHero(0.4, 4), true);
    const lifted = draws.at(-1);
    assert.equal(lifted.image, hero.image);
    assert.ok(lifted.matrix[5] < hero.matrix[5] && lifted.alpha < hero.alpha, 'an airborne hero has a shifted, softer cast');
    assert.equal(canvases, 6);

    depth.budget.spend(1);
    const pose = heroShadowPose({ lean: 0.2, squash: 0.1 }, {});
    assert.equal(castHero(1, 0, pose), true);
    const heroStrike = draws.at(-1);
    assert.equal(heroStrike.image, hero.image);
    assert.deepEqual(heroStrike.matrix, hero.matrix, 'the hero still stands on the same point');
    assert.equal(heroStrike.lean, 0.2);
    assert.deepEqual(heroStrike.stretch, [1.06, 0.9]);
    assert.equal(canvases, 6, 'the new pose reuses the old shadow after the bake budget is spent');

    const boss = { boss: true, family: 'red_junglefowl', sprite: 'fowl' };
    const bossCast = (pose) => depth.castCreatureShadow(ctx, 'jago_rooster_king', boss, 120, 90, 1, 1, shadowVec(0.5), 1, pose);
    depth.budget.frame();
    assert.equal(bossCast(null), true);
    const bossRest = draws.at(-1);
    depth.budget.spend(1);
    const bossPose = {};
    assert.equal(bossCast(bossShadowPose(WIND_END, 400, 0, bossPose)), true);
    const wind = draws.at(-1);
    assert.equal(bossCast(bossShadowPose(STRIKE_AT, -1, 0, bossPose)), true);
    const strike = draws.at(-1);
    assert.ok(wind.lean < 0 && wind.stretch[1] < 1, 'the shadow gathers into the wind-up');
    assert.ok(strike.lean > 0 && strike.stretch[1] > 1, 'the shadow stretches into the strike');
    for (const phase of [wind, strike]) {
      assert.equal(phase.image, bossRest.image);
      assert.deepEqual(phase.matrix, bossRest.matrix, 'the boss stays on the same point');
    }
    assert.equal(canvases, 8, 'three phases use the same additional pair of canvases');

    depth.budget.frame();
    player.facing = { dx: 0, dy: -1 };
    game.equipment.set('weapon', 'iron_dagger');
    pending = 'assets/icons/item-iron_dagger.webp';
    assert.equal(castHero(), false, 'use the contact patch while new equipment is loading');
    assert.equal(canvases, 8);
    pending = '';
    painted.length = 0;
    assert.equal(castHero(), true);
    assert.deepEqual(painted, ['assets/creatures/hero/mascot/rogue-back.webp?v=plated-helm', 'assets/icons/item-iron_dagger.webp']);
    assert.notEqual(draws.at(-1).image, hero.image);
    assert.equal(canvases, 10, 'a changed rear stance bakes once');
  } finally {
    if (doc === undefined) delete globalThis.document; else globalThis.document = doc;
    if (prevImage === undefined) delete globalThis.Image; else globalThis.Image = prevImage;
  }
});

test('boardwalk supports have a small shallow contact where they meet the water', () => {
  const calls = [];
  const ctx = {
    createRadialGradient: () => ({ addColorStop() {} }),
    beginPath() {}, fill() {},
    ellipse(x, y, rx, ry) { calls.push({ x, y, rx, ry }); },
  };
  drawBoardwalkContact(ctx, 38, 64);
  drawBoardwalkContact(ctx, 58, 64);
  assert.deepEqual(calls, [{ x: 38, y: 64, rx: 5.5, ry: 2.2 }, { x: 58, y: 64, rx: 5.5, ry: 2.2 }]);
});

test('a single-blit contact shadow supports wide bodies, hover and heavy bosses', () => {
  const day = sunShadow(0.5);
  const shadow = (sprite, boss = false, single = true) => {
    const calls = [];
    const ctx = {
      globalAlpha: 1,
      createRadialGradient: () => ({ addColorStop() {} }),
      beginPath() {}, fill() {},
      ellipse(x, y, rx, ry) { calls.push({ x, y, rx, ry, alpha: this.globalAlpha }); },
    };
    drawCreatureContact(ctx, 70, 70, 1, { sprite, boss }, day, 0, null, single);
    assert.equal(ctx.globalAlpha, 1);
    return calls;
  };
  const [walker] = shadow('humanoid');
  const [crawler] = shadow('crab');
  const [hover] = shadow('bat');
  const [boss] = shadow('humanoid', true);
  assert.ok(crawler.rx > walker.rx && crawler.ry < walker.ry);
  assert.ok(hover.rx < walker.rx && hover.alpha < walker.alpha);
  assert.ok(boss.rx > walker.rx && boss.ry > walker.ry);
  assert.equal(shadow('crab').length, 1);
  assert.equal(shadow('crab', false, false).length, 2, 'a generic cast remains available while the silhouette is missing');
});
