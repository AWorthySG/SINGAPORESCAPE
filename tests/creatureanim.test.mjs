// Creature animation polish (src/render/creatureanim.js): each creature's own
// rhythm (not tied to where it is on screen), steps in time with its feet, the
// odd idle fidget, a crisp hit flash, a charge glow that builds, the respawn
// pop, the fall, and the quickening throb of marked ground. All headless.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { Renderer } from '../src/render/renderer.js';
import { drawCreature, drawRigParts } from '../src/render/sprites.js';
import { CREATURE_RIGS, followThrough } from '../src/render/creatureRigs.js';
import { STRIKE_AT } from '../src/render/motionkit.js';
import {
  animSeed, animTempo, stepLift, stepRock, fidget, FIDGET_MS, hitFlash, flinch, HURT_MS,
  bossBrace, bossRelease, bossRecoil, creatureGait, creatureKinetics,
  windupAge, telegraphGlow, telegraphShake, spawnPose, deathPose, hazardPulse, hazardIn, lionTell, townGesture,
} from '../src/render/creatureanim.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
const freshGame = () => {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass('swordsman');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
};
function stubCtx() {
  const noop = () => {}, grad = { addColorStop: noop };
  const ctx = {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, font: '', textAlign: '', textBaseline: '', lineCap: '', lineJoin: '',
    globalCompositeOperation: 'source-over', measureText: () => ({ width: 10 }), createRadialGradient: () => grad, createLinearGradient: () => grad,
  };
  for (const k of ['save', 'restore', 'translate', 'scale', 'rotate', 'clip', 'setTransform', 'setLineDash', 'transform', 'beginPath', 'closePath',
    'moveTo', 'lineTo', 'arc', 'ellipse', 'rect', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo', 'fill', 'stroke', 'fillRect', 'strokeRect',
    'clearRect', 'fillText', 'strokeText', 'drawImage']) ctx[k] = noop;
  return ctx;
}

test('the crab raises its claw before contact and the Lion bows before its mane lights', () => {
  const claw = CREATURE_RIGS.mud_crab.parts.claw;
  assert.ok(claw.shift(0, { attackK: .27 }) < 0);
  assert.ok(claw.swap({ attackK: .27 }));
  assert.ok(claw.shift(0, { attackK: .8 }) === 0);
  assert.ok(lionTell(150).bow > .5);
  assert.equal(lionTell(150).glow, 0);
  assert.ok(lionTell(430).glow > .8);
  const head = CREATURE_RIGS.lion_of_light.parts.head;
  assert.ok(head.shift(0, { windAge: 150 }) > 2);
  assert.equal(head.shift(0, { windAge: 150, calm: true }), 0);
});

test('working mascots have their own gestures and walking weight', () => {
  const hawker = townGesture('hawker', 230, 0, .5, 0);
  const banker = townGesture('banker', 230, 0, .5, 0);
  assert.ok(hawker.work && banker.work && hawker.arm > banker.arm);
  assert.ok(townGesture('hawker', 230, 0, .5, 1).lift > townGesture('banker', 230, 0, .5, 1).lift);
  assert.equal(townGesture('hawker', 230, 0, .5, 1).arm, 0, 'work stops as the mascot walks');

  const arm = (move) => townGesture('hawker', 255, 0, .5, move).arm;
  assert.ok(Math.abs(arm(.0599) - arm(.0601)) < .001, 'taking a first step does not cut off an active stroke');
  assert.ok(arm(.18) > arm(.32) && arm(.32) > arm(.55) && arm(.55) > 0);
});

// ---------------- Its own rhythm ----------------
test('each creature keeps one animation seed of its own, wherever it is drawn', () => {
  const a = { spawnX: 10, spawnY: 20 }, b = { spawnX: 11, spawnY: 20 };
  const sa = animSeed(a, 100);
  assert.ok(sa >= 0 && sa < 1000);
  assert.equal(animSeed(a, 400), sa, 'the screen position (the fallback) no longer moves it');
  assert.equal(animSeed(a, -73.5), sa);
  assert.notEqual(animSeed(b), sa, 'neighbours get different rhythms');
  assert.equal(animSeed(null, 42), 42, 'with no creature (a preview), the fallback stands in');
  // A pack of twenty: their tempos spread out rather than all matching.
  const tempos = Array.from({ length: 20 }, (_, i) => animTempo(animSeed({ spawnX: i, spawnY: 3 })));
  for (const t of tempos) assert.ok(t >= 0.85 && t <= 1.15, `tempo ${t}`);
  assert.ok(Math.max(...tempos) - Math.min(...tempos) > 0.1, 'tempos vary across a pack');
});

