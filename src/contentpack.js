import { preparePart, stopIfAborted } from './packTransfer.js';
import { workerUrl } from './core/workerUrl.js';
import { districtArtwork } from './data/districtVisuals.js';

// Full installations are published atomically. During a transfer a separate
// record lists just the verified core and district files already usable.
const INDEX_CACHE = 'awa-content-pack-index';
const BODY_PREFIX = 'awa-content-pack-body-';
const RECORD_PATH = '.a-worthy-content-pack-installed.json';
const READY_PATH = '.a-worthy-content-pack-ready.json';
const VERSION = /^[a-f0-9]{64}$/;
// The published parts store only the file bodies (see PACK_MEDIA in build-site.mjs).
const MEDIA_TYPES = {
  webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2',
  ogg: 'audio/ogg', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4',
};
let writing = false;

function packStorage() {
  if (globalThis.isSecureContext === false || typeof globalThis.AbortController !== 'function') return null;
  try {
    return globalThis.navigator?.serviceWorker ? globalThis.caches || null : null;
  } catch {
    return null;
  }
}

function scopeURL() {
  return new URL('./', document.baseURI);
}

function bodyPrefix(scope) {
  return BODY_PREFIX + encodeURIComponent(scope.pathname) + '-';
}

function recordURL(scope) {
  return new URL(RECORD_PATH, scope).href;
}

function status(supported, record) {
  // Older full downloads have no tier. Keep that same shape on update.
  const result = { supported, installed: !!record, version: record?.version ?? null, bytes: record?.bytes ?? 0 };
  if (record?.tier === 'core' || record?.tier === 'world') result.tier = record.tier;
  return result;
}

async function installedRecord(storage, scope) {
  const response = await storage.match(recordURL(scope), { cacheName: INDEX_CACHE });
  if (!response) return null;
  const record = await response.json().catch(() => null);
  if (!record || typeof record.version !== 'string' || !VERSION.test(record.version) || typeof record.cacheName !== 'string'
    || !record.cacheName.startsWith(bodyPrefix(scope) + record.version + '-')
    || !Number.isSafeInteger(record.bytes) || record.bytes <= 0
    || !await storage.has(record.cacheName)) return null;
  return record;
}

export async function contentPackStatus() {
  const storage = packStorage();
  if (!storage) return status(false);
  try {
    const scope = scopeURL();
    const installed = await installedRecord(storage, scope);
    const result = status(true, installed);
    // A suspended app can leave a separate, unpublished staging cache. Let
    // players clear it even if their first installation has yet to finish.
    if (navigator.locks?.request) {
      const prefix = bodyPrefix(scope);
      const keys = await storage.keys();
      if (keys.some(key => key !== installed?.cacheName && key.startsWith(prefix) && key.endsWith('-stage'))) {
        result.partial = true;
        const response = await storage.match(new URL(READY_PATH, scope).href, { cacheName: INDEX_CACHE });
        const ready = await response?.json().catch(() => null);
        if (ready?.coreOnly && keys.includes(ready.cacheName)) result.coreVersion = ready.version;
      }
    }
    return result;
  } catch {
    return status(false);
  }
}

async function fetchPackInfo(scope, path, signal) {
  const response = await fetch(new URL(path, scope), { signal, cache: 'no-store', redirect: 'error', priority: 'low' });
  if (response.status !== 200) throw new Error('The content pack is unavailable right now.');
  const info = await response.json().catch(() => null);
  stopIfAborted(signal);
  if (!info || typeof info.version !== 'string' || !VERSION.test(info.version)
    || !Number.isSafeInteger(info.bytes) || info.bytes <= 0) {
    throw new Error('The content pack is unavailable for this version of the game.');
  }
  return info;
}

async function fetchManifest(scope, signal, pace) {
  const manifest = await fetchPackInfo(scope, 'content-pack-files.json', signal);
  if (!Array.isArray(manifest.files) || !manifest.files.length) throw new Error('The content pack has an invalid file list.');
  const seen = new Set();
  let bytes = 0;
  for (const file of manifest.files) {
    if (!file || typeof file.url !== 'string' || !/^assets\/(?:[\w.-]+\/)*[\w.-]+$/.test(file.url)
      || file.url.split('/').some((part) => part === '.' || part === '..') || seen.has(file.url)
      || !Number.isSafeInteger(file.bytes) || file.bytes <= 0
      || (file.hash != null && (typeof file.hash !== 'string' || !VERSION.test(file.hash)))) {
      throw new Error('The content pack has an invalid file list.');
    }
    seen.add(file.url);
    bytes += file.bytes;
    if (bytes > manifest.bytes) throw new Error('The content pack has an invalid file size.');
    if (pace && seen.size % 512 === 0) await pace(signal);
  }
  if (manifest.bytes !== bytes) throw new Error('The content pack has an invalid file size.');
  return manifest;
}

