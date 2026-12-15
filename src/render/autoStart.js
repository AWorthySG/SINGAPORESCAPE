// Where Automatic graphics starts on a device it has not learned yet
// (phonePerformance.js performanceMemory). It used to start every device at
// full detail: the tilted depth view, the light pass, WebGL sprite batches and
// up to 1.5 canvas pixels per CSS pixel. A slow phone then spent its first
// minute stepping down, one window at a time. Now its first launch starts
// where a device like it would settle: step 2 (flat view, simple lighting,
// plain Canvas sprites at 1x) for a weak one, step 1 (lighter scenery) for a
// middling one. Once the device has played a while, what it learned replaces
// this guess (learn() in phonePerformance.js), so a wrong guess costs one
// visit at most, and frames that run quick bring the detail back anyway.
import { phoneDevice, slowDeviceHints } from './deviceProfile.js';

// A short drawing workload, timed: several hundred small fills and stamps on
// a little canvas (the kind of calls a frame makes), a depth sort, and a read
// of one pixel so the browser really paints what it was asked to. A desktop
// takes about 3 ms a run, a phone that struggles with full detail three times
// that or more. Anything else the device does meanwhile (a garbage collection,
// pictures decoding, the world being built, another app) only ever adds time,
// so the runs are spread over idle moments after launch and the quickest one
// says how fast the device is. Four slow runs in a row are enough to tell.
// Measured once a page, only while nothing is learned.
const RUNS = 8;
const SLOW_RUNS = 4;
const SHAPES = 720;
/** A run slower than this (ms) is a weak device's... */
export const BENCH_SLOW_MS = 10;
/** ...and slower than this a middling phone's. */
export const BENCH_MID_MS = 6;

let measured;     // ms; null when it couldn't run; undefined until measured
let measuring = null;

function idleSlot(win) {
  if (typeof win.requestIdleCallback === 'function') return (run) => win.requestIdleCallback(run, { timeout: 400 });
  return (run) => win.setTimeout(run, 50);
}

const byDepth = (a, b) => a.y - b.y || a.z - b.z || a.x - b.x;

/** One timed run on the canvas `g`; returns its ms. */
function benchRun(g, stamp, shapes, clock) {
  const t0 = clock();
  for (const s of shapes) s.y = (s.y + 41) % 96;   // a fresh order each run
  shapes.sort(byDepth);
  g.clearRect(0, 0, 96, 96);
  for (const s of shapes) {
    g.setTransform(1, 0, 0, 1, s.x, s.y);
    g.globalAlpha = 0.6 + s.z * 0.2;
    g.fillStyle = s.z ? '#8fd3c1' : '#f6e7c8';
    g.beginPath();
    g.ellipse(0, 0, s.r, s.r * 0.5, 0, 0, 6.283);
    g.fill();
    g.drawImage(stamp, -4, -8, 8, 8);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.getImageData(0, 0, 1, 1);
  return clock() - t0;
}

/**
 * Measure this device: resolves to the quickest run's ms, or null without a
 * canvas. `schedule(fn)` runs fn at the next idle moment (tests pass their
 * own). Once a page: later calls get the same answer.
 */
export function measureDevice(win = globalThis, schedule = idleSlot(win), clock = () => win.performance.now()) {
  if (measured !== undefined) return Promise.resolve(measured);
  if (measuring) return measuring;
  let g = null, stamp;
  try {
    const doc = win.document;
    const canvas = doc.createElement('canvas');
    canvas.width = canvas.height = 96;
    g = canvas.getContext('2d');
    stamp = doc.createElement('canvas');
    stamp.width = stamp.height = 16;
    const s = stamp.getContext('2d');
    s.fillStyle = '#2f3c5f';
    s.beginPath(); s.arc(8, 8, 7, 0, 6.283); s.fill();
  } catch { g = null; }
  if (!g) { measured = null; return Promise.resolve(null); }
  const shapes = [];
  for (let i = 0; i < SHAPES; i++) shapes.push({ x: (i * 37) % 96, y: (i * 53) % 96, r: 2 + (i % 5), z: i % 3 });
  measuring = new Promise((resolve) => {
    let quickest = Infinity, runs = 0;
    const finish = (ms) => { measured = ms; measuring = null; resolve(ms); };
    const next = () => {
      try { quickest = Math.min(quickest, benchRun(g, stamp, shapes, clock)); }
      catch { finish(Number.isFinite(quickest) ? quickest : null); return; }
      runs++;
      if (runs >= RUNS || (runs >= SLOW_RUNS && quickest > BENCH_SLOW_MS)) finish(quickest);
      else schedule(next);
    };
    schedule(next);
  });
  return measuring;
}

/** For tests: measure afresh next time. */
export function forgetMeasurement() { measured = undefined; measuring = null; }

/**
 * The step a device starts at: 0 full detail, 1 lighter scenery, 2 flat and
 * lean (phonePerformance.js). `hints` counts the device's own signs of being
 * slow (deviceProfile.js slowDeviceHints); `benchMs` is the benchmark's time,
 * or null when there is none. Two signs make a weak device, one a middling
 * one. A slow benchmark is two signs on its own; a middling one is a sign on a
 * phone only, so a busy computer still starts at full detail.
 */
export function startStep(hints, benchMs, phone = true) {
  const bench = !(benchMs >= 0) ? 0 : benchMs > BENCH_SLOW_MS ? 2 : phone && benchMs > BENCH_MID_MS ? 1 : 0;
  return Math.min(2, (hints || 0) + bench);
}

/**
 * The first-launch step for this browser, from what is known now (0 without
 * a page: tests, workers). Until the benchmark has run that is the hints
 * alone: the benchmark starts, and `later(step)` hears its verdict a moment
 * after launch (on the title screen, as a rule).
 */
export function firstLaunchStep(later = null, win = globalThis) {
  if (!win?.navigator || !win.document) return 0;
  const hints = slowDeviceHints(win);
  if (hints >= 2) return 2;   // nothing a benchmark could add
  let phone = false;
  try { phone = phoneDevice(win); } catch { /* no screen: a computer */ }
  if (measured !== undefined) return startStep(hints, measured, phone);
  measureDevice(win).then((ms) => later?.(startStep(hints, ms, phone)));
  return startStep(hints, null, phone);
}
