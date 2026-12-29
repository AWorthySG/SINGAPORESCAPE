import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { abilityIconHTML, hudAbilityIcon, itemArtSrc, itemIconSVG } from '../src/render/icons.js';
import { bossPortraitSrc, heroArtSrc, portraitFor } from '../src/render/sprites.js';
import { loadMascotBody, mascotBodySrc } from '../src/render/mascotHero.js';
import { drawFisherVest, FISHER_VEST_ART, professionRigSrc } from '../src/render/professionArt.js';
import { CLASSES } from '../src/data/classes.js';
import { CLASS_TECHNIQUES } from '../src/data/abilities.js';
import { PROFESSION_BY_ID } from '../src/data/professions.js';
import { raceBadgeImage } from '../src/render/raceart.js';
import { RACES } from '../src/data/races.js';

const source = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const activeCache = source.match(/const CACHE = '([^']+)'/)[1];
// Files the worker installs with each release (sw.js CORE).
const CORE_FILES = new Set([...source.match(/const CORE = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]));

function artworkCache() {
  const scope = 'https://game.invalid/SINGAPORESCAPE/';
  const previous = { ok: true };
  // The worker stores only a whole, same-origin answer (status 200, basic).
  const revised = { ok: true, status: 200, type: 'basic', clone: () => revised };
  const entries = new Map([[activeCache, new Map()]]);
  const getCache = (name) => {
    if (!entries.has(name)) entries.set(name, new Map());
    return entries.get(name);
  };
  const requests = [];
  let offline = false;
  const listeners = {};
  runInNewContext(source, {
    URL,
    self: {
      location: { origin: new URL(scope).origin },
      registration: { scope },
      addEventListener: (type, callback) => { listeners[type] = callback; },
      clients: { claim() {} },
    },
    caches: {
      keys: async () => [...entries.keys()],
      delete: async (name) => entries.delete(name),
      match: async (req, opts) => {
        const caches = opts?.cacheName ? [getCache(opts.cacheName)] : [...entries.values()];
        if (!opts?.ignoreSearch) return caches.map((cache) => cache.get(req.url)).find(Boolean);
        const path = req.url.split('?')[0];
        return caches.flatMap((cache) => [...cache]).find(([url]) => url.split('?')[0] === path)?.[1];
      },
      open: async (name) => ({ put: (req, res) => getCache(name).set(req.url, res) }),
    },
    fetch: async (req, opts) => {
      requests.push([req.url, opts?.cache]);
      if (offline) throw new Error('offline');
      return revised;
    },
  });
  const request = (path, options = {}) => {
    let response;
    // A real FetchEvent can extend its lifetime; the worker uses that to finish
    // storing a fresh copy and its background revalidations.
    const work = [];
    listeners.fetch({ request: { method: 'GET', url: scope + path, ...options }, respondWith: (res) => { response = res; }, waitUntil(p) { work.push(p); } });
    return response?.then(async value => { await Promise.all(work); return value; });
  };
  return {
    previous, revised, request, requests, entries,
    activate: () => new Promise((resolve) => listeners.activate({ waitUntil: resolve })),
    seed: (path, cache = activeCache) => getCache(cache).set(scope + path, previous),
    setOffline: (isOffline) => { offline = isOffline; },
  };
}

test('login release retires guest pages and bundles while keeping installed media', async () => {
  const { seed, activate, entries, request, revised } = artworkCache();
  const retained = ['awa-artwork-2', 'awa-painted-island-1', 'awa-content-pack-index', 'awa-content-pack-body-example'];
  for (const cache of retained) seed('assets/logo.svg', cache);
  for (const path of ['index.html', 'preview-25d/', 'js/main-X5LSJXLN.js']) seed(path, 'awa-v1');
  await activate();
  assert.equal(entries.has('awa-v1'), false);
  for (const cache of retained) assert.equal(entries.get(cache)?.size, 1);
  assert.equal(await request('js/main-X5LSJXLN.js'), revised);
});