export async function contentPackOffer({ signal } = {}) {
  if (!packStorage()) throw new Error('This browser cannot store the content pack.');
  const { version, bytes, fileCount, coreBytes, worldBytes } = await fetchPackInfo(scopeURL(), 'content-pack.json', signal);
  if (!Number.isSafeInteger(fileCount) || fileCount <= 0) throw new Error('The content pack is unavailable right now.');
  return { version, bytes, ...(Number.isSafeInteger(worldBytes) && worldBytes > 0 && worldBytes <= bytes ? { worldBytes } : {}),
    files: fileCount, coreBytes: Number.isSafeInteger(coreBytes) && coreBytes <= bytes ? coreBytes : 0 };
}

async function writePack(signal, action) {
  const storage = packStorage();
  if (!storage) throw new Error('This browser cannot store the content pack.');
  if (writing) throw new Error('A content pack operation is already in progress.');
  stopIfAborted(signal);
  const scope = scopeURL();
  const locks = navigator.locks;
  writing = true;
  try {
    if (locks?.request) {
      return await locks.request(bodyPrefix(scope), signal ? { signal } : {}, () => action(storage, scope, true));
    }
    return await action(storage, scope, false);
  } finally {
    writing = false;
  }
}

async function clearUnusedBodies(storage, scope, ...keep) {
  const prefix = bodyPrefix(scope);
  const keys = await storage.keys();
  await Promise.all(keys.filter((key) => key.startsWith(prefix) && !keep.includes(key)).map((key) => storage.delete(key)));
}

function refreshWorkerPack(updated = false) {
  try {
    navigator.serviceWorker.controller?.postMessage({ type: 'awa-content-pack-changed' });
    // A long-lived tab can install the next deploy's media before the browser
    // picks up its worker. Only a matching worker may serve the new pack.
    if (updated) navigator.serviceWorker.getRegistration?.().then((reg) => reg?.update()).catch(() => {});
  } catch { /* A restarting worker will read the stored record. */ }
}

function downloadPlan({ files, parts, coreBytes = 0 }) {
  // Older deployments still offer the same files individually.
  if (parts == null) return files.map((file) => ({ url: file.url, bytes: file.bytes, files: [file] }));
  const invalid = () => new Error('The content pack has an invalid part list.');
  if (!Array.isArray(parts) || parts.length > files.length) throw invalid();
  let offset = 0, remaining = coreBytes;
  if (!Number.isSafeInteger(remaining) || remaining < 0) throw invalid();
  const plan = parts.map((part) => {
    if (typeof part?.hash !== 'string' || !VERSION.test(part.hash)
      || !Number.isSafeInteger(part.count) || part.count <= 0 || offset + part.count > files.length) throw invalid();
    const group = files.slice(offset, offset + part.count);
    offset += part.count;
    const bytes = group.reduce((total, file) => total + file.bytes, 0);
    const core = remaining > 0;
    if (core) remaining -= bytes;
    return { url: `assets/content-pack/${part.hash}.bin`, hash: part.hash, files: group, bytes, core };
  });
  if (offset !== files.length || remaining !== 0) throw invalid();
  return plan;
}

