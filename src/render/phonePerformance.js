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
  automatic: 'Adjusts effects and resolution to keep motion steady. Can settle at 30 FPS under sustained load.',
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
  game.performanceDepth = preset === 'performance';
  game.batteryFrameRate = !!game.manualBatteryLimit || preset === 'battery';
  game.autoRenderStep = 0;
}

const SECOND = 1000;
const WINDOW_MS = 1800;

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
    this.clearSamples();
  }
  clearSamples() {
    this.span = this.frames = this.late = this.cost = this.hitches = 0;
  }
  due(time, hz, force) {
    const period = hz ? SECOND / hz : 0;
    if (this.period !== period) {
      this.period = period;
      this.next = 0;
      this.clearSamples();
      this.good = 0;
    }
    if (!period) return true;
    if (!force && time + 0.75 < this.next) return false;
    // Keep phase through fractional refresh intervals. Never issue a burst
    // to pay off a backlog of missed draws after leaving the app.
    this.next = this.next && time + 0.75 >= this.next && time < this.next + period
      ? this.next + period : time + period;
    return true;
  }
  sample(game, time, cost, elapsed) {
    if (game.graphicsProfile !== 'automatic' || !(elapsed > 0) || elapsed > 250) {
      this.clearSamples();
      return;
    }
    const step = game.autoRenderStep;
    const capped = game.batteryFrameRate || step === 3 || game.worldFrameTarget === 30;
    this.span += elapsed;
    this.frames++;
    this.cost += Math.min(50, cost);
    if (elapsed > (capped ? 41 : 23)) this.late++;
    if (elapsed > 65) this.hitches++;
    if (this.span < WINDOW_MS) return;
    const work = this.cost / this.frames;
    const frameMs = this.span / this.frames;
    const strained = this.late > this.frames * .18 || this.hitches >= 3 || work > (capped ? 25 : 14);
    const spare = work < 10 && this.late < this.frames * .04 && !this.hitches;
    this.clearSamples();
    this.good = spare ? this.good + 1 : 0;
    if (strained && step < (game.batteryFrameRate || game.desktopDisplay?.rate === '30' ? 2 : 3)) {
      // At a browser-imposed 30 Hz, avoid degrading a fast, stable scene.
      if (work < 7 && this.period && frameMs >= 32 && frameMs < 35 && !capped) return;
      game.autoRenderStep++;
      this.retry = time + (step === 2 ? 25000 : 10000);
    } else if (step && time >= this.retry && this.good >= 5) {
      game.autoRenderStep--;
      this.good = 0;
      this.retry = time + 10000;
    }
  }
}

export function worldRate(game, covered) {
  if (game.photoMode) return 0;
  if (covered) return 15;
  if (game.batteryFrameRate || game.autoRenderStep === 3) return 30;
  return game.graphicsProfile === 'ultra' ? 0 : 60;
}
