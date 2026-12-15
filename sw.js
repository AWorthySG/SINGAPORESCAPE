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
const CORE = ['./', 'index.html', 'styles/main.css', 'styles/title.css', 'styles/story.css', 'styles/heritage.css',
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
  const previous = record.current?.[0] === RELEASE_FILES[0] ? record.previous : record.current;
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

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const files = CORE.filter(path => !path.startsWith('assets/'));
    // Page and executable shell are atomic. A missed artwork request must
    // not discard the update, and a missing script must not replace it.
    await cache.addAll(files.map(path => path === './' || path === 'index.html' ? new Request(path, { cache: 'reload' }) : path));
    await self.skipWaiting();
    if (!self.navigator?.connection?.saveData) {
      await Promise.allSettled(CORE.filter(path => path.startsWith('assets/')).map(async path => {
        if (!await cache.match(path)) await cache.add(new Request(path, { priority: 'low' }));
      }));
    }
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('awa-') && k !== CACHE && k !== ART_CACHE &&
      k !== ISLAND_ART_CACHE && k !== PACK_INDEX && !k.startsWith(PACK_BODY_PREFIX)).map(k => caches.delete(k)));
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
function recentlyRefreshed(req) {
  if (req.cache === 'reload' || req.cache === 'no-cache' || req.cache === 'no-store') return false;
  const now = Date.now();
  if (now - (refreshedArt.get(req.url) ?? 0) < 120_000) return true;
  refreshedArt.delete(req.url);
  if (refreshedArt.size >= 512) refreshedArt.delete(refreshedArt.keys().next().value);
  refreshedArt.set(req.url, now);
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

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const scopePath = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(scopePath)) return;
  const path = url.pathname.slice(scopePath.length);
  if (path === 'api' || path.startsWith('api/') || req.headers?.has('Authorization')) return;
  if (path === 'content-pack.json' || path === 'content-pack-files.json') return;
  // Pack installation fetches this deploy's actual files without reading or warming ordinary caches.
  if (path.startsWith('assets/') && /^\?__awa_content_pack=[a-f0-9]{64}$/.test(url.search)) return;
  const put = (res, name = CACHE) => {
    if (res?.status === 200 && res.type === 'basic') {
      const copy = res.clone();
      const store = caches.open(name).then((c) => c.put(req, copy)).catch(() => {});
      e.waitUntil(store);
    }
    return res;
  };
  if (HASHED.test(path)) {
    e.respondWith(caches.match(req, { cacheName: CACHE }).catch(() => null).then(hit => hit || fetch(req).then(put)));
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
      && /^assets\/(?:icons\/(?:item|ability)-[\w-]+\.webp|world\/.+\.webp|creatures\/(?:(?:species|bosses|boss-portraits)\/.+\.webp|hero\/(?:(?:rig|mascot)\/)?[\w-]+\.webp|(?:crab|fowl|serpent|spider)\.png))$/.test(path);
    e.respondWith((async () => {
      if (PACK_ENABLED && (!url.search || /^\?v=[\w.-]+$/.test(url.search)) && !req.headers?.has('Range')) {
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
      if (hit && (revalidating >= 2 || self.navigator?.connection?.saveData || recentlyRefreshed(req))) return hit;
      if (hit) revalidating++;
      // A player may go offline before the updated picture has been fetched.
      const net = fetch(req, hit ? { priority: 'low' } : revisedArt ? { cache: 'reload' } : undefined)
        .then(res => {
          if (res.status >= 500) throw new Error('Temporary artwork outage');
          return put(res, cacheName);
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
  // Network first; fall back to the cache (and to the game's page for navigations).
  const page = req.mode === 'navigate' || path.endsWith('.html');
  e.respondWith(fetch(req, page ? { cache: 'no-cache' } : undefined).then(response => {
    if (page && response.status >= 500) throw new Error('Temporary outage');
    return put(response);
  }).catch(() =>
    caches.match(req, { cacheName: CACHE }).then((hit) => hit
      || (req.mode === 'navigate' ? caches.match('index.html', { cacheName: CACHE }) : undefined))
      .then((res) => res || Response.error())));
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
