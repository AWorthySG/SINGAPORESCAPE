import { TILE } from '../config.js';
import { DEPTH_TILT, angleTilt, relV, rowScaleRel } from './projection.js';
import { creatureCastArt, creatureFloats, heroCastArt, worldArtBox, worldArtMax, SHADOW_RGB } from './sprites.js';
import { clamp01, smooth } from './motionkit.js';
import { HitchFilter, bakeBudget } from './governor.js';
import { autoLean } from './phonePerformance.js';
import { swayKind, foliageOffset } from './foliage.js';
import { tileLift } from '../game/relief.js';
import { worldCutout } from './worldcutout.js';
import { lowMemoryDevice } from './deviceProfile.js';

// The depth view (Settings > Depth view, on by default): the flat world seen
// by a camera leaning back a little, using the same 2D sticker art.
//
//  - WebGL draws terrain from nearby meshes and projects the flat ground
//    effects above it. Without WebGL, terrain and effects go into a shared
//    offscreen canvas and warp onto the screen in rows at their own scale.
//  - Sprites, labels and effects are drawn straight to the screen, each at its
//    row's scale about its feet (projection.js applyRow), so they stay upright.
//  - Trees, buildings and landmarks cast a soft copy of their outline across
//    the ground, long and slanting in the morning and evening, short at noon.
//  - The far edge fades into a light haze in the sky's colour, with a few
//    soft wisps drifting slower than the ground (a parallax layer).
//
// Low graphics, headless runs and the setting turned off keep the flat camera.
// Cast shadows also work on the flat ground at full graphics. Reduce motion
// keeps the tilt still: no lean-in during fights, no easing, no drifting wisps.

const EASE_MS = 260;       // the tilt eases in and out over about this long
const LEAN_K = 2.5;        // a fight's camera push-in (zoomMul 1.06) leans the tilt a touch further
const LEAN_MAX = 0.18;
const STRIP_JUMP = 1.8;    // device px: the most a vertical line may step between two warp rows
const STRIP_MIN = 3, STRIP_MAX = 24;   // device px per warp row
// The ground canvas's resolution against the screen's. Its far rows are drawn
// smaller than flat anyway; the soft painted ground loses little, and the
// canvas (a fifth again bigger than the screen) costs no more to paint than flat.
const GROUND_RES = 0.85, GROUND_RES_TRIM = 0.7;   // (the second while frames run slow, governor.js)
// The deeper camera angles see much more ground (Deeper about 2.4x Gentle's):
// past this many screens of it, the canvas's resolution drops to keep its
// pixel count (and the cost of painting it) about the same.
const GROUND_SCREENS = 2.4;
// Reduce the transparent effects layer before its WebGL upload.
const GROUND_FX_RES = 0.68;
const GROUND_FX_PIXELS = 900_000;
const TRIM_GROUND_FX_RES = 0.84;
const TRIM_GROUND_FX_PIXELS = 1_200_000;
// While trimmed, a big screen's decals may use about one layer pixel per CSS
// pixel of the screen (as many pixels as the screen has CSS pixels), never
// fewer than the small screens' TRIM_GROUND_FX_PIXELS and never more than this.
// Full detail on a 1080p 2x desktop is about 10 Mpx; this keeps trimmed
// decals readable there at a fifth of the upload.
const TRIM_GROUND_FX_MAX = 3_500_000;
const GROUND_FX_SIZE_STEP = 32;
// A phone short of memory lets the unused full-size layer go after this many
// trimmed frames (some seconds: longer than the governor's 8 s before it
// untrims), so a trim that flickers on and off still never reallocates it.
export const RELEASE_FULL_FRAMES = 900;
const LOW_MEMORY = lowMemoryDevice(globalThis);
const HAZE_TOP = 0.34;     // the haze reaches this far down the screen
const SHADOW_MIN_H = 40;   // world px: shorter pictures (flowers, bushes, rocks) keep their contact shadow only
const SIL_MAX = 112;       // px: outlines are baked at most this tall (they are soft anyway)
const SIL_PAD = 8;         // px of blur margin round a baked outline
const ART_AHEAD = 12 * TILE;   // world px: a landmark's picture is asked for this far ahead of its shadow reaching the screen

function groundFxSize(need, have, max) {
  if (have >= need && have <= Math.min(max, need + GROUND_FX_SIZE_STEP * 2)) return have;
  return Math.min(max, Math.ceil(need / GROUND_FX_SIZE_STEP) * GROUND_FX_SIZE_STEP);
}

/** Layer pixels for the trimmed ground effects on a screen of `screenPx` CSS
 *  pixels (0 when unknown: the small screens' figure). */
export function trimmedFxPixels(screenPx) {
  return Math.min(TRIM_GROUND_FX_MAX, Math.max(TRIM_GROUND_FX_PIXELS, screenPx || 0));
}