// Start at the player's district, then follow the travel preview or the
// walking route. Select only pending parts, without starting parallel fetches.
function districtQueue(plan, game) {
  const pending = new Set(plan), byPath = new Map();
  for (const part of plan) {
    if (!part.core) for (const file of part.files) {
      if (/^assets\/(world|places|postcards|trails|awakenings|overseas\/[\w-]+|creatures\/(?:species|townsfolk|bosses|overseas))\/[\w.-]+$/.test(file.url)) byPath.set(file.url, part);
    }
  }
  const near = (x, y, objects = [], artwork) => {
    const zone = game?.world?.zoneAt?.(x, y)?.name || game?.currentZoneName;
    const art = districtArtwork(zone);
    const paths = [art?.src, art?.scenery];
    // The current class's three finishers can appear in every district.
    if (game?.jobClass) for (let i = 0; i < 3; i++) paths.push(`assets/awakenings/${game.jobClass}-${i}.webp`);
    if (artwork) paths.push(...artwork);
    else for (let i = 0; i < Math.min(32, objects.length); i++) {
      const id = objects[i].objId;
      paths.push(`assets/world/obj-${id}.webp`, `assets/world/tree-${id}.webp`, `assets/world/rock-${id}.webp`);
    }
    for (const [dx, dy] of [[0, 20], [20, 0], [0, -20], [-20, 0]]) {
      const adjacent = districtArtwork(game?.world?.zoneAt?.(x + dx, y + dy)?.name);
      if (adjacent) paths.push(adjacent.src, adjacent.scenery);
    }
    // Art revisions share the same unversioned file in the install manifest.
    destinations = new Set(paths.map((path) => byPath.get(path?.split('?')[0])).filter(Boolean));
  };
  let destinations = new Set();
  if (game?.player) {
    near(game.player.x, game.player.y);
    game.prioritisePackRegion = near;
  }
  return {
    next() {
      let part = pending.values().next().value;
      if (!part?.core) {
        for (const candidate of destinations) {
          if (pending.has(candidate)) { part = candidate; part.priority = true; break; }
        }
      }
      pending.delete(part);
      return part;
    },
    close() {
      if (game?.prioritisePackRegion === near) delete game.prioritisePackRegion;
    },
  };
}

// Give visible scenery, travel previews and input the first turn. The clock
// here is independent of game ticks, which stop in an idle or hidden tab.
// Keep a finite timeout so a long battle never starves an automatic update.
// A light device (settingsui.js packDefaults) passes `quiet`: it holds each
// next part while the player fights, checking once a second, for at most
// QUIET_HOLD_MS, so a long auto battle still moves on a part at a time.
const QUIET_POLL_MS = 1000, QUIET_HOLD_MS = 120_000;
function packPacer(game, quiet) {
  let zone, nextSlice = 0;
  return async (signal, newPart = false) => {
    stopIfAborted(signal);
    if (newPart && quiet) {
      for (const until = performance.now() + QUIET_HOLD_MS; !quiet() && performance.now() < until;) {
        await new Promise((done) => setTimeout(done, QUIET_POLL_MS));
        stopIfAborted(signal);
      }
    }
    const now = performance.now(), entering = zone !== game.currentZoneName;
    if (!newPart && !entering && now < nextSlice) return;
    zone = game.currentZoneName;
    const player = game.player;
    const strained = game.autoRenderStep >= 1 || game.performanceStats?.hitches?.easing('pack', now);
    const busy = strained || player?.isMoving || player?.stick || player?.target || player?.action || game.waves?.active;
    const pause = entering ? 450 : newPart && strained ? 300 : newPart && busy ? 100 : 0;
    if (pause) await new Promise((done) => setTimeout(done, pause));
    stopIfAborted(signal);
    if (typeof globalThis.requestIdleCallback === 'function') {
      await new Promise((done) => requestIdleCallback(done, { timeout: busy ? 100 : 50 }));
    } else {
      // Safari may not expose requestIdleCallback.
      await new Promise((done) => setTimeout(done, busy ? 24 : 8));
    }
    stopIfAborted(signal);
    nextSlice = performance.now() + (busy ? 48 : 100);
  };
}

// The installer only sends work for the current part(s). A missing worker,
// startup failure or suspended thread falls back to the same preparation
// code here. The installer keeps the lock and all cache writes throughout.
function partReader(storage, signal, pace, game) {
  const jobs = new Map();
  let worker, nextId = 0;
  function stop() {
    worker?.terminate();
    worker = null;
    for (const job of jobs.values()) {
      clearTimeout(job.timer);
      job.resolve(null);
    }
    jobs.clear();
    if (game) game.packWorker = 'Fallback';
  }
  try {
    if (typeof Worker === 'function') {
      worker = new Worker(workerUrl('content-transfer'), { type: 'module' });
      worker.onerror = worker.onmessageerror = stop;
      worker.onmessage = ({ data }) => {
        const job = jobs.get(data?.id);
        if (!job) return;
        if (data.unavailable || (!data.result && !data.error)) return stop();
        clearTimeout(job.timer);
        jobs.delete(data.id);
        if (data.error) job.reject(new DOMException(data.error.message, data.error.name));
        else job.resolve(data.result);
      };
    }
  } catch { stop(); }
  if (game) game.packWorker = worker ? 'Active' : 'Fallback';
  signal.addEventListener('abort', stop, { once: true });
  return {
    async read(request) {
      stopIfAborted(signal);
      const start = performance.now();
      let result;
      if (worker) {
        result = await new Promise((resolve, reject) => {
          const id = ++nextId;
          jobs.set(id, { resolve, reject, timer: setTimeout(stop, 90000) });
          try { worker.postMessage({ id, request }); }
          catch { stop(); }
        });
      }
      stopIfAborted(signal);
      result ??= await preparePart(request, storage, signal, pace);
      if (game) game.packPartMs = performance.now() - start;
      return result;
    },
    close() {
      signal.removeEventListener('abort', stop);
      stop();
      if (game) game.packWorker = 'Idle';
    },
  };
}

