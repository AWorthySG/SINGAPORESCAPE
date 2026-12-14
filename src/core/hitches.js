// Correlate stalls with work that actually overlapped the frame. Timings are
// approximate and stay here in memory. Neither URLs nor save contents are kept.
export class HitchHistory {
  constructor() {
    this.samples = [];
    this.activity = new Map();
    this.relief = new Map();
    this.nextHeap = 0;
    this.highHeap = false;
    this.hudMs = this.monsterMs = 0;
    this.lastDraw = this.nextExemption = -Infinity;
    this.pressure = new Map();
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
  // Count missed budgets even on fast displays where a dropped refresh
  // can fall below the dashboard's threshold for a noticeable stutter.
  busy(kind, t) {
    let window = this.pressure.get(kind);
    if (!window || t - window.start > 3500) {
      this.pressure.set(kind, { start: t, count: 1 });
      return;
    }
    if (++window.count < 3) return;
    this.relief.set(kind, t + 5000);
    if (kind === 'monsters') this.relief.set('pack', t + 7500);
  }
  sample(game, visible, interval, update, draw, combat, t) {
    // HUD draws can happen between ticks. Sum them without keeping a list
    // of callbacks. Discard any totals carried across a pause or a menu.
    const contiguous = t - this.lastDraw <= interval + update + draw + 32;
    const hud = contiguous ? this.hudMs : 0;
    const monsters = contiguous ? this.monsterMs : 0;
    this.hudMs = this.monsterMs = 0;
    this.lastDraw = t;
    const automatic = game.graphicsProfile === 'automatic';
    const region = game.currentZoneName;
    if (this.lastZone !== region) {
      if (this.lastZone) this.note('Region change', 0, t);
      this.lastZone = region;
    }
    if (t >= this.nextHeap) {
      const mem = globalThis.performance?.memory;
      const high = !!mem?.jsHeapSizeLimit && mem.usedJSHeapSize > mem.jsHeapSizeLimit * .8;
      if (high) {
        this.note('High memory', 0, t);
        if (automatic && this.highHeap) this.relief.set('memory', t + 12000);
      }
      this.highHeap = high;
      this.nextHeap = t + 2500;
    }
    const target = 1000 / (game.worldFrameTarget || 60);
    const significant = Math.max(3, target * .35);
    if (automatic && (interval > target * 1.35 || update + draw > target * .9)) {
      if (hud >= significant) this.busy('hud', t);
      if (monsters >= significant) this.busy('monsters', t);
      if (draw >= target * .75) this.busy('detail', t);
    }
    if (interval < Math.max(34, target * 1.8) && Math.max(update, draw) < Math.max(25, target * 1.55)) return;
    const events = [];
    let save = 0;
    for (const [name, event] of this.activity) {
      if (t - event.end > (name === 'High memory' ? 2800 : name === 'Region change' ? 900 : interval + 32)) continue;
      if (name === 'Save') {
        // Nearby events are useful context, but only count actual overlap
        // with the slow frame when comparing measured costs.
        save = Math.max(0, Math.min(event.end, t) - Math.max(t - interval, event.end - event.duration));
        if (save < 3) continue;
      }
      events.push(name);
    }
    if (visible >= 25) events.push('Crowd');
    if (combat) events.push('Combat');
    if (hud >= significant) events.push('HUD');
    if (monsters >= significant) events.push('Monsters');
    if (update > target * .6) events.push('World update');
    if (draw > target * .6) events.push('Drawing');
    if (!events.length) events.push('Frame delay');
    this.count++;
    const ms = Math.round(Math.max(interval, update + draw));
    this.samples.unshift({ t, ms, events, visible, update, draw, save, target, hud, monsters });
    if (this.samples.length > 12) this.samples.pop();
    if (!automatic) return;
    for (const event of events) {
      let repeats = 0;
      for (const s of this.samples) {
        if (t - s.t >= 6500) break;
        if (s.events.includes(event) && ++repeats === 3) break;
      }
      if (repeats < 3) continue;
      // Slow optional work for a short period. Never change the game clock,
      // a save deadline or a combat warning in response to an isolated spike.
      if (['Artwork', 'Menus', 'Region change', 'Cloud sync', 'Save'].includes(event)) this.relief.set('pack', t + 7500);
      if (event === 'High memory') this.relief.set('memory', t + 12000);
      if (event === 'Drawing' || event === 'High memory') this.relief.set('detail', t + 6000);
    }
    // Keep a one-off loading gap in the dashboard, but omit it from the
    // graphics controllers. A continuous stream of downloads cannot mask
    // sustained pressure. Network duration alone is never counted as work.
    if (t >= this.nextExemption && (save >= significant || events.includes('Region change') ||
        events.includes('Menus') || (events.includes('Artwork') && interval > target * 2 && update + draw < target))) {
      this.nextExemption = t + 5000;
      return true;
    }
    return false;
  }

  // Read only when the dashboard opens. Attribute each hitch once, even
  // for a save inside a simulation tick. A high heap reading is a signal,
  // never proof of garbage collection. Untimed events can simply coincide.
  pattern(now = performance.now()) {
    const counts = new Map();
    let total = 0, best = null;
    for (const h of this.samples) {
      if (now - h.t > 60000) break;
      total++;
      const threshold = Math.max(8, h.target * .6);
      let kind = 'unattributed';
      if (h.save >= threshold && h.save >= h.draw && h.save * 2 >= h.update) kind = 'save';
      else if (h.hud >= threshold && h.hud >= h.draw && h.hud >= h.monsters && h.hud * 2 >= h.update) kind = 'hud';
      else if (h.monsters >= threshold && h.monsters >= h.draw && h.monsters * 2 >= h.update) kind = 'monsters';
      else if (Math.max(h.update, h.draw) >= threshold) kind = h.update >= h.draw ? 'simulation' : 'drawing';
      else if (h.events.includes('High memory')) kind = 'memory';
      else if (h.events.includes('Long browser task')) kind = 'browser';
      const count = (counts.get(kind) || 0) + 1;
      counts.set(kind, count);
      if (kind !== 'unattributed' && count > (best?.count || 0)) best = { kind, count };
    }
    return best && { ...best, total };
  }
}
