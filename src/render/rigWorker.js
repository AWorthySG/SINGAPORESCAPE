// The expensive alpha scan runs in one worker. Keep the decoded source on
// the game thread, so an interrupted job can always use the regular painter.
import { workerUrl } from '../core/workerUrl.js';

const pending = new WeakMap(), jobs = new Map();
const supported = typeof document !== 'undefined' && typeof Worker === 'function' &&
  typeof createImageBitmap === 'function' && typeof OffscreenCanvas === 'function' &&
  typeof OffscreenCanvas.prototype.transferToImageBitmap === 'function';
let worker, retired, sequence = 0, failed = !supported;

function discard(part) {
  part?.cv?.close?.();
  part?.art?.close?.();
}

function finish(id, part) {
  const job = jobs.get(id);
  if (!job) return discard(part);
  jobs.delete(id);
  clearTimeout(job.timer);
  if (pending.get(job.img) === job) {
    pending.delete(job.img);
    if (part) job.publish(part);
  } else discard(part);
  if (worker && !jobs.size) retired = setTimeout(() => stop(false), 45000);
}

function stop(broken) {
  failed = broken;
  worker?.terminate();
  worker = null;
  clearTimeout(retired);
  for (const id of jobs.keys()) finish(id, null);
}

function open() {
  if (worker) return worker;
  const thread = worker = new Worker(workerUrl('rig-ink'), { type: 'module', name: 'Creature art' });
  thread.onmessage = ({ data }) => {
    if (worker !== thread) return discard(data?.part);
    if (!data?.part?.cv) return stop(true);
    finish(data.id, data.part);
  };
  thread.onmessageerror = thread.onerror = () => { if (thread === worker) stop(true); };
  return thread;
}

export const forgetRigJob = img => pending.delete(img);
export const rigPending = img => pending.has(img);

export function queueRigInk(img, w, h, res, ink, publish) {
  // (A picture's natural size, or a bitmap's: a phone's parts are smaller bitmaps, rigink.js.)
  const iw = img?.naturalWidth || img?.width, ih = img?.naturalHeight || img?.height;
  if (failed || !iw || !ih || iw * ih > 1024 * 1024) return false;
  // Back-pressure keeps the foreground on its painted pose between requests.
  if (pending.has(img) || jobs.size >= 5) return true;
  clearTimeout(retired);
  try {
    const thread = open(), id = ++sequence;
    const job = { img, publish, timer: setTimeout(() => stop(true), 6000) };
    jobs.set(id, job);
    pending.set(img, job);
    createImageBitmap(img).then(copy => {
      if (thread !== worker || pending.get(img) !== job) {
        copy.close();
        finish(id, null);
        return;
      }
      try { thread.postMessage({ id, img: copy, w, h, res, ink }, [copy]); }
      catch { copy.close(); stop(true); }
    }).catch(() => { if (thread === worker) stop(true); });
    return true;
  } catch { stop(true); return false; }
}