// Automatic's flat step (phonePerformance.js autoLean) draws flat like Low.
export function depthRequested(game) {
  return !!game && !game.lowFx && game.depthView !== false && !autoLean(game);
}

/** The tilt the view should have now: 0 (flat) when the setting is off, in
 *  low graphics or without a screen to draw on; else the camera angle's
 *  (Settings > Camera angle, projection.js), leaning in a touch while the
 *  camera pushes in for a fight (not with Reduce motion). The lean is the
 *  same at every angle (added, not multiplied), so the deeper angles don't
 *  swing further in a fight. */
export function depthTarget(game, cam = game?.camera, canDraw = typeof document !== 'undefined') {
  if (!canDraw || !depthRequested(game) || game.depthPaused) return 0;
  const base = angleTilt(game.cameraAngle);
  if (game.reduceMotion) return base;
  const lean = Math.max(0, Math.min(LEAN_MAX, ((cam?.zoomMul || 1) - 1) * LEAN_K));
  return base + DEPTH_TILT * lean;
}

/**
 * The depth view steps aside on a device that truly can't keep up, and comes
 * back when it can (DepthGuard below). It used to give up for the whole visit
 * after 8 s of the governor's trim (governor.js), and that trim holds for 8 s
 * after any slow moment: one hitch (the first area loading, a teleport, an
 * MRT ride, a boss's entrance) turned a phone running at 60fps flat for good,
 * with only a line in the chat log to say so.
 *
 * Now it watches the frames themselves while tilted:
 *  - a hitch (a frame over HITCH_MS among quick ones) is left out, and so is
 *    everything for GRACE_MS after you jump somewhere or a boss makes its
 *    entrance (the count so far is kept, so a device slow all the time still
 *    gets there). Frames over HITCH_MS that keep coming are a slow device,
 *    not hitches: they count (governor.js HitchFilter);
 *  - it pauses only once frames average slower than SLOW_MS (under ~25fps)
 *    with the extras already trimmed, for GIVE_UP_MS on end; frames back
 *    under QUICK_MS reset that count, in between it holds (hysteresis);
 *  - paused, it tries again once flat frames have run quick for RETRY_MS
 *    (twice as long each time; after MAX_TRIES it waits for you);
 *  - the first pause says so once, quietly, with a way to turn it back on
 *    (game.bus 'depthPaused', ui/depthnote.js). Turning it back on yourself
 *    (that note, or Settings > Depth view) keeps it on for the visit.
 */
export const HITCH_MS = 120;     // a frame this long is a hitch (loading, a jump), not a slow device
export const GRACE_MS = 4000;    // after a jump or a boss's entrance, frames don't count for this long
export const SLOW_MS = 40;       // tilted frames averaging slower than this (under ~25fps)...
export const QUICK_MS = 34;      // ...and back under this, the count starts again
export const GIVE_UP_MS = 6000;  // ...for this long on end, with the extras trimmed: pause
export const RETRY_MS = 45000;   // flat frames quick for this long: try the depth view again
export const RETRY_QUICK_MS = 26;   // "quick" for a retry: flat frames this fast leave room for the tilt
const BATTERY_RETRY_QUICK_MS = 35; // the 30 FPS cap adds time between even the lightest draws
export const MAX_TRIES = 3;      // paused this many times in a visit: it waits for the player

export class DepthGuard {
  constructor() {
    this.avg = 0;          // tilted frames' smoothed interval (ms)
    this.flatAvg = 0;      // paused: flat frames' smoothed interval (ms)
    this.slowMs = 0;       // how long tilted frames have run slow on end
    this.quickMs = 0;      // paused: how long flat frames have run quick on end
    this.grace = 0;        // ms of frames still left out
    this.pauses = 0;       // times paused this visit
    this.told = false;     // the note shown (once a visit)
    this._play = null; this._zone = null; this._px = null; this._py = null; this._intro = false;
    this._batteryFrameRate = false;
    this._hitches = new HitchFilter(HITCH_MS);
  }

  /** Something that hitches the frames for a while (a jump, a boss's entrance):
   *  leave them out. The count so far is kept, not reset: a device that is
   *  slow all the time still gets there between teleports. */
  hold(ms = GRACE_MS) { this.grace = Math.max(this.grace, ms); }

