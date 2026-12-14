// Correlate stalls with work that actually overlapped the frame. Timings are
// approximate and stay here in memory. Neither URLs nor save contents are kept.
export class HitchHistory {
  constructor() {
    this.samples = [];
    this.activity = new Map();
    this.relief = new Map();
    this.nextHeap = 0;
    this.lastZone = null;
    this.count = 0;
    const supported = globalThis.PerformanceObserver?.supportedEntryTypes;
    if (supported?.includes('long-animation-frame') || supported?.includes('longtask')) {
      try {
        this.observer = new PerformanceObserver(list => {
          for (const item of list.getEntries()) {
            this.note('Long browser task', item.duration, item.startTime + item.duration);
          }
        });
        this.observer.observe({ type: supported.includes('long-animation-frame') ? 'long-animation-frame' : 'longtask' });
      } catch { /* Optional browser timing information. */ }
    }
  }
  note(kind, duration = 0, end = performance.now()) {
    this.activity.set(kind, { end, duration });
  }
  easing(kind, t = performance.now()) { return t < (this.relief.get(kind) || 0); }
  sample(game, visible, interval, update, draw, combat, t) {
    const region = game.currentZoneName;
    if (this.lastZone !== region) {
      if (this.lastZone) this.note('Region change', 0, t);
      this.lastZone = region;
    }
    if (t >= this.nextHeap) {
      const mem = globalThis.performance?.memory;
      if (mem?.jsHeapSizeLimit && mem.usedJSHeapSize > mem.jsHeapSizeLimit * .8) this.note('High memory', 0, t);
      this.nextHeap = t + 2500;
    }
    const target = 1000 / (game.worldFrameTarget || 60);
    if (interval < Math.max(34, target * 1.8) && Math.max(update, draw) < Math.max(25, target * 1.55)) return;
    const events = [];
    for (const [name, event] of this.activity) {
      if (t - event.end > (name === 'High memory' ? 2800 : name === 'Region change' ? 900 : interval + 32)) continue;
      if (name === 'Save' && event.duration < 3) continue;
      events.push(name);
    }
    if (visible >= 25) events.push('Crowd');
    if (combat) events.push('Combat');
    if (update > target * .6) events.push('World update');
    if (draw > target * .6) events.push('Drawing');
    if (!events.length) events.push('Frame delay');
    this.count++;
    const ms = Math.round(Math.max(interval, update + draw));
    this.samples.unshift({ t, ms, events, visible, update, draw });
    if (this.samples.length > 12) this.samples.pop();
    if (game.graphicsProfile !== 'automatic') return;
    for (const event of events) {
      if (this.samples.filter(s => t - s.t < 6500 && s.events.includes(event)).length < 3) continue;
      // Slow optional work for a short period. Never change the game clock,
      // a save deadline or a combat warning in response to an isolated spike.
      if (['Artwork', 'Menus', 'Region change', 'Cloud sync', 'Save'].includes(event)) this.relief.set('pack', t + 7500);
      if (event === 'High memory') this.relief.set('memory', t + 12000);
      if (['Combat', 'Crowd', 'Drawing', 'High memory'].includes(event)) this.relief.set('detail', t + 6000);
    }
  }
}
