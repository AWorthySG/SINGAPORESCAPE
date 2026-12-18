import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classAccent } from '../src/data/classColours.js';
import { drawHeroStrikeSpark, drawSwingArm } from '../src/render/heroAnimArt.js';
import { drawWeaponTrail, sampleHeroClip } from '../src/render/heroanim.js';
import { drawPlayer } from '../src/render/sprites.js';

function context() {
  const strokes = [], fills = [], stops = [];
  const no = () => {};
  return {
    strokes, fills, stops, globalAlpha: 1,
    save: no, restore: no, translate: no, rotate: no, scale: no, setLineDash: no,
    beginPath: no, closePath: no, moveTo: no, lineTo: no, quadraticCurveTo: no, bezierCurveTo: no, arc: no, ellipse: no, drawImage: no,
    createRadialGradient: () => ({ addColorStop(at, paint) { stops.push(paint); } }),
    stroke() { strokes.push(this.strokeStyle); }, fill() { fills.push(this.fillStyle); },
  };
}

const hasTint = (ctx, classId) => {
  const { rgb, colour } = classAccent(classId);
  return ctx.strokes.some((paint) => paint === colour || paint.startsWith(`rgba(${rgb},`));
};

function withArt(run) {
  const previous = globalThis.Image;
  globalThis.Image = class { constructor() { this.naturalWidth = this.naturalHeight = 120; this.complete = true; } };
  try { run(); }
  finally { if (previous === undefined) delete globalThis.Image; else globalThis.Image = previous; }
}

test('weapon trails keep a bright core, use the class edge and respect low graphics', () => {
  const trail = { kind: 'line', x0: 19, x1: 46, y: -8 };
  const anim = { kind: 'combat', ch: { trail: 0.5, impact: 1 }, trail };
  // Since #1195 the swoosh is a short motion taper; the contact spark keeps
  // a pale core inside its ink edge and takes the class colour as its rim.
  const legacy = context();
  drawWeaponTrail(legacy, anim);
  assert.ok(legacy.fills.includes('#fff0b4'));
  assert.ok(!hasTint(legacy, 'lancer'));
  const lancer = context();
  drawWeaponTrail(lancer, { ...anim, jobClass: 'lancer' });
  assert.ok(hasTint(lancer, 'lancer'));
  assert.ok(lancer.fills.includes('#fff0b4'));
  const low = context();
  drawWeaponTrail(low, { ...anim, jobClass: 'lancer', low: true });
  assert.deepEqual(low.strokes, []);
});

test('painted strikes use a class tint while muzzle sparks keep their gold fill', () => withArt(() => {
  const swordsman = context();
  assert.ok(drawSwingArm(swordsman, 'swordsman', { ch: { paint: 1, arc: 2.75, smear: 0.8, impact: 1 }, weapon: 'sword' }, 'main', 'melee', 9, -12));
  assert.ok(swordsman.strokes.includes(classAccent('swordsman').colour));
  assert.ok(swordsman.strokes.includes(classAccent('swordsman').light));
  const muzzle = context();
  drawHeroStrikeSpark(muzzle, 12, 3, 5, 0.8, true, classAccent('pistoler'));
  assert.ok(hasTint(muzzle, 'pistoler'));
  assert.ok(muzzle.fills.includes('#ffd24a'));
}));

test('a class preview draws ranged and magic casts from its clip clock alone, without a tinted glow', () => withArt(() => {
  const draw = (jobClass, weaponType, clip, u, effects = {}) => {
    const ctx = context();
    // Bow effects follow the bow in hand (#1004), so the archer holds a shortbow.
    const weapon = weaponType === 'ranged' ? 'shortbow' : null;
    const anim = sampleHeroClip(clip, u, { jobClass, kind: 'combat', weapon, ...effects });
    drawPlayer(ctx, 0, 0, { jobClass, anim, hasWeapon: true, weaponType });
    return ctx;
  };
  // #1195 removed the tinted swoosh and glow from the hero's bow draw and
  // orb cast; the class colour now shows in the world effects instead.
  for (const [jobClass, weaponType, clip, u, effects] of [
    ['archer', 'ranged', 'bow_quick', 0.3, {}], ['archer', 'ranged', 'bow_quick', 0.5, {}],
    ['archer', 'ranged', 'bow_quick', 0.3, { calm: true }], ['archer', 'ranged', 'bow_quick', 0.5, { low: true }],
    ['priest', 'magic', 'orb', 0.54, {}],
  ]) {
    const first = draw(jobClass, weaponType, clip, u, effects), again = draw(jobClass, weaponType, clip, u, effects);
    assert.deepEqual(again.strokes, first.strokes, `${jobClass} at ${u} depends only on the clip clock`);
    assert.ok(!hasTint(first, jobClass), `${jobClass} at ${u}`);
  }
}));
