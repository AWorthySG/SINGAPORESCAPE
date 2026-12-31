// Short-lived relief for a mobile GPU. Separate from PhonePacing, which
// learns long-term preferences and controls the clock of the whole world.
// The arena and the party raid have their own clocks and use their own samples.
export function mobileBattleEnabled(game) {
  return game?.deviceProfile?.detected === 'phone' && !game.photoMode &&
    game.graphicsProfile !== 'ultra' && game.graphicsProfile !== 'high';
}

export class MobileBattleBudget {
  constructor() { this.reset(); }
  reset() {
    this.level = this.good = this.age = this.retry = 0;
    this.restoring = false;
    this.clearWindow();
  }
  clearWindow() {
    this.span = this.frames = this.missed = this.work = 0;
  }
  interrupt() {
    this.clearWindow();
    this.good = 0;
  }
  // Count time spent drawing active frames only. An isolated asset upload,
  // rotation or return from another app cannot lower the quality on its own.
  sample(elapsed, work, hz, pressure = 0) {
    if (!(elapsed > 0 && elapsed < 250) || !(hz >= 30)) {
      this.interrupt();
      return;
    }
    // Avoid chasing optional 90/120 Hz all the way down to Minimum.
    const target = Math.min(60, hz);
    if (this.hz !== target) {
      this.hz = target;
      this.interrupt();
    }
    const period = 1000 / target;
    this.age += elapsed;
    // Avoid two consecutive backing-store reallocations as the first
    // few members of a wave come into view on adjacent frames.
    if (pressure > this.level && (!this.level || this.age >= 600)) {
      this.change(pressure);
      return;
    }
    this.span += elapsed;
    this.frames++;
    this.work += Math.min(period * 1.5, Math.max(0, work));
    if (elapsed > period * 1.35) this.missed++;
    if (this.span < 480 || this.frames < 6) return;
    const busy = this.work / this.frames / period;
    const late = this.missed / this.frames;
    const mean = this.span / this.frames;
    // Safari in Low Power Mode can supply a very even 30 Hz stream.
    const capped = target > 35 && mean >= 32 && mean < 35 && late > .9 && busy < .7;
    const strained = busy > .85 || (!capped && late >= .25 && this.missed >= 3);
    const spare = busy < .65 && (late < .09 || capped);
    this.good = spare && this.level > pressure ? this.good + this.span : 0;
    if (strained && this.level < 2 && this.age >= 850) this.change(this.level + 1);
    else if (this.good >= 3600 && this.age >= this.retry) this.change(this.level - 1);
    this.clearWindow();
  }
  change(level) {
    // If restoring detail immediately brings back missed frames, leave
    // extra time before probing a second time on a borderline phone.
    this.retry = this.restoring && level > this.level && this.age < 2200 ? 14000 : 0;
    this.restoring = level < this.level;
    this.level = level;
    this.age = 0;
    this.interrupt();
  }
}

// Keep time for the GPU, compositing, touch feedback and warnings. The
// clock starts before the simulation work so slow ticks also defer polish.
export function mobileDetailDeadline(game, start) {
  // Laptops and tablets can heat up too. Reuse the existing automatic
  // governor's sustained-load signal, without training a second governor
  // or changing a manually selected detail level.
  const strained = game?.graphicsProfile === 'automatic' && !game.photoMode &&
    (game.autoRenderStep >= 1 || game.heatLevel >= 2 || game.performanceStats?.hitches?.easing('detail', start));
  if (!strained && !mobileBattleEnabled(game)) return 0;
  const hz = Math.min(120, Math.max(30, game.worldFrameTarget || 60));
  return start + 610 / hz;
}

// Cap both the density of a handset and the total work on an iPad.
// Always take the lower existing limit. Never multiply resolution
// reductions from the longer-term graphics governor by another scale.
export function mobileBattleDpr(dpr, width, height, level) {
  if (!level) return dpr;
  const high = level >= 2;
  return Math.min(dpr, high ? 1 : 1.25, Math.sqrt((high ? 760000 : 1020000) / Math.max(1, width * height)));
}
