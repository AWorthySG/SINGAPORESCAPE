import { STALL_MS } from '../render/governor.js';

// Only the detailed renderer owns this controller. It follows displayed
// frames, never combat ticks, server timestamps or a running average of ping.
export class BattleQuality {
  constructor() {
    this.lite = false;
    this.retry = 0;
    this.sinceRestore = Infinity;
    this.interrupt();
  }
  clearWindow() {
    this.span = this.frames = this.late = this.work = this.atThirty = 0;
  }
  interrupt() {
    this.clearWindow();
    this.fast = this.slow = this.smooth = 0;
  }
  // A change is returned exactly once, between draws. A raid, an arena
  // and the overworld each have their own clock and intentional frame cap.
  sample(source, elapsed, work, hz, fighting) {
    const target = Math.min(60, hz || 60);
    if (source !== this.source || target !== this.target) {
      this.source = source;
      this.target = target;
      this.interrupt();
      return;
    }
    if (!(elapsed > 0 && elapsed < STALL_MS) || !(work >= 0) || target < 30) {
      this.interrupt();
      return;
    }
    this.sinceRestore += elapsed;
    if (elapsed < 26 && this.fast < 10) this.fast++;
    if (!this.lite && !fighting) {
      if (this.frames || this.slow) this.interrupt();
      return;
    }
    const period = 1000 / target;
    this.frames++;
    this.span += Math.min(elapsed, 180);
    this.work += Math.min(work, period * 2);
    if (elapsed > period * 1.32) this.late++;
    if (elapsed >= 31 && elapsed <= 36) this.atThirty++;
    if (this.span < 600 || this.frames < 4) return;

    const mean = this.span / this.frames;
    const busy = this.work / this.frames / period;
    // Safari's Low Power Mode can supply a very regular 30 FPS even on
    // a fast phone. A drop from an observed faster cadence to 30 FPS
    // during combat, however, can be genuine GPU pressure.
    const capped = target > 35 && this.fast < 10 && this.atThirty >= this.frames * .85 && busy < .7;
    const behind = !capped && this.late >= 3 &&
      (mean >= period * 1.25 || (mean >= period * 1.15 && busy >= .92));
    const steady = capped || (mean <= period * 1.12 && this.late <= this.frames * .15);
    this.slow = behind ? this.slow + 1 : 0;
    this.smooth = steady && (!fighting || busy < .8) ? this.smooth + this.span : 0;
    this.clearWindow();

    if (!this.lite && this.slow >= 2) {
      // If trying full detail made the same fight slow again, leave
      // progressively more breathing room before the next attempt.
      this.retry = this.sinceRestore < 6000 ? Math.min(36000, this.retry * 2 || 18000) : 0;
      this.lite = true;
    } else if (this.lite && this.smooth >= (fighting ? this.retry || 6000 : 3000)) {
      this.lite = false;
      this.sinceRestore = 0;
    } else return;
    this.slow = this.smooth = 0;
    return this.lite;
  }
}
