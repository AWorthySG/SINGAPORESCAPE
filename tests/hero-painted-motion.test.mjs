import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANIM_ART, drawHeroBack, drawSwingArm, heroBackReady } from '../src/render/heroAnimArt.js';
import { HERO_CLIPS, sampleHeroClip } from '../src/render/heroanim.js';
import { heroWalk } from '../src/render/motionkit.js';
import { drawPlayer } from '../src/render/sprites.js';
import { drawHeroRig } from '../src/render/heroRig.js';
import { ARMOUR_FAMILY, CLASSES, starterWeapon } from '../src/data/classes.js';
import { canDualWield, starterOffhand } from '../src/game/equipment.js';

function withPictures(run) {
  const previous = globalThis.Image;
  const images = new Map();
  globalThis.Image = class {
    constructor() { this.naturalWidth = 100; this.naturalHeight = 100; }
    set src(src) {
      this.path = src;
      this.complete = !src.endsWith('/zealot_backstrike.webp');
      images.set(src, this);
    }
    get src() { return this.path; }
  };
  try { run(images); }
  finally { if (previous === undefined) delete globalThis.Image; else globalThis.Image = previous; }
}

function recordArt() {
  const draws = [], stack = [], fists = [], trails = [];
  let angle = 0, scale = 1, x = 0, y = 0;
  return {
    globalAlpha: 1, draws, fists, trails,
    save() { stack.push([angle, scale, x, y, this.globalAlpha]); },
    restore() { [angle, scale, x, y, this.globalAlpha] = stack.pop(); },
    rotate(turn) { angle += turn; },
    scale(k) { scale *= k; },
    translate(dx, dy) {
      x += scale * (Math.cos(angle) * dx - Math.sin(angle) * dy);
      y += scale * (Math.sin(angle) * dx + Math.cos(angle) * dy);
    },
    drawImage(img, dx, dy, w, h) { draws.push({ src: img.src, dx, dy, w, h, x, y, angle, scale, alpha: this.globalAlpha }); },
    beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {}, rect() {}, clip() {}, ellipse() {},
    arc(cx, cy, radius) {
      fists.push([cx, cy]);
      if (radius >= 12) trails.push(x + scale * (Math.cos(angle) * cx - Math.sin(angle) * cy));
    },
    fill() {}, stroke() {},
  };
}

function direction(draw, frame) {
  const corners = [[draw.dx, draw.dy], [draw.dx + draw.w, draw.dy], [draw.dx, draw.dy + draw.h], [draw.dx + draw.w, draw.dy + draw.h]];
  const length = ([x, y]) => Math.hypot(x, y);
  const tip = frame.length === 6 ? [draw.dx + frame[4], draw.dy + frame[5]]
    : corners.reduce((a, b) => length(a) >= length(b) ? a : b);
  return { angle: draw.angle + Math.atan2(tip[1], tip[0]), reach: draw.scale * length(tip) };
}

test('painted arm cuts stay on the shoulder and keep a shared swing direction with one image', () => withPictures(() => {
  const shoulder = [9, -12];
  for (const [id, art] of Object.entries(ANIM_ART)) for (const hand of art.off ? ['main', 'off'] : ['main']) {
    const kind = ['archer', 'ranger'].includes(id) ? 'bow' : ['pistoler', 'sniper'].includes(id) ? 'gun' : 'melee';
    const tween = kind === 'melee' ? 1 : 0.2;
    const artAt = (arc) => {
      const ctx = recordArt();
      const anim = { low: true, tween, ch: { paint: 1, [hand === 'main' ? 'arc' : 'arc2']: arc } };
      assert.ok(drawSwingArm(ctx, id, anim, hand, kind, ...shoulder));
      assert.equal(ctx.draws.length, 1, `${id} keeps a single painted silhouette`);
      const [draw] = ctx.draws;
      assert.equal(draw.alpha, 1);
      if (draw.angle || draw.scale !== 1) assert.deepEqual([draw.x, draw.y], shoulder);
      assert.ok(draw.scale >= 0.90 && draw.scale <= 1.10, `${id} stays close to painted size`);
      return draw;
    };
    const frames = hand === 'main' ? art.swing : art.off;
    for (const [cut, from, to] of [[1.5, 'wind', 'mid'], [2.5, 'mid', 'follow']]) {
      const before = artAt(cut - 0.001), after = artAt(cut + 0.001);
      assert.notEqual(before.src, after.src);
      const a = direction(before, frames[from]), b = direction(after, frames[to]);
      assert.ok(Math.cos(a.angle - b.angle) > 0.9999, `${id} ${hand} smoothly crosses the ${cut} cut`);
      if (id === 'swordsman') assert.ok(Math.abs(a.reach - b.reach) < 0.2, 'the blade keeps a continuous reach');
    }
  }
}));

