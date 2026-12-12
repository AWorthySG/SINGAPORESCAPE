// The service worker reads the installed record only after all its files are cached.
const INDEX_CACHE = 'awa-content-pack-index';
const BODY_PREFIX = 'awa-content-pack-body-';
const RECORD_PATH = '.a-worthy-content-pack-installed.json';
const INSTALL_QUERY = '__awa_content_pack';
const VERSION = /^[a-f0-9]{64}$/;
const DOWNLOAD_WORKERS = 4;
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
    return status(true, await installedRecord(storage, scopeURL()));
  } catch {
    return status(false);
  }
}

async function fetchPackInfo(scope, path, signal) {
  const response = await fetch(new URL(path, scope), { signal, cache: 'no-store', redirect: 'error' });
  if (response.status !== 200) throw new Error('The content pack is unavailable right now.');
  const info = await response.json().catch(() => null);
  stopIfAborted(signal);
  if (!info || typeof info.version !== 'string' || !VERSION.test(info.version)
    || !Number.isSafeInteger(info.bytes) || info.bytes <= 0) {
    throw new Error('The content pack is unavailable for this version of the game.');
  }
  return info;
}

async function fetchManifest(scope, signal) {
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

async function clearUnusedBodies(storage, scope, keep) {
  const prefix = bodyPrefix(scope);
  const keys = await storage.keys();
  await Promise.all(keys.filter((key) => key.startsWith(prefix) && key !== keep).map((key) => storage.delete(key)));
}

function refreshWorkerPack() {
  try {
    navigator.serviceWorker.controller?.postMessage({ type: 'awa-content-pack-changed' });
  } catch { /* A restarting worker will read the stored record. */ }
}

async function downloadFiles(cache, scope, manifest, signal, onProgress) {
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
      while (!transfer.signal.aborted && next < manifest.files.length) {
        const file = manifest.files[next++];
        const key = new URL(file.url, scope);
        const request = new URL(key);
        request.searchParams.set(INSTALL_QUERY, manifest.version);
        const response = await fetch(request, { signal: transfer.signal, cache: 'no-store', redirect: 'error' });
        if (response.status !== 200 || response.headers.get('Content-Type')?.includes('text/html')) {
          throw new Error('A content pack file could not be downloaded. Try again.');
        }
        const body = await response.blob();
        if (body.size !== file.bytes) throw new Error('A content pack file was incomplete. Try again.');
        // Fetch has already decoded the body. Drop headers describing the wire transfer.
        const headers = new Headers(response.headers);
        headers.delete('Content-Encoding');
        headers.delete('Content-Length');
        await cache.put(key.href, new Response(body, { headers }));
        filesDone++;
        bytesDone += file.bytes;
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
    await Promise.all(Array.from({ length: Math.min(DOWNLOAD_WORKERS, manifest.files.length) }, worker));
    stopIfAborted(signal);
    if (failure) throw failure;
  } finally {
    signal?.removeEventListener('abort', cancel);
  }
}

export function installContentPack({ signal, onProgress } = {}) {
  return writePack(signal, async (storage, scope, locked) => {
    const manifest = await fetchManifest(scope, signal);
    const previous = await installedRecord(storage, scope);
    if (previous?.version === manifest.version) {
      refreshWorkerPack();
      return status(true, previous);
    }
    if (locked) await clearUnusedBodies(storage, scope, previous?.cacheName);
    stopIfAborted(signal);
    const attempt = globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
    const cacheName = bodyPrefix(scope) + manifest.version + '-' + attempt;
    const record = { version: manifest.version, bytes: manifest.bytes, cacheName };
    try {
      const cache = await storage.open(cacheName);
      await downloadFiles(cache, scope, manifest, signal, onProgress);
      const index = await storage.open(INDEX_CACHE);
      stopIfAborted(signal);
      await index.put(recordURL(scope), new Response(JSON.stringify(record)));
    } catch (error) {
      await storage.delete(cacheName).catch(() => {});
      throw error;
    }
    refreshWorkerPack();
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
