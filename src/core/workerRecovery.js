// Retry only when there is work to do. A worker that launches but cannot
// load its script must back off until it actually returns a usable result.
export class WorkerRecovery {
  constructor(stats, host = globalThis) {
    this.stats = Object.assign(stats, { failures: 0, recoveries: 0, retryAt: 0 });
    this.host = host;
    this.delay = 0;
  }

  now() { return this.host.performance?.now() ?? Date.now(); }

  available() {
    return this.stats.status !== 'fallback' && !this.host.document?.hidden &&
      (!this.stats.retryAt || this.now() >= this.stats.retryAt);
  }

  started() {
    this.stats.status = 'active';
    this.stats.retryAt = 0;
  }

  succeeded() {
    if (this.delay) this.stats.recoveries++;
    this.delay = 0;
  }

  stopped(failed, error) {
    if (this.stats.status === 'fallback') return;
    if (!failed) {
      this.stats.status = 'idle';
      return;
    }
    this.stats.failures++;
    if (error?.name === 'SecurityError' || error?.name === 'NotSupportedError') {
      this.stats.status = 'fallback';
      this.stats.retryAt = 0;
      return;
    }
    this.delay = Math.min(120000, this.delay * 2 || 5000);
    this.stats.retryAt = this.now() + this.delay;
    this.stats.status = 'retry';
  }

  // Browsers can suspend both the worker and its message queue in another
  // tab. Count only visible time, with a little grace for replies on resume.
  watch(ms, expired) {
    const host = this.host, doc = host.document;
    let timer, started, cancelled = false;
    function cancel() {
      if (cancelled) return;
      cancelled = true;
      if (timer !== undefined) host.clearTimeout(timer);
      doc?.removeEventListener?.('visibilitychange', changed);
    }
    const changed = () => {
      if (cancelled) return;
      if (doc?.hidden) {
        if (timer === undefined) return;
        host.clearTimeout(timer);
        timer = undefined;
        ms = Math.max(250, ms - (this.now() - started));
      } else if (timer === undefined) {
        started = this.now();
        const id = timer = host.setTimeout(() => {
          if (cancelled || timer !== id) return;
          if (doc?.hidden) return changed();
          cancel();
          expired();
        }, ms);
      }
    };
    doc?.addEventListener?.('visibilitychange', changed);
    changed();
    return cancel;
  }
}