test('a walker lifts mid-stride and plants on each tile, rocking one way then the other', () => {
  for (const w of [0, 1, 2, 7]) assert.ok(stepLift(w) < 1e-9, `planted at ${w}`);
  for (const w of [0.5, 1.5, 3.5]) assert.ok(Math.abs(stepLift(w) - 1) < 1e-9, `mid-stride at ${w}`);
  assert.ok(stepRock(0.5) > 0 && stepRock(1.5) < 0, 'rocks to alternate sides on alternate steps');
  // Smooth in the walk phase: at 60fps and one tile per 600ms, a frame moves it by at most ~0.09.
  let worst = 0;
  for (let i = 1; i < 200; i++) worst = Math.max(worst, Math.abs(stepLift(i * 0.0278) - stepLift((i - 1) * 0.0278)));
  assert.ok(worst < 0.1, `no jumps between frames (${worst})`);
});

test('heavy steps stay planted longer, skitterers take short double steps, and slimes spring', () => {
  const frame = (sprite, walk, calm = false, move = 1) => creatureGait({ walk, move, calm }, 700, 19,
    creatureKinetics(sprite), false, {});
  assert.ok(frame('golem', .18).dy >= 0 && frame('beast', .18).dy < -.2);
  assert.ok(frame('slime', .53).dy < frame('beast', .53).dy - .7);
  assert.ok(frame('slime', 0).sy < frame('golem', 0).sy, 'gelatin compresses more than stone');
  assert.ok(Math.abs(frame('spider', .24).dy - frame('spider', .74).dy) < 1e-9);
  assert.ok(Math.abs(frame('spider', .5).dy) < 1e-9, 'the second set of feet plants halfway through the tile');
  assert.ok(Math.abs(frame('beast', .48, true).dy) < Math.abs(frame('beast', .48).dy) * .4);
  assert.equal(frame('beast', .48, true).rot, 0);
  assert.ok(Math.abs(frame('beast', .48, false, .1).dy) < .3, 'eases down as movement weight falls');
  const glide = creatureKinetics('beast', null, 'swim');
  const opts = { walk: .46, move: 1 };
  const out = {};
  assert.equal(creatureGait(opts, 900, 19, glide, false, out), out);
  assert.ok(Math.abs(out.dy) < .6, 'a swimmer glides rather than hopping');
});

test('a boss braces before the blow and opens quickly at release, then recoils to rest', () => {
  assert.equal(bossBrace(-1), 0);
  assert.ok(bossBrace(300) > .5);
  assert.equal(bossBrace(550), 1);
  assert.equal(bossRelease(0), 0);
  assert.equal(bossRelease(.14), 1);
  assert.equal(bossRecoil(.14), 0);
  assert.ok(bossRelease(.5) < .32 && bossRecoil(.5) > .6);
  assert.ok(bossRelease(1) < 1e-9 && bossRecoil(1) < 1e-9);
  const { head, limb } = CREATURE_RIGS.durian_behemoth.parts;
  assert.ok(head.swing(0, { windAge: 500 }) > .05);
  assert.ok(head.swing(0, { castK: .14 }) < -.1);
  assert.ok(Math.abs(head.swing(0, { castK: .14, calm: true })) < .054);
  assert.ok(head.swap({ castK: .22 }) && !head.swap({ castK: .6 }));
  assert.ok(limb.swing(0, { castK: .14 }) < -.3 && limb.swing(0, { castK: .64 }) > 0);
});

