// A-Worthy Adventure's service worker: makes the game installable. The sign-in
// screen can open offline, but playing requires a verified session.
//  - Pages, the manifest and source files: network first, so the page picks up
//    each deploy and its matching script and style files.
//  - Content-hashed bundles: reuse the exact cached version.
//  - Installed content pack art: use the matching deploy's files directly.
//  - Art, sounds and fonts (assets/): cache first, refreshed in the background,
//    since they rarely change and are most of the download.
// Only this site's own GET requests are handled; saves live in localStorage
// and are never touched here.
// Retire the guest-play shell, including previously visited preview pages.
// The separately installed media pack and artwork caches stay in place.
const CACHE = 'awa-v2';
const ART_CACHE = 'awa-artwork-2';
const ISLAND_ART_CACHE = 'awa-painted-island-1';
const PACK_VERSION = '__AWA_CONTENT_PACK_VERSION__';
const PACK_ENABLED = /^[a-f0-9]{64}$/.test(PACK_VERSION);
// These cache names and the installed record are also used by src/contentpack.js.
const PACK_INDEX = 'awa-content-pack-index';
const PACK_BODY_PREFIX = 'awa-content-pack-body-';
const PACK_RECORD_PATH = '.a-worthy-content-pack-installed.json';
const PACK_READY_PATH = '.a-worthy-content-pack-ready.json';
const CORE = ['index.html', 'styles/main.css', 'styles/title.css', 'styles/story.css', 'styles/heritage.css',
  'src/main.js', 'manifest.webmanifest', 'assets/logo.svg', 'assets/logo-mark.svg', 'assets/fonts/nunito-latin-wght-normal.woff2',
  'assets/title/transit-road-evening.webp', 'assets/title/kampong-guide.webp', 'assets/app/icon-192.png', 'assets/education-gold-nib.webp',
  'assets/maps/singapore-atlas.webp', 'assets/maps/singapore-atlas-relief.webp'];

// Production fills this with all versioned files, including lazy chunks.
// Retain the preceding release for a tab that is still finishing a session.
const RELEASE_FILES = [];
const HASHED = /^(?:assets\/island-[a-f0-9]{16}\.json|js\/(?:main|chunk)-[A-Z0-9]{8}\.js|styles\/site-[a-f0-9]{8}\.css|workers\/[a-z-]+-[A-Z0-9]{8}\.js)$/;
async function trimBundles() {
  if (!RELEASE_FILES.length) return;
  const cache = await caches.open(CACHE);
  const scope = self.registration.scope;
  const key = new URL('.awa-bundles', scope).href;
  const old = await cache.match(key);
  const record = old ? await old.json() : {};
  // A CSS-only release can share its JS entry point with the preceding one.
  const same = record.current?.length === RELEASE_FILES.length && RELEASE_FILES.every((path, i) => record.current[i] === path);
  const previous = same ? record.previous : record.current;
  await cache.put(key, Response.json({ current: RELEASE_FILES, previous }));
  // The first deployment does not know which lazy modules older pages use.
  if (!Array.isArray(previous)) return;
  const retain = new Set([...RELEASE_FILES, ...previous].map(path => new URL(path, scope).href));
  for (const req of await cache.keys()) {
    if (req.url.startsWith(scope) && HASHED.test(req.url.slice(scope.length)) && !retain.has(req.url)) {
      await cache.delete(req);
    }
  }
}

function limitedConnection() {
  const link = self.navigator?.connection;
  return link?.saveData || link?.effectiveType === 'slow-2g' || link?.effectiveType === '2g';
}