async function downloadFiles(cache, scope, manifest, signal, onProgress, { storage, staged, previous, pace, game, publish, coreOnly }) {
  const plan = downloadPlan(manifest).filter((part) => !coreOnly || part.core);
  const queue = districtQueue(plan, game);
  const ready = [];
  const transfer = new AbortController();
  const reader = partReader(storage, transfer.signal, pace, game);
  const cancel = () => transfer.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  let next = 0;
  let filesDone = 0;
  let bytesDone = 0;
  let coreDone = 0, reusedBytes = 0;
  let failure;
  let nextReport = 0;
  const report = (partial = false) => {
    // Avoid repainting menus several thousand times during an auto-install.
    if (pace) {
      const now = performance.now();
      if (partial && now < nextReport) return;
      nextReport = now + 100;
    }
    try {
      onProgress?.({ filesDone, bytesDone, files: manifest.files.length, bytes: manifest.bytes,
        coreDone, coreBytes: manifest.coreBytes || 0, reusedBytes });
    } catch { /* A progress display cannot interrupt the download. */ }
  };
  const worker = async () => {
    try {
      while (!transfer.signal.aborted && next < plan.length) {
        const part = queue.next();
        next++;
        if (pace) await pace(transfer.signal, !!part.hash || next % 16 === 1);
        const { inStage, body, saved } = await reader.read({
          part, scope: scope.href, version: manifest.version, staged, previous,
        });
        stopIfAborted(transfer.signal);
        if (inStage) {
          bytesDone += part.bytes;
          reusedBytes += part.bytes;
          if (part.core) coreDone += part.bytes;
          filesDone += part.files.length;
        } else {
          let offset = 0;
          for (const file of part.files) {
            stopIfAborted(transfer.signal);
            // Only store the individual media, at the URLs the service worker uses.
            const type = part.hash ? MEDIA_TYPES[file.url.split('.').pop()] : body.type;
            const media = body.slice(offset, offset + file.bytes, type);
            await cache.put(new URL(file.url, scope).href, new Response(media));
            offset += file.bytes;
            filesDone++;
            bytesDone += file.bytes;
            if (part.core) coreDone += file.bytes;
            if (offset < part.bytes) report(true);
            if (pace && filesDone % 16 === 0) await pace(transfer.signal);
          }
          reusedBytes += saved;
        }
        if (publish && part.hash && (part.core || part.priority)) {
          for (const file of part.files) ready.push(file.url);
          if (coreDone === manifest.coreBytes) await publish(ready);
        }
        report();
      }
    } catch (error) {
      failure ??= error;
      cancel();
    }
  };
  try {
    stopIfAborted(signal);
    report();
    // Only one part in memory while reading, hashing and restaging old media.
    // Automatic installs also leave room for the player's current district.
    const parallel = previous || staged || pace || publish ? 1 : manifest.parts ? 2 : 4;
    await Promise.all(Array.from({ length: Math.min(parallel, plan.length) }, worker));
    stopIfAborted(signal);
    if (failure) throw failure;
  } finally {
    reader.close();
    queue.close();
    signal?.removeEventListener('abort', cancel);
  }
}

function selectPack(manifest, tier) {
  if (tier === 'full') return;
  const size = tier === 'world' ? manifest.worldBytes : manifest.coreBytes;
  if (!Number.isSafeInteger(size) || size <= 0 || !manifest.parts) throw new Error('This pack is not available yet.');
  const plan = downloadPlan(manifest);
  let count = 0, bytes = 0, files = 0;
  for (const part of plan) {
    if (bytes >= size) break;
    count++;
    bytes += part.bytes;
    files += part.files.length;
  }
  if (bytes !== size) throw new Error('The pack boundary changed. Please update.');
  manifest.bytes = size;
  manifest.parts = manifest.parts.slice(0, count);
  manifest.files = manifest.files.slice(0, files);
}