test('trailing monster parts respond after contact and settle back on their original poses', () => {
  const tail = CREATURE_RIGS.sea_snake.parts.tail;
  const wing = CREATURE_RIGS.hornbill.parts.wing_near;
  const at = (part, attackK, extra) => part.swing(0, { attackK, ...extra });
  assert.equal(at(tail, STRIKE_AT), at(tail, -1));
  assert.ok(at(tail, .64) > at(tail, -1) + .23);
  assert.ok(at(tail, .88) < at(tail, -1) - .055);
  assert.notEqual(at(wing, .64), at(wing, .64, { trim: true }));
  assert.equal(at(tail, 1), at(tail, -1));
  assert.equal(followThrough({ attackK: .64, calm: true }, 1), 0);
  assert.equal(followThrough({ attackK: .64, low: true }, 1), 0);
});

function drawnLimb(rig, time, attackK, opts = {}) {
  const imgs = Object.fromEntries(rig.files.map((name) => [name, name]));
  let angle = 0, limb;
  const ctx = { save() {}, restore() {}, transform(a, b) { angle = Math.atan2(b, a); },
    drawImage(img) { if (img === 'limb' || img === 'limb_strike') limb = { angle, img }; } };
  drawRigParts(ctx, rig, imgs, { time, attackK, ...opts }, time, -20, -30, 40, 40);
  return limb;
}

test('an interrupted boss swing leaves the painted arm where it was and still lands on the beat', () => {
  const rig = CREATURE_RIGS.durian_behemoth, entity = {};
  const outgoing = drawnLimb(rig, 1000, .60, { entity });
  const restart = drawnLimb(rig, 1016, .02, { entity }), fresh = drawnLimb(rig, 1016, .02);
  assert.ok(outgoing.img === 'limb_strike' && restart.img === 'limb');
  assert.ok(Math.abs(outgoing.angle - fresh.angle) > .24, 'the old hard reset is visible without carry');
  assert.ok(Math.abs(outgoing.angle - restart.angle) < 1e-8, 'the interruption preserves the visible arm angle');
  const halfway = drawnLimb(rig, 1050, .15, { entity }), next = drawnLimb(rig, 1050, .15);
  assert.ok(Math.abs(halfway.angle - next.angle) < Math.abs(restart.angle - fresh.angle), 'the offset is easing out');
  // An unusually fast new impact is still authored, even with time left over in the carry.
  assert.deepEqual(drawnLimb(rig, 1070, STRIKE_AT, { entity }), drawnLimb(rig, 1070, STRIKE_AT));
});

test('a reposed limb carries through an alternate drawing into a cast and bypasses carry when quiet', () => {
  const rig = CREATURE_RIGS.goblin_warchief, entity = {};
  const previous = drawnLimb(rig, 1000, .60, { entity });
  const release = drawnLimb(rig, 1016, -1, { entity, castK: .01 });
  assert.equal(release.img, 'limb');
  assert.ok(Math.abs(release.angle - previous.angle + rig.parts.limb.strikeJoin) < 1e-8, 'keeps the joined silhouette angle');
  assert.deepEqual(drawnLimb(rig, 1040, -1, { entity, castK: .14 }), drawnLimb(rig, 1040, -1, { castK: .14 }));
  assert.deepEqual(drawnLimb(rig, 1056, .015, { entity, calm: true }), drawnLimb(rig, 1056, .015, { calm: true }));
  drawnLimb(rig, 1100, .7, { entity });
  assert.deepEqual(drawnLimb(rig, 1600, .03, { entity }), drawnLimb(rig, 1600, .03), 'drops old pose after time off-screen');
});

test('idle fidgets come now and then, on each creature\'s own clock', () => {
  const seeds = [12.5, 301.2, 777.7];
  for (const s of seeds) {
    let on = 0, max = 0;
    for (let t = 0; t < 60000; t += 10) { const f = fidget(t, s); if (f > 0) on++; max = Math.max(max, f); }
    assert.ok(max <= 1 && max > 0.95, 'rises to a full little hop');
    assert.ok(on / 6000 < 0.1, `mostly still (${(on / 60).toFixed(1)}% of the time)`);
  }
  // Two creatures don't hop at the same moments.
  let both = 0, either = 0;
  for (let t = 0; t < 60000; t += 10) { const a = fidget(t, seeds[0]) > 0, b = fidget(t, seeds[1]) > 0; if (a && b) both++; if (a || b) either++; }
  assert.ok(both < either * 0.3, 'out of step with each other');
  assert.ok(FIDGET_MS < 500, 'a fidget is brief');
});

