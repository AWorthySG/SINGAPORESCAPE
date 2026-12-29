import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawPlayer, heroArtSrc, playerSpriteOptions } from '../src/render/sprites.js';
import { blendHeroFrame, sampleHeroClip } from '../src/render/heroanim.js';
import { TerrainFx } from '../src/render/terrainfx.js';

import { CLASSES } from '../src/data/classes.js';
import { TERRAIN } from '../src/data/world.js';
import { FISHER_FLIP_FLOP_ART, mascotBodySrc } from '../src/render/mascotHero.js';
import { FISHER_VEST_ART } from '../src/render/professionArt.js';

// Width, height and alpha flag are stored differently in lossy and lossless WebP.
function webpInfo(path) {
  const b = readFileSync(new URL('../' + path, import.meta.url));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF');
  if (b.toString('ascii', 12, 16) === 'VP8L') {
    assert.equal(b[20], 0x2f, `${path}: lossless WebP signature`);
    const flags = b.readUInt32LE(21);
    return { alpha: !!(flags & (1 << 28)), w: 1 + (flags & 0x3fff), h: 1 + ((flags >>> 14) & 0x3fff) };
  }
  assert.equal(b.toString('ascii', 12, 16), 'VP8X', `${path}: extended WebP (needed for alpha)`);
  return { alpha: !!(b[20] & 0x10), w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
}

test('every playable class ships a transparent portrait and matching front and rear frames', () => {
  for (const { id } of CLASSES) {
    const portrait = webpInfo(heroArtSrc(id).split('?')[0]);
    const front = webpInfo(mascotBodySrc(id));
    const rear = webpInfo(mascotBodySrc(id, true));
    assert.ok(portrait.alpha && front.alpha && rear.alpha, id);
    assert.equal(portrait.h, 256, id);
    assert.equal(front.h, 236, id);
    assert.deepEqual(front, rear, id);
  }
});

test('every playable class draws its mascot on both facings and while using a tool', () => {
  const previous = globalThis.Image;
  globalThis.Image = class { complete = true; naturalWidth = 100; naturalHeight = 100; };
  try {
    const drawn = (jobClass, extra = {}) => {
      const srcs = [];
      const noop = () => {};
      const ctx = new Proxy({ globalAlpha: 1, drawImage(img) { srcs.push(String(img.src)); } },
        { get: (o, k) => (k in o ? o[k] : noop) });
      drawPlayer(ctx, 50, 50, { time: 1000, jobClass, facing: { dx: 1, dy: 0 }, low: true,
        gait: { phase: 0.5, move: 1, run: false, turn: 0 }, ...extra });
      return srcs;
    };
    const facing = { dx: 0, dy: -1 };
    // Repainted mascots (the Dancer's hair, the Founder's hoodie) load with a ?v= revision.
    const has = (srcs, src) => srcs.some((s) => s.split('?')[0] === src);
    for (const { id } of CLASSES) {
      const front = drawn(id);
      const rear = drawn(id, { facing });
      assert.ok(has(front, mascotBodySrc(id)), id);
      assert.ok(has(rear, mascotBodySrc(id, true)), id);
      const anim = sampleHeroClip('woodcut', 0.5, { tool: 'bronze_axe', jobClass: id, low: true });
      const work = drawn(id, { facing, anim });
      assert.ok(has(work, mascotBodySrc(id)), id);
      assert.ok(work.some((s) => s.endsWith('/item-bronze_axe.webp')), id);
      assert.ok(work.every((s) => !/\/(rig|anim|puppet)\//.test(s)), id);
      if (id === 'fisher') {
        for (const layers of [front, rear, work]) assert.equal(layers.filter((src) => src === FISHER_FLIP_FLOP_ART).length, 2);
        assert.ok(front.includes(FISHER_VEST_ART) && work.includes(FISHER_VEST_ART));
        assert.ok(!rear.includes(FISHER_VEST_ART));
      }
    }
  } finally { if (previous === undefined) delete globalThis.Image; else globalThis.Image = previous; }
});

test('the shore reflection uses the same locked facing and animated turn as the hero', () => {
  const previous = globalThis.Image;
  globalThis.Image = class { complete = true; naturalWidth = 100; naturalHeight = 100; };
  try {
    const player = {
      alive: true, x: 1, y: 1, facing: { dx: 1, dy: 0 }, faceX: 1, turnT: 0,
      walkPhase: 0, animMove: 0, renderCenter: () => ({ x: 48, y: 48 }),
    };
    const game = { player, jobClass: 'rogue', world: { terrainAt: (_x, y) => y === 2 ? TERRAIN.WATER : TERRAIN.GRASS } };
    const shore = new TerrainFx();
    shore._reflect = (_ctx, _tiles, _ox, _oy, _x, _y, _time, _seed, draw) => draw();
    const draw = (paint) => {
      const body = [], scales = [];
      const ctx = new Proxy({ globalAlpha: 1,
        scale(x) { scales.push(x); },
        drawImage(img) { if (img.src?.includes('/mascot/')) body.push(img.src); },
      }, { get: (o, k) => k in o ? o[k] : () => {} });
      paint(ctx);
      return { body, scales };
    };
    const anim = sampleHeroClip('stab', 0.35, { jobClass: 'rogue', kind: 'combat', low: true });
    anim.look = { facing: { dx: 0, dy: -1 }, faceX: -1, turn: 0.25 };
    playerSpriteOptions(game, null, 1000, false);
    playerSpriteOptions(game, anim, 1016, false);
    for (const [time, rear] of [[1056, false], [1116, true]]) {
      const sprite = playerSpriteOptions(game, anim, time, false);
      const visible = draw((ctx) => drawPlayer(ctx, 48, 46, sprite));
      const reflected = draw((ctx) => shore.drawReflections(ctx, game, [], 0, 0, 128, 128, time, false, anim, sprite));
      assert.deepEqual(visible.body, [mascotBodySrc('rogue', rear) + '?v=plated-helm']);
      assert.ok(visible.scales[0] < 0, 'it faces the locked target during the swing');
      assert.deepEqual(reflected, visible);
    }
  } finally { if (previous === undefined) delete globalThis.Image; else globalThis.Image = previous; }
});

test('rear-facing Ninja and Sniper turn into work and blend between their weapon and tool', () => {
  const previous = globalThis.Image;
  globalThis.Image = class { complete = true; naturalWidth = 100; naturalHeight = 100; };
  try {
    for (const [jobClass, weaponId] of [['ninja', 'bronze_shuriken'], ['sniper', 'aworthy_rifle']]) {
      const entity = {}, blend = {}, draws = [], stack = [];
      const noop = () => {};
      const ctx = new Proxy({
        globalAlpha: 1,
        width: 1,
        save() { stack.push([this.globalAlpha, this.width]); },
        restore() { [this.globalAlpha, this.width] = stack.pop(); },
        scale(x) { this.width *= Math.abs(x); },
        drawImage(img) { draws.push({ src: img.src, alpha: this.globalAlpha, width: this.width }); },
      }, { get: (o, k) => (k in o ? o[k] : noop) });
      const draw = (time, id = 'idle') => {
        draws.length = 0;
        const tool = id === 'mine' ? 'bronze_pickaxe' : null;
        const anim = blendHeroFrame(blend, sampleHeroClip(id, 0.12, { jobClass, kind: tool ? 'skill' : 'pose', tool }), time);
        drawPlayer(ctx, 50, 50, { jobClass, weaponId, offhandWeaponId: null, entity, anim, time,
          hasWeapon: true, weaponType: 'ranged', facing: { dx: 0, dy: -1 }, gait: { phase: 0, move: 0, turn: 0 } });
        assert.equal(stack.length, 0);
        return {
          back: draws.find(({ src }) => src === mascotBodySrc(jobClass, true)),
          front: draws.find(({ src }) => src === mascotBodySrc(jobClass)),
          weapon: draws.find(({ src }) => src?.endsWith(`/item-${weaponId}.webp`)),
          tool: draws.find(({ src }) => src?.endsWith('/item-bronze_pickaxe.webp')),
        };
      };
      const resting = draw(1000);
      assert.ok(resting.back && resting.weapon?.alpha === 1, jobClass);
      const start = draw(1016, 'mine');
      assert.ok(start.back && start.weapon?.alpha === 1 && !start.tool, jobClass);
      const turning = draw(1056, 'mine');
      assert.ok(turning.back?.width < resting.back.width && !turning.front, jobClass);
      const blendIn = draw(1106, 'mine');
      assert.ok(blendIn.front?.width < 0.7, jobClass);
      assert.ok(blendIn.tool?.alpha > 0 && blendIn.weapon?.alpha > 0, jobClass);
      assert.ok(Math.abs(blendIn.tool.alpha + blendIn.weapon.alpha - 1) < 1e-9, jobClass);
      const working = draw(1180, 'mine');
      assert.ok(working.front && working.tool?.alpha === 1 && !working.weapon, jobClass);
      assert.ok(draw(1196).tool?.alpha === 1, jobClass);
      const blendOut = draw(1276);
      assert.equal(blendOut.tool?.alpha, 0.5, jobClass);
      assert.equal(blendOut.weapon?.alpha, 0.5, jobClass);
      const finished = draw(1360);
      assert.ok(finished.front && finished.weapon?.alpha === 1 && !finished.tool, jobClass);
      const backAgain = draw(1510);
      assert.ok(backAgain.back && backAgain.weapon?.alpha === 1, jobClass);
    }
  } finally { if (previous === undefined) delete globalThis.Image; else globalThis.Image = previous; }
});