test('the worker leaves all API and authorised requests to the network', () => {
  const { request, requests } = artworkCache();
  assert.equal(request('api/auth', { method: 'POST' }), undefined);
  assert.equal(request('api/save?meta=1'), undefined);
  assert.equal(request('profile', { headers: new Headers({ Authorization: 'Bearer example' }) }), undefined);
  assert.equal(requests.length, 0);
});

test('hashed builds reuse exact cached files while the page checks for a new release', async () => {
  const { previous, revised, request, requests, seed } = artworkCache();
  seed('index.html');
  seed('js/main-X5LSJXLN.js');
  seed('styles/site-ffd5f2e3.css');
  assert.equal(await request('js/main-X5LSJXLN.js'), previous);
  assert.equal(await request('styles/site-ffd5f2e3.css'), previous);
  assert.equal(requests.length, 0);
  assert.equal(await request('js/main-8291ABCD.js'), revised);
  assert.equal(await request('index.html'), revised);
  assert.equal(requests.length, 2);
});

test('repainted field forms, lairs and boss faces refresh without changing the showcase URLs', () => {
  const goblin = portraitFor('wildform_goblin', { family: 'goblin', artFamily: 'wildform_goblin' });
  assert.equal(goblin.src, 'assets/creatures/species/wildform_goblin.webp?v=10');
  assert.equal(portraitFor('lair_jade_dragon', { boss: true }).src, 'assets/creatures/bosses/lair_jade_dragon.webp?v=10');
  assert.equal(bossPortraitSrc('jade_dragon'), 'assets/creatures/boss-portraits/jade_dragon.webp?v=10');
  assert.equal(portraitFor('merlion', { boss: true }).src, 'assets/creatures/bosses/merlion.webp?v=8');
  assert.equal(bossPortraitSrc('merlion'), 'assets/creatures/boss-portraits/merlion.webp?v=3');
});

test('revised monster art loads fresh online and uses older cached art offline', async () => {
  const { previous, revised, request, seed, setOffline } = artworkCache();
  const oldPath = 'assets/creatures/species/rig/rat_body.webp';
  const wyrmPath = 'assets/creatures/bosses/eternal_wyrm.webp';
  const townsfolkPath = 'assets/creatures/townsfolk/idle/guide_body.webp';
  seed(oldPath);
  seed(wyrmPath + '?v=3');
  seed(townsfolkPath);
  setOffline(true);
  assert.equal(await request(oldPath + '?v=3'), previous);
  assert.equal(await request(wyrmPath + '?v=4'), previous);
  assert.equal(await request(townsfolkPath + '?v=3'), undefined);
  setOffline(false);
  assert.equal(await request(oldPath + '?v=3'), revised);
  assert.equal(await request(wyrmPath + '?v=4'), revised);
  setOffline(true);
  assert.equal(await request(oldPath + '?v=3'), revised);
  assert.equal(await request(wyrmPath + '?v=5'), revised, 'prefer updated art even when the exact version is unavailable');
});

test('updated item artwork replaces the previous cache on the first online visit', async () => {
  const { previous, revised, request, requests, seed, setOffline } = artworkCache();
  const path = 'assets/icons/item-shortbow.webp';
  const unaffected = 'assets/logo.svg';
  seed(path);
  seed(unaffected);
  setOffline(true);
  assert.equal(await request(path), previous);
  setOffline(false);
  assert.equal(await request(unaffected), previous);
  assert.equal(await request(path), revised);
  assert.equal(requests.at(-1)[1], 'reload');
  const afterFetch = requests.length;
  setOffline(true);
  assert.equal(await request(path), revised);
  assert.equal(requests.length, afterFetch, 'a fresh download does not need an immediate revalidation');
});