// ---------------- Struck ----------------
test('the hit flash is a crisp bright frame that fades fast, and the shudder eases out', () => {
  assert.equal(hitFlash(0), 0); assert.equal(hitFlash(undefined), 0);
  assert.ok(hitFlash(HURT_MS) > 0.7, 'bright as the blow lands');
  let last = Infinity;
  for (let h = HURT_MS; h > 0; h -= 5) { const f = hitFlash(h); assert.ok(f <= last + 1e-9, 'never brightens again'); last = f; }
  assert.ok(hitFlash(10) < 0.02, 'all but gone by the end');
  assert.ok(hitFlash(HURT_MS / 2) < 0.5 * hitFlash(HURT_MS), 'half way through, well under half as bright');
  assert.equal(flinch(0), 0);
  assert.equal(flinch(HURT_MS), 1);
  assert.ok(flinch(HURT_MS / 2) < 0.5, 'eases out rather than stopping dead');
});

// ---------------- Charging a heavy blow ----------------
test('a charging blow\'s glow builds and throbs slowly, with no strobing', () => {
  const n = { windup: 0 };
  assert.equal(windupAge(n, 1000), -1);
  n.windup = 1;
  assert.equal(windupAge(n, 1000), 0, 'noted the first frame it is seen charging');
  assert.equal(windupAge(n, 1300), 300);
  n.windup = 0;
  assert.equal(windupAge(n, 1400), -1);
  n.windup = 1;
  assert.equal(windupAge(n, 2000), 0, 'a fresh charge starts again from nothing');
  assert.equal(telegraphGlow(-1), 0);
  let worst = 0, early = 0, late = 0;
  for (let a = 0; a < 1500; a += 16) {
    const g = telegraphGlow(a), g2 = telegraphGlow(a + 16);
    assert.ok(g >= 0 && g <= 0.35, `glow ${g}`);
    worst = Math.max(worst, Math.abs(g2 - g));
    if (a < 150) early = Math.max(early, g); else if (a > 600) late = Math.max(late, g);
  }
  assert.ok(worst < 0.03, `smooth from frame to frame (${worst.toFixed(3)})`);
  assert.ok(late > early + 0.08, 'stronger once the blow is close');
  assert.equal(telegraphShake(-1), 0);
  assert.ok(telegraphShake(0) < telegraphShake(400) && telegraphShake(2000) === 1, 'trembles harder as it nears');
});

// ---------------- Coming back and falling ----------------
test('a respawn pops up out of the ground, overshoots a little and settles', () => {
  const out = {};
  const s0 = spawnPose(0, out);
  assert.equal(s0, out, 'reuses the object it is given');
  assert.equal(s0.a, 0); assert.ok(s0.sx < 0.5 && s0.sy < 0.5, 'starts small');
  const s1 = spawnPose(1);
  assert.equal(s1.a, 1); assert.ok(Math.abs(s1.sx - 1) < 1e-9 && Math.abs(s1.sy - 1) < 1e-9, 'ends at its own size');
  let peak = 0, lastA = 0;
  for (let k = 0; k <= 1; k += 0.02) {
    const p = spawnPose(k); peak = Math.max(peak, (p.sx + p.sy) / 2);
    assert.ok(p.a >= lastA - 1e-9, 'only ever fades in'); lastA = p.a;
  }
  assert.ok(peak > 1.02 && peak < 1.15, `a small overshoot (${peak.toFixed(3)})`);
});

