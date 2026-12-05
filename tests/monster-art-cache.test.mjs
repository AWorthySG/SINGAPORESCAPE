import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { abilityIconHTML, itemArtSrc, itemIconSVG } from '../src/render/icons.js';
import { heroArtSrc } from '../src/render/sprites.js';
import { drawFisherVest, PROFESSION_RIG_PARTS, professionRigSrc } from '../src/render/professionArt.js';
import { raceBadgeImage } from '../src/render/raceart.js';
import { RACES } from '../src/data/races.js';

const source = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

function artworkCache() {
  const scope = 'https://game.invalid/SINGAPORESCAPE/';
  const previous = { ok: true };
  const revised = { ok: true, type: 'basic', clone: () => revised };
  const entries = new Map([['awa-v1', new Map()]]);
  const getCache = (name) => {
    if (!entries.has(name)) entries.set(name, new Map());
    return entries.get(name);
  };
  const requests = [];
  let offline = false;
  let handleFetch;
  runInNewContext(source, {
    URL,
    self: {
      location: { origin: new URL(scope).origin },
      registration: { scope },
      addEventListener: (type, callback) => { if (type === 'fetch') handleFetch = callback; },
    },
    caches: {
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
  const request = (path) => new Promise((resolve) => {
    handleFetch({ request: { method: 'GET', url: scope + path }, respondWith: resolve });
  });
  return {
    previous, revised, request, requests,
    seed: (path) => getCache('awa-v1').set(scope + path, previous),
    setOffline: (isOffline) => { offline = isOffline; },
  };
}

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
  const unaffected = 'assets/maps/singapore-atlas.webp';
  seed(path);
  seed(unaffected);
  setOffline(true);
  assert.equal(await request(path), previous);
  setOffline(false);
  assert.equal(await request(unaffected), previous);
  assert.equal(await request(path), revised);
  assert.equal(requests.at(-1)[1], 'reload');
  setOffline(true);
  assert.equal(await request(path), revised);
  assert.equal(requests.at(-1)[1], undefined);
});

test('the Civil Servant weapon and ability stickers load the new briefcase artwork', async () => {
  const { previous, revised, request, seed, setOffline } = artworkCache();
  const revision = '?v=top-secret-briefcase';
  const stickers = [
    ...['bronze_clipboard', 'sig_sergeant_ketam', 'aworthy_clipboard'].map((id) => [itemArtSrc(id), itemIconSVG(id)]),
    ...['log_case', 'case_closed', 'service_counter', 'final_approval'].map((id) => [`assets/icons/ability-${id}.webp`, abilityIconHTML(id)]),
  ];
  for (const [path, html] of stickers) {
    assert.ok(html.includes(`src="${path}${revision}"`));
    seed(path);
    setOffline(true);
    assert.equal(await request(path + revision), previous);
    setOffline(false);
    assert.equal(await request(path + revision), revised);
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

test('the Fisher’s portrait and slippers update for returning players', async () => {
  const { previous, revised, request, requests, seed, setOffline } = artworkCache();
  const outfit = [heroArtSrc('fisher'), ...['body', 'left', 'right'].map((part) => professionRigSrc('fisher', part))];
  for (const path of outfit) {
    assert.match(path, /\?v=shorts-slippers$/);
    seed(path.split('?')[0]);
  }
  assert.equal(heroArtSrc('hawker'), 'assets/creatures/hero/hawker.webp');
  assert.equal(professionRigSrc('fisher', 'head'), 'assets/creatures/hero/rig/fisher-head.webp');
  setOffline(true);
  for (const path of outfit) assert.equal(await request(path), previous);
  setOffline(false);
  for (const path of outfit) {
    assert.equal(await request(path), revised);
    assert.equal(requests.at(-1)[1], 'reload');
  }
  setOffline(true);
  for (const path of outfit) assert.equal(await request(path), revised);
});


test('the Civil Servant portrait loads the updated shirt for existing players', async () => {
  const { previous, revised, request, seed, setOffline } = artworkCache();
  const pic = heroArtSrc('civil_servant');
  assert.equal(pic, 'assets/creatures/hero/civil_servant.webp?v=pap-shirt');
  seed(pic.split('?')[0]);
  setOffline(true);
  assert.equal(await request(pic), previous);
  setOffline(false);
  assert.equal(await request(pic), revised);
});

test('the Tuition Teacher portrait and animation layers load the same outfit', async () => {
  const { previous, revised, request, requests, seed, setOffline } = artworkCache();
  const id = 'tuition_teacher';
  const outfit = [heroArtSrc(id), ...PROFESSION_RIG_PARTS.map((part) => professionRigSrc(id, part))];
  for (const path of outfit) {
    assert.match(path, /[?]v=study-look$/);
    seed(path.split('?')[0]);
  }
  setOffline(true);
  for (const path of outfit) assert.equal(await request(path), previous);
  setOffline(false);
  for (const path of outfit) {
    assert.equal(await request(path), revised);
    assert.equal(requests.at(-1)[1], 'reload');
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
    assert.deepEqual(logos, ['assets/logo.svg', 'assets/logo.svg']);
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
    assert.equal(raceBadgeImage('bug').src, 'assets/icons/race-bug.webp?v=ant');
    assert.equal(raceBadgeImage('beast').src, 'assets/icons/race-beast.webp');
    assert.equal(RACES.bug.icon, '🐜');
  } finally {
    globalThis.Image = previousImage;
    globalThis.document = previousDocument;
  }
});