  /**
   * Note one frame: `tilted` whether it was drawn tilted, `dt` the real time
   * since the last one (ms, not clamped). Sets or clears game.depthPaused;
   * returns 'pause', 'resume' or null.
   */
  frame(game, tilted, dt) {
    // The world clock can advance behind the title, but its loading frames
    // should not decide whether the player's depth view stays on.
    const playing = !game.cine?.held && this._play !== null && game.playMs !== this._play;
    this._play = game.playMs;
    if (!playing || !(dt > 0)) return null;
    const batteryFrameRate = !!game.batteryFrameRate || game.autoRenderStep === 3 || game.worldFrameTarget === 30;
    if (batteryFrameRate !== this._batteryFrameRate) {
      this._batteryFrameRate = batteryFrameRate;
      this.avg = this.flatAvg = this.slowMs = this.quickMs = 0;
    }
    // Jumps (a teleport, an MRT or ferry ride, a respawn, a new region) and a boss's entrance.
    const p = game.player, zone = game.currentZoneName ?? null, intro = !!game.cine?.intro;
    if (p && this._px !== null && Math.max(Math.abs(p.x - this._px), Math.abs(p.y - this._py)) > 3) this.hold();
    if (this._zone !== null && zone !== this._zone) this.hold();
    if (intro && !this._intro) this.hold(GRACE_MS + 3000);
    this._px = p ? p.x : null; this._py = p ? p.y : null; this._zone = zone; this._intro = intro;
    if (this._hitches.hitch(dt)) return null;   // a hitch (a picture arriving, a bake): no verdict from it
    dt = Math.min(dt, 4 * HITCH_MS);   // a long frame that counts can't swing the average alone
    if (this.grace > 0) { this.grace -= dt; return null; }
    if (!depthRequested(game)) {
      this.slowMs = 0; this.avg = 0; this.quickMs = 0; this.flatAvg = 0;
      return null;
    }
    if (game.depthPaused) return this._whilePaused(game, dt);
    if (!tilted || game.depthKeep) { this.slowMs = 0; this.avg = 0; return null; }
    this.avg = this.avg ? this.avg * 0.95 + dt * 0.05 : dt;
    if (this.avg < QUICK_MS) this.slowMs = 0;
    else if (this.avg > SLOW_MS && game.fxTrim) this.slowMs += dt;
    if (this.slowMs < GIVE_UP_MS) return null;
    game.depthPaused = true;
    this.pauses++;
    this.slowMs = 0; this.quickMs = 0; this.flatAvg = 0;
    if (!this.told) {
      this.told = true;
      game.msg?.('Depth view paused to keep things smooth. Settings > Depth view turns it back on.', 'system');
      game.bus?.emit?.('depthPaused');
    }
    return 'pause';
  }

  _whilePaused(game, dt) {
    if (this.pauses >= MAX_TRIES) return null;   // it kept slowing things down: it waits for you now
    this.flatAvg = this.flatAvg ? this.flatAvg * 0.95 + dt * 0.05 : dt;
    const quick = this._batteryFrameRate ? BATTERY_RETRY_QUICK_MS : RETRY_QUICK_MS;
    this.quickMs = this.flatAvg < quick ? this.quickMs + dt : 0;
    if (this.quickMs < RETRY_MS * 2 ** (this.pauses - 1)) return null;
    game.depthPaused = false;   // try again, quietly
    this.avg = 0; this.slowMs = 0; this.quickMs = 0;
    this.hold(1500);   // (the tilt easing back in is a moment of new work)
    return 'resume';
  }
}

/** Turn the depth view back on by hand (the note's button, Settings): on for the rest of the visit. */
export function keepDepth(game) {
  game.depthPaused = false;
  game.depthKeep = true;
}

/** Ease the tilt toward `target` over `dt` ms; Reduce motion snaps it. */
export function easeTilt(cur, target, dt, calm = false) {
  if (calm || !(dt > 0)) return target;
  const k = 1 - Math.exp(-dt / EASE_MS);
  const t = cur + (target - cur) * k;
  return Math.abs(t - target) < 0.002 ? target : t;
}

/**
 * Which way and how far a standing thing's shadow falls at a day phase
 * (0..1 from midnight; sunrise near 0.25, noon 0.5, sunset near 0.75), per
 * world px of its height, on the flat ground: `kx` across (west, -x, in the
 * morning; east by evening), `ky` up the screen (negative: the sun sits to
 * the south), `alpha` how dark. Night has no cast shadow (`on` false): the
 * moon leaves only the soft contact shadows.
 */
export function shadowVec(phase, out = {}) {
  const a = (phase - 0.25) * 2 * Math.PI;   // 0 at sunrise, pi/2 at noon, pi at sunset
  const elev = Math.sin(a);
  const day = smooth((elev + 0.04) / 0.22);
  const low = 1 - clamp01(elev);
  const len = 0.28 + 0.9 * low * low;       // short with the sun high, long near the horizon
  out.on = day > 0.02;
  out.day = day;
  out.kx = -Math.cos(a) * len;              // away from the sun as it crosses from east to west
  out.ky = -0.5 * len;                      // ...and up the screen, away from the southern sun
  out.len = len;
  out.alpha = 0.36 * day;
  return out;
}