test('new character and map paintings load fresh and remain available offline', async () => {
  const { previous, revised, request, requests, seed, setOffline } = artworkCache();
  for (const path of ['assets/creatures/hero/mascot/archer.webp', 'assets/creatures/townsfolk/guide.webp',
    'assets/world/ground-grass.webp', 'assets/maps/singapore-atlas.webp', 'assets/mascot-login.webp',
    'assets/icons/item-diamond.webp', 'assets/icons/tab-skills.webp']) {
    const oldArt = /^assets\/(?:creatures|world|icons)\//.test(path);
    seed(path, oldArt ? 'awa-artwork-2' : activeCache);
    setOffline(true);
    assert.equal(await request(path), previous);
    setOffline(false);
    if (CORE_FILES.has(path)) {
      // A picture installed with the release is served from there at once and
      // refreshed in the background (#1095); the next visit has the fresh one.
      assert.equal(await request(path), previous);
      assert.equal(await request(path), revised);
    } else {
      assert.equal(await request(path), revised);
      assert.equal(requests.at(-1)[1], 'reload');
    }
    setOffline(true);
    assert.equal(await request(path), revised);
  }
});

test('the Civil Servant weapon and ability stickers load the new briefcase artwork', async () => {
  const { previous, revised, request, seed, setOffline } = artworkCache();
  // The December briefcase repaint (ART-DEC3) moved them to a fresh revision.
  const revision = '?v=dec3-briefcases';
  const stickers = [
    ...['bronze_clipboard', 'sig_sergeant_ketam', 'aworthy_clipboard'].map((id) => [`assets/icons/item-${id}.webp`, itemIconSVG(id), itemArtSrc(id)]),
    ...['log_case', 'case_closed', 'service_counter', 'final_approval'].map((id) => [`assets/icons/ability-${id}.webp`, abilityIconHTML(id)]),
  ];
  for (const [path, html, src] of stickers) {
    assert.ok(html.includes(`src="${path}${revision}"`));
    if (src) assert.equal(src, path + revision);
    seed(path);
    setOffline(true);
    assert.equal(await request(path + revision), previous);
    setOffline(false);
    assert.equal(await request(path + revision), revised);
  }
});

test('the HUD and class panel share revised artwork and mark alternate techniques', () => {
  for (const [jobClass, original, revision] of [
    ['civil_servant', 'service_counter', 'dec3-briefcases'],
    ['social_influencer', 'sponsored_content', 'dec-repaint'],
  ]) {
    const alternate = CLASS_TECHNIQUES[jobClass].id;
    const src = `src="assets/icons/ability-${original}.webp?v=${revision}"`;
    for (const icon of [abilityIconHTML, hudAbilityIcon]) {
      const originalIcon = icon(original, 30), alternateIcon = icon(alternate, 30);
      assert.ok(originalIcon.includes(src));
      assert.ok(alternateIcon.includes(src));
      assert.doesNotMatch(originalIcon, /class="technique-mark"/);
      assert.match(alternateIcon, /class="technique-mark"/);
    }
    assert.match(hudAbilityIcon(alternate, 30), /class="hud-icon-fallback"/);
  }
});

test('re-exported life-skill art loads fresh and falls back to the last cached picture offline', async () => {
  const { previous, revised, request, requests, seed, setOffline } = artworkCache();
  const seam = 'assets/world/rock-river_clay_bank.webp';
  const crop = 'assets/world/obj-farm_patch-chilli-2.webp';
  seed(`${seam}?v=2`);
  seed(crop);
  setOffline(true);
  assert.equal(await request(`${seam}?v=3`), previous);
  assert.equal(await request(`${crop}?v=3`), previous);
  setOffline(false);
  assert.equal(await request(`${seam}?v=3`), revised);
  assert.equal(requests.at(-1)[1], 'reload');
  setOffline(true);
  assert.equal(await request(`${seam}?v=3`), revised);
});

test('repainted field finds share a fresh sticker URL in inventory and on the ground', async () => {
  const { previous, revised, request, requests, seed, setOffline } = artworkCache();
  const finds = ['propolis', 'finger_lime', 'raw_hybrid_grouper', 'raw_swordfish', 'raw_dragon_arowana', 'raw_shark'];
  for (const find of finds) {
    const id = `field_find_${find}`, path = `assets/icons/item-${id}.webp`;
    const src = `${path}?v=field-find-stickers`;
    assert.equal(itemArtSrc(id), src);
    assert.ok(itemIconSVG(id).includes(`src="${src}"`));
    seed(path);
    setOffline(true);
    assert.equal(await request(src), previous);
    setOffline(false);
    assert.equal(await request(src), revised);
    assert.equal(requests.at(-1)[1], 'reload');
  }
});

