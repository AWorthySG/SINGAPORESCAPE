import { MAX_FRAME_DELTA_MS, realNow } from '../core/loop-controller.js';

// Browser timers can be delayed for minutes. Bound the CPU time of each
// slice, not the elapsed game time the open page still needs to simulate.
const WAKE_MS = 1000;
const SLICE_MS = 6;
const MIN_SLICE_MS = 2;
const FAST_SLICE_MS = 14;

// Recent foreground cadence is a better budget than a device label. Leave
// more of a fast display's frame free, and back off sharply after a hitch.
function nextBudget(previous, gap, fast) {
  if (!(gap > 0)) return previous;
  // During a deliberate speed-up the world is already hidden behind a
  // static dialog. Use most of the frame, still leaving room for a paint
  // and input. Low-power displays can run at a steady 30 Hz.
  if (fast) {
    if (gap > 40) return Math.max(4, previous * 0.6);
    return Math.max(4, Math.min(FAST_SLICE_MS, gap * 0.84, previous + 2));
  }
  if (gap > 22) return Math.max(MIN_SLICE_MS, previous * 0.6);
  return Math.max(MIN_SLICE_MS, Math.min(SLICE_MS, gap * 0.4, previous + 0.5));
}

/** Keep the whole world ticking, even between tasks. Regeneration, enemy
 *  spawns, cooldowns and farm growth all carry on while standing still. */
export function hasBackgroundWork(game) {
  const p = game.player;
  return !!(game.backgroundEnabled && !game.pendingStyleChoice && !game.pendingClassChoice &&
    !game.story?.scene && !game.pvpScene && (p.alive || p.respawnTimer > 0));
}

/** One timer independent of the frozen animation/UI clock. The same world
 *  updates pay XP and loot, consume materials, drain Focus and autosave.
 *  A late timer never translates into a single giant movement or combat step. */
