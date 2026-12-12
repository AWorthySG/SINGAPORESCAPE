// Height in the air: small cues that say how far above the ground something
// is, so the flat world reads as having air in it.
//
// - Shots (arrows, shurikens, coins and thrown spell bolts) fly on a visible
//   arc, and each throws a soft shadow onto the ground right under it: small
//   and dark while the shot is low, larger and fainter as it climbs, slid a
//   little away from the sun. The shadow is painted on the flat ground before
//   the depth view warps it (renderer.js), so it tilts with the camera like
//   every other ground mark. Beams, bullets and falling blades keep no shadow.
//   Purely visual: a shot still lands exactly where and when it did.
// - The flock overhead (ambient.js) asks flockShadow() where its shadows fall:
//   straight down from its height, then along the sun's line (shadowVec).
// - Heat shimmer: around midday in clear weather a few faint wavy wisps rise
//   off the sunny paving and roads near you. Off in low graphics, while frames
//   run slow and with Reduce motion.
//
// The maths are plain functions with no allocation (tests/depthdetails.test.mjs);
// the drawing reuses one cached soft blob (sprites.js drawShadow).

import { TILE } from '../config.js';
import { TERRAIN } from '../data/world.js';
import { tileLift } from '../game/relief.js';
import { drawShadow } from './sprites.js';
import { clamp01, smooth } from './motionkit.js';
import { applyRow } from './projection.js';

const TAU = Math.PI * 2;
const SHADE = '#22304a';   // the sticker ink, as every shadow in the game
/** How high (world px) a shot flies above the ground under it: about chest height. */
export const SHOT_BASE = 19;
// Shots that never arc: bullets streak flat, and these spells are beams, a
// blade falling from above, or a circle on the ground (fxdepth.js spellPose).
const FLAT_SHOTS = new Set(['rod_hook', 'sewing_needle', 'marking_pen', 'bullet', 'camera_flash', 'platform_signal', 'water_jet', 'ring_flash']);
const GROUNDED_SPELLS = new Set(['grace', 'holyfire', 'wrath', 'ash', 'bloodprice', 'judgement', 'sanctuary', 'radiance']);
const PROP_LIFT = { flower_petals: 9, treatment_pack: 7, rescue_mesh: 9, parking_coupon: 7, quiz_paper: 5, pitch_deck: 5 };
const PLAIN = new Set(['arrow', 'coin', 'shuriken', 'laser_dot', 'pitch_slip', ...Object.keys(PROP_LIFT)]);

/** How high a thrown shot's arc peaks over a flight of `dist` world px: a
 *  shallow lob for a short throw, a little higher for a long one. */
export function throwArc(dist) {
  return Math.min(16, Math.max(5, dist * 0.07));
}

/** Whether a game effect is a shot that should cast a shadow while it flies. */
export function airborne(e) {
  if (!e || e.type !== 'projectile' || FLAT_SHOTS.has(e.kind)) return false;
  if (e.contact && e.life <= e.contact) return false;
  if (e.kind === 'laser_dot') return !!e.ability;   // the memo is thrown, the pointer is a beam
  if (e.kind === 'pitch_slip' && e.el === 'fineprint') return false;
  if (PLAIN.has(e.kind)) return true;
  // The bolt waits in the censer before it flies: no shadow to get ahead of it.
  if (e.kind === 'bolt' && e.censer) return false;
  return !GROUNDED_SPELLS.has(e.el);
}

/** A shot with a contact cue reaches its target before the cue's own time. */
export function shotFlightProgress(shot) {
  const flight = shot.maxLife - (shot.contact || 0);
  return clamp01((shot.maxLife - shot.life) / flight);
}

/**
 * How far (world px) shot `e` is lifted above its straight flight line at
 * progress t (0..1): the same arc the renderer draws it on. Arrows carry
 * their own arc (game.js); shurikens and coins lob on throwArc; spell bolts
 * use spellPose's (fxdepth.js), passed in as `spellLift`.
 */