test('the Ninja waits for its matching rear outfit instead of drawing the older rig', () => withPictures((images) => {
  const opts = { jobClass: 'ninja', weaponId: 'bronze_shuriken', hasWeapon: true, facing: { dx: 0, dy: -1 }, calm: true };
  drawPlayer(recordArt(), 0, 0, opts);
  const rear = images.get('assets/creatures/hero/mascot/ninja-back.webp');
  assert.ok(rear);
  rear.complete = false;
  const loading = recordArt();
  drawPlayer(loading, 0, 0, opts);
  assert.ok(loading.draws.some(d => d.src.endsWith('/mascot/ninja.webp')));
  assert.ok(!loading.draws.some(d => d.src.endsWith('/ninja_backbody.webp')));
  rear.complete = true;
  const ready = recordArt();
  drawPlayer(ready, 0, 0, opts);
  assert.ok(ready.draws.some(d => d.src.endsWith('/mascot/ninja-back.webp')));
}));

test('rear readiness waits for every part and the view selector can override heading', () => withPictures((images) => {
  assert.equal(heroBackReady('missing'), false);
  assert.equal(heroBackReady('zealot'), false);
  images.get('assets/creatures/hero/anim/zealot_backstrike.webp').complete = true;
  assert.equal(heroBackReady('zealot'), true);
  const opts = { jobClass: 'zealot', facing: { dx: 1, dy: 0 }, anim: { ch: { mix: 1 } } };
  assert.equal(drawHeroBack(recordArt(), opts), false);
  assert.equal(drawHeroBack(recordArt(), { ...opts, backView: true }), true);
  assert.equal(drawHeroBack(recordArt(), { jobClass: 'zealot', facing: { dx: 0, dy: -1 }, backView: false }), false);
}));

test('rear swings turn the painted torso and weapon together over grounded feet', () => withPictures(() => {
  const frame = (ch) => {
    const ctx = recordArt();
    drawHeroBack(ctx, { jobClass: 'swordsman', backView: true, anim: { ch } });
    return ctx.draws;
  };
  const rest = frame({}), wind = frame({ sword: -0.8 }), release = frame({ sword: 1.6, strike: 1 });
  assert.deepEqual(wind.slice(0, 2), rest.slice(0, 2));
  assert.deepEqual(release.slice(0, 2), rest.slice(0, 2));
  assert.ok(wind[2].angle < 0 && release[2].angle > 0);
  assert.ok(wind.at(-1).src.endsWith('_backarm.webp'));
  assert.ok(release.at(-1).src.endsWith('_backstrike.webp'));
  const back = ANIM_ART.swordsman.back;
  const [sx, sy] = back.weaponShoulder;
  for (const [draws, pose] of [[wind, back.arm], [release, back.strike]]) {
    const { x, y, angle } = draws[2];
    const arm = draws.at(-1), c = Math.cos(angle), s = Math.sin(angle);
    assert.ok(Math.abs(arm.x - (x + sx * c - sy * s)) < 1e-9);
    assert.ok(Math.abs(arm.y - (y + sx * s + sy * c)) < 1e-9);
    assert.equal(arm.angle, angle + pose[4]);
  }
}));

