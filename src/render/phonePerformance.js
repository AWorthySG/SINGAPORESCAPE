import { firstLaunchStep } from './autoStart.js';
import { HitchFilter } from './governor.js';

// Device-local preferences. Preserve the original three preset keys on upgrade.
export const GRAPHICS_KEY = 'singaporescape:gfx';
export const GRAPHICS_PRESETS = {
  automatic: 'Automatic',
  ultra: 'Ultra',
  high: 'High',
  balanced: 'Balanced',
  performance: 'Performance 2.5D',
  low: 'Low',
  battery: 'Battery saver',
};

export function initialGraphics(touch, key = GRAPHICS_KEY, desktop = false) {
  try {
    const value = localStorage.getItem(key) ?? localStorage.getItem(GRAPHICS_KEY);
    if (Object.hasOwn(GRAPHICS_PRESETS, value)) return value;
  } catch { /* Private browsing can block storage. */ }
  return touch || desktop ? 'automatic' : 'high';
}

export const PROFILE_HELP = {
  automatic: 'Learns from active play on this device. Lightens scenery first. Fast phone screens can use evenly spaced frames to keep the angled view. If needed, simplifies lighting, flattens the view and lowers resolution, down to 30 FPS. Restores detail as frames improve.',
  ultra: 'Sharpest artwork and full effects at native refresh. Uses the most power.',
  high: 'Full effects with a 60 FPS target.',
  balanced: 'Keeps depth and nearby animations, with lighter scenery and a 60 FPS target.',
  performance: 'Lighter lighting, terrain and effects with the angled camera.',
  low: 'Flat camera in 2.5D. Switches to 3D Lite for simpler lighting when entering 3D.',
  battery: 'Flat 2.5D or 3D Lite with minimal effects and a 30 FPS limit to save power.',
};

export function applyGraphics(game, preset) {
  if (!Object.hasOwn(GRAPHICS_PRESETS, preset)) return;
  game.graphicsProfile = preset;
  game.heatLevel = 0;
  game.lowFx = preset === 'low' || preset === 'battery';
  game.batteryFrameRate = !!game.manualBatteryLimit || preset === 'battery';
  const memory = performanceMemory(game);
  game.autoRenderStep = memory?.start || 0;
  game.autoResolution = 1;
  game.performanceDepth = preset === 'performance' || game.autoRenderStep > 0;
}

/**
 * Automatic's steps, cheapest last. Each is tried before the next:
 *   0  full detail: the tilted depth view, the light pass, WebGL sprite and
 *      spark batches, up to 1.5 canvas pixels per CSS pixel;
 *   1  lighter scenery (performanceDepth and the trimmed extras), plus
 *      evenly spaced draws on supported high-refresh phone displays;
 *   2  flat and lean, as Low draws: no tilt (so no ground-effects layer to
 *      upload each frame), the plain day and night wash for the light pass,
 *      sprites and sparks straight onto the canvas, at most 1 canvas pixel per
 *      CSS pixel. Only then does resolution go below that: 90%, then 80%
 *      (autoResolution), and the governor's own scale (governor.js lockScale);
 *   3  30 FPS.
 * The old order kept the tilt, the light pass and the batches while the
 * resolution fell to 0.9 CSS px, blurrier than Low and slower than it.
 * Low, High and the other profiles never take these steps.
 */
export function autoLean(game) {
  return game?.graphicsProfile === 'automatic' && game.autoRenderStep >= 2;
}

const SECOND = 1000;
const WINDOW_MS = 1800;
const RECOVERY_WINDOWS = 5;
const RESUME_WINDOWS = 2;
const COOL_WINDOWS = 7;
const FAILED_RETRY_MS = 45000;
const fixedThirty = game => game.batteryFrameRate || game.desktopDisplay?.rate === '30' || game.desktopDisplay?.power === 'saver';
const LEARNING_KEY = 'singaporescape:performance-v1:';
const MAX_AGE = 14 * 86400000;

