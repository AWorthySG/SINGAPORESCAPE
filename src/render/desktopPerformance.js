// Presentation preferences belong to this device. They are never uploaded
// with the character, and don't change the simulation clock.
export const DESKTOP_RATES = ['auto', '30', '60', '90', '120', '144', '165', 'unlimited'];
export const DESKTOP_POWER = ['adaptive', 'quality', 'saver'];
const STORAGE_KEY = 'singaporescape:desktop-display-v1';

function readOptions() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; }
}

export function desktopOptions(defaults = { rate: 'auto', power: 'adaptive', quality: 'auto' }) {
  const stored = readOptions();
  return {
    rate: DESKTOP_RATES.includes(stored?.rate) ? stored.rate : defaults.rate,
    power: DESKTOP_POWER.includes(stored?.power) ? stored.power : defaults.power,
    quality: ['auto', 'crisp', 'light'].includes(stored?.quality) ? stored.quality : defaults.quality,
  };
}

// A World resolution saved here was picked in Settings, not the profile's
// default: Automatic graphics never eases one the player chose (resolution.js).
export function desktopQualityChosen() {
  return ['auto', 'crisp', 'light'].includes(readOptions()?.quality);
}

// Save only deliberate changes. Choosing a frame limit should not freeze
// automatic resolution and power choices on subsequent launches.
export function saveDesktopOptions(changes) {
  try {
    if (changes) localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readOptions(), ...changes }));
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* session only */ }
}

// A browser can limit animation callbacks even on a high-refresh panel.
// Count actual callback intervals, ignoring isolated missed refreshes.
const REFRESH_RATES = [60, 75, 90, 100, 120, 144, 165, 180, 240];

// Shared refresh matching and a bounded history for the on-demand dashboard.
export class DesktopFrames {
  constructor() {
    this.samples = new Float32Array(900);
    this.bins = new Uint16Array(REFRESH_RATES.length);
    this.reset();
  }

  reset() {
    this.hz = 60;
    this.displayHz = this.retryAt = 0;
    this.size = this.cursor = 0;
    this.clearWindow();
    this.headroom = 0;
    this._figures = null;
  }

  clearWindow() {
    this.interval = this.cost = this.frames = this.draws = 0;
    this.bins.fill(0);
  }

  // Frame callbacks can run at 120 Hz even though only 60 pictures are
  // presented. Measure the refresh cadence independently of rendered frames.
  refresh(elapsed) {
    if (!(elapsed > 0 && elapsed < 45)) return;
    this.frames++;
    for (let i = 0; i < REFRESH_RATES.length; i++) {
      if (Math.abs(elapsed * REFRESH_RATES[i] - 1000) <= 55) {
        this.bins[i]++;
        break;
      }
    }
  }

  record(game, now, gap, cost, loadingSpike = false) {
    if (!(gap > 0) || gap > 1000) return;
    this.samples[this.cursor] = gap;
    this.cursor = (this.cursor + 1) % this.samples.length;
    this.size = Math.min(this.size + 1, this.samples.length);
    this._figures = null;
    // Keep the real frame gap on the chart, even while holding the rate.
    if (loadingSpike) return;
    this.draws++;
    this.interval += gap;
    this.cost += cost;
    if (this.interval < 2200) return;
    const work = this.cost / this.draws;
    let display = 0;
    for (let i = 0; i < this.bins.length; i++) {
      if (this.bins[i] >= 30 && this.bins[i] > this.frames * .55) display = REFRESH_RATES[i];
    }
    const measured = 1000 * this.draws / this.interval;
    this.clearWindow();
    if (display && display !== this.displayHz) {
      this.displayHz = display;
      this.hz = 60;
      this.headroom = this.retryAt = 0;
    }
    const options = game.desktopDisplay;
    if (options ? options.rate !== 'auto' || game.graphicsProfile !== 'automatic' || options.power === 'saver'
      : !game.highRefresh) return;
    if (game.batteryFrameRate) return;
    // Use whole display intervals. For example, 144 Hz can present every
    // refresh, every other refresh (72 FPS), or every third one (48 FPS).
    // Leave faster modes alone for a while after an unsuccessful promotion.
    const panel = this.displayHz || 60;
    const peak = panel / Math.ceil(panel / 165);
    const fallback = peak / 2;
    const overloaded = measured < this.hz * .88 || work > 900 / this.hz;
    if (this.hz > 60 && (overloaded || game.autoRenderStep >= 2)) {
      this.hz = this.hz <= fallback ? peak / 3 : Math.max(45, fallback);
      if (peak < 90) this.hz = 60;
      this.retryAt = now + 20000;
      this.headroom = 0;
      return;
    }
    if (!display || peak <= 60 || now < this.retryAt || game.autoRenderStep || overloaded) {
      this.headroom = 0;
      return;
    }
    const preferred = work < 680 / peak ? peak : fallback;
    if (this.hz === 60 && preferred < 60 && peak >= 90) this.hz = fallback;
    if (preferred <= this.hz || work >= 720 / preferred || measured < this.hz * .94) this.headroom = 0;
    else if (++this.headroom >= 2) {
      this.hz = preferred;
      this.headroom = 0;
    }
  }

  // Sorting every second used to add work even with the dashboard closed.
  get figures() {
    if (!this._figures && this.size) this.summarise();
    return this._figures;
  }

  summarise() {
    let ms = 0, n = 0, stalls = 0;
    const gaps = [];
    for (; n < this.size && ms < 5000; n++) {
      const gap = this.samples[(this.cursor - 1 - n + this.samples.length) % this.samples.length];
      gaps.push(gap);
      if (gap >= 80) stalls++;
      ms += gap;
    }
    if (!n) return;
    // Show peak frame time for successive bins, oldest to newest. A single
    // long pause remains visible even on a high refresh display.
    const peaks = new Float32Array(Math.min(n, 54));
    for (let i = 0; i < n; i++) {
      const bin = Math.floor((n - i - 1) * peaks.length / n);
      peaks[bin] = Math.max(peaks[bin], gaps[i]);
    }
    gaps.sort((a,b) => a - b);
    this._figures = { count: n, peaks, longest: gaps[n - 1], fps: Math.round(n * 1000 / ms), ms: ms / n,
      p95: gaps[Math.ceil(.95 * n) - 1], stalls, duration: ms };
  }

  rate(game, covered, idle, safe) {
    const options = game.desktopDisplay;
    const saver = options.power === 'saver';
    const gathering = safe && !!(game.autoGather && (game._autoLife || game.player.action)) &&
      !game.player.isMoving && !game.player.path?.length;
    const backdrop = covered && !game.maxSmoothness;
    game.passiveGather = !game.maxSmoothness && !game.photoMode && gathering && options.power !== 'quality' && idle > 1200;
    game.desktopEco = !game.photoMode && (saver || backdrop || game.passiveGather);
    if (game.photoMode) return 0;
    // Watching the gather animation still counts as play. Reserve 15 FPS
    // for a covered world or a deliberate power-saving choice.
    if (backdrop || (game.passiveGather && (saver || game.batteryFrameRate) && idle >= 15000)) return 15;
    if (game.passiveGather || game.batteryFrameRate || saver || game.autoRenderStep === 3) return 30;
    if (options.rate !== 'auto') return options.rate === 'unlimited' ? 0 : Number(options.rate);
    if (game.graphicsProfile === 'ultra') return 0;
    return game.graphicsProfile === 'automatic' ? this.hz : 60;
  }
}
