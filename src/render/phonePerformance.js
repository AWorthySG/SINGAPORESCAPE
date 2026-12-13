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
  automatic: 'Learns from active play on this device. Lightens scenery first, then resolution, and can settle at 30 FPS. Restores detail as frames improve.',
  ultra: 'Sharpest artwork and full effects at native refresh. Uses the most power.',
  high: 'Full effects with a 60 FPS target.',
  balanced: 'Keeps depth and nearby animations, with lighter scenery and a 60 FPS target.',
  performance: 'Lighter lighting, terrain and effects with the angled camera.',
  low: 'Flat camera, simple lighting and fewer animations.',
  battery: 'Flat view, minimal effects and a 30 FPS limit to save power.',
};

export function applyGraphics(game, preset) {
  if (!Object.hasOwn(GRAPHICS_PRESETS, preset)) return;
  game.graphicsProfile = preset;
  game.lowFx = preset === 'low' || preset === 'battery';
  game.batteryFrameRate = !!game.manualBatteryLimit || preset === 'battery';
  const memory = performanceMemory(game);
  game.autoRenderStep = memory?.start || 0;
  game.autoResolution = game.autoRenderStep === 2 ? .9 : 1;
  game.performanceDepth = preset === 'performance' || game.autoRenderStep > 0;
}

const SECOND = 1000;
const WINDOW_MS = 1800;
const LEARNING_KEY = 'singaporescape:performance-v1:';
const MAX_AGE = 14 * 86400000;

// Only two small hints stay on this browser. Never carry a reduced frame
// rate or the lowest resolution into a new session. A hot boss fight can
// influence effects in the next fight, but not ordinary exploration.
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

// A short run of missed frames matters more to a thumb on the joystick than
// average script time. Start with lighter scenery. Reduce effects first, then
// pixels, then settle at 30. Require several clear windows before trying 60.
export class PhonePacing {
  constructor() { this.reset(); }
  reset() {
    this.next = 0;
    this.period = 0;
    this.retry = 0;
    this.good = 0;
    this.pressure = 0;
    this.lastRecovery = this.lastFight = -Infinity;
    this.clearSamples();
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
  due(time, hz, force) {
    const period = hz ? SECOND / hz : 0;
    if (this.period !== period) {
      this.period = period;
      this.next = 0;
      this.clearSamples();
      this.good = this.pressure = 0;
    }
    if (!period) return true;
    if (!force && time + 0.75 < this.next) return false;
    // Keep phase through fractional refresh intervals. Never issue a burst
    // to pay off a backlog of missed draws after leaving the app.
    this.next = this.next && time + 0.75 >= this.next && time < this.next + period
      ? this.next + period : time + period;
    return true;
  }
  sample(game, time, cost, elapsed, inCombat = false, recentInput = false) {
    const player = game.player;
    const combat = inCombat || player?.target || game.hazards?.length || game.waves?.active;
    // The frame loop already excludes loading, passive drawing and the
    // background. Maximum Smoothness can still draw at full rate while idle.
    const idle = player && !combat && !recentInput && !player.isMoving && !player.stick &&
      !player.path?.length && !player.action;
    if (game.graphicsProfile !== 'automatic' || !(elapsed > 0) || elapsed > 250 || idle ||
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
    const spare = work < 10 && this.late < this.frames * .04 && !this.hitches;
    this.clearSamples();
    this.good = spare ? this.good + 1 : 0;
    // At a browser-imposed 30 Hz, avoid degrading a fast, stable scene.
    if (work < 7 && frameMs >= 32 && frameMs < 35 && !capped) return;
    learn(performanceMemory(game), fighting, step, strained, spare);
    const fixedRate = game.batteryFrameRate || game.desktopDisplay?.rate === '30' || game.desktopDisplay?.power === 'saver';
    if (strained && step < (fixedRate ? 2 : 3)) {
      // Spend two windows on smaller resolution changes before dropping
      // to 30 FPS. The HUD remains at CSS resolution throughout.
      if (step === 2 && game.autoResolution === .9) game.autoResolution = .8;
      else {
        game.autoRenderStep++;
        if (step === 1) game.autoResolution = .9;
      }
      this.pressure = 0;
      // If a detail increase immediately caused trouble, avoid continually
      // bouncing between sizes on a device close to its frame budget.
      this.retry = time + (time - this.lastRecovery < 10000 ? 45000 : step === 2 ? 25000 : 10000);
    } else if (step && time >= this.retry && this.good >= 5) {
      if (step === 2 && game.autoResolution === .8) game.autoResolution = .9;
      else {
        game.autoRenderStep--;
        if (step === 2) game.autoResolution = 1;
      }
      this.good = 0;
      this.lastRecovery = time;
      this.retry = time + 10000;
    }
  }
}

export function worldRate(game, covered, matchedHz = 60) {
  if (game.photoMode) return 0;
  if (covered) return 15;
  if (game.batteryFrameRate || game.autoRenderStep === 3) return 30;
  return game.highRefresh ? matchedHz : 60;
}
