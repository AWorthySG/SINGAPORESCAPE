// Presentation preferences belong to this device. They are never uploaded
// with the character, and don't change the simulation clock.
export const DESKTOP_RATES = ['auto', '30', '60', '90', '120', '144', 'unlimited'];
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

// Save only deliberate changes. Choosing a frame limit should not freeze
// automatic resolution and power choices on subsequent launches.
export function saveDesktopOptions(changes) {
  try {
    if (changes) localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readOptions(), ...changes }));
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* session only */ }
}

// Detect sustainable presentation from actual game frames. A display's
// advertised rate and a CPU core count say very little about canvas speed.
export class DesktopFrames {
  constructor() {
    this.samples = new Float32Array(900);
    this.reset();
  }

  reset() {
    this.hz = 60;
    this.size = this.cursor = this.nextReview = 0;
    this.clearWindow();
    this.headroom = 0;
    this.figures = null;
  }

  clearWindow() {
    this.interval = this.cost = this.available = this.frames = this.draws = 0;
  }

  // Frame callbacks can run at 120 Hz even though only 60 pictures are
  // presented. Measure the refresh cadence independently of rendered frames.
  refresh(elapsed) {
    if (elapsed > 0 && elapsed < 45) {
      this.available += elapsed;
      this.frames++;
    }
  }

  record(game, now, gap, cost) {
    if (!(gap > 0) || gap > 1000) return;
    this.samples[this.cursor] = gap;
    this.cursor = (this.cursor + 1) % this.samples.length;
    this.size = Math.min(this.size + 1, this.samples.length);
    if (now >= this.nextReview) {
      this.nextReview = now + 1000;
      this.summarise();
    }
    this.draws++;
    this.interval += gap;
    this.cost += cost;
    if (this.interval < 2200) return;
    const work = this.cost / this.draws;
    const display = this.available ? 1000 * this.frames / this.available : 60;
    const measured = 1000 * this.draws / this.interval;
    this.clearWindow();
    if (game.desktopDisplay.rate !== 'auto' || game.graphicsProfile !== 'automatic' ||
        game.batteryFrameRate || game.desktopDisplay.power === 'saver') return;
    const steps = [60, 90, 120, 144];
    const index = steps.indexOf(this.hz);
    const next = steps[index + 1];
    if (game.autoRenderStep || (index > 0 && (measured < this.hz * .88 || work > 900 / this.hz))) {
      this.hz = game.autoRenderStep ? 60 : steps[index - 1];
      this.headroom = 0;
    } else if (next && display >= next * .96 && work < 680 / next && measured >= this.hz * .94) {
      if (++this.headroom >= 3) {
        this.hz = next;
        this.headroom = 0;
      }
    } else this.headroom = 0;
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
    gaps.sort((a,b) => a - b);
    this.figures = { fps: Math.round(n * 1000 / ms), ms: ms / n,
      p95: gaps[Math.ceil(.95 * n) - 1], stalls, duration: ms };
  }

  rate(game, covered, idle, safe) {
    const options = game.desktopDisplay;
    const saver = options.power === 'saver';
    const gathering = safe && !!(game.autoGather && (game._autoLife || game.player.action)) &&
      !game.player.isMoving && !game.player.path?.length;
    game.passiveGather = !game.photoMode && gathering && options.power !== 'quality' && idle > 1200;
    game.desktopEco = !game.photoMode && (saver || covered || game.passiveGather);
    if (game.photoMode) return 0;
    if (covered) return 15;
    if (game.passiveGather) return idle >= 15000 ? 15 : 30;
    if (game.batteryFrameRate || saver || game.autoRenderStep === 3) return 30;
    if (options.rate !== 'auto') return options.rate === 'unlimited' ? 0 : Number(options.rate);
    if (game.graphicsProfile === 'ultra') return 0;
    return game.graphicsProfile === 'automatic' ? this.hz : 60;
  }
}