test('all Baby A-Worthling portraits update for returning players', async () => {
  const { previous, revised, request, requests, seed, setOffline } = artworkCache();
  for (const { id, style } of CLASSES) {
    const path = `assets/creatures/hero/${id}.webp`;
    const portrait = heroArtSrc(id);
    const version = PROFESSION_BY_ID[id] ? 'job-headwear' : style === 'melee' ? 'plated-helm'
      : id === 'dancer' ? 'long-hair' : 'baby-aworthling';
    assert.equal(portrait, `${path}?v=${version}`);
    seed(PROFESSION_BY_ID[id] && style === 'melee' ? `${path}?v=plated-helm` : path);
    setOffline(true);
    assert.equal(await request(portrait), previous);
    setOffline(false);
    assert.equal(await request(portrait), revised);
    assert.equal(requests.at(-1)[1], 'reload');
  }
});

test('vehicle heads and job portraits request the same art release', () => {
  for (const id of ['bus_captain', 'delivery_rider', 'grab_driver']) {
    assert.equal(professionRigSrc(id, 'head'), 'assets/creatures/hero/rig/' + id + '-head.webp?v=job-headwear');
    assert.ok(heroArtSrc(id).endsWith('?v=job-headwear'));
  }
});

test('the repainted professions reload both mascot facings and retain offline fallbacks', async () => {
  const { previous, revised, request, requests, seed, setOffline } = artworkCache();
  const previousImage = globalThis.Image;
  globalThis.Image = class {};
  try {
    for (const { id } of CLASSES.filter(c => c.style === 'melee' || PROFESSION_BY_ID[c.id])) {
      for (const rear of [false, true]) {
        const path = mascotBodySrc(id, rear);
        const src = loadMascotBody(id, rear).src;
        assert.equal(src, `${path}?v=${PROFESSION_BY_ID[id] ? 'job-headwear' : 'plated-helm'}`);
        seed(`${path}?v=profession-mascots`);
        setOffline(true);
        assert.equal(await request(src), previous);
        setOffline(false);
        assert.equal(await request(src), revised);
        assert.equal(requests.at(-1)[1], 'reload');
      }
    }
  } finally {
    if (previousImage === undefined) delete globalThis.Image;
    else globalThis.Image = previousImage;
  }
});

test('the Fisher’s vest keeps the official logo readable in both directions', () => {
  const previous = globalThis.Image;
  globalThis.Image = class {
    complete = true;
    naturalWidth = 575;
  };
  const logos = [], faces = [], noop = () => {};
  const ctx = { save: noop, restore: noop, translate: noop, rotate: noop, beginPath: noop, rect: noop,
    fill: noop, stroke: noop, scale: (x) => faces.push(x), drawImage: ({ src }) => logos.push(src) };
  try {
    drawFisherVest(ctx, 0, 0, 181, 256, 1);
    drawFisherVest(ctx, 0, 0, 181, 256, -1);
    assert.deepEqual(faces, [1, -1]);
    assert.deepEqual(logos, [FISHER_VEST_ART, FISHER_VEST_ART]);
  } finally { globalThis.Image = previous; }
});

test('the ant badge bypasses the old spider cache and uses the ant fallback', () => {
  const previousImage = globalThis.Image, previousDocument = globalThis.document;
  globalThis.document = {};
  globalThis.Image = class {
    complete = true;
    naturalWidth = 160;
    naturalHeight = 160;
  };
  try {
    // The black-ant repaint took a fresh revision past both older badges.
    assert.equal(raceBadgeImage('bug').src, 'assets/icons/race-bug.webp?v=black-ant');
    assert.equal(raceBadgeImage('beast').src, 'assets/icons/race-beast.webp');
    assert.equal(RACES.bug.icon, '🐜');
  } finally {
    globalThis.Image = previousImage;
    globalThis.document = previousDocument;
  }
});
