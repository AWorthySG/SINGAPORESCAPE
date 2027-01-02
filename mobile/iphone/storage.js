// Shared by the installer and the /iphone/ worker. This cache contains
// release bytes only. Saves belong to the game's separate storage layer.
'use strict';
self.AWPhone = (() => {
  const root = new URL('./', self.location.href);
  const url = name => new URL(name, root).href;
  const storeName = 'aw-phone-world-v1';
  const current = url('.installed');
  const partURL = hash => url('parts/' + hash + '.bin');
  const indexURL = id => url('files-' + id + '.json');
  const validID = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
  const positive = n => Number.isSafeInteger(n) && n > 0;
  const digest = async data => {
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  };

  function validate(index) {
    if (index?.format !== 1 || !positive(index.bytes) || !Array.isArray(index.parts) ||
        !index.parts.length || !index.files || !Object.hasOwn(index.files, 'index.html')) return false;
    let size = 0;
    for (const part of index.parts) {
      if (!Array.isArray(part) || !validID(part[0]) || !positive(part[1]) || part[1] > 2 * 1024 * 1024) return false;
      size += part[1];
    }
    if (index.bytes !== size) return false;
    for (const [path, entry] of Object.entries(index.files)) {
      if (!/^[\w./-]+$/.test(path) || path.split('/').some(seg => !seg || seg.startsWith('.')) ||
          !Array.isArray(entry) || entry.length !== 3) return false;
      const [part, offset, length] = entry;
      if (!Number.isSafeInteger(part) || !Number.isSafeInteger(offset) || !positive(length) ||
          part < 0 || part >= index.parts.length || offset < 0 || offset >= index.parts[part][1]) return false;
      let left = length + offset;
      for (let i = part; left > 0; i++) {
        if (i >= index.parts.length) return false;
        left -= index.parts[i][1];
      }
    }
    return true;
  }

  async function readIndex(cache, version) {
    if (!validID(version)) return null;
    const response = await cache.match(indexURL(version));
    if (!response) return null;
    const buffer = await response.arrayBuffer();
    if (await digest(buffer) !== version) return null;
    const index = JSON.parse(new TextDecoder().decode(buffer));
    return validate(index) ? index : null;
  }

  async function installed(cache) {
    const pointer = await cache.match(current);
    if (!pointer) return null;
    const version = await pointer.text();
    const index = await readIndex(cache, version);
    if (!index) return null;
    const keys = new Set((await cache.keys()).map(req => req.url));
    return index.parts.every(([hash]) => keys.has(partURL(hash))) ? { version, index } : null;
  }

  async function request(address, signal) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) throw signal.reason;
    signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 45000);
    try {
      const response = await fetch(address, { signal: controller.signal, cache: 'no-store', redirect: 'error',
        credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok || response.status !== 200) throw new Error('Download unavailable');
      return await response.arrayBuffer();
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  }

  async function latest(signal) {
    const data = JSON.parse(new TextDecoder().decode(await request(url('release.json'), signal)));
    if (!validID(data?.version) || !positive(data.bytes)) throw new Error('Invalid release');
    return data;
  }

  async function getIndex(cache, version, signal) {
    const saved = await readIndex(cache, version);
    if (saved) return saved;
    const buffer = await request(indexURL(version), signal);
    if (await digest(buffer) !== version) throw new Error('Wrong game version');
    const index = JSON.parse(new TextDecoder().decode(buffer));
    if (!validate(index)) throw new Error('Invalid download');
    await cache.put(indexURL(version), new Response(buffer));
    return index;
  }

  async function getPart(cache, hash, length, signal) {
    const address = partURL(hash);
    const saved = await cache.match(address);
    if (saved) {
      const bytes = await saved.arrayBuffer();
      if (bytes.byteLength === length && await digest(bytes) === hash) return;
      await cache.delete(address);
    }
    for (let attempt = 0; ; attempt++) {
      let bytes;
      try {
        bytes = await request(address, signal);
        if (bytes.byteLength !== length || await digest(bytes) !== hash) throw new Error('Incomplete game file');
      } catch (error) {
        if (signal.aborted || attempt === 2) throw error;
        await new Promise(resolve => setTimeout(resolve, 600 * (attempt + 1)));
        continue;
      }
      if (signal.aborted) throw signal.reason;
      await cache.put(address, new Response(bytes));
      return;
    }
  }

  // Publish one pointer only after every byte of the new release is present.
  // Never discard a working install when the network or storage fills up.
  async function install(cache, release, controller, onProgress) {
    const { signal } = controller;
    const { version, bytes } = release;
    const index = await getIndex(cache, version, signal);
    if (bytes !== index.bytes) throw new Error('The release changed');
    const keys = new Set((await cache.keys()).map(req => req.url));
    const missing = index.parts.reduce((n, [hash, size]) => n + (keys.has(partURL(hash)) ? 0 : size), 0);
    const estimate = await navigator.storage?.estimate?.().catch(() => null);
    if (estimate?.quota && estimate.quota - estimate.usage < missing) {
      throw new DOMException('Free some device storage', 'QuotaExceededError');
    }
    let cursor = 0, done = 0, failure;
    const next = async () => {
      try {
        while (!signal.aborted && cursor < index.parts.length) {
          const [hash, length] = index.parts[cursor++];
          await getPart(cache, hash, length, signal);
          if (signal.aborted) break;
          done += length;
          onProgress(done, bytes);
        }
      } catch (error) {
        if (!failure) failure = error;
        controller.abort();
      }
    };
    await Promise.all([next(), next()]);
    if (failure) throw failure;
    if (signal.aborted) throw signal.reason;
    if (done !== bytes) throw new Error('Incomplete download');
    const stored = new Set((await cache.keys()).map(req => req.url));
    if (!stored.has(indexURL(version)) || !index.parts.every(([hash]) => stored.has(partURL(hash)))) {
      throw new Error('Device discarded stored files');
    }
    if (signal.aborted) throw signal.reason;
    await cache.put(current, new Response(version));
    return { version, index };
  }

  return { root, url, validID, storeName, current, partURL, indexURL, validate, readIndex, installed, latest, install };
})();