/** The haze colour for a day phase, nudged toward the region's mood. */
const SKY = [
  [0.0, [64, 78, 128]], [0.22, [96, 104, 160]], [0.28, [255, 200, 176]], [0.36, [206, 226, 246]],
  [0.5, [214, 232, 250]], [0.64, [234, 230, 220]], [0.72, [255, 186, 150]], [0.78, [150, 128, 186]],
  [0.86, [72, 84, 136]], [1.0, [64, 78, 128]],
];
export function hazeColour(phase, mood = null, out = [0, 0, 0]) {
  let i = 0;
  while (i < SKY.length - 2 && phase > SKY[i + 1][0]) i++;
  const [p0, c0] = SKY[i], [p1, c1] = SKY[i + 1];
  const f = smooth((phase - p0) / (p1 - p0));
  for (let j = 0; j < 3; j++) out[j] = c0[j] + (c1[j] - c0[j]) * f;
  if (mood && mood[3] > 0) for (let j = 0; j < 3; j++) out[j] += (mood[j] - out[j]) * Math.min(0.35, mood[3] * 2);
  return out;
}

export class DepthView {
  constructor() {
    this.ok = typeof document !== 'undefined' && !!document.createElement;
    this.buf = null; this.g = null;
    // The ground-effects layer keeps two canvases: full detail, and a capped
    // one for slow frames (trimmed, or Automatic stepped down). Each keeps its
    // own size, and IslandGround a texture for each, so the governor turning
    // the trim on and off switches between them without reallocating either.
    // `buf` and `g` are whichever this frame paints; `tier` says which.
    this._full = null; this._capped = null;
    this.tier = null;
    this._cappedFrames = 0;
    this.lowMemory = LOW_MEMORY;
    this._sil = new WeakMap();
    this.budget = bakeBudget;   // shared with the monsters' ink outlines (governor.js)
    this._box = {};
    this._actorArt = {};
    this._heroArt = new Map();
    this._sv = {};
    this._hz = [0, 0, 0];
    this._hazePic = null; this._hazeKey = '';
    this._wisp = null;
    this.strips = 0;
    this.shadows = 0;
    this.relief = null;   // the world's raised ground (game/relief.js), set by the renderer
  }

