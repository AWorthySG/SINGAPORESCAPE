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
const CORE = ['./', 'index.html', 'styles/main.css', 'styles/title.css', 'styles/story.css', 'styles/heritage.css',
  'src/main.js', 'manifest.webmanifest', 'assets/logo.svg', 'assets/logo-mark.svg', 'assets/fonts/nunito-latin-wght-normal.woff2',
  'assets/title/transit-road-evening.webp', 'assets/title/kampong-guide.webp', 'assets/app/icon-192.png', 'assets/education-gold-nib.webp',
  'assets/maps/singapore-atlas.webp', 'assets/maps/singapore-atlas-relief.webp'];

self.addEventListener('install', (e) => {
  const files = CORE.map((path) => path === './' || path === 'index.html' ? new Request(path, { cache: 'reload' }) : path);
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(files)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('awa-') && k !== CACHE && k !== ART_CACHE && k !== ISLAND_ART_CACHE
      && k !== PACK_INDEX && !k.startsWith(PACK_BODY_PREFIX)).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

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
    packCache = caches.match(new URL(PACK_RECORD_PATH, scope).href, { cacheName: PACK_INDEX })
      .then((response) => response?.json())
      .then((record) => record?.version === PACK_VERSION && typeof record.cacheName === 'string'
        && record.cacheName.startsWith(prefix) ? record.cacheName : null)
      .catch(() => null);
  }
  return packCache;
}

self.addEventListener('message', (e) => {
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
  if (/^js\/(?:main|chunk)-[A-Z0-9]{8}\.js$|^styles\/site-[a-f0-9]{8}\.css$/.test(path)) {
    e.respondWith(caches.match(req, { cacheName: CACHE }).then((hit) => hit || fetch(req).then(put)));
    return;
  }
  if (path.startsWith('assets/')) {
    // Cache first; refresh in the background.
    // Keep stable URLs for equipped items, walk cycles and map tiles. Refresh
    // these paintings together while retaining the old cache for offline play.
    const islandArt = /^assets\/(?:creatures\/(?:hero|townsfolk|pets|farm)\/|icons\/|world\/|maps\/|places\/|postcards\/|title\/|mascot-login\.webp$)/.test(path);
    const revisedArt = islandArt || /^assets\/(?:creatures|cursor|fx)\//.test(path);
    const cacheName = islandArt ? ISLAND_ART_CACHE : revisedArt ? ART_CACHE : CACHE;
    const artRevision = url.searchParams.has('v')
      && /^assets\/(?:icons\/(?:item|ability)-[\w-]+\.webp|world\/.+\.webp|creatures\/(?:(?:species|bosses|boss-portraits)\/.+\.webp|hero\/(?:(?:rig|mascot)\/)?[\w-]+\.webp|(?:crab|fowl|serpent|spider)\.png))$/.test(path);
    e.respondWith((async () => {
      if (PACK_ENABLED && (!url.search || /^\?v=[\w.-]+$/.test(url.search)) && !req.headers?.has('Range')) {
        const cacheName = await currentPackCache();
        if (cacheName) {
          // Art revision queries point to this deploy's same static file.
          const packed = await caches.match(url.origin + url.pathname, { cacheName }).catch(() => null);
          if (packed) return packed;
        }
      }
      const hit = await caches.match(req, { cacheName }).catch(() => null);
      if (hit && recentlyRefreshed(req)) return hit;
      // A player may go offline before the updated picture has been fetched.
      const net = fetch(req, hit ? { priority: 'low' } : revisedArt ? { cache: 'reload' } : undefined)
        .then((res) => put(res, cacheName))
        .catch(async () => {
          refreshedArt.delete(req.url);
          return hit || (artRevision && await caches.match(req, { cacheName, ignoreSearch: true }))
            || (islandArt && await caches.match(req, { cacheName: ART_CACHE, ignoreSearch: artRevision }))
            || (revisedArt ? caches.match(req, { cacheName: CACHE, ignoreSearch: artRevision }) : undefined);
        });
      if (!hit) return net;
      e.waitUntil(net);
      return hit;
    })());
    return;
  }
  // Network first; fall back to the cache (and to the game's page for navigations).
  const page = req.mode === 'navigate' || path.endsWith('.html');
  e.respondWith(fetch(req, page ? { cache: 'no-cache' } : undefined).then(put).catch(() =>
    caches.match(req, { cacheName: CACHE }).then((hit) => hit
      || (req.mode === 'navigate' ? caches.match('index.html', { cacheName: CACHE }) : undefined))
      .then((res) => res || Response.error())));
});
