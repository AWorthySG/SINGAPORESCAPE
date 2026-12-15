// Adaptive trim: when the game's own work each frame (update, drawing, the
// minimap) keeps running long, the purely decorative extras step down to their
// low-graphics versions (reflections in the water, ambient critters, weather
// particles, the second foam layer, the moving parts of pack monsters, and all
// of ambient.js: the breeze, water glints, flocks, town birds, hawker cats,
// steam and drifting leaves) until things are quick again. Core combat cues
// and the painted sprite art remain in their own draw passes.
// Work time and the time between frames measure different bottlenecks. A
// screen capped at 30fps (an iPhone in Low Power Mode) can still come back to
// full quality. Resolution only changes once decoration has stepped down.

// Frames that keep coming slower than this (ms between them, smoothed) also
// trim, whatever the game's own work: a phone whose painting can't keep up
// (the work time looks fine, the screen doesn't). Above a 30fps cap (33ms),
// so an iPhone in Low Power Mode isn't mistaken for a slow one.
export const SLOW_FRAME_MS = 36;
/** Whether frames arriving `slowAvg` ms apart (smoothed) call for the trim. */
export function slowFrames(slowAvg) { return slowAvg > SLOW_FRAME_MS; }
/** Whether to lower the resolution: frames still slower than ~30fps with the
 *  extras already trimmed (the picture's sharpness is the last thing to go). */
export function shouldScaleDown(slowAvg, trimmed) { return !!trimmed && slowFrames(slowAvg); }

/** How long after play starts before frames count toward the trim and the
 *  resolution: the first area's ground, pictures and monster outlines are
 *  still being made ready then (spread over frames, see BakeBudget below). */
export const SETTLE_MS = 3000;
/** Whether this frame should count toward the trim and the resolution: only
 *  in play (not on the title, whose loading runs slow on any phone) and once
 *  play has run for SETTLE_MS. */
export function judgeFrames(playing, playMs) { return !!playing && playMs >= SETTLE_MS; }

export const TRIM_ON_MS = 14;       // average work above this (ms) for TRIM_ON_HOLD: trim
export const TRIM_OFF_MS = 9;       // ...below this for TRIM_OFF_HOLD: back to full
export const TRIM_ON_HOLD = 1500;
export const TRIM_OFF_HOLD = 8000;  // slow to come back, so it doesn't flicker on and off
export const SCALE_DOWN_HOLD = 2500;
export const SCALE_UP_HOLD = 12000;
const SCALE_RETRY_DELAY = 20000;    // leave a failed upscale alone for a while
const SCALES = [1, 0.85, 0.7, 0.6];
const RECOVERY_FRAME_MS = 34;
const HOLD = { trim: TRIM_ON_HOLD, untrim: TRIM_OFF_HOLD, down: SCALE_DOWN_HOLD, up: SCALE_UP_HOLD };

/**
 * A long frame is set aside as a one-off hitch (a picture arriving, a bake, a
 * garbage collection) only when the frames before it were quick. On a device
 * that is slow on every frame the long frames are the evidence, so they count:
 * once half of the last few frames ran slower than half the limit, a frame
 * over it is no longer a hitch. (Throwing every frame over 250 ms away left a
 * phone that slow at full detail for good.) A gap of STALL_MS or more is never
 * play, however many come (a hidden tab, a suspended page): it starts afresh.
 * The pacing, the governor and the depth guard each keep one, with their own
 * limits.
 */
export const STALL_MS = 2000;
export class HitchFilter {
  constructor(limit, size = 8) {
    this.limit = limit;
    this.size = size;
    this.recent = [];
    this.next = 0;
  }
  reset() { this.recent.length = 0; this.next = 0; }
  /** Note a frame `ms` long; true when it is a one-off hitch to leave out. */
  hitch(ms) {
    if (ms >= STALL_MS) { this.reset(); return true; }
    let slow = 0;
    for (const r of this.recent) if (r > this.limit / 2) slow++;
    if (this.recent.length < this.size) this.recent.push(ms);
    else this.recent[this.next] = ms;
    this.next = (this.next + 1) % this.size;
    return ms > this.limit && slow * 2 < this.size;
  }
}

export class FxGovernor {
  constructor() {
    this.trim = false;
    this._depthView = false;
    this._step = 0;
    this._lastUpscale = -Infinity;
    this._retryAt = -Infinity;
    this._scaleLocked = false;
    this._hitches = new HitchFilter(250);
    this.pause();
  }

  get scale() { return SCALES[this._step]; }

