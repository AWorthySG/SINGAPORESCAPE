// The game owns one of these per page. No player data, resource URLs, or
// performance samples go into saves, network requests or persistent storage.
import { HitchHistory } from './hitches.js';

function heapMiB() {
  try {
    const bytes = globalThis.performance?.memory?.usedJSHeapSize;
    if (Number.isFinite(bytes) && bytes >= 0) return Math.round(bytes / 1048576);
  } catch { /* This browser does not expose memory estimates. */ }
  return null;
}

// Accumulate only measured active draws, so a pause or a night on another
// desktop cannot drag down the average. Keep the opening minute as a reference
// even after the rolling hour fills. No frame objects or game state survive.
class SessionTrends {
  constructor() {
    this.minutes = [];
    this.first = null;
    this.activeMs = 0;
    this.resetMinute();
  }
  resetMinute() {
    this.elapsed = this.frames = this.update = this.draw = 0;
    this.stutters = this.stutterMs = this.longest = 0;
    this.target = null;
  }
  frame(interval, update, draw, target, hitchMs) {
    if (!(interval > 0 && interval <= 1000)) return;
    if (!this.frames) this.target = target;
    else if (target !== this.target) this.target = null;
    this.activeMs += interval;
    this.elapsed += interval;
    this.frames++;
    this.update += update;
    this.draw += draw;
    if (hitchMs) {
      this.stutters++;
      this.stutterMs += hitchMs;
      this.longest = Math.max(this.longest, hitchMs);
    }
    if (this.elapsed < 60000) return;
    const minute = {
      fps: this.frames * 1000 / this.elapsed, target: this.target,
      update: this.update / this.frames, draw: this.draw / this.frames,
      stuttersPerMinute: this.stutters * 60000 / this.elapsed,
      stutterMs: this.stutterMs, longest: this.longest, heapMiB: heapMiB(),
    };
    this.first ??= minute;
    if (this.minutes.length >= 60) this.minutes.shift();
    this.minutes.push(minute);
    this.resetMinute();
  }
  read() {
    let slowest = null;
    for (const m of this.minutes) if (!slowest || m.fps < slowest.fps) slowest = m;
    const latest = this.minutes.at(-1);
    return {
      activeMs: this.activeMs, count: this.minutes.length,
      first: this.first && { ...this.first }, latest: latest && { ...latest },
      slowest: slowest && { ...slowest },
    };
  }
}

class Series {
  constructor(capacity) {
    this.values = new Float32Array(capacity);
    this.cursor = this.count = 0;
  }
  add(ms) {
    if (!(ms >= 0) || !Number.isFinite(ms)) return;
    this.values[this.cursor] = ms;
    this.cursor = (this.cursor + 1) % this.values.length;
    if (this.count < this.values.length) this.count++;
  }
  get latest() {
    return this.count ? this.values[(this.cursor - 1 + this.values.length) % this.values.length] : null;
  }
  // Only allocate/sort on opening the dashboard.
  read(limit = this.count) {
    const count = Math.min(this.count, limit);
    if (!count) return null;
    const sorted = new Float32Array(count);
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const value = this.values[(this.cursor - i - 1 + this.values.length) % this.values.length];
      sorted[i] = value;
      sum += value;
    }
    const last = sorted[0];
    sorted.sort();
    return { mean: sum / count, p95: sorted[Math.ceil(count * .95) - 1], peak: sorted[count - 1], last, count };
  }
}

export class PerformanceStats {
  constructor() {
    this.hitches = new HitchHistory();
    this.trends = new SessionTrends();
    this.lastHitchCount = 0;
    this.inputs = new Series(48);
    this.updates = new Series(900);
    this.renders = new Series(900);
    this.saves = new Series(12);
    this.worker = { state: 'idle', failures: 0, recoveries: 0, retryAt: 0 };
    this.hudDraws = new Series(180);
    this.npcTicks = new Series(120);
    this.frameTasks = new Series(120);
    this.gatherIntervals = new Series(180);
    this.gatherWork = new Series(180);
    this.assets = new Series(64);
    this.waits = new Series(8);
    this.recoveries = new Series(8);
    this.lastReturn = null;
    this.pending = null;
    this.menu = null;
  }