  /** The offscreen ground canvas for this frame, sized to the projection's
   *  flat rectangle at GROUND_RES of `D` device px per world px; its context
   *  is returned scaled and clipped to the visible trapezoid, filled with
   *  `bg` or cleared for a transparent pass when `bg` is null. Returns null
   *  when there is no 2D context. */
  begin(pj, D, bg, trim = false, performanceDepth = false, maxTextureSize = Infinity, keepDecalsSharp = false, screenPx = 0) {
    if (!this.ok) return null;
    // (a frame that failed mid-ground: close its clip on the canvas it opened it on)
    if (this._clip) { this.g.restore(); this._clip = false; }
    const area = Math.max(1, pj.fw * pj.fh);
    const screens = area / Math.max(1, pj.vw * pj.vh);
    const baseScale = D * (trim ? GROUND_RES_TRIM : GROUND_RES) * Math.min(1, Math.sqrt(GROUND_SCREENS / screens));
    const transparent = bg === null;
    // Full detail (High, Automatic's first step, any frame not trimmed) keeps
    // its size exactly as before; slow frames paint the capped canvas.
    const capped = transparent && (performanceDepth || (trim && !keepDecalsSharp));
    const slot = capped ? this._capped ||= this._slot() : this._full ||= this._slot();
    if (!slot) { this.ok = false; return null; }
    this.buf = slot.buf; this.g = slot.g;
    this.tier = transparent ? (capped ? 'capped' : 'full') : null;
    let scale = baseScale;
    if (transparent && performanceDepth) {
      scale = Math.min(baseScale * GROUND_FX_RES, Math.sqrt(GROUND_FX_PIXELS / area));
    } else if (capped) {
      scale = Math.min(baseScale * TRIM_GROUND_FX_RES, Math.sqrt(trimmedFxPixels(screenPx) / area));
    }
    if (capped) this._releaseFull();
    else this._cappedFrames = 0;
    const G = this.G = Math.min(scale, (maxTextureSize - 1) / Math.max(1, pj.fw, pj.fh));
    const w = Math.ceil(pj.fw * G), h = Math.ceil(pj.fh * G);
    // Camera easing changes the projected dimensions a little each frame.
    // Keep a small margin in the transparent canvas so WebGL can update its
    // existing texture instead of reallocating it whenever the camera moves.
    const width = transparent ? groundFxSize(w, this.buf.width, maxTextureSize) : w;
    const height = transparent ? groundFxSize(h, this.buf.height, maxTextureSize) : h;
    if (this.buf.width !== width) this.buf.width = width;
    if (this.buf.height !== height) this.buf.height = height;
    const g = this.g;
    g.setTransform(G, 0, 0, G, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // WebGL paints the terrain below this layer. Clear last frame's decals
    // before clipping so the reused canvas contains only this frame's effects.
    // Its version tells IslandGround a new layer is ready to upload: once
    // each time it is painted, never again for the same picture.
    if (transparent) g.clearRect(0, 0, width / G, height / G);
    this.buf.layerVersion = (this.buf.layerVersion || 0) + 1;
    // Nothing outside the trapezoid is ever copied to the screen: don't paint it.
    const hb = pj.scx / pj.sBot + 4;
    g.save(); this._clip = true;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(pj.fw, 0); g.lineTo(pj.fcx + hb, pj.fh); g.lineTo(pj.fcx - hb, pj.fh); g.closePath(); g.clip();
    if (bg !== null) { g.fillStyle = bg; g.fillRect(0, 0, pj.fw, pj.fh); }
    return g;
  }

  finish() {
    if (this._clip) { this.g.restore(); this._clip = false; }
  }

  releaseForWorld() {
    this.finish();
    for (const buf of [this._full?.buf, this._capped?.buf, this._cueCanvas]) {
      if (buf) buf.width = buf.height = 0;
    }
    this._full = this._capped = this._cueCanvas = this._cueContext = null;
    this.buf = this.g = this.tier = this.relief = null;
    this._sil = new WeakMap();
    this._actorArt = {};
    this._heroArt.clear();
  }

  /** One of the layer's canvases with its 2D context, or null without one. */
  _slot() {
    try {
      const buf = document.createElement('canvas'), g = buf.getContext('2d');
      return g ? { buf, g } : null;
    } catch { return null; }
  }

  // Short of memory, the full-size canvas need not wait through a long trim:
  // a zero-sized canvas gives its pixels back (and IslandGround then frees
  // its texture). Coming back to full detail allocates it again, once.
  _releaseFull() {
    if (!this.lowMemory || !this._full?.buf.width) return;
    if (++this._cappedFrames < RELEASE_FULL_FRAMES) return;
    this._full.buf.width = this._full.buf.height = 0;
  }

  // On a reduced WebGL surface keep just the attack cues at screen detail.
  // This buffer covers their footprint in the same flat coordinates as begin().
  // Reuse it between casts, with a ceiling for widely scattered attacks.
  beginCues(pj, left, top, right, bottom) {
    if (!this.ok || this._cuesUnavailable) return null;
    const x = Math.max(0, left), y = Math.max(0, top);
    const w = Math.min(pj.fw, right) - x, h = Math.min(pj.fh, bottom) - y;
    if (!(w > 0 && h > 0)) return null;
    const scale = Math.min(pj.D, 2560 / Math.max(w, h), Math.sqrt(2e6 / (w * h)));
    const width = Math.ceil(w * scale), height = Math.ceil(h * scale);
    try {
      const buf = this._cueCanvas ||= document.createElement('canvas');
      // Grow in blocks. Do not shrink again every time the player drags the
      // aiming arrow back in, or a second wave of targets disappears.
      const bw = Math.ceil(width / 128) * 128, bh = Math.ceil(height / 128) * 128;
      if (Math.max(bw, buf.width) * Math.max(bh, buf.height) > 3e6) {
        if (buf.width > bw) buf.width = bw;
        if (buf.height > bh) buf.height = bh;
      }
      if (buf.width < width) buf.width = bw;
      if (buf.height < height) buf.height = bh;
      const g = this._cueContext ||= buf.getContext('2d');
      if (!g || g.isContextLost?.()) return null;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, width + 1, height + 1);
      g.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
      this._cueX = x; this._cueY = y;
      this._cueWidth = width; this._cueHeight = height;
      this._cueScale = scale;
      return g;
    } catch {
      this._cuesUnavailable = true;
      return null;   // draw the warnings into the ordinary ground layer
    }
  }

  // Same projection as warp(), over just the occupied rows. Because the
  // horizontal scale is linear in screen Y, a narrow patch near the middle
  // needs only a few strips. Whole destination rows leave no seams.
  warpCues(ctx, pj, H) {
    const D = pj.D, G = this._cueScale, w = this._cueWidth, h = this._cueHeight;
    const u = this._cueX - pj.fcx, v = this._cueY - pj.fcy, end = v + h / G;
    const edge = Math.max(Math.abs(u), Math.abs(u + w / G)) * pj.k / pj.c;
    const step = Math.max(STRIP_MIN, Math.min(STRIP_MAX, Math.floor(STRIP_JUMP / edge)));
    const first = Math.max(0, Math.floor((pj.scy + pj.c * v * rowScaleRel(pj, v)) * D));
    const last = Math.min(H, Math.ceil((pj.scy + pj.c * end * rowScaleRel(pj, end)) * D));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    let sy = Math.max(0, (relV(pj, first / D) - v) * G);
    for (let y = first; y < last; y += step) {
      const y1 = Math.min(last, y + step);
      const sy1 = Math.min(h, (relV(pj, y1 / D) - v) * G);
      const s = rowScaleRel(pj, relV(pj, (y + y1) / (2 * D)));
      if (sy1 > sy) ctx.drawImage(this._cueCanvas, 0, sy, w, sy1 - sy,
        (pj.scx + u * s) * D, y, w * s * D / G, y1 - y);
      sy = sy1;
    }
  }