  /** Automatic graphics keeps full resolution until its own steps have made
   *  the view flat and lean (phonePerformance.js autoLean); only then may this
   *  scale drop below it. Other profiles never lock it. */
  lockScale(locked) {
    if (locked === this._scaleLocked) return;
    this._scaleLocked = locked;
    if (locked) this._step = 0;
    this._pending = null;
  }

  /** Start an angled view with lighter decoration. Restore detail only from
   *  timing measured while this view is active. Keep the current resolution. */
  setDepthView(active) {
    if (active !== this._depthView) {
      this._depthView = active;
      if (active) this.trim = true;
      this.pause();
    }
    return this.trim;
  }

  /** Drop timing evidence after a long gap, keeping the current quality. */
  pause() {
    this._hitches.reset();
    this._forget();
  }

  _forget() {
    this.avg = 0;       // rolling average work per frame (ms)
    this.frameAvg = 0;  // rolling average presentation interval (ms)
    this._pending = null;
    this._since = 0;
  }

  /** Note one frame at time `t` (ms); returns whether to trim. */
  frame(workMs, t, frameMs = 0) {
    if (!(workMs >= 0) || !(frameMs >= 0)) {
      this.pause();
      return this.trim;
    }
    // A hitch among quick frames says nothing about the device. Long frames
    // that keep coming do: they count, each capped so one stall can't swing it.
    if (this._hitches.hitch(Math.max(workMs, frameMs))) {
      this._forget();
      return this.trim;
    }
    workMs = Math.min(250, workMs);
    this.avg = this.avg ? this.avg * 0.95 + workMs * 0.05 : workMs;
    if (frameMs) {
      // Cap a single hitch's contribution so its tail can't make the quality drop.
      const ms = Math.min(60, frameMs);
      this.frameAvg = this.frameAvg ? this.frameAvg * 0.97 + ms * 0.03 : ms;
    }
    const quiet = this.avg <= TRIM_OFF_MS && this.frameAvg <= RECOVERY_FRAME_MS;
    let action = null;
    if (!this.trim) {
      if (this.avg > TRIM_ON_MS || slowFrames(this.frameAvg)) action = 'trim';
    } else if (!this._scaleLocked && this._step < SCALES.length - 1 && shouldScaleDown(this.frameAvg, this.trim)) {
      action = 'down';
    } else if (quiet) {
      // Recover sprite sharpness before bringing the extra effects back.
      if (!this._step) action = 'untrim';
      else if (t >= this._retryAt) action = 'up';
    }
    if (action !== this._pending) { this._pending = action; this._since = t; }
    if (!action || t - this._since < HOLD[action]) return this.trim;

    if (action === 'down') {
      this._step++;
      if (t - this._lastUpscale < SCALE_UP_HOLD) this._retryAt = t + SCALE_RETRY_DELAY;
    } else if (action === 'up') {
      this._step--;
      this._lastUpscale = t;
    } else {
      this.trim = action === 'trim';
    }
    this._pending = null;
    return this.trim;
  }
}

/**
 * A time allowance a frame for one-off bakes that would otherwise all land in
 * one frame. Monsters prepare ink outlines and measure their animation pieces
 * when their pictures arrive (sprites.js and rigink.js). The depth view bakes
 * soft outlines for tree and landmark shadows (depthview.js). Entering an area
 * used to request all of that at once. The renderer calls frame() each frame.
 * Bakers ask ok() first and report what they spent. Once `ms` is used up nothing more is
 * baked until the next frame (the first bake of a frame always may run, so
 * each frame makes progress). Without frames (nothing drawing the world) the
 * allowance comes back after `idle` ms. What isn't ready yet draws as it would
 * before its bake finished: the monster's painted picture or single sticker,
 * or no cast shadow for that tree a moment longer.
 */
export class BakeBudget {
  constructor(ms = 6, idle = 250, clock = () => performance.now()) {
    this.defaultMs = this.ms = ms; this.idle = idle; this.clock = clock;
    this.spent = 0; this.at = -Infinity;
  }
  /** A new frame: a fresh allowance. */
  frame(ms = this.defaultMs) { this.ms = ms; this.spent = 0; this.at = this.clock(); }
  /** Whether a bake may run now. */
  ok() {
    if (this.spent >= this.ms && this.clock() - this.at >= this.idle) this.frame();
    return this.spent < this.ms;
  }
  /** Note a bake that took `ms`. */
  spend(ms) { this.spent += Math.max(0, ms); }
  /** Run `bake()` and note its time. */
  run(bake) {
    const t0 = this.clock();
    try { return bake(); } finally { this.spend(this.clock() - t0); }
  }
}
/** The one allowance the renderer's bakes share (renderer.js starts its frames). */
export const bakeBudget = new BakeBudget();
