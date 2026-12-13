// Shared between the content worker and the browser fallback. Only the
// installer writes caches, publishes records or changes download priority.
const INSTALL_QUERY = '__awa_content_pack';

export function stopIfAborted(signal) {
  if (signal?.aborted) throw new DOMException('The download was cancelled.', 'AbortError');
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

// A mobile connection may change networks between parts. Limit retries to
// temporary transport failures, never bad content or a cancelled transfer.
async function download(request, signal) {
  for (let attempt = 0; ; attempt++) {
    stopIfAborted(signal);
    try {
      const response = await fetch(request, { signal, cache: 'no-store', redirect: 'error', priority: 'low' });
      if (response.status === 200 && !response.headers.get('Content-Type')?.includes('text/html')) {
        return await response.blob();
      }
      response.body?.cancel().catch(() => {});
      if (![408, 502, 503, 504].includes(response.status)) break;
    } catch (err) {
      stopIfAborted(signal);
      if (err.name !== 'TypeError' && err.name !== 'NetworkError') throw err;
    }
    if (attempt >= 2 || globalThis.navigator?.onLine === false) break;
    await new Promise(resolve => {
      const timer = setTimeout(done, attempt ? 1500 : 500);
      function done() {
        clearTimeout(timer);
        signal?.removeEventListener('abort', done);
        resolve();
      }
      signal?.addEventListener('abort', done, { once: true });
    });
  }
  throw new DOMException('A content pack file could not be downloaded. Try again.', 'NetworkError');
}

async function fetchPart(part, scope, version, signal) {
  const request = new URL(part.url, scope);
  request.searchParams.set(INSTALL_QUERY, version);
  const body = await download(request, signal);
  if (body.size !== part.bytes) throw new DOMException('A content pack file was incomplete. Try again.', 'NetworkError');
  if (part.hash && !await matchesHash(body, part.hash)) throw new Error('A content pack download was damaged. Try again.');
  return body;
}

// A single swapped picture used to require the whole 4 MB part again.
// Recover its unchanged neighbours even across part boundaries. The final
// digest also protects against an inconsistent file/part index on deploy.
async function patchPart(storage, caches, part, scope, version, signal, pace) {
  if (!part.hash || !caches.length || !part.files.every((file) => file.hash)) return null;
  const bodies = [];
  let reused = 0;
  for (const [index, file] of part.files.entries()) {
    stopIfAborted(signal);
    const url = new URL(file.url, scope).href;
    for (const cacheName of caches) {
      const response = await storage.match(url, { cacheName }).catch(() => null);
      if (response?.status !== 200) continue;
      const media = await response.blob().catch(() => null);
      if (media?.size === file.bytes && await matchesHash(media, file.hash)) {
        bodies[index] = media;
        reused += file.bytes;
        break;
      }
    }
    if (pace && (index + 1) % 16 === 0) await pace(signal);
  }
  if (!reused) return null;
  for (const [index, file] of part.files.entries()) {
    stopIfAborted(signal);
    if (!bodies[index]) bodies[index] = await fetchPart(file, scope, version, signal);
  }
  const body = new Blob(bodies);
  if (!await matchesHash(body, part.hash)) throw new Error('The content pack changed. Try again.');
  return { body, reused };
}

// One part fits in memory even when the full pack does not. Returning a Blob
// lets the browser share the immutable bytes with the installer.
export async function preparePart({ part, scope, version, staged, previous }, storage, signal, pace) {
  stopIfAborted(signal);
  if (staged && await cachedPart(storage, staged, part, scope, signal, pace)) {
    return { inStage: true, saved: part.bytes };
  }
  const reused = await cachedPart(storage, previous, part, scope, signal, pace);
  if (reused) return { body: reused, saved: part.bytes };
  stopIfAborted(signal);
  const sources = previous ? [previous] : [];
  if (staged && await storage.match(new URL(part.files[0].url, scope).href, { cacheName: staged })) sources.unshift(staged);
  const patch = await patchPart(storage, sources, part, scope, version, signal, pace);
  const body = patch?.body || await fetchPart(part, scope, version, signal);
  return { body, saved: patch?.reused || 0 };
}