test('the rear view uses the shared walk cycle and adds any clip lifts', () => withPictures(() => {
  const gait = { phase: 0.5, move: 1 };
  for (const calm of [false, true]) {
    const ctx = recordArt();
    const ch = { liftF: 2, liftB: 1, crouch: 0.8 };
    drawHeroBack(ctx, { jobClass: 'swordsman', backView: true, gait, calm, anim: { ch } });
    const { liftB, liftF, rise } = heroWalk(gait, calm);
    assert.equal(15 - ctx.draws[0].h - ctx.draws[0].dy, liftB + ch.liftB);
    assert.equal(15 - ctx.draws[1].h - ctx.draws[1].dy, liftF + ch.liftF);
    assert.equal(ctx.draws[2].dy, ANIM_ART.swordsman.back.body[1] + (ch.crouch - rise));
  }
}));

test('the Swordsman carries a buckler in the rear view while a shield is equipped', () => withPictures(() => {
  for (const hasShield of [true, false]) {
    const ctx = recordArt();
    assert.ok(drawHeroBack(ctx, { jobClass: 'swordsman', backView: true, hasShield }));
    assert.ok(ctx.draws.some(({ src }) => src.endsWith(hasShield ? '_backbuckler.webp' : '_backother.webp')));
  }
}));

test('the exact Swordsman uses painted hands and the same rear buckler socket through a cut', () => withPictures(() => {
  const swordsman = { jobClass: 'swordsman', backView: true, hasShield: true, weaponId: 'bronze_sword' };
  const rearAt = (u, arm) => {
    const ctx = recordArt();
    const anim = u === null ? undefined : sampleHeroClip('slash', u, { kind: 'combat', jobClass: 'swordsman', weapon: 'sword' });
    assert.ok(drawHeroBack(ctx, { ...swordsman, anim }));
    const sleeve = ctx.draws.filter(({ src }) => src.endsWith(`/swordsman_${arm}.webp`));
    assert.equal(sleeve.length, 2, 'the clipped arm and fingertips frame the equipped blade');
    assert.ok(sleeve.every(({ x, y }) => x < 0 && y < 0), 'the arm stays on the rear weapon shoulder');
    assert.equal(ctx.fists.length, 0, 'no round placeholder fist sits over the painted hand');
    assert.deepEqual(ctx.draws.filter(({ src }) => src.includes('/item-')).map(({ src }) => src.split('/').at(-1)), ['item-bronze_sword.webp']);
    const shield = ctx.draws.filter(({ src }) => src.endsWith('/swordsman_backbuckler.webp'));
    assert.equal(shield.length, 1, 'one painted buckler remains on the opposite shoulder');
    assert.ok(shield[0].x > 0 && shield[0].y < 0);
    return shield[0].angle;
  };
  assert.notEqual(rearAt(null, 'backarm'), rearAt(0.47, 'backstrike'), 'the shield reacts as the cut lands');
}));

// A context that keeps the full transform and reports it, as a canvas does.
// Since #1194 the slash taper follows the painted hand through the actual
// drawing transform, so the plain recorder above can't place it.
function transformArt() {
  let m = [1, 0, 0, 1, 0, 0], path = [];
  const stack = [], tapers = [];
  const mul = (n) => {
    const [a, b, c, d, e, f] = m;
    m = [a * n[0] + c * n[1], b * n[0] + d * n[1], a * n[2] + c * n[3], b * n[2] + d * n[3], a * n[4] + c * n[5] + e, b * n[4] + d * n[5] + f];
  };
  const at = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const ctx = {
    globalAlpha: 1, tapers,
    save() { stack.push([m, this.globalAlpha]); },
    restore() { [m, this.globalAlpha] = stack.pop(); },
    translate(x, y) { mul([1, 0, 0, 1, x, y]); },
    rotate(t) { mul([Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0]); },
    scale(x, y = x) { mul([x, 0, 0, y, 0, 0]); },
    transform(a, b, c, d, e, f) { mul([a, b, c, d, e, f]); },
    setTransform(a, b, c, d, e, f) { m = typeof a === 'object' ? [a.a, a.b, a.c, a.d, a.e, a.f] : [a, b, c, d, e, f]; },
    getTransform() { return { a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] }; },
    beginPath() { path = []; }, moveTo(x, y) { path.push(at(x, y)); }, lineTo(x, y) { path.push(at(x, y)); },
    // The taper is the only three-point fill in a swing.
    fill() { if (path.length === 3) tapers.push(path); },
  };
  return new Proxy(ctx, { get: (obj, key) => key in obj ? obj[key] : () => {} });
}