test('a felled creature jolts, tips over faster and faster, bumps the ground and fades', () => {
  const p0 = deathPose(0);
  assert.ok(Math.abs(p0.rot) < 1e-9); assert.equal(p0.a, 1);
  const jolt = deathPose(0.07);
  assert.ok(jolt.sy > 1.05 && jolt.sx < 1, 'a jolt upright as the blow lands');
  const r = (k) => deathPose(k).rot;
  assert.ok(r(0.3) - r(0.2) < r(0.55) - r(0.45), 'tips faster as it goes');
  assert.ok(r(0.7) < 0.95 && r(0.9) === 1, 'bounces once on landing, then lies still');
  assert.equal(deathPose(1).a, 0, 'gone at the end');
  let last = 1;
  for (let k = 0; k <= 1; k += 0.05) { const a = deathPose(k).a; assert.ok(a <= last + 1e-9); last = a; }
});

test('marked ground throbs smoothly and quickens as the blow nears', () => {
  const dur = 1800;
  assert.equal(hazardPulse(0, dur), 0, 'starts calm');
  assert.equal(hazardPulse(-5, dur), 0);
  const peaks = (from, to) => {
    let n = 0;
    for (let a = from + 10; a < to - 10; a += 10) { const p = hazardPulse(a, dur); if (p > hazardPulse(a - 10, dur) && p >= hazardPulse(a + 10, dur)) n++; }
    return n;
  };
  assert.ok(peaks(dur / 2, dur) > peaks(0, dur / 2), 'more beats in the second half');
  let worst = 0;
  for (let a = 0; a < dur; a += 16) worst = Math.max(worst, Math.abs(hazardPulse(a + 16, dur) - hazardPulse(a, dur)));
  assert.ok(worst < 0.25, `no flicker between frames (${worst.toFixed(3)})`);
  assert.equal(hazardIn(0), 0); assert.equal(hazardIn(500), 1);
});

// ---------------- Headless drawing ----------------
test('creatures draw headless with every new option, in full and low graphics', () => {
  const ctx = stubCtx();
  const ent = { spawnX: 3, spawnY: 4 };
  for (const low of [false, true]) {
    for (const o of [
      { walk: 0.3, move: 1, moving: true }, { hurt: 150, calm: true }, { windup: true, windAge: 300 },
      { windup: true }, { attackK: 0.5 }, { time: 123456 },
    ]) {
      assert.doesNotThrow(() => drawCreature(ctx, 'goblin', 50, 50, { time: 1000, entity: ent, sprite: 'humanoid', color: '#5a5', family: 'goblin', low, ...o }));
      assert.doesNotThrow(() => drawCreature(ctx, 'banker', 50, 50, { time: 1000, entity: ent, low, ...o }));
    }
  }
});

test('the renderer draws spawning, dying and charging monsters without touching the game', () => {
  const g = freshGame();
  const ctx = stubCtx();
  g.camera.resize(800, 600);
  g.camera.follow(g.player.x * 32, g.player.y * 32);
  const r = new Renderer(g, {}, ctx);
  const foes = g.nearbyNpcs().filter((n) => n.attackable && n.alive).slice(0, 3);
  assert.ok(foes.length >= 2, 'monsters nearby');
  // Bring them into view next to the player, one respawning, one falling, one charging.
  foes.forEach((n, i) => { n.x = n.tx = g.player.x + 1 + i; n.y = n.ty = g.player.y; });
  foes[0].spawnT = 300;
  foes[1].alive = false; foes[1].deathT = 200;
  if (foes[2]) foes[2].windup = 1;
  const tick = g.tickCount, before = foes.map((n) => [n.hp, n.spawnT, n.deathT, n.x, n.y]);
  const live = () => g.cfx?.live ?? 0;
  const fx0 = live();
  for (let lowFx of [false, true]) { g.lowFx = lowFx; r.render(5000); r.render(5016); }
  assert.equal(g.tickCount, tick, 'drawing never runs the game tick');
  assert.deepEqual(foes.map((n) => [n.hp, n.spawnT, n.deathT, n.x, n.y]), before, 'nor changes a monster');
  if (g.cfx) assert.ok(live() > fx0, 'a respawn kicks up a puff of dust');
  const fx1 = live();
  r.render(5100);
  assert.ok(!g.cfx || live() <= fx1, 'only once per respawn');
  if (foes[2]) assert.equal(foes[2]._windAt, 5000, 'the charge is timed from the first frame it was seen');
});