export class BackgroundProgress {
  constructor(game, { loop, canPlay, checkpoint, onStart, onFinish, onPending, onPulse, now = Date.now, budgetNow = realNow,
    inputPending = globalThis.navigator?.scheduling?.isInputPending?.bind(globalThis.navigator.scheduling),
    requestIdle = globalThis.requestIdleCallback?.bind(globalThis),
    cancelIdle = globalThis.cancelIdleCallback?.bind(globalThis),
    setTimer = (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimer = (id) => globalThis.clearTimeout(id) }) {
    Object.assign(this, { game, loop, canPlay, checkpoint, onStart, onFinish, onPending, onPulse, now, budgetNow, setTimer, clearTimer });
    this.running = false;
    this.fast = false;
    this.inputPending = inputPending;
    this.requestIdle = requestIdle;
    this.cancelIdle = cancelIdle;
    this._wake = () => this._pump();
    this._frameWake = stamp => {
      this.frame = null;
      this._cancelIdle();
      // Waiting for a long replay to finish should never count as going
      // idle and move the remaining job back onto throttled timers.
      this.loop.noteActivity?.();
      this.frameBudget = nextBudget(this.frameBudget, stamp - this.frameAt, this.fast);
      this.frameAt = stamp;
      this._pump(false, this.frameBudget);
    };
    // Borrow at most one short idle slot between frames. The frame remains
    // scheduled, so busy browsers and those without idle callbacks still
    // make progress. An idle slot never advances the wall clock again.
    this._idleWake = deadline => {
      this.idle = null;
      if (!this.loop.active || this.last != null || this.frame == null) return;
      const spare = Math.min(this.frameBudget, deadline.timeRemaining() - 2);
      if (spare >= Math.max(MIN_SLICE_MS, this.stepCost) && !this.inputPending?.()) this._pump(false, spare);
    };
  }

  start(since = this.now()) {
    if (this.running) {
      // Switching desktops again mid-replay must not restart the job or
      // discard its pending time. Move it back off the drawing clock.
      if (this.last != null) return;
      this._cancelWake();
      this.last = this.now();
      this._schedule();
      return;
    }
    if (!this.canPlay() || !hasBackgroundWork(this.game)) return;
    this.running = true;
    this.last = since;
    this.pending = this.elapsed = this.replayed = this.replayWork = 0;
    this.stepCost = 0;
    this.saveBatch = { write: null, next: 0 };
    this.xp = { ...this.game.skills.xp };
    this.onStart?.();
    this.timer = this.setTimer(this._wake, WAKE_MS);
  }

  // On focus, finish the fraction since the last wake. If there is a
  // backlog, spread it over frames before accepting new gameplay commands.
  leave() {
    if (!this.running) return;
    this._cancelWake();
    this.replayed = this.replayWork = 0;
    this.frameBudget = SLICE_MS;
    this.frameAt = this.loop.now?.();
    this._pump(true);
  }

  // Change CPU time per slice only. Every world update still uses the
  // same bounded timestep and earns XP through the usual game rules.
  setFast(enabled) {
    if (!this.running || this.last != null || !this.loop.active) return false;
    this.fast = !!enabled;
    if (!this.fast) this.frameBudget = Math.min(this.frameBudget, SLICE_MS);
    return this.fast;
  }

  _cancelIdle() {
    if (this.idle != null) this.cancelIdle(this.idle);
    this.idle = null;
  }

  _cancelWake() {
    this.fast = false;
    this._cancelIdle();
    this.clearTimer(this.timer);
    this.job?.abort();
    this.job = null;
    if (this.frame != null) this.loop.cancelFrame(this.frame);
    this.frame = null;
  }

  _schedule() {
    // A throttled tab may have a full minute to process. When supported,
    // offer the remaining slices at the browser's lowest task priority.
    // Let it run input and painting first, and cancel on focus or pagehide.
    if (this.pending && globalThis.scheduler?.postTask) {
      const job = this.job = new AbortController();
      globalThis.scheduler.postTask(() => {
        this.job = null;
        this._wake();
      }, { priority: 'background', signal: job.signal }).catch(() => {
        if (!job.signal.aborted && this.job === job) {
          this.job = null;
          this.timer = this.setTimer(this._wake, 50);
        }
      });
      return;
    }
    this.timer = this.setTimer(this._wake, this.pending > 0 ? 50 : WAKE_MS);
  }

  _pump(leaving = false, budget = SLICE_MS) {
    if (!this.running) return;
    const start = this.budgetNow();
    if (this.last != null) {
      // performance.now() can stop during OS sleep. Wall time measures that
      // gap while the monotonic clock measures only the cost of this slice.
      const current = Math.max(this.last, this.now());
      this.pending += current - this.last;
      this.last = leaving ? null : current;
    }
    if (!this.canPlay()) return this.finish();
    const game = this.game;
    game.backgroundProgress = true;
    const replay = this.last == null && this.loop.active;
    game.replayingOnReturn = replay;
    // A visible second window can still draw once per second. Only omit
    // transient art if the tab is hidden or the catch-up dialog owns the view.
    game.skipPresentation = replay || !!globalThis.document?.hidden;
    // After browser throttling, a few milliseconds of work may span minutes
    // of save requests. Keep an immediate first checkpoint, then at most
    // one timed write per real second until the backlog has drained.
    if (!replay && (this.pending > WAKE_MS * 2 || this.saveBatch.write)) {
      game.backgroundSaveBatch = this.saveBatch;
    }
    // A quiet gathering interval can share a smaller actor list. Never
    // retain that list across a yield: player input and the world can change.
    const replayBatch = game.skipPresentation && this.pending >= 2 * MAX_FRAME_DELTA_MS
      ? { remaining: this.pending, actors: [] } : null;
    let spent = 0;
    let nextInputCheck = 0;
    let done = false;
    try {
      while (this.pending > 0) {
        if (!hasBackgroundWork(game)) { done = true; break; }
        const dt = Math.min(this.pending, MAX_FRAME_DELTA_MS);
        if (replayBatch) replayBatch.remaining = this.pending;
        game.update(dt, replayBatch);
        this.pending -= dt;
        this.elapsed += dt;
        if (replay) this.replayed += dt;
        const previous = spent;
        spent = this.budgetNow() - start;
        const cost = Math.max(0, spent - previous);
        this.stepCost = this.stepCost ? this.stepCost * 0.75 + cost * 0.25 : cost;
        // Do at least one complete step. A costly tick can exceed the
        // budget on its own, but shouldn't be followed by another one.
        if (spent >= budget || spent + this.stepCost > budget) break;
        if (replay && this.inputPending && spent >= nextInputCheck) {
          if (this.inputPending()) break;
          nextInputCheck = spent + 1;
        }
      }
    } catch (error) {
      console.error('Background progress stopped', error);
      done = true;
    } finally {
      game.backgroundProgress = false;
      game.replayingOnReturn = false;
      game.skipPresentation = false;
      game.backgroundSaveBatch = null;
      if (replay) this.replayWork += spent;
    }
    if (done || !hasBackgroundWork(game)) return this.finish();
    if (this.last == null) {
      if (this.pending > 0 && this.loop.active) {
        if (this.frame == null) {
          this.frame = this.loop.requestFrame(this._frameWake);
          if (this.requestIdle && this.cancelIdle && this.pending > MAX_FRAME_DELTA_MS) {
            this.idle = this.requestIdle(this._idleWake);
          }
          this.onPending?.(this.pending);
        }
      } else this.finish();
    } else {
      const batch = this.saveBatch;
      if (batch.write && (!this.pending || this.last >= batch.next)) {
        const write = batch.write;
        batch.write = null;
        batch.next = this.last + WAKE_MS;
        write(game);
      }
      this._schedule();
      if (!this.pending) this.onPulse?.();
    }
  }

  finish() {
    if (!this.running) return;
    this.running = false;
    this._cancelWake();
    if (this.elapsed && this.canPlay()) {
      this.checkpoint();
      if (this.elapsed >= 5000) {
        const gained = Object.entries(this.game.skills.xp)
          .reduce((sum, [skill, xp]) => sum + Math.max(0, xp - (this.xp[skill] || 0)), 0);
        const seconds = Math.floor(this.elapsed / 1000);
        const time = seconds < 60 ? seconds + 's' : Math.floor(seconds / 60) + 'm ' + seconds % 60 + 's';
        this.game.msg(`Background progress · ${time} · +${Math.round(gained).toLocaleString('en-GB')} XP`, 'system');
      }
    }
    this.onFinish(this.replayed, this.replayWork);
  }
}