export function installContentPack({ tier = 'full', signal, onProgress, automatic = false, expectedVersion, game, quiet } = {}) {
  return writePack(signal, async (storage, scope, locked) => {
    if (!['core', 'world', 'full'].includes(tier)) throw new Error('Unknown graphics pack.');
    const previous = await installedRecord(storage, scope);
    const same = (previous?.tier || 'full') === tier;
    // Another tab may have finished this very update while we waited for its lock.
    if (same && expectedVersion && previous?.version === expectedVersion) return status(true, previous);
    const pace = automatic && game ? packPacer(game, quiet) : null;
    if (pace) await pace(signal, true);
    const manifest = await fetchManifest(scope, signal, pace);
    if (expectedVersion && manifest.version !== expectedVersion) {
      throw new DOMException('The published content pack changed.', 'VersionError');
    }
    selectPack(manifest, tier);
    if (same && previous?.version === manifest.version) {
      refreshWorkerPack();
      return status(true, previous);
    }
    // An exclusive lock lets us reuse verified files if the tab closed mid-install.
    // Without it, simultaneous tabs must keep their writes separate.
    const attempt = locked ? (tier === 'full' ? 'stage' : tier + '-stage') : globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
    const cacheName = bodyPrefix(scope) + manifest.version + '-' + attempt;
    if (locked) await clearUnusedBodies(storage, scope, previous?.cacheName, cacheName);
    const resume = locked && await storage.has(cacheName);
    let coreOnly = false;
    if (automatic) {
      let space;
      try { space = await navigator.storage?.estimate?.(); } catch { /* Storage estimates are optional. */ }
      if (space) {
        const available = space.quota - space.usage;
        if (!resume && available < manifest.bytes) {
          if (locked && !previous && manifest.coreBytes && available >= manifest.coreBytes) coreOnly = true;
          else throw new DOMException('Not enough storage for the content pack.', 'QuotaExceededError');
        } else if (resume && available < manifest.bytes - manifest.coreBytes) {
          const current = await contentPackStatus();
          if (current.coreVersion === manifest.version) return current;
        }
      }
    }
    stopIfAborted(signal);
    const record = { version: manifest.version, bytes: manifest.bytes, cacheName, tier };
    const index = await storage.open(INDEX_CACHE);
    const readyURL = new URL(READY_PATH, scope).href;
    try {
      const cache = await storage.open(cacheName);
      const publish = locked && manifest.coreBytes ? async (files) => {
        stopIfAborted(signal);
        await index.put(readyURL, new Response(JSON.stringify({ ...record, files, coreOnly })));
        refreshWorkerPack();
      } : null;
      await downloadFiles(cache, scope, manifest, signal, onProgress, {
        storage, staged: resume ? cacheName : null, previous: previous?.cacheName, pace, game, publish, coreOnly,
      });
      if (coreOnly) return { ...status(true), partial: true, coreVersion: manifest.version };
      if (!locked) {
        const latest = await installedRecord(storage, scope);
        if (latest?.cacheName !== previous?.cacheName) {
          // A newer install or removal won the race in a browser without Web Locks.
          if (!latest) throw new DOMException('The download was removed.', 'AbortError');
          if ((latest.tier || 'full') !== tier || latest.version !== manifest.version) throw new DOMException('The installed pack changed.', 'VersionError');
          await storage.delete(cacheName).catch(() => {});
          return status(true, latest);
        }
      }
      stopIfAborted(signal);
      await index.put(recordURL(scope), new Response(JSON.stringify(record)));
      if (locked) await index.delete(readyURL).catch(() => {});
    } catch (error) {
      // An app can lose connectivity or be suspended between parts. Keep
      // its work resumable and reverify SHA-256 on return. Explicit
      // cancellation and storage failures still clean up.
      const interrupted = signal?.aborted ? signal.reason === 'pause'
        : error?.name === 'NetworkError' || error?.name === 'TypeError';
      if (!(locked && manifest.parts && interrupted)) {
        await storage.delete(cacheName).catch(() => {});
        if (locked) await index.delete(readyURL).catch(() => {});
        refreshWorkerPack();
      }
      throw error;
    }
    refreshWorkerPack(true);
    if (previous) await storage.delete(previous.cacheName).catch(() => {});
    return status(true, record);
  });
}

export function removeContentPack() {
  return writePack(undefined, async (storage, scope, locked) => {
    const previous = await installedRecord(storage, scope);
    if (await storage.has(INDEX_CACHE)) {
      const index = await storage.open(INDEX_CACHE);
      await index.delete(recordURL(scope));
      await index.delete(new URL(READY_PATH, scope).href);
    }
    refreshWorkerPack();
    if (locked) await clearUnusedBodies(storage, scope);
    else if (previous) await storage.delete(previous.cacheName);
    return status(true);
  });
}