  observeAssets() {
    // Browsers can omit resource timing or restrict it for private sessions.
    if (!globalThis.PerformanceObserver?.supportedEntryTypes?.includes('resource')) return;
    try {
      this.observer = new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          if (entry.name.includes('/assets/') && entry.duration > 0) {
            this.assets.add(entry.duration);
            this.hitches.note('Artwork', entry.duration, entry.responseEnd);
          }
        }
      });
      this.observer.observe({ type: 'resource', buffered: true });
    } catch { this.observer = null; }
  }

  press(timestamp, now) {
    // Safari versions may supply epoch timestamps. On those use the time
    // that JS received the event. Keep the first of several taps per frame.
    if (this.pending == null || now - this.pending >= 2000) {
      this.pending = timestamp > 0 && timestamp <= now && now - timestamp < 2000 ? timestamp : now;
    }
  }
  presented(now) {
    if (this.pending == null) return;
    const delay = now - this.pending;
    if (delay < 2000) this.inputs.add(delay);
    this.pending = null;
  }
  frame(update, render, interval = 0, target = 0) {
    this.updates.add(update);
    this.renders.add(render);
    // HitchHistory has already classified this draw, including isolated
    // downloads that the quality controller deliberately ignores.
    const hitchMs = this.hitches.count !== this.lastHitchCount ? this.hitches.samples[0]?.ms : 0;
    this.lastHitchCount = this.hitches.count;
    this.trends.frame(interval, update, render, target, hitchMs);
  }
  monster(ms) { this.npcTicks.add(ms); this.hitches.monsterMs += ms; }
  hud(ms) { this.hudDraws.add(ms); this.hitches.hudMs += ms; }
  callbacks(ms) { this.frameTasks.add(ms); }
  gathering(interval, work) {
    this.gatherIntervals.add(interval);
    this.gatherWork.add(work);
  }
  saveWorker(state, retryMs = 0, now = performance.now()) {
    const worker = this.worker;
    if (state === 'retry') worker.failures++;
    if (state === 'recovered') worker.recoveries++;
    worker.state = state;
    worker.retryAt = retryMs > 0 ? now + retryMs : 0;
  }
  save(ms) { this.saves.add(ms); this.hitches.note('Save', ms); }
  // A window switch can suspend animation entirely. Measure this separately
  // from frame stalls so minutes spent away never become minutes of lag.
  returned({ awayMs, waitMs, replayMs, replayWorkMs, source }, t = performance.now()) {
    const duration = ms => Number.isFinite(ms) && ms >= 0 ? ms : null;
    this.lastReturn = {
      awayMs: duration(awayMs), waitMs: duration(waitMs), replayMs: duration(replayMs),
      replayWorkMs: duration(replayWorkMs), firstDrawMs: null, peakGapMs: 0, peakWorkMs: 0,
      source: source === 'server' ? 'server' : 'local', t,
    };
    if (this.lastReturn.waitMs != null) this.waits.add(this.lastReturn.waitMs);
  }
  // Collect the first three seconds independently of the quality controller.
  // A window switch must never force a lasting drop in graphics quality.
  returnDraw(now, interval, work) {
    const r = this.lastReturn;
    if (!r || now < r.t) return;
    if (r.firstDrawMs == null) {
      r.firstDrawMs = now - r.t;
      if (r.waitMs != null) this.recoveries.add(r.waitMs + r.firstDrawMs);
    }
    else if (now - r.t > 3000) return;
    else r.peakGapMs = Math.max(r.peakGapMs, interval);
    r.peakWorkMs = Math.max(r.peakWorkMs, work);
  }
  read(count, now = performance.now()) {
    return {
      inputs: this.inputs.read(), update: this.updates.read(count), draw: this.renders.read(count),
      hud: this.hudDraws.read(), monster: this.npcTicks.read(), callbacks: this.frameTasks.read(),
      gatherInterval: this.gatherIntervals.read(), gatherWork: this.gatherWork.read(),
      worker: { ...this.worker, retryMs: Math.max(0, this.worker.retryAt - now) },
      saves: this.saves.read(), assets: this.assets.read(), menu: this.menu,
      pattern: this.hitches.pattern(now),
      trends: this.trends.read(), recoveries: this.recoveries.read(),
      resume: this.lastReturn && { ...this.lastReturn, recent: now - this.lastReturn.t < 60000, waits: this.waits.read() },
      heapMiB: heapMiB(),
    };
  }
}
