export const IDLE_DELAY_MS = 60_000;
export const MAX_FRAME_DELTA_MS = 100;
const FRAME_MS = 1000 / 60;
const FRAME_TOLERANCE_MS = 0.25;
const INPUT_EVENTS = ['keydown', 'pointerdown', 'pointermove', 'wheel', 'touchstart'];

export const realNow = () => globalThis.performance?.now() ?? Date.now();

/** A clock and scheduler for this game page. The browser runs one frame
 *  callback and one timer for all pending game work, and cancels both on sleep. */
export class LoopController {
  constructor({
    win = globalThis.window, doc = globalThis.document, now = realNow,
    requestFrame = (fn) => win.requestAnimationFrame(fn),
    cancelFrame = (id) => win.cancelAnimationFrame(id),
    setTimer = (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimer = (id) => globalThis.clearTimeout(id),
    onFrame = null, wantsFrame = () => true, onPause = null, onResume = null, onBackgroundChange = null,
  } = {}) {
    Object.assign(this, { win, doc, onFrame, wantsFrame, onPause, onResume, onBackgroundChange });
    this._background = false;
    this._realNow = now;
    this._request = requestFrame;
    this._cancel = cancelFrame;
    this._set = setTimer;
    this._clear = clearTimer;
    this._timers = new Map();
    this._frames = new Map();
    this._pausedAt = now();
    this._pausedTotal = 0;
    this._idle = false;
    this._active = false;
    this._started = false;
    this._dirty = true;
    this.nativeRefresh = false;
    this.refreshLimit = 0;
    this.reason = 'stopped';
    this.lastInputAt = -Infinity;
    this._wakeWaiters = [];
    this._visibility = () => {
      this._focused = this.doc?.hasFocus?.() ?? this._focused;
      if (this._focused && !this.doc?.hidden) this._idle = false;
      this._sync();
    };
    this._focus = () => { this._focused = true; this._idle = false; this._sync(); };
    this._blur = () => { this._focused = false; this._sync(); };
    this._freeze = () => { this._frozen = true; this._sync(); };
    this._thaw = () => { this._frozen = false; this._visibility(); };
    // A page in the back/forward cache still owns its in-memory simulation.
    // A real navigation or close must stop scheduling it.
    this._leavePage = (event) => { this._pageHidden = !event.persisted; this._freeze(); };
    this._showPage = () => { this._pageHidden = false; this._thaw(); };
    this._input = (event) => {
      if (this.doc?.hidden) return;
      const press = event?.type === 'pointerdown' || (event?.type === 'keydown' && !event.repeat);
      // Some desktop windows regain keyboard focus without a window focus
      // event. A real press in the focused document can recover the clock.
      if (!this._focused && press && event.isTrusted && this.doc?.hasFocus?.()) this._focus();
      if (!this._focused) return;
      if (press) this.onPress?.(event);
      this.lastInputAt = this.now();
      this.noteActivity();
      if (this._idle) { this._idle = false; this._sync(); }
    };
    this._onFrame = (stamp) => this._frame(stamp);
  }

  get active() { return this._active; }
  now() { return (this._pausedAt ?? this._realNow()) - this._pausedTotal; }

  /** Keep ongoing play awake without restarting a paused loop or its timer. */
  noteActivity() {
    if (this._active) this._idleAt = this._realNow() + IDLE_DELAY_MS;
  }

  start() {
    if (this._started) return;
    this._started = true;
    // A paused server handoff may have detached the pageshow/resume handlers.
    if (!this.doc?.hidden) this._pageHidden = this._frozen = false;
    this._focused = this.doc?.hasFocus?.() ?? true;
    this.doc?.addEventListener('visibilitychange', this._visibility);
    this.doc?.addEventListener('freeze', this._freeze);
    this.doc?.addEventListener('resume', this._thaw);
    this.win?.addEventListener('focus', this._focus);
    this.win?.addEventListener('blur', this._blur);
    this.win?.addEventListener('pagehide', this._leavePage);
    this.win?.addEventListener('pageshow', this._showPage);
    for (const event of INPUT_EVENTS) this.win?.addEventListener(event, this._input, { capture: true, passive: true });
    this._sync();
  }

  stop() {
    if (!this._started) return;
    this._started = false;
    this.doc?.removeEventListener('visibilitychange', this._visibility);
    this.doc?.removeEventListener('freeze', this._freeze);
    this.doc?.removeEventListener('resume', this._thaw);
    this.win?.removeEventListener('focus', this._focus);
    this.win?.removeEventListener('blur', this._blur);
    this.win?.removeEventListener('pagehide', this._leavePage);
    this.win?.removeEventListener('pageshow', this._showPage);
    for (const event of INPUT_EVENTS) this.win?.removeEventListener(event, this._input, true);
    this._sync();
  }

  whenActive() {
    return this.active ? Promise.resolve() : new Promise((resolve) => this._wakeWaiters.push(resolve));
  }

  invalidate() {
    this._dirty = true;
    this._armFrame();
  }

  // A deliberate direction change or interaction can use the very next
  // display callback even if the world normally draws at a lower cadence.
  requestInputFrame() {
    this._nextFrame = null;
    this.invalidate();
  }

  requestFrame(fn) {
    const id = Symbol();
    this._frames.set(id, fn);
    this._armFrame();
    return id;
  }

  cancelFrame(id) { this._frames.delete(id); }

  setTimeout(fn, ms = 0, ...args) { return this._addTimer(fn, ms, false, args); }
  setInterval(fn, ms = 0, ...args) { return this._addTimer(fn, ms, true, args); }

  clearTimer(id) {
    if (this._timers.delete(id)) this._armTimer();
  }

  _sync() {
    this.reason = !this._started ? 'stopped' : this.doc?.hidden || this._pageHidden || this._frozen ? 'hidden'
      : !this._focused ? 'blur' : this._idle ? 'idle' : null;
    const active = this.reason === null;
    // A tab switch can be followed by pagehide without another pause.
    // Keep background work separate from the frozen presentation clock.
    const background = this._started && !this._pageHidden && !active;
    const changed = background !== this._background;
    this._background = background;
    if (active === this._active) {
      if (!active && !this._pausedAnimations) this._freezeAnimations();
      if (changed) this.onBackgroundChange?.(background);
      return;
    }
    this._active = active;
    const now = this._realNow();
    this._lastFrame = this._nextFrame = this._refreshAt = null;
    if (!active) {
      this._pausedAt = now;
      if (this._raf != null) this._cancel(this._raf);
      this._raf = null;
      this._clear(this._timer);
      this._timer = this._timerAt = null;
      this._clear(this._idleTimer);
      this._freezeAnimations();
      this.onPause?.(this.reason);
      if (changed) this.onBackgroundChange?.(background);
      return;
    }

    this._pausedTotal += now - this._pausedAt;
    this._pausedAt = null;
    this._idleAt = now + IDLE_DELAY_MS;
    this.doc?.documentElement?.classList.remove('game-loop-paused');
    for (const animation of this._pausedAnimations || []) {
      try { if (animation.playState === 'paused') animation.play(); } catch { /* The animation may have been detached. */ }
    }
    this._pausedAnimations = null;
    this._dirty = true;
    if (changed) this.onBackgroundChange?.(background);
    this.onResume?.();
    for (const resolve of this._wakeWaiters.splice(0)) resolve();
    this._armIdle();
    this._armTimer();
    this._armFrame();
  }

  _freezeAnimations() {
    this._pausedAnimations = [];
    for (const animation of this.doc?.getAnimations?.() || []) {
      if (animation.playState !== 'running' && !animation.pending) continue;
      try { animation.pause(); this._pausedAnimations.push(animation); } catch { /* Already detached. */ }
    }
    // Also covers CSS animations created while a network request finishes asleep.
    this.doc?.documentElement?.classList.add('game-loop-paused');
  }

  _armIdle() {
    this._idleTimer = this._set(() => {
      if (!this.active) return;
      if (this._realNow() < this._idleAt) this._armIdle();
      else { this._idle = true; this._sync(); }
    }, Math.max(0, this._idleAt - this._realNow()));
  }

  _armFrame() {
    if (!this.active || this._raf != null) return;
    if (this._frames.size || (this.onFrame && (this._dirty || this.wantsFrame()))) {
      this._raf = this._request(this._onFrame);
    }
  }

  _frame(stamp) {
    this._raf = null;
    if (!this.active) return;
    // Observe the browser clock before applying our own limit. Learning the
    // display rate should not require simulating the whole game at that rate.
    if (this.onRefresh && this._refreshAt != null) this.onRefresh(stamp - this._refreshAt);
    this._refreshAt = stamp;
    // A 72 FPS world on a 144 Hz display needs only 72 foreground updates.
    // Lower power draw limits stay in the renderer so input can still run at 60.
    const period = !this.nativeRefresh ? FRAME_MS : this.refreshLimit ? 1000 / this.refreshLimit : 0;
    if (period && this._nextFrame != null && stamp + FRAME_TOLERANCE_MS < this._nextFrame) {
      this._armFrame();
      return;
    }
    this._nextFrame = !period ? null : (this._nextFrame != null && stamp < this._nextFrame + period
      ? this._nextFrame : stamp) + period;

    const time = this.now();
    // A frame queued by one of these callbacks belongs on the next refresh.
    if (this._frames.size) {
      const started = this.onFrameTasks ? this._realNow() : 0;
      const tasks = [...this._frames.keys()];
      for (const id of tasks) {
        if (!this.active) break;
        const fn = this._frames.get(id);
        this._frames.delete(id);
        if (fn) this._call(fn, [time]);
      }
      this.onFrameTasks?.(this._realNow() - started);
    }

    if (this.active && this.onFrame) {
      const animated = this.wantsFrame();
      if (animated || this._dirty) {
        const elapsed = animated && this._lastFrame != null ? Math.max(0, time - this._lastFrame) : 0;
        this._lastFrame = animated ? time : null;
        this._dirty = false;
        this._call(this.onFrame, [time, Math.min(MAX_FRAME_DELTA_MS, elapsed), elapsed, stamp]);
      } else this._lastFrame = null;
    }
    this._armFrame();
  }

  _addTimer(fn, ms, repeat, args) {
    const id = Symbol();
    const delay = Math.max(repeat ? 1 : 0, Number(ms) || 0);
    this._timers.set(id, { fn, args, delay, repeat, due: this.now() + delay });
    this._armTimer();
    return id;
  }

  _armTimer() {
    if (!this.active || this._runningTimers) return;
    let soon = Infinity;
    for (const timer of this._timers.values()) soon = Math.min(soon, timer.due);
    if (soon === this._timerAt) return;
    this._clear(this._timer);
    this._timerAt = soon;
    this._timer = Number.isFinite(soon) ? this._set(() => this._fireTimers(), Math.max(0, soon - this.now())) : null;
  }

  _fireTimers() {
    this._timer = this._timerAt = null;
    if (!this.active) return;
    const now = this.now();
    this._runningTimers = true;
    for (const [id, timer] of [...this._timers]) {
      if (!this.active) break;
      if (timer.due > now || !this._timers.has(id)) continue;
      if (timer.repeat) timer.due = now + timer.delay;
      else this._timers.delete(id);
      this._call(timer.fn, timer.args);
    }
    this._runningTimers = false;
    this._armTimer();
  }

  _call(fn, args) {
    try { fn(...args); }
    catch (error) { if (typeof globalThis.reportError === 'function') globalThis.reportError(error); else console.error(error); }
  }
}

// Install one scheduler per page. Non-browser callers retain native timing.
let current;
export function useLoopController(loop) { current = loop; }
export const gameNow = () => current ? current.now() : realNow();
export const requestGameFrame = (fn) => current ? current.requestFrame(fn) : globalThis.requestAnimationFrame(fn);
export const cancelGameFrame = (id) => typeof id === 'symbol' ? current?.cancelFrame(id) : globalThis.cancelAnimationFrame(id);
export const setGameTimeout = (fn, ms, ...args) => current ? current.setTimeout(fn, ms, ...args) : globalThis.setTimeout(fn, ms, ...args);
export const setGameInterval = (fn, ms, ...args) => current ? current.setInterval(fn, ms, ...args) : globalThis.setInterval(fn, ms, ...args);
export const clearGameTimer = (id) => typeof id === 'symbol' ? current?.clearTimer(id) : globalThis.clearTimeout(id);
// Map art warms in small delayed pieces. Use the same interruptible timer as
// the game so a hidden or idle page cannot finish baking the map in the background.
export function requestGameIdle(fn, options) {
  if (!current && typeof globalThis.requestIdleCallback === 'function') return globalThis.requestIdleCallback(fn, options);
  return setGameTimeout(fn, 200);
}