  /**
   * Copy the ground canvas onto the screen through the projection: one thin
   * row at a time, each scaled to its distance. Rows are whole device pixels
   * (so no seams), and thin enough that a vertical edge steps by less than
   * STRIP_JUMP device px from one to the next.
   */
  warp(ctx, pj, D, W, H) {
    const buf = this.buf, G = this.G || D;
    if (!buf) return;
    this.finish();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const bw = Math.min(buf.width, Math.ceil(pj.fw * G)), bh = Math.min(buf.height, Math.ceil(pj.fh * G));
    // From the projection: a vertical line at the screen's edge moves
    // (vw/2)(k/c)/s device px per device px of row, so rows are kept to
    // STRIP_JUMP over that (thinner for the nearer, bigger rows).
    const edge = pj.scx * pj.k / pj.c;
    let n = 0;
    for (let y0 = 0; y0 < H;) {
      const va = relV(pj, y0 / D);
      const sa = rowScaleRel(pj, va);
      const step = edge > 0 ? Math.max(STRIP_MIN, Math.min(STRIP_MAX, Math.floor(STRIP_JUMP * sa / edge))) : H;
      const y1 = Math.min(H, y0 + step);
      const vb = relV(pj, y1 / D), s = rowScaleRel(pj, relV(pj, (y0 + y1) / 2 / D));
      const hw = pj.scx / s;
      let sx = (pj.fcx - hw) * G, sw = 2 * hw * G;
      let sy = (pj.fcy + va) * G, sh = (vb - va) * G;
      // Keep the source inside the canvas (Safari draws nothing otherwise).
      if (sx < 0) { sw += sx; sx = 0; }
      if (sx + sw > bw) sw = bw - sx;
      if (sy < 0) { sh += sy; sy = 0; }
      if (sy + sh > bh) sh = bh - sy;
      if (sw > 0 && sh > 0) ctx.drawImage(buf, sx, sy, sw, sh, 0, y0, W, y1 - y0);
      y0 = y1; n++;
    }
    this.strips = n;
  }

  /** A navy outline of a picture, soft-edged, baked once per picture. */
  _silhouette(img, maxH = SIL_MAX, paint = null) {
    let s = this._sil.get(img);
    if (s !== undefined) return s;
    // A few a frame (governor.js BakeBudget): entering an area asked for every
    // tree's and landmark's at once. One not baked yet casts no shadow for a
    // frame or two (they are asked for well before they come into view).
    if (!this.budget.ok()) return null;
    const t0 = this.budget.clock();
    s = null;
    try {
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      const r = Math.min(1, maxH / ih), w = Math.max(2, Math.round(iw * r)), h = Math.max(2, Math.round(ih * r));
      const pad = SIL_PAD;
      const a = document.createElement('canvas'); a.width = w; a.height = h;
      const ga = a.getContext('2d');
      if (paint) paint(ga);
      else ga.drawImage(worldCutout(img), 0, 0, w, h);
      ga.globalCompositeOperation = 'source-in';
      ga.fillStyle = `rgb(${SHADOW_RGB})`; ga.fillRect(0, 0, w, h);
      const b = document.createElement('canvas'); b.width = w + pad * 2; b.height = h + pad * 2;
      const gb = b.getContext('2d');
      if ('filter' in gb) gb.filter = 'blur(2.8px)';
      gb.drawImage(a, pad, pad);
      if (gb.createLinearGradient) {
        // Wider, fainter edges away from the foot, where a tall shadow softens.
        if ('filter' in gb) gb.filter = 'none';
        gb.globalCompositeOperation = 'destination-in';
        const fade = gb.createLinearGradient(0, pad, 0, h + pad);
        fade.addColorStop(0, 'rgba(255,255,255,0.34)');
        fade.addColorStop(0.64, 'rgba(255,255,255,0.78)');
        fade.addColorStop(1, '#fff');
        gb.fillStyle = fade;
        gb.fillRect(0, 0, b.width, b.height);
      }
      s = { cv: b, pad };
    } catch { s = null; }
    this.budget.spend(this.budget.clock() - t0);
    this._sil.set(img, s);
    return s;
  }