async function warmMedia(cache) {
  if (limitedConnection()) return;
  const files = CORE.filter(path => path.startsWith('assets/'));
  const pack = PACK_ENABLED && await currentPackCache();
  // Two low-priority slots leave room for the visible scene. A pack can be
  // evicted file by file, so a record alone doesn't prove an image exists.
  async function warm() {
    while (files.length && !limitedConnection()) {
      const path = files.shift();
      try {
        if (await cache.match(path)) continue;
        if (pack && (!pack.files || pack.files.has(path)) && await caches.match(path, { cacheName: pack.cacheName })) continue;
        if (await caches.match(path, { cacheName: ISLAND_ART_CACHE })) continue;
        await cache.add(new Request(path, { priority: 'low' }));
      } catch { /* Optional artwork streams on demand. */ }
    }
  }
  await Promise.all([warm(), warm()]);
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Network-first boot may already have cached most of this release.
    // Reuse only exact hashed files. Keep HTML, the manifest and all missing
    // code in one atomic transaction so a broken update keeps the old login.
    const files = await Promise.all(CORE.filter(path => !path.startsWith('assets/')).map(async path => {
      if (HASHED.test(path)) return await cache.match(path) ? null : path;
      return new Request(path, { cache: 'reload' });
    }));
    await cache.addAll(files.filter(Boolean));
    await self.skipWaiting();
    await warmMedia(cache).catch(() => {});
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    // Let the browser request the next launch page while waking this worker.
    try { await self.registration.navigationPreload?.enable(); } catch { /* Optional. */ }
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('awa-') && k !== CACHE && k !== ART_CACHE &&
      k !== ISLAND_ART_CACHE && k !== PACK_INDEX && !k.startsWith(PACK_BODY_PREFIX)).map(k => caches.delete(k)));
    packCache = undefined; // The old worker may have received a pack change during installation.
    await self.clients.claim();
    await trimBundles().catch(() => {});
  })());
});

let revalidating = 0;
let packCache;
// Cache hits in a busy town often reference the same handful of sprites.
// Refresh each URL at most once per short visit, without competing with a
// foreground miss. Cache misses and explicit reloads always bypass the timer.
const refreshedArt = new Map();
function rememberArt(req) {
  refreshedArt.delete(req.url);
  if (refreshedArt.size >= 512) refreshedArt.delete(refreshedArt.keys().next().value);
  refreshedArt.set(req.url, Date.now());
}
function recentlyRefreshed(req) {
  if (req.cache === 'reload' || req.cache === 'no-cache' || req.cache === 'no-store') return false;
  if (Date.now() - (refreshedArt.get(req.url) ?? 0) < 120_000) return true;
  rememberArt(req);
  return false;
}
function currentPackCache() {
  if (!packCache) {
    const scope = new URL(self.registration.scope);
    const prefix = PACK_BODY_PREFIX + encodeURIComponent(scope.pathname) + '-' + PACK_VERSION + '-';
    const read = async (path) => {
      const response = await caches.match(new URL(path, scope).href, { cacheName: PACK_INDEX });
      const record = await response?.json();
      return record?.version === PACK_VERSION && typeof record.cacheName === 'string'
        && record.cacheName.startsWith(prefix) ? record : null;
    };
    packCache = read(PACK_RECORD_PATH).then(async (installed) => {
      if (installed) return { cacheName: installed.cacheName };
      // A paused transfer is never treated as installed. Only the exact
      // files already verified and published for this build are usable.
      const ready = await read(PACK_READY_PATH);
      return ready && Array.isArray(ready.files) && ['stage', 'core-stage', 'world-stage'].some(suffix => ready.cacheName === prefix + suffix)
        ? { cacheName: ready.cacheName, files: new Set(ready.files) } : null;
    }).catch(() => null);
  }
  return packCache;
}

self.addEventListener('message', (e) => {
  if (e.data?.type === 'awa-release') {
    e.ports?.[0]?.postMessage({ entry: RELEASE_FILES[0] || null, css: RELEASE_FILES.find(file => file.endsWith('.css')) });
    return;
  }
  if (!PACK_ENABLED || e.data?.type !== 'awa-content-pack-changed') return;
  packCache = undefined;
  refreshedArt.clear();
  e.waitUntil(currentPackCache());
});