// Only two small hints stay on this browser. Never carry a reduced frame
// rate or a resolution under 1x into a new session. A hot boss fight can
// influence effects in the next fight, but not ordinary exploration. Until a
// device has learned, it starts where its hints and a short benchmark say a
// device like it settles (autoStart.js); a slow one no longer starts at full
// detail.
function performanceMemory(game) {
  const display = game.desktopDisplay;
  if (game.graphicsProfile !== 'automatic' || !game.deviceProfile || game.batteryFrameRate ||
      display?.power === 'saver') return game.performanceMemory = null;
  const key = LEARNING_KEY + game.deviceProfile.active;
  const mode = display ? [display.rate, display.quality, display.power].join('/') : game.highRefresh ? 'fast' : 'standard';
  const previous = game.performanceMemory;
  if (previous?.key === key && previous.mode === mode) return previous;
  const memory = { key, mode, start: 0, fight: 0, observed: false,
    windows: [0, 0], totals: [0, 0] };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    const age = Date.now() - saved?.at;
    if (saved?.mode === mode && age >= 0 && age < MAX_AGE &&
        [0, 1, 2].includes(saved.start) && [0, 1].includes(saved.fight)) {
      memory.start = saved.start;
      memory.fight = saved.fight;
      memory.observed = true;
    }
  } catch { /* Private browsing can restrict storage. */ }
  if (!memory.observed) {
    memory.start = firstLaunchStep((start) => {
      // The benchmark answers a moment after launch: start lower if it says
      // so, unless play has already taught this device something.
      if (game.performanceMemory !== memory || memory.observed || start <= memory.start) return;
      memory.start = start;
      if (game.graphicsProfile === 'automatic' && game.autoRenderStep < start) {
        game.autoRenderStep = start;
        game.autoResolution = 1;
        game.performanceDepth = true;
      }
    });
  }
  game.performanceMemory = memory;
  return memory;
}

function learn(memory, combat, step, strained, spare) {
  if (!memory) return;
  const i = combat ? 1 : 0;
  // Vote for a lighter start only if the extra help keeps proving useful.
  // A single hitch or even a few busy seconds cannot set the next launch.
  memory.totals[i] += Math.max(0, Math.min(combat ? 1 : 2, step + (strained ? 1 : spare ? -1 : 0)));
  if (++memory.windows[i] < 16) return;
  const value = Math.round(memory.totals[i] / memory.windows[i]);
  memory.totals[i] = memory.windows[i] = 0;
  const field = combat ? 'fight' : 'start';
  if (memory.observed && memory[field] === value) return;
  memory[field] = value;
  memory.observed = true;
  const { key, mode, start, fight } = memory;
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), mode, start, fight })); }
  catch { /* Keep the hints for this visit. */ }
}

// Learning stops while the device runs hot (heatLevel): a phone warming up
// late in a long session shouldn't teach the next launch to start low. A
// device slow from its first minute isn't warm, though, so its windows count
// for COLD_MS of play, and it remembers where it settled.
const COLD_MS = 120000;