test('the Swordsman’s rear slash trail follows the sword to the other side', () => withPictures(() => {
  const north = { dx: 0, dy: -1 };
  const hit = HERO_CLIPS.slash.hits[0];
  for (const [facing, weaponId, direction] of [
    [{ dx: 1, dy: 0 }, 'bronze_sword', 1],
    [north, 'bronze_sword', -1],
    [north, undefined, -1],
  ]) {
    // The taper needs two frames of the same swing to see the tip move.
    const trace = { ms: 500 }, tips = [];
    for (let u = hit - .06; u <= hit + .001; u += .02) {
      const ctx = transformArt();
      const anim = { ...sampleHeroClip('slash', u, { kind: 'combat', jobClass: 'swordsman', weapon: 'sword' }), trace };
      drawPlayer(ctx, 0, 0, { jobClass: 'swordsman', weaponId, hasWeapon: true, facing, anim });
      for (const taper of ctx.tapers) tips.push(...taper.map(([x]) => x));
    }
    assert.ok(tips.length > 0, 'the rendered swing leaves a trail');
    assert.ok(tips.every(x => x * direction > 0), 'the trail is on the sword side only');
  }
}));

test('a rear-facing Archer carries the equipped crossbow through aim and shot', () => withPictures((images) => {
  const opts = { jobClass: 'archer', backView: true, weaponId: 'bronze_crossbow', offhandWeaponId: null,
    appearance: { weapon: 'oak_shortbow' } };
  assert.ok(heroBackReady(opts.jobClass, opts));
  assert.ok(images.has('assets/creatures/hero/anim/archer_backbody.webp'));
  assert.ok(!images.has('assets/creatures/hero/anim/archer_backarm.webp'), 'readiness needs only weapon-free art');
  const itemAt = (anim) => {
    const ctx = recordArt();
    assert.ok(drawHeroBack(ctx, { ...opts, anim }));
    const item = ctx.draws.find(({ src }) => src.endsWith('/item-bronze_crossbow.webp'));
    assert.ok(item, 'the exact crossbow is visible');
    assert.ok(!ctx.draws.some(({ src }) => /shortbow|_(backarm|backstrike)\.webp$/.test(src)), 'no baked or mismatched bow');
    assert.equal(ctx.fists.length, 2, 'the other hand braces the crossbow');
    assert.ok(ctx.fists[1][0] < ctx.fists[0][0], 'the support point mirrors with the stock');
    return [item.x, item.y, item.angle];
  };
  const rest = itemAt(), aim = itemAt(sampleHeroClip('crossbow', 0.4, { kind: 'combat' }));
  const release = itemAt(sampleHeroClip('crossbow', 0.62, { kind: 'combat' }));
  assert.notDeepEqual(aim, rest);
  assert.notDeepEqual(release, aim);
}));

test('real rear poses draw the two equipped weapons independently and leave empty hands bare', () => withPictures(() => {
  const draw = (opts) => {
    const ctx = recordArt();
    assert.ok(drawHeroBack(ctx, { jobClass: 'rogue', backView: true, ...opts }));
    assert.ok(!ctx.draws.some(({ src }) => /_(backarm|backstrike)\.webp$/.test(src)));
    return ctx.draws.filter(({ src }) => src.includes('/item-'));
  };
  const pair = draw({ weaponId: 'iron_dagger', offhandWeaponId: 'dragon_dagger' });
  assert.deepEqual(pair.map(({ src }) => src.split('/').at(-1)), ['item-dragon_dagger.webp', 'item-iron_dagger.webp']);
  assert.ok(pair[0].x > 0 && pair[1].x < 0, 'the two daggers stay on opposite sides of the torso');
  assert.deepEqual(draw({ weaponId: null, offhandWeaponId: null }), []);
  const shield = recordArt();
  assert.ok(drawHeroBack(shield, { jobClass: 'swordsman', backView: true, weaponId: null, offhandWeaponId: null, hasShield: true }));
  assert.ok(shield.draws.some(({ src }) => src.endsWith('_backbuckler.webp')));
}));