export function shotLift(e, t, spellLift = 0) {
  const k = Math.sin(clamp01(t) * Math.PI);
  if (e.kind === 'arrow') return e.crossbow ? 0 : (e.arc || 0) * k;
  if (e.kind === 'shuriken' || e.kind === 'coin') return throwArc(Math.hypot(e.ex - e.x, e.ey - e.y)) * k;
  if (e.kind === 'pitch_slip') return (e.el === 'dividend' ? 10 : e.el === 'fineprint' ? 0 : 6) * k;
  if (e.kind === 'laser_dot') return e.ability ? 6 * k : 0;
  if (Object.hasOwn(PROP_LIFT, e.kind)) return PROP_LIFT[e.kind] * k;
  return spellLift;
}

/**
 * The ground shadow of something `h` world px up, written into `out`
 * (reused): its half-width and half-height (rx, ry) and its darkness (a).
 * Low: small and dark. High: larger and fainter. `sun` (depthview.js
 * shadowVec) slides it away from the sun by its height (dx, dy); at night
 * it sits straight under.
 */
export function airShadow(h, sun, out = {}) {
  const lift = Math.max(0, h);
  const k = clamp01(lift / 70);
  out.rx = 4 + lift * 0.1;
  out.ry = out.rx * 0.42;
  out.a = 0.38 * (1 - 0.62 * k) * (sun && !sun.on ? 0.55 : 1);
  // Only a share of the height: a long true shadow would leave the shot behind on a low sun.
  const reach = lift * 0.45;
  out.dx = sun && sun.on ? sun.kx * reach : 0;
  out.dy = sun && sun.on ? -sun.ky * reach * 0.2 : 0;
  return out;
}

/**
 * Where a bird `H` world px up casts its shadow, as an offset from where the
 * bird is drawn, into `out` (reused): straight down by its height, then along
 * the sun's line (`sun` from shadowVec), shorter with the sun high. With no
 * sun (night, low graphics) it falls straight down and a little behind.
 */
export function flockShadow(H, sun, dir, out = {}) {
  if (sun && sun.on) {
    out.x = sun.kx * H * 0.6;
    out.y = H + sun.ky * H * 0.25;
    out.a = clamp01(sun.alpha / 0.36) * 0.2;
  } else {
    out.x = -30 * dir; out.y = H; out.a = 0.1;
  }
  return out;
}

// Regions with no hot paving to speak of, or too cool for it to shimmer.
const COOL = new Set(['The Celestial Peaks', 'The Shadow Rift', 'Pulau Hantu', 'The Endless Gate', 'The Wilderness']);
/**
 * How strong the heat shimmer is (0..1) at a day phase (0..1 from midnight;
 * noon 0.5) in weather `wx` (weather.js state) and region `zone`: only
 * around midday, only under a clear sky, never under a roof.
 */
export function heatShimmer(phase, wx, zone) {
  if (COOL.has(zone) || (wx && (wx.roofed || wx.rain > 0.02))) return 0;
  const midday = smooth((0.13 - Math.abs(phase - 0.53)) / 0.07);
  const clear = 1 - clamp01((wx ? wx.gloom || 0 : 0) / 0.2);
  return midday * clear;
}

const HOT = new Set([TERRAIN.STONE, TERRAIN.PATH]);
const SHIMMER_REACH = 6;     // tiles round you that can shimmer
export const SHIMMER_CAP = 9; // wisps at most