// A short run of missed frames matters more to a thumb on the joystick than
// average script time. Start with lighter scenery. Reduce effects first, then
// go flat and lean, then pixels, then settle at 30. Require several clear
// windows before trying 60.
export class PhonePacing {
  constructor() {
    this.played = 0;   // ms of play sampled this visit (kept across resets)
    this.hitchFilter = new HitchFilter(250);
    this.reset();
  }
  reset() {
    this.next = 0;
    this.period = 0;
    this.retry = 0;
    this.failedRecovery = false;
    this.resumeProbe = null;
    this.good = 0;
    this.pressure = 0;
    this.lastRecovery = this.lastFight = -Infinity;
    this.load = this.cool = 0;
    this.hitchFilter.reset();
    this.clearSamples();
  }
  // The presentation clock stops while away. Age the guard on a failed
  // promotion by wall time, but never count hidden frames as good samples.
  resume(game, awayMs) {
    const { retry, lastRecovery, failedRecovery, resumeProbe } = this;
    this.reset();
    if (!game.desktopDisplay || game.graphicsProfile !== 'automatic' || fixedThirty(game)) return;
    const away = Number.isFinite(awayMs) ? Math.max(0, awayMs) : 0;
    this.lastRecovery = lastRecovery - away;
    this.retry = Math.max(0, retry - away);
    this.failedRecovery = failedRecovery && away < FAILED_RETRY_MS;
    if (game.autoRenderStep === 2 && resumeProbe === 'restored') this.resumeProbe = 'restored';
    if (game.autoRenderStep !== 3 || away < 2 * SECOND || this.failedRecovery) return;
    // Try the usual frame target immediately without increasing resolution
    // or detail. A failed promotion will reapply the cap and its long guard.
    this.retry = 0;
    if (away >= 5 * SECOND && (game.heatLevel || 0) <= 1) {
      game.autoRenderStep = 2;
      this.resumeProbe = 'restored';
      return;
    }
    // A shorter absence or sustained load requires fresh, steady frames.
    this.resumeProbe = 'watching';
    if (away >= 30 * SECOND && game.heatLevel === 3) this.cool = COOL_WINDOWS - RESUME_WINDOWS;
  }
  recovered(time) {
    this.good = 0;
    this.resumeProbe = null;
    this.failedRecovery = false;
    this.lastRecovery = time;
    this.retry = time + 10000;
  }
  forget(game) {
    try {
      for (const type of ['phone', 'laptop', 'desktop']) localStorage.removeItem(LEARNING_KEY + type);
    } catch { /* No persistent storage. */ }
    game.performanceMemory = null;
    applyGraphics(game, game.graphicsProfile);
    this.reset();
  }
  clearSamples() {
    this.span = this.frames = this.late = this.cost = this.hitches = 0;
    this.combatFrames = this.inputFrames = 0;
  }
  waiting(time) {
    return time + .75 < this.next;
  }
  due(time, hz, force) {
    const period = hz ? SECOND / hz : 0;
    if (this.period !== period) {
      this.period = period;
      this.next = 0;
      this.clearSamples();
      this.good = this.pressure = 0;
    }
    if (!period) return true;
    // A fresh tap can borrow an earlier draw. Keep the next regular slot
    // so the tap cannot delay the first animated step after it.
    if (this.waiting(time)) return !!force;
    // Keep phase through fractional refresh intervals. Never issue a burst
    // to pay off a backlog of missed draws after leaving the app.
    this.next = this.next && time + 0.75 >= this.next && time < this.next + period
      ? this.next + period : time + period;
    return true;
  }
  // Browsers do not report device temperature. Treat several consecutive
  // windows of expensive frames or worsening delivery as sustained load.
  // A separate, slower recovery floor prevents alternating low/high quality
  // each time a short boost in rendering speed follows a reduction.
  updateLoad(game, stressed, close, stable, fixedRate) {
    let level = game.heatLevel || 0;
    this.load = Math.max(0, Math.min(12, this.load + (stressed ? 2 : close ? 1 : -1)));
    const requested = this.load >= 11 ? 3 : this.load >= 8 ? 2 : this.load >= 5 ? 1 : 0;
    if (requested > level) {
      level++;
      this.cool = 0;
    } else if (level && stable && !close && !stressed) {
      if (++this.cool >= COOL_WINDOWS) {
        level--;
        this.cool = 0;
      }
    } else this.cool = 0;
    game.heatLevel = Math.min(fixedRate ? 2 : 3, level);
  }
  sample(game, time, cost, elapsed, inCombat = false, recentInput = false) {
    // This is the first foreground presentation timestamp after a trial.
    if (this.resumeProbe === 'restored') this.recovered(time);
    const player = game.player;
    const combat = inCombat || player?.target || game.hazards?.length || game.waves?.active;
    // The frame loop already excludes loading, passive drawing and the
    // background. Maximum Smoothness can still draw at full rate while idle.
    const idle = player && !combat && !recentInput && !player.isMoving && !player.stick &&
      !player.path?.length && !player.action;
    // A frame over 250 ms among quick ones is a hitch. Ones that keep coming
    // are a slow device, and count (governor.js HitchFilter).
    const hitch = elapsed > 0 && this.hitchFilter.hitch(elapsed);
    if (game.graphicsProfile !== 'automatic' || !(elapsed > 0) || hitch || idle ||
        game.ui?.modal || game.story?.scene || game.cine?.intro || game.photoMode) {
      this.clearSamples();
      this.good = this.pressure = 0;
      return;
    }
    if (combat) {
      // Reserve time for the first attacks before waiting for a full window.
      // Only re-arm after a break, so a steady fight can still regain detail.
      if (time - this.lastFight > 15000 && !game.autoRenderStep && performanceMemory(game)?.fight) {
        game.autoRenderStep = 1;
        this.retry = time + 10000;
        this.good = 0;
      }
      this.lastFight = time;
      this.combatFrames++;
    }
    if (recentInput || player?.stick) this.inputFrames++;
    this.played += elapsed;
    const step = game.autoRenderStep;
    const capped = game.batteryFrameRate || step === 3 || game.worldFrameTarget === 30;
    this.span += elapsed;
    this.frames++;
    this.cost += Math.min(50, cost);
    // A matched 45 FPS frame legitimately takes 22.2 ms. At high
    // refresh, the display matcher handles drops above the 60 FPS target.
    const target = Math.min(60, game.worldFrameTarget || 60);
    if (elapsed > (capped ? 41 : 1380 / target)) this.late++;
    if (elapsed > 65) this.hitches++;
    if (this.span < WINDOW_MS) return;
    const work = this.cost / this.frames;
    const frameMs = this.span / this.frames;
    const fighting = this.combatFrames >= this.frames / 2;
    const responsive = fighting || this.inputFrames >= this.frames / 2;
    const budget = capped ? 25 : 840 / target;
    // Repeated moderate misses can indicate a device heating up. Shed only
    // decoration sooner during combat or input, leaving gameplay untouched.
    const pressure = work > budget * .8 && this.late > this.frames * .08;
    this.pressure = pressure ? this.pressure + 1 : 0;
    const strained = this.late > this.frames * .18 || this.hitches >= 3 || work > budget ||
      this.pressure >= (responsive && !step ? 1 : 3);
    // A phone holding an intermediate rate can try 60 again once it has
    // room for both its own work and the compositor in a 16.7 ms frame.
    const intermediate = !game.desktopDisplay && target > 30 && target < 60;
    const spare = work < (intermediate ? 12 : 10) && this.late < this.frames * .04 && !this.hitches;
    const fixedRate = fixedThirty(game);
    const externallyCapped = !capped && work < 13 && frameMs >= 32 && frameMs < 35 &&
      this.late > this.frames * .9 && !this.hitches;
    const close = !externallyCapped && work > budget * .82 && this.late >= this.frames * .05;
    const stable = spare || externallyCapped || (capped && work < 14 && !this.hitches && this.late < this.frames * .04);
    // A desktop drawing in 10–13 ms can safely try 60 FPS even when it
    // lacks the headroom to raise detail. Keep the stricter test for detail.
    const restoreRate = game.desktopDisplay && !fixedRate && step === 3 && stable && work < 13;
    if (strained || fixedRate || step !== 3) this.resumeProbe = null;
    this.updateLoad(game, strained && !externallyCapped, close, stable, fixedRate);
    this.clearSamples();
    this.good = spare || restoreRate ? this.good + 1 : 0;
    // At a browser-imposed 30 Hz, avoid degrading a fast, stable scene.
    if (externallyCapped) return;
    // Discard temporary device pressure from the persistent startup hints.
    if (!game.heatLevel || this.played < COLD_MS) learn(performanceMemory(game), fighting, step, strained, spare);
    if ((strained || step < game.heatLevel) && step < (fixedRate ? 2 : 3)) {
      // Go flat and lean first (autoLean), then spend two windows on smaller
      // resolution changes before dropping to 30 FPS. The HUD remains at CSS
      // resolution throughout.
      if (step === 2 && game.autoResolution > .8) game.autoResolution = game.autoResolution > .9 ? .9 : .8;
      else {
        game.autoRenderStep++;
        if (step === 1) game.autoResolution = 1;
      }
      this.pressure = 0;
      // If a detail increase immediately caused trouble, avoid continually
      // bouncing between sizes on a device close to its frame budget.
      this.failedRecovery = time - this.lastRecovery < 10000;
      this.retry = time + (this.failedRecovery ? FAILED_RETRY_MS : step === 2 ? 25000 : 10000);
    } else if (step > game.heatLevel && time >= this.retry &&
        this.good >= (this.resumeProbe === 'watching' ? RESUME_WINDOWS : RECOVERY_WINDOWS)) {
      if (step === 2 && game.autoResolution < 1) game.autoResolution = game.autoResolution < .9 ? .9 : 1;
      else {
        game.autoRenderStep--;
        if (step === 2) game.autoResolution = 1;
      }
      this.recovered(time);
    }
  }
}