  /** Lay the actor's cached silhouette on the ground, following its facing and the sun. */
  castCreatureShadow(g, npcId, def, x, y, scale, face, sv, opacity = 1, pose = null) {
    if (!this.ok || !sv?.on || opacity <= 0) return false;
    const art = creatureCastArt(npcId, def, this._actorArt);
    if (!art) return false;
    const floats = creatureFloats(def.sprite, def.family);
    const bodyScale = scale * (art.bodyFit?.[0] || 1);
    const lift = ((floats ? 4 : 0) - (art.bodyFit?.[1] || 0)) * scale;
    return this._castActor(g, art, x, y, bodyScale, face, sv, opacity * (floats ? 0.6 : 1), lift, def.boss ? 96 : 64, pose);
  }

  castHeroShadow(g, opts, x, y, face, sv, opacity = 1, lift = 0, pose = null) {
    if (!this.ok || !sv?.on || opacity <= 0) return false;
    const art = heroCastArt(opts, this._heroArt);
    return art ? this._castActor(g, art, x, y, 1, face, sv, opacity, lift, 96, pose) : false;
  }

  _castActor(g, { img, fit, paint }, x, y, scale, face, sv, opacity, lift, maxH, pose) {
    const sil = this._silhouette(img, maxH, paint);
    if (!sil) return false;
    g.save();
    g.globalAlpha *= sv.alpha * opacity * 0.95;
    // Preserve the current canvas scale. The depth view warps this ground
    // along with the terrain, so the shadow stays flat at any camera angle.
    g.transform(face, 0, -sv.kx, -sv.ky, x + sv.kx * lift, y + sv.ky * lift);
    // Change the silhouette in its own plane before laying it down. Only its
    // matrix changes, so an entire attack reuses the same baked shadow.
    if (pose) { g.rotate(pose.lean); g.scale(pose.sx, pose.sy); }
    this._drawSilhouette(g, sil, (img.naturalWidth || img.width) * fit * scale, (img.naturalHeight || img.height) * fit * scale);
    g.restore();
    return true;
  }

  _drawSilhouette(g, sil, w, h) {
    // The baked outline carries a blur margin. Map the inner box to the picture's size.
    const { cv, pad } = sil, pw = cv.width, ph = cv.height;
    const ix = w / (pw - 2 * pad), iy = h / (ph - 2 * pad);
    g.drawImage(cv, -w / 2 - pad * ix, -h - pad * iy, pw * ix, ph * iy);
  }

  /**
   * Cast shadows of the trees, buildings and landmarks in view onto the flat
   * ground canvas `g` (world px, origin ox, oy), for the sun at `phase`: each a
   * soft navy copy of its outline, laid down from its base along the sun's
   * line and sheared with it. Short and tucked behind at noon, long and
   * slanting at morning and evening, none at night.
   */
  castShadows(g, objs, landmarks, ox, oy, vw, vh, phase, time, D, sky = 1, lean = null) {
    this.shadows = 0;
    const sv = shadowVec(phase, this._sv);
    if (!sv.on || !this.ok || sky <= 0.01) return;
    const box = this._box;
    g.save();
    const shade = g.globalAlpha * sv.alpha * sky;
    // (bx, by): the middle of the picture's base, less `sink` px (its foot).
    const one = (o, bx, by, sink) => {
      // Every landmark on the island comes through here: one whose shadow
      // couldn't come near the screen even at its largest is passed over
      // before its picture is asked for (else they all load at start-up).
      // Those a short walk away are still asked for, so none pops in.
      const m = worldArtMax(o, time);
      if (!m) return;
      const far = m[1] * sv.len + m[0] + ART_AHEAD, fy = by + m[2] - sink;
      if (bx < -far || bx > vw + far || fy < -far || fy > vh + m[1] + far) return;
      const b = worldArtBox(o, time, box);
      const plant = swayKind(o);
      const lowProp = o.def.skill && o.def.type !== 'tree';
      if (!b || b.h < (lowProp ? 14 : plant ? 20 : SHADOW_MIN_H)) return;
      bx += b.offsetX;
      by += b.foot - sink;
      const kx = sv.kx + (plant && lean ? foliageOffset(lean(o), 1, 1) : 0);
      // Leave the portion painted as ground (soil, planter rim or stone
      // base) on the ground. Only the raised part projects beyond it.
      const height = lowProp ? b.h * (o.def.type === 'rock' || o.def.type === 'farm' ? .52 : .76) : b.h;
      const dx = height * kx, dy = height * sv.ky, half = b.w / 2 + 12;
      if (bx + half + Math.max(0, dx) < 0 || bx - half + Math.min(0, dx) > vw || by + 12 < 0 || by + dy - 12 > vh) return;
      const sil = this._silhouette(b.img, SIL_MAX);
      if (!sil) return;
      // Picture space: x across from the base's middle, y up (negative) from the base.
      // On the ground: x' = x - kx y, y' = -ky y (ky < 0 lays it up the screen).
      g.globalAlpha = shade * (b.h < SHADOW_MIN_H ? 0.76 : 1);
      g.setTransform(b.flip ? -D : D, 0, -kx * D, -sv.ky * D, bx * D, by * D);   // (D: the ground canvas's px per world px)
      this._drawSilhouette(g, sil, b.w, height);
      this.shadows++;
    };
    for (const o of objs) {
      if (o.def.footprint || o.def.overhead || o.depleted) continue;
      const t = o.def.type;
      if (t === 'fishing' || t === 'dive' || t === 'dig' || t === 'fire' || (t === 'farm' && !o.crop)) continue;
      // On raised ground (relief.js) its foot is lifted, and its shadow falls from there.
      one(o, o.x * TILE + TILE / 2 - ox, o.y * TILE + TILE / 2 - oy - tileLift(this.relief, o.x, o.y), 2);
    }
    for (const o of landmarks || []) {
      if (o.siege?.hp === 0 || o.siege?.rebuilding) continue;
      const fw = o.def.footprint[0];
      one(o, o.x * TILE + fw * TILE / 2 - ox, o.y * TILE + TILE / 2 - oy, 3);
    }
    g.restore();
  }

