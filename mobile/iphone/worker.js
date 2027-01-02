'use strict';

importScripts('storage.js');
const phone = self.AWPhone;
const shellPrefix = 'aw-phone-shell-';
const shellName = shellPrefix + '@@revision@@';
const shell = /* phone shell */[];
const { url, root } = phone;
const shellURL = path => url(path === 'index.html' ? './' : path);
const types = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  json: 'application/json', webmanifest: 'application/manifest+json', wasm: 'application/wasm',
  webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav', glb: 'model/gltf-binary'
};

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(shellName);
    await cache.addAll(shell.map(path => new Request(shellURL(path), { cache: 'reload' })));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    for (const name of await caches.keys()) {
      if (name.startsWith(shellPrefix) && name !== shellName) await caches.delete(name);
    }
  })());
});

// Cache only a few compressed art blocks. Concurrent requests for the same
// block reuse one Cache API read, even in a busy scene.
const blocks = new Map();
let currentIndex;
function indexFor(version, cache) {
  if (currentIndex?.version !== version) {
    const pending = phone.readIndex(cache, version);
    currentIndex = { version, pending };
    pending.then(index => { if (!index && currentIndex?.pending === pending) currentIndex = null; },
      () => { if (currentIndex?.pending === pending) currentIndex = null; });
  }
  return currentIndex.pending;
}

function readBlock(cache, hash, length) {
  let pending = blocks.get(hash);
  if (pending) blocks.delete(hash);
  else {
    pending = cache.match(phone.partURL(hash)).then(async response => {
      const blob = response && await response.blob();
      if (!blob || blob.size !== length) throw new Error('Missing game data');
      return blob;
    });
    pending.catch(() => { if (blocks.get(hash) === pending) blocks.delete(hash); });
  }
  if (blocks.size >= 6) blocks.delete(blocks.keys().next().value);
  blocks.set(hash, pending);
  return pending;
}

function rangeFor(value, size) {
  if (!value) return [0, size - 1];
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return start <= end ? [start, end] : null;
}

async function serve(req, version, name) {
  if (!name || name.endsWith('/')) name += 'index.html';
  const cache = await caches.open(phone.storeName);
  const index = await indexFor(version, cache);
  if (!index) throw new Error('Missing release');
  if (!Object.hasOwn(index.files, name)) return new Response(null, { status: 404 });
  const [first, offset, size] = index.files[name];
  const range = req.headers.get('Range');
  const bounds = rangeFor(range, size);
  if (!bounds) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  const [start, end] = bounds;
  const headers = {
    'Content-Type': types[name.split('.').pop()] || 'application/octet-stream',
    'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store'
  };
  if (range) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
  const slices = [];
  if (req.method !== 'HEAD') {
    let skip = offset + start, left = end - start + 1;
    for (let i = first; left; i++) {
      const [hash, length] = index.parts[i];
      if (skip >= length) { skip -= length; continue; }
      const blob = await readBlock(cache, hash, length);
      const n = Math.min(left, length - skip);
      slices.push(blob.slice(skip, skip + n));
      left -= n;
      skip = 0;
    }
  }
  return new Response(slices.length ? new Blob(slices) : null, { status: range ? 206 : 200, headers });
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (!['GET', 'HEAD'].includes(req.method)) return;
  const address = new URL(req.url);
  if (address.origin !== root.origin || !address.pathname.startsWith(root.pathname)) return;
  const path = address.pathname.slice(root.pathname.length);
  const target = /^play\/([a-f0-9]{64})\/(.*)$/.exec(path);
  if (target) {
    event.respondWith(serve(req, target[1], target[2]).catch(async () => {
      if (req.mode === 'navigate') return Response.redirect(url('./?repair=1'), 302);
      const client = event.clientId && await self.clients.get(event.clientId);
      client?.postMessage({ type: 'aw-phone-repair' });
      return Response.error();
    }));
    return;
  }
  // Release metadata and new parts always reach the network. Never route
  // account requests, other web games or arbitrary URLs through this worker.
  const key = path || 'index.html';
  if (shell.includes(key)) {
    event.respondWith(caches.match(shellURL(key), { cacheName: shellName }).then(res => res || fetch(req)));
  }
});

// Retain any build still in use by another game window. Prune old bytes
// only after the manager has committed a new, fully verified release.
async function cleanup() {
  const cache = await caches.open(phone.storeName);
  const active = await phone.installed(cache);
  if (!active) return;
  const keep = new Set([phone.current]);
  const versions = new Set([active.version]);
  for (const client of await self.clients.matchAll({ includeUncontrolled: true })) {
    if (!client.url.startsWith(root.href + 'play/')) continue;
    const id = client.url.slice((root.href + 'play/').length).split('/')[0];
    if (phone.validID(id)) versions.add(id);
  }
  for (const id of versions) {
    const index = id === active.version ? active.index : await phone.readIndex(cache, id);
    if (!index) continue;
    keep.add(phone.indexURL(id));
    for (const [hash] of index.parts) keep.add(phone.partURL(hash));
  }
  for (const key of await cache.keys()) {
    if (!keep.has(key.url)) await cache.delete(key);
  }
}

self.addEventListener('message', event => {
  const origin = event.source?.url?.split('?')[0].split('#')[0];
  if (![root.href, url('index.html')].includes(origin)) return;
  if (event.data?.type === 'aw-phone-commit') {
    blocks.clear();
    currentIndex = null;
    event.waitUntil((self.navigator.locks
      ? self.navigator.locks.request('aw-phone-download', { ifAvailable: true }, lock => lock && cleanup())
      : cleanup()).catch(() => {}));
  }
});