test('rear combat poses keep both claws and put thrown items away at each hand’s release', () => withPictures(() => {
  const items = (opts) => {
    const ctx = recordArt();
    assert.ok(drawHeroBack(ctx, { ...opts, backView: true }));
    return ctx.draws.filter(({ src }) => src.includes('/item-')).map(({ src }) => src.split('/').at(-1));
  };
  assert.deepEqual(items({ jobClass: 'brawler', weaponId: 'bronze_claws', offhandWeaponId: null }),
    ['item-bronze_claws.webp', 'item-bronze_claws.webp']);
  const ninja = { jobClass: 'ninja', weaponId: 'bronze_shuriken', offhandWeaponId: 'iron_shuriken' };
  assert.deepEqual(items({ ...ninja, anim: sampleHeroClip('throw_dual', 0.30) }),
    ['item-iron_shuriken.webp', 'item-bronze_shuriken.webp']);
  assert.deepEqual(items({ ...ninja, anim: sampleHeroClip('throw_dual', 0.50) }), ['item-iron_shuriken.webp']);
  assert.deepEqual(items({ ...ninja, anim: sampleHeroClip('throw_dual', 0.80) }), []);
  assert.deepEqual(items({ ...ninja, anim: sampleHeroClip('throw_dual', 0.99) }),
    ['item-iron_shuriken.webp', 'item-bronze_shuriken.webp']);
}));

test('the Brawler keeps both original gi sleeves as the claws fade at their grips', () => withPictures(() => {
  const opts = { jobClass: 'brawler', weaponId: 'bronze_claws', offhandWeaponId: null, appearance: { body: 'leather_body' } };
  for (const mix of [0, .4, 1]) {
    const ctx = recordArt();
    const anim = sampleHeroClip(mix ? 'stall' : 'idle', .48, { jobClass: 'brawler' });
    anim.ch.mix = mix;
    assert.ok(drawHeroRig(ctx, { ...opts, anim }));
    const sleeves = ctx.draws.filter(d => d.src.endsWith('/brawler_hand.webp'));
    assert.deepEqual(sleeves.map(d => [d.x, d.alpha]), [[-8.4, 1], [18.5, 1]]);
    assert.ok(!ctx.draws.some(d => d.src.endsWith('/item-leather_body.webp')));
    const claws = ctx.draws.filter(d => d.src.endsWith('/item-bronze_claws.webp'));
    assert.deepEqual(claws.map(d => d.alpha), mix < 1 ? [1 - mix, 1 - mix] : []);
  }
}));

test('all classes keep the original outfit as their equipped weapons fade for theft', () => withPictures(() => {
  const outfits = { plate: 'bronze_chainbody', leather: 'leather_body', hide: 'studded_body', robes: 'wizard_robe_top', dancewear: 'silk_dancer_top' };
  for (const { id, style } of CLASSES) {
    const weaponId = starterWeapon(id), offhandWeaponId = canDualWield(weaponId) ? starterOffhand(id) : null;
    const body = outfits[ARMOUR_FAMILY[id]];
    const gear = [weaponId];
    if (offhandWeaponId) gear.push(offhandWeaponId);
    else if (id === 'brawler') gear.push(weaponId);
    for (const mix of [.4, 1]) {
      const ctx = recordArt();
      const anim = sampleHeroClip('stall', .48, { jobClass: id });
      anim.ch.mix = mix;
      drawPlayer(ctx, 0, 0, { jobClass: id, weaponId, offhandWeaponId, hasWeapon: true,
        weaponType: style, appearance: { body }, anim, facing: { dx: 1, dy: 0 }, time: 800 });
      // (Repainted mascots load with a ?v= revision.)
      assert.ok(ctx.draws.some(d => d.alpha === 1 && d.src.split('?')[0].endsWith(`/hero/mascot/${id}.webp`)), `${id} has its painted outfit`);
      const items = ctx.draws.filter(d => d.src.includes('/item-'));
      assert.deepEqual(items.map(d => [d.src.split('?')[0].split('/').at(-1), d.alpha]).sort(),
        mix < 1 ? gear.map(item => [`item-${item}.webp`, 1 - mix]).sort() : [], `${id} puts away its weapons at ${mix} mix`);
    }
  }
}));
