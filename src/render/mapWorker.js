// Prepare only the static backing pictures off-thread. Live pins, routes,
// player position and hit-testing stay on the UI clock, even while zooming.
import { workerUrl } from '../core/workerUrl.js';
import { WorkerRecovery } from '../core/workerRecovery.js';
import { TERRAIN } from '../data/terrain.js';

const canPaint = typeof Worker === 'function' && typeof OffscreenCanvas === 'function' &&
  typeof OffscreenCanvas.prototype.transferToImageBitmap === 'function' && typeof ImageBitmap === 'function';
export const mapWorkerStats = { status: canPaint ? 'idle' : 'fallback', painted: 0 };
const recovery = new WorkerRecovery(mapWorkerStats);
const MAX_JOBS = 7, MAX_PIXELS = 4 * 1024 * 1024;
let thread, idleTimer, serial = 0, pixels = 0;
const jobs = new Map();

function take(id) {
  const job = jobs.get(id);
  jobs.delete(id);
  pixels -= job.pixels;
  job.cancel();
  return job;
}

function shutDown(failed, error) {
  clearTimeout(idleTimer);
  thread?.terminate();
  thread = null;
  recovery.stopped(failed, error);
  const pending = Array.from(jobs.keys(), take);
  for (const job of pending) job.receive(null);
}

// A disposed map owns no more images. Drop callbacks and their references
// to the old world, while preserving any paints for other worlds.
export function cancelMapPaint(world) {
  for (const [id, job] of jobs) if (job.world === world) take(id);
  if (!jobs.size && thread) shutDown(false);
}

// Defer work only when the queue can eventually accept it. Reserve one
// slot for the full map even while the player is moving.
export function mapPaintBusy(w = 16, h = 16, scale = 8, whole = false) {
  const size = w * h * scale * scale;
  return size <= MAX_PIXELS && (jobs.size >= MAX_JOBS - (whole ? 0 : 1) || pixels + size > MAX_PIXELS);
}

function start() {
  if (thread) return true;
  try {
    const worker = thread = new Worker(workerUrl('map-paint'), { type: 'module', name: 'Island maps' });
    worker.onerror = worker.onmessageerror = () => {
      if (worker === thread) shutDown(true);
    };
    worker.onmessage = ({ data }) => {
      if (worker !== thread || !jobs.has(data?.id)) { data?.image?.close?.(); return; }
      if (!data.image) return shutDown(true);
      recovery.succeeded();
      const job = take(data.id);
      mapWorkerStats.painted++;
      if (!jobs.size) idleTimer = setTimeout(() => shutDown(false), 30000);
      job.receive(data.image);
    };
    recovery.started();
    return true;
  } catch (error) { shutDown(true, error); return false; }
}

// Include extra tile rows for the painter's coastline and edge tests. Copy
// a few short rows for the minimap. The country's terrain is already flat
// and contiguous, so one typed-array copy covers the entire playable map.
function ground(world, x, y, w, h, whole) {
  if (whole) {
    const rows = Math.min(world.height, h + 4);
    return { left: 0, top: 0, stride: world.width, grid: world.terrain.slice(0, rows * world.width) };
  }
  const left = x - 4, top = y - 4, stride = w + 8;
  const grid = new Uint8Array(stride * (h + 8)).fill(TERRAIN.WATER);
  const x0 = Math.max(left, 0), x1 = Math.min(left + stride, world.width);
  if (x1 > x0) {
    for (let row = Math.max(0, top); row < Math.min(world.height, top + h + 8); row++) {
      const at = row * world.width;
      grid.set(world.terrain.subarray(at + x0, at + x1), (row - top) * stride + x0 - left);
    }
  }
  return { left, top, stride, grid };
}

// Pass a few integers per painted feature in original drawing order. Avoid
// cloning live object definitions or sorting the entire island by location.
function features(world, x, y, w, h, whole) {
  const objects = whole ? world.objects : world.objectsIn(x - 12, y - 1, x + w + 1, y + h + 12);
  if (objects.length > 125000) return null;
  const slots = new Int32Array(objects.length * 6);
  let n = 0;
  for (const o of objects) {
    if (o.x < x - 12 || o.y < y - 1 || o.x > x + w + 1 || o.y > y + h + 12) continue;
    const { type, footprint, backdrop } = o.def;
    const kind = type === 'tree' ? 1 : type === 'rock' ? 2 : type === 'fishing' ? 3 : 0;
    const building = footprint || type === 'bank' || type === 'stall';
    if (!kind && !building) continue;
    slots[n++] = o.x;
    slots[n++] = o.y;
    slots[n++] = kind;
    slots[n++] = building ? footprint?.[0] || 1 : 0;
    slots[n++] = building ? footprint?.[1] || 1 : 0;
    slots[n++] = backdrop ? 1 : 0;
  }
  return slots.subarray(0, n);
}

// True means the worker owns the request. A synchronous rejection preserves
// the original Canvas path, including on devices without module workers.
export function requestMapPaint(world, x, y, w, h, scale, receive, whole = false) {
  const size = w * h * scale * scale;
  if (typeof document === 'undefined' || !recovery.available() ||
      !(world.terrain instanceof Uint8Array) || !world.objectsIn || !world.objects ||
      size > MAX_PIXELS || mapPaintBusy(w, h, scale, whole)) return false;
  const id = ++serial;
  try {
    const marks = features(world, x, y, w, h, whole);
    if (!marks || !start()) return false;
    const tiles = ground(world, x, y, w, h, whole);
    clearTimeout(idleTimer);
    thread.postMessage({ id, x, y, w, h, scale, marks, ...tiles }, [marks.buffer, tiles.grid.buffer]);
    pixels += size;
    jobs.set(id, { world, receive, pixels: size, cancel: recovery.watch(8000, () => shutDown(true)) });
    return true;
  } catch { shutDown(true); return false; }
}