// The world tick already ran on this frame. Leave room for the actual
// picture and compositor before spending any more on outlines, rig pieces
// and soft shadows. Even a busy frame keeps the first bake moving.
export function phoneBakeBudget(game, frameMs, spentMs) {
  const p = game.player;
  const responsive = p.target || p.stick || p.quickStep || game.aim || game.hazards?.length || game.waves?.active;
  return Math.max(.5, frameMs * (responsive ? .2 : .3) - Math.max(0, spentMs));
}

// Between draws, combine updates only during an established unattended
// activity. Never sleep through a direct input, travel, warning or combat.
// The next update receives all elapsed time under the 100 ms simulation cap.
export function coastGather(game, idle, elapsed) {
  const p = game.player;
  return !!(game.passiveGather && game.autoGather && game._autoLife && p?.action && p.alive &&
    !game.maxSmoothness && !game.photoMode && !game.ui?.modal && !game.story?.scene && !game.cine?.intro &&
    !p.isMoving && !p.path?.length && !p.target && !p.stick && !game.hazards?.length && !game.waves?.active &&
    !game.moveInput?.x && !game.moveInput?.y && idle > 5000 && elapsed >= 0 && elapsed < 70);
}

export function worldRate(game, covered, matchedHz = 60, idle = 0, safe = false, displayHz = 0) {
  const player = game.player;
  // A long stationary gathering run need not keep a phone at full refresh.
  // Any direct interaction, movement, incoming attack or warning releases it.
  game.passiveGather = !!(safe && !covered && !game.photoMode && !game.maxSmoothness &&
    game.graphicsProfile === 'automatic' && idle > 5000 && game.autoGather && game._autoLife &&
    player?.action && !player.isMoving && !player.path?.length && !player.target && !player.stick);
  if (game.photoMode) return 0;
  if (covered) return 15;
  if (game.passiveGather && idle >= 15000) return 15;
  if (game.passiveGather || game.batteryFrameRate || game.autoRenderStep === 3) return 30;
  // Match whole display periods for Balanced on 90 Hz panels.
  if (!game.highRefresh && game.graphicsProfile === 'balanced' && displayHz === 90) return 45;
  // Automatic can spend more than one 60 FPS frame on the angled scene
  // before giving up depth. Use the measured browser refresh only. Every
  // second 90 Hz callback gives 45 FPS, every third 120 Hz gives 40, and
  // every third 144 Hz gives 48. Full detail always returns to 60 FPS.
  if (game.graphicsProfile === 'automatic' && game.autoRenderStep >= 1 &&
      !game.highRefresh && !game.maxSmoothness && displayHz >= 90) {
    return displayHz / (Math.floor(displayHz / 60) + 1);
  }
  return game.highRefresh ? Math.min(matchedHz, 120) : 60;
}