// Hold just the pending cache write, never an extra copy of a large body.
// A simultaneous request from another tab, worker or HUD sprite can reuse
// the stored response. An aborted first request cannot cancel the second.
const pendingFiles = new Map();
function storeResponse(req, res, name) {
  if (res?.status !== 200 || res.type !== 'basic' || res.redirected ||
      /\b(?:no-store|private)\b/i.test(res.headers?.get('Cache-Control') || '')) return;
  const copy = res.clone();
  return caches.open(name).then(cache => cache.put(req, copy)).catch(() => {});
}
async function downloadFile(e, name, options) {
  const req = e.request;
  const pending = pendingFiles.get(req.url);
  if (pending) {
    await pending;
    const hit = await caches.match(req, { cacheName: name }).catch(() => null);
    if (hit) return hit;
  }
  const network = fetch(req, options);
  const done = network.then(res => storeResponse(req, res, name), () => {}).finally(() => {
    if (pendingFiles.get(req.url) === done) pendingFiles.delete(req.url);
  });
  pendingFiles.set(req.url, done);
  e.waitUntil(done);
  return network;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const scopePath = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(scopePath)) return;
  const path = url.pathname.slice(scopePath.length);
  if (path === 'api' || path.startsWith('api/') || req.headers?.has('Authorization') ||
      req.headers?.has('Range') || req.cache === 'no-store') return;
  if (path === 'content-pack.json' || path === 'content-pack-files.json') return;
  // Public artwork revision tags are the only file queries worth keeping.
  // Pack downloads and any other private variants go straight to network.
  if (url.search && (HASHED.test(path) || (path.startsWith('assets/') && !/^\?v=[\w.-]+$/.test(url.search)))) return;
  if (HASHED.test(path)) {
    e.respondWith(caches.match(req, { cacheName: CACHE }).catch(() => null).then(hit => hit || downloadFile(e, CACHE)));
    return;
  }
  if (path.startsWith('assets/')) {
    // Cache first; refresh in the background.
    // Keep stable URLs for equipped items, walk cycles and map tiles. Refresh
    // these paintings together while retaining the old cache for offline play.
    const islandArt = /^assets\/(?:creatures\/(?:hero|townsfolk|pets|farm)\/|icons\/|world\/|maps\/|places\/|postcards\/|trails\/|awakenings\/|title\/|mascot-login\.webp$)/.test(path);
    const revisedArt = islandArt || /^assets\/(?:creatures|cursor|fx)\//.test(path);
    const cacheName = islandArt ? ISLAND_ART_CACHE : revisedArt ? ART_CACHE : CACHE;
    const artRevision = url.searchParams.has('v')
      && /^assets\/(?:icons\/(?:item|ability)-[\w-]+\.webp|(?:world|overseas)\/.+\.webp|creatures\/(?:(?:species|bosses|boss-portraits)\/.+\.webp|hero\/(?:(?:rig|mascot)\/)?[\w-]+\.webp|(?:crab|fowl|serpent|spider)\.png))$/.test(path);
    e.respondWith((async () => {
      if (PACK_ENABLED) {
        const pack = await currentPackCache();
        if (pack && (!pack.files || pack.files.has(path))) {
          // Art revision queries point to this deploy's same static file.
          const packed = await caches.match(url.origin + url.pathname, { cacheName: pack.cacheName }).catch(() => null);
          if (packed) return packed;
        }
      }
      let hit = await caches.match(req, { cacheName }).catch(() => null);
      if (!hit && cacheName !== CACHE && CORE.includes(path)) {
        hit = await caches.match(req, { cacheName: CACHE }).catch(() => null);
      }
      // Do not flood the radio with low-priority revalidations in town.
      if (hit && (revalidating >= 2 || limitedConnection() || recentlyRefreshed(req))) return hit;
      if (hit) revalidating++;
      // A player may go offline before the updated picture has been fetched.
      const net = downloadFile(e, cacheName, hit ? { priority: 'low' } : revisedArt ? { cache: 'reload' } : undefined)
        .then(res => {
          if (res.status >= 500) throw new Error('Temporary artwork outage');
          if (res.status === 200) rememberArt(req);
          return res;
        })
        .catch(async () => {
          refreshedArt.delete(req.url);
          return hit || (artRevision && await caches.match(req, { cacheName, ignoreSearch: true }))
            || (islandArt && await caches.match(req, { cacheName: ART_CACHE, ignoreSearch: artRevision }))
            || (revisedArt ? caches.match(req, { cacheName: CACHE, ignoreSearch: artRevision }) : undefined);
        });
      if (!hit) return net;
      e.waitUntil(net.finally(() => { revalidating--; }));
      return hit;
    })());
    return;
  }
  // The live page always wins online. Only installation replaces the built
  // fallback, which must keep matching its scripts even during a partial
  // rollout. Never persist an invitation or a shortcut URL in Cache Storage.
  const navigate = req.mode === 'navigate';
  const page = navigate || path.endsWith('.html');
  const gamePage = path === '' || path === 'index.html';
  e.respondWith((async () => {
    try {
      const preload = navigate && await e.preloadResponse?.catch(() => null);
      const response = preload || await fetch(req, page ? { cache: 'no-cache' } : undefined);
      if (page && response.status >= 500) throw new Error('Temporary outage');
      if (!url.search && !(gamePage && RELEASE_FILES.length)) {
        const saving = storeResponse(req, response, CACHE);
        if (saving) e.waitUntil(saving);
      }
      return response;
    } catch {
      if (!gamePage && !url.search) {
        const hit = await caches.match(req, { cacheName: CACHE });
        if (hit) return hit;
      }
      return ((navigate || gamePage) && await caches.match('index.html', { cacheName: CACHE })) || Response.error();
    }
  })());
});

