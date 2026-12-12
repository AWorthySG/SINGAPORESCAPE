import { MAX_FRAME_DELTA_MS, realNow } from '../core/loop-controller.js';

// A hidden browser may wake a timer only once a minute. Limit the amount
// owed after a device sleeps, and yield between slices even during catch-up.
const WAKE_MS = 1000;
const MAX_PENDING_MS = 120_000;
const SLICE_MS = 6;

/** Run only work already in progress. Leave character creation, story
 *  scenes and manual decisions alone. An empty, idle world can sleep. */
export function hasBackgroundWork(game) {
  const p = game.player;
  if (!game.backgroundEnabled || game.pendingStyleChoice || game.pendingClassChoice ||
      game.story?.scene || game.ui?.modal?.kind === 'bank') return false;
  if (!p.alive) return p.respawnTimer > 0;
  if (p.action || p.isMoving || p.path?.length || game.autoBattle || game.autoQuest || game.waves?.active) return true;
  if (game.autoGather && game._autoLife && game.inventory.freeSlots() > 0) return true;
  return !!(game._farms?.some(o => o.crop && o.growLeft > 0) ||
    game.bees?.hives?.some(o => o.frame && o.fillLeft > 0) ||
    game.keeping?.pens?.some(o => o.fed && o.readyLeft > 0) || game._inCombat());
}

/** One timer independent of the frozen animation/UI clock. The same world
 *  updates pay XP and loot, consume materials, drain Focus and autosave.
 *  A late timer never translates into a single giant movement or combat step. */
export class BackgroundProgress {
  constructor(game, { loop, canPlay, checkpoint, onFinish, now = realNow,
    setTimer = (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimer = (id) => globalThis.clearTimeout(id) }) {
    Object.assign(this, { game, loop, canPlay, checkpoint, onFinish, now, setTimer, clearTimer });
    this.running = false;
    this._wake = () => this._pump();
  }

  start() {
    if (this.running || !this.canPlay() || !hasBackgroundWork(this.game)) return;
    this.running = true;
    this.last = this.now();
    this.pending = this.elapsed = 0;
    this.xp = { ...this.game.skills.xp };
    this.timer = this.setTimer(this._wake, WAKE_MS);
  }

  // On focus, finish the fraction since the last wake. If there is a
  // backlog, spread it over frames until the player gives another command.
  leave() {
    if (!this.running) return;
    this._cancelWake();
    this._pump(true);
  }

  _cancelWake() {
    this.clearTimer(this.timer);
    this.job?.abort();
    this.job = null;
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

  _pump(leaving = false) {
    if (!this.running) return;
    const start = this.now();
    if (this.last != null) {
      this.pending = Math.min(MAX_PENDING_MS, this.pending + Math.max(0, start - this.last));
      this.last = leaving ? null : start;
    }
    if (!this.canPlay()) return this.finish();
    const game = this.game;
    game.backgroundProgress = true;
    let done = false;
    try {
      while (this.pending > 0) {
        if (!hasBackgroundWork(game)) { done = true; break; }
        const dt = Math.min(this.pending, MAX_FRAME_DELTA_MS);
        game.update(dt);
        this.pending -= dt;
        this.elapsed += dt;
        if (this.now() - start >= SLICE_MS) break;
      }
    } catch (error) {
      console.error('Background progress stopped', error);
      done = true;
    } finally {
      game.backgroundProgress = false;
    }
    if (done || !hasBackgroundWork(game)) return this.finish();
    if (this.last == null) {
      if (this.pending > 0 && this.loop.active) this.frame = this.loop.requestFrame(this._wake);
      else this.finish();
    } else this._schedule();
  }

  finish() {
    if (!this.running) return;
    this.running = false;
    this._cancelWake();
    if (this.frame != null) this.loop.cancelFrame(this.frame);
    this.frame = null;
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
    this.onFinish();
  }
}
