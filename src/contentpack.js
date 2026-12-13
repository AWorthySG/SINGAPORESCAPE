// The service worker reads the installed record only after all its files are cached.
const INDEX_CACHE = 'awa-content-pack-index';
const BODY_PREFIX = 'awa-content-pack-body-';
const RECORD_PATH = '.a-worthy-content-pack-installed.json';
const INSTALL_QUERY = '__awa_content_pack';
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
  return { supported, installed: !!record, version: record?.version ?? null, bytes: record?.bytes ?? 0 };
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
      || !Number.isSafeInteger(file.bytes) || file.bytes <= 0) {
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
  const { version, bytes, fileCount } = await fetchPackInfo(scopeURL(), 'content-pack.json', signal);
  if (!Number.isSafeInteger(fileCount) || fileCount <= 0) throw new Error('The content pack is unavailable right now.');
  return { version, bytes, files: fileCount };
}

function stopIfAborted(signal) {
  if (signal?.aborted) throw new DOMException('The download was cancelled.', 'AbortError');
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

function downloadPlan({ files, parts }) {
  // Older deployments still offer the same files individually.
  if (parts == null) return files.map((file) => ({ url: file.url, bytes: file.bytes, files: [file] }));
  const invalid = () => new Error('The content pack has an invalid part list.');
  if (!Array.isArray(parts) || parts.length > files.length) throw invalid();
  let offset = 0;
  const plan = parts.map((part) => {
    if (typeof part?.hash !== 'string' || !VERSION.test(part.hash)
      || !Number.isSafeInteger(part.count) || part.count <= 0 || offset + part.count > files.length) throw invalid();
    const group = files.slice(offset, offset + part.count);
    offset += part.count;
    const bytes = group.reduce((total, file) => total + file.bytes, 0);
    return { url: `assets/content-pack/${part.hash}.bin`, hash: part.hash, files: group, bytes };
  });
  if (offset !== files.length) throw invalid();
  return plan;
}

async function matchesHash(body, expected) {
  const digest = await crypto.subtle.digest('SHA-256', await body.arrayBuffer());
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('') === expected;
}

// Old installs store individual media rather than the original .bin. Rebuild
// one part at a time in the new manifest's exact order, then verify its bytes
// just like a network download. This also works when part boundaries move.
async function cachedPart(storage, cacheName, part, scope, signal, pace) {
  if (!cacheName || !part.hash) return null;
  const files = [];
  try {
    for (const file of part.files) {
      stopIfAborted(signal);
      const response = await storage.match(new URL(file.url, scope).href, { cacheName });
      if (response?.status !== 200) return null;
      const media = await response.blob();
      if (media.size !== file.bytes) return null;
      files.push(media);
      if (pace && files.length % 24 === 0) await pace(signal);
    }
    stopIfAborted(signal);
    const body = new Blob(files);
    return await matchesHash(body, part.hash) ? body : null;
  } catch {
    stopIfAborted(signal);
    return null; // A partial, evicted or unreadable cache is safe to redownload.
  }
}

async function fetchPart(part, scope, version, signal) {
  const request = new URL(part.url, scope);
  request.searchParams.set(INSTALL_QUERY, version);
  const response = await fetch(request, { signal, cache: 'no-store', redirect: 'error', priority: 'low' });
  if (response.status !== 200 || response.headers.get('Content-Type')?.includes('text/html')) {
    throw new DOMException('A content pack file could not be downloaded. Try again.', 'NetworkError');
  }
  const body = await response.blob();
  if (body.size !== part.bytes) throw new DOMException('A content pack file was incomplete. Try again.', 'NetworkError');
  if (part.hash && !await matchesHash(body, part.hash)) throw new Error('A content pack download was damaged. Try again.');
  return body;
}

// Give visible scenery, travel previews and input the first turn. The clock
// here is independent of game ticks, which stop in an idle or hidden tab.
// Keep a finite timeout so a long battle never starves an automatic update.
function packPacer(game) {
  let zone, nextSlice = 0;
  return async (signal, newPart = false) => {
    stopIfAborted(signal);
    const now = performance.now(), entering = zone !== game.currentZoneName;
    if (!newPart && !entering && now < nextSlice) return;
    zone = game.currentZoneName;
    const player = game.player;
    const strained = game.autoRenderStep >= 1;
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

async function downloadFiles(cache, scope, manifest, signal, onProgress, { storage, staged, previous, pace }) {
  const plan = downloadPlan(manifest);
  const transfer = new AbortController();
  const cancel = () => transfer.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  let next = 0;
  let filesDone = 0;
  let bytesDone = 0;
  let failure;
  const report = () => {
    try {
      onProgress?.({ filesDone, bytesDone, files: manifest.files.length, bytes: manifest.bytes });
    } catch { /* A progress display cannot interrupt the download. */ }
  };
  const worker = async () => {
    try {
      while (!transfer.signal.aborted && next < plan.length) {
        const part = plan[next++];
        if (pace) await pace(transfer.signal, !!part.hash || next % 16 === 1);
        if (staged && await cachedPart(storage, staged, part, scope, transfer.signal, pace)) {
          bytesDone += part.bytes;
          filesDone += part.files.length;
          report();
          continue;
        }
        const reused = await cachedPart(storage, previous, part, scope, transfer.signal, pace);
        stopIfAborted(transfer.signal);
        const body = reused || await fetchPart(part, scope, manifest.version, transfer.signal);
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
          report();
          if (pace && filesDone % 16 === 0) await pace(transfer.signal);
        }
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
    const parallel = previous || staged || pace ? 1 : manifest.parts ? 2 : 4;
    await Promise.all(Array.from({ length: Math.min(parallel, plan.length) }, worker));
    stopIfAborted(signal);
    if (failure) throw failure;
  } finally {
    signal?.removeEventListener('abort', cancel);
  }
}

export function installContentPack({ signal, onProgress, automatic = false, expectedVersion, game } = {}) {
  return writePack(signal, async (storage, scope, locked) => {
    const previous = await installedRecord(storage, scope);
    // Another tab may have finished this very update while we waited for its lock.
    if (expectedVersion && previous?.version === expectedVersion) return status(true, previous);
    const pace = automatic && game ? packPacer(game) : null;
    if (pace) await pace(signal, true);
    const manifest = await fetchManifest(scope, signal, pace);
    if (expectedVersion && manifest.version !== expectedVersion) {
      throw new DOMException('The published content pack changed.', 'VersionError');
    }
    if (previous?.version === manifest.version) {
      refreshWorkerPack();
      return status(true, previous);
    }
    // An exclusive lock lets us reuse verified files if the tab closed mid-install.
    // Without it, simultaneous tabs must keep their writes separate.
    const attempt = locked ? 'stage' : globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
    const cacheName = bodyPrefix(scope) + manifest.version + '-' + attempt;
    if (locked) await clearUnusedBodies(storage, scope, previous?.cacheName, cacheName);
    const resume = locked && await storage.has(cacheName);
    if (automatic && !resume) {
      let space;
      try { space = await navigator.storage?.estimate?.(); } catch { /* Storage estimates are optional. */ }
      if (space && space.quota - space.usage < manifest.bytes) {
        throw new DOMException('Not enough storage for the content pack.', 'QuotaExceededError');
      }
    }
    stopIfAborted(signal);
    const record = { version: manifest.version, bytes: manifest.bytes, cacheName };
    try {
      const cache = await storage.open(cacheName);
      await downloadFiles(cache, scope, manifest, signal, onProgress, {
        storage, staged: resume ? cacheName : null, previous: previous?.cacheName, pace,
      });
      if (!locked) {
        const latest = await installedRecord(storage, scope);
        if (latest?.cacheName !== previous?.cacheName) {
          // A newer install or removal won the race in a browser without Web Locks.
          if (!latest) throw new DOMException('The download was removed.', 'AbortError');
          if (latest.version !== manifest.version) throw new DOMException('The installed pack changed.', 'VersionError');
          await storage.delete(cacheName).catch(() => {});
          return status(true, latest);
        }
      }
      const index = await storage.open(INDEX_CACHE);
      stopIfAborted(signal);
      await index.put(recordURL(scope), new Response(JSON.stringify(record)));
    } catch (error) {
      // An app can lose connectivity or be suspended between parts. Keep
      // its work private until cachedPart has reverified each SHA-256 hash
      // on resume. Explicit cancellation and storage failures still clean up.
      const interrupted = signal?.aborted ? signal.reason === 'pause'
        : error?.name === 'NetworkError' || error?.name === 'TypeError';
      if (!(automatic && locked && manifest.parts && interrupted)) {
        await storage.delete(cacheName).catch(() => {});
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
    }
    refreshWorkerPack();
    if (locked) await clearUnusedBodies(storage, scope);
    else if (previous) await storage.delete(previous.cacheName);
    return status(true);
  });
}