/** A stable 0..1 hash of a tile. */
function hash(x, y, s) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export class AirDepth {
  constructor() {
    this._sh = {};
    this._pose = {};
    this.drawn = 0;   // shadows drawn last frame (tests and tuning)
  }

  /**
   * The flying shots' shadows, on the flat ground (under everyone). `sun` is
   * shadowVec's (or null), `spellPose` fxdepth.js's (passed in so this module
   * stays free of the spell art). The adaptive trim and Low graphics skip the
   * shadows but keep drawing the projectiles themselves.
   */
  drawShotShadows(ctx, game, ox, oy, now, sun, spellPose, vw = 0, vh = 0) {
    this.drawn = 0;
    if (game.lowFx || game.fxTrim) return;
    const a0 = ctx.globalAlpha;
    ctx.fillStyle = SHADE;
    for (const e of game.effects) {
      if (e._showAt > now || !airborne(e)) continue;
      const t = shotFlightProgress(e);
      let lift = 0, gx, gy;
      if (PLAIN.has(e.kind)) {
        const fromX = e.castX ?? e.x, fromY = e.castY ?? e.y;
        gx = fromX + (e.ex - fromX) * t; gy = fromY + (e.ey - fromY) * t;
        lift = shotLift(e, t);
      } else {
        const p = spellPose(e, t, this._pose);
        gx = p.x; gy = p.row - 12;
        lift = gy - p.y;
      }
      const s = airShadow(SHOT_BASE + lift, sun, this._sh);
      // Fade in off the bow and out into the target, so the shadow never pops.
      const x = gx - ox + s.dx, y = gy + SHOT_BASE - oy + s.dy, fade = smooth(t / 0.12) * smooth((1 - t) / 0.08);
      // Leave room for the soft halo. Ground shadows are drawn into the flat view.
      const rx = s.rx * 3, ry = s.ry * 3;
      if (vw > 0 && vh > 0 && (x + rx < 0 || x - rx > vw || y + ry < 0 || y - ry > vh)) continue;
      // A soft halo, then the small dark core (the blob alone is too pale at this size).
      ctx.globalAlpha = a0 * fade;
      drawShadow(ctx, x, y, s.rx * 1.5, s.ry * 1.5);
      ctx.globalAlpha = a0 * s.a * fade;
      ctx.beginPath(); ctx.ellipse(x, y, s.rx, s.ry, 0, 0, TAU); ctx.fill();
      this.drawn++;
    }
    ctx.globalAlpha = a0;
  }

  /**
   * Heat shimmer over the sunny paving near you: a few thin, faint wavy
   * wisps rising and fading, at `strength` (heatShimmer). Drawn with the
   * things in the air (over the sprites). No allocation.
   */
  drawShimmer(ctx, game, ox, oy, t, strength, pj = null) {
    if (!(strength > 0.02)) return;
    const w = game.world, p = game.player;
    const px = Math.round(p.x), py = Math.round(p.y);
    let n = 0;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#fffaf0';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 40 && n < SHIMMER_CAP; i++) {
      // A few tiles picked afresh every couple of seconds, each wisp living out its own beat.
      const cyc = Math.floor((t + i * 977) / 2400), f = ((t + i * 977) % 2400) / 2400;
      const tx = px + Math.floor((hash(i, cyc, 3) * 2 - 1) * SHIMMER_REACH);
      const ty = py + Math.floor((hash(i, cyc, 5) * 2 - 1) * SHIMMER_REACH * 0.7);
      if (!HOT.has(w.terrainAt(tx, ty)) || w.objectAt?.(tx, ty)) continue;
      n++;
      const x = tx * TILE + hash(tx, ty, 7) * TILE - ox;
      const base = ty * TILE + TILE * 0.8 - oy - tileLift(w.relief, tx, ty);
      const rise = f * 22, y = base - rise;
      if (pj) applyRow(ctx, pj, base);
      ctx.globalAlpha = strength * 0.22 * Math.sin(f * Math.PI);
      ctx.beginPath();
      ctx.moveTo(x - 7, y);
      ctx.bezierCurveTo(x - 3, y - 2.2 * Math.sin(t * 0.006 + i), x + 3, y + 2.2 * Math.sin(t * 0.006 + i), x + 7, y);
      ctx.stroke();
    }
    ctx.restore();
  }
}
