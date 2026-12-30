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
    this.level = this.good = this.age = 0;
    this.clearWindow();
  }
  clearWindow() {
    this.span = this.frames = this.missed = this.work = 0;
  }
  // Count time spent drawing active frames only. An isolated asset upload,
  // rotation or return from another app cannot lower the quality on its own.
  sample(elapsed, work, hz, pressure = 0) {
    if (!(elapsed > 0 && elapsed < 250) || !(hz >= 30)) {
      this.clearWindow();
      this.good = 0;
      return;
    }
    // Avoid chasing optional 90/120 Hz all the way down to Minimum.
    const target = Math.min(60, hz);
    if (this.hz !== target) {
      this.hz = target;
      this.clearWindow();
      this.good = 0;
    }
    const period = 1000 / target;
    this.age += elapsed;
    if (pressure > this.level) {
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
    else if (this.good >= 3600) this.change(this.level - 1);
    this.clearWindow();
  }
  change(level) {
    this.level = level;
    this.good = this.age = 0;
    this.clearWindow();
  }
}

// Cap both the density of a handset and the total work on an iPad.
// Always take the lower existing limit. Never multiply resolution
// reductions from the longer-term graphics governor by another scale.
export function mobileBattleDpr(dpr, width, height, level) {
  if (!level) return dpr;
  const high = level >= 2;
  return Math.min(dpr, high ? 1 : 1.25, Math.sqrt((high ? 760000 : 1020000) / Math.max(1, width * height)));
}