// A single, replaceable alert per finished away activity. Never render text,
// links, account names or other private game data from a push payload.
self.addEventListener('push', (event) => {
  let reason;
  try { reason = event.data?.json()?.reason; } catch { /* Use generic copy. */ }
  const reasons = {
    complete: 'Your activity is complete. Open the game to see your progress.',
    death: 'Your adventure ended in defeat. Return to recover and try again.',
    full: 'Your bag is full. Make room to keep gathering.',
    supplies: 'Your activity paused. Restock your supplies to continue.',
    interrupted: 'Your activity paused. Open the game to pick up where you left off.',
    limit: 'You reached the eight-hour away limit. Return to continue your adventure.',
    unavailable: 'Away progress paused. Open the game to resume.',
  };
  const body = Object.hasOwn(reasons, reason) ? reasons[reason] : 'Open the game to review your away progress.';
  const options = { body, tag: 'awa-away', icon: new URL('assets/app/icon-192.png', self.registration.scope).href };
  event.waitUntil((async () => {
    // Some platforms implement push but reject notifications with actions.
    try {
      await self.registration.showNotification('A-Worthy Adventure', { ...options,
        actions: [{ action: 'away', title: 'View report' }, { action: 'skills', title: 'Life skills' }] });
    } catch { await self.registration.showNotification('A-Worthy Adventure', options); }
    try { await self.navigator?.setAppBadge?.(1); } catch { /* Optional on installed apps. */ }
  })());
});

self.addEventListener('notificationclick', (event) => {
  if (event.notification.tag !== 'awa-away') return;
  event.notification.close();
  event.waitUntil((async () => {
    const root = new URL(self.registration.scope);
    const open = event.action === 'skills' ? 'skills' : 'away';
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const win of windows) {
      const url = new URL(win.url);
      if (url.origin !== root.origin || (url.pathname !== root.pathname && url.pathname !== root.pathname + 'index.html')) continue;
      try {
        win.postMessage({ type: 'awa-launch', open });
        await win.focus();
        return;
      } catch { /* Closed during the lookup. */ }
    }
    root.searchParams.set('open', open);
    await self.clients.openWindow(root.href);
  })());
});