  /**
   * The far edge's haze: a soft band in the sky's colour at the top of the
   * screen (vw x vh, world px), strongest at the very top, and a few pale
   * wisps in it drifting slower than the ground below (parallax with the
   * camera's centre camX). `calm` (Reduce motion) stops their own drift.
   */
  haze(ctx, pj, phase, mood, camX, time, calm, trim, wx = null, air = null) {
    const tilt = pj.tilt;
    if (!(tilt > 0.01) || wx?.roofed) return;
    const col = hazeColour(phase, mood, this._hz);
    const mist = wx?.mist || 0, gloom = wx?.gloom || 0;
    const day = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
    const daylight = smooth((day - 0.16) / 0.63);
    const airStrength = air?.[3] || 0;
    if (airStrength > 0) for (let i = 0; i < 3; i++) col[i] += (air[i] - col[i]) * airStrength;
    const colourMix = 0.3 * gloom + 0.24 * mist;
    col[0] += (174 - col[0]) * colourMix; col[1] += (196 - col[1]) * colourMix; col[2] += (218 - col[2]) * colourMix;
    const a = (0.28 + daylight * 0.22 + mist * 0.16 + gloom * 0.08 + airStrength * 0.16) * Math.min(1, tilt);
    const band = pj.vh * (HAZE_TOP + 0.12 * mist + 0.12 * airStrength);
    const key = `${col[0] | 0},${col[1] | 0},${col[2] | 0}`;
    if (key !== this._hazeKey) { this._hazeKey = key; this._hazePic = this._hazeFill(key); }
    ctx.save();
    ctx.globalAlpha = a;
    if (this._hazePic) ctx.drawImage(this._hazePic, 0, 0, pj.vw, band);
    const wisp = trim ? null : this._wisp || (this._wisp = this._bakeWisp());
    if (!wisp) { ctx.restore(); return; }
    // Wisps sit in the top of the band, moving at 40% of the ground's pace.
    const span = pj.vw + 240, drift = calm ? 0 : time * 0.004;
    ctx.globalAlpha = 0.085 + daylight * 0.12 + mist * 0.09;
    for (let i = 0; i < 4; i++) {
      const w = 150 + 40 * (i % 2), h = 26 + 8 * (i % 3);
      const x = ((((i * 0.31 + 0.07) * span - camX * 0.4 + drift * (1 + i * 0.3)) % span) + span) % span - 120;
      const y = band * (0.12 + 0.14 * (i % 3));
      ctx.drawImage(wisp, x - w / 2, y - h / 2, w, h);
    }
    ctx.restore();
  }

  /** The band is baked into one small column. Height and alpha can vary
   * without repainting it or allocating a new canvas. */
  _hazeFill(col) {
    try {
      const cv = this._hazeCol || (this._hazeCol = document.createElement('canvas'));
      const h = 96;
      if (cv.width !== 1 || cv.height !== h) { cv.width = 1; cv.height = h; }
      const g = cv.getContext('2d');
      if (!g) return null;
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, `rgba(${col},1)`);
      gr.addColorStop(0.4, `rgba(${col},0.48)`);
      gr.addColorStop(1, `rgba(${col},0)`);
      g.clearRect(0, 0, 1, h);
      g.fillStyle = gr; g.fillRect(0, 0, 1, h);
      return cv;
    } catch { return null; }
  }

  _bakeWisp() {
    try {
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 32;
      const g = cv.getContext('2d');
      g.setTransform(4, 0, 0, 1, 64, 16);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 16);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(-16, -16, 32, 32);
      return cv;
    } catch { return null; }
  }
}
