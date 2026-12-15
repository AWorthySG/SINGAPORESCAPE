// Singapore's festivals on the real calendar (src/game/festivals.js) and their
// decorations (src/render/festivalfx.js).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { saveGame, loadGame, clearSave } from '../src/game/save.js';
import { FESTIVALS, FESTIVAL_IDS, DATES, festivalsOn, currentFestival, fireworksTonight } from '../src/game/festivals.js';
import { FestivalFx, festivalLayout, stringBakeCount } from '../src/render/festivalfx.js';
import { drawArt, drawGlow } from '../src/render/festivalart.js';
import { getItem } from '../src/data/items.js';

// Local noon on a date, so no time zone can push it onto the next day.
const on = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const idOn = (ymd) => currentFestival(on(ymd))?.id || null;

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame(storage = fakeStorage()) {
  globalThis.localStorage = storage;
  clearSave();
  const game = new Game();
  game.start();
  game.chooseStartingStyle('melee');
  game.ui = new Proxy({}, { get: () => () => {} });
  return game;
}

test('each festival is on for its main day and its window', () => {
  assert.equal(idOn('2027-02-06'), 'lunar_new_year');
  assert.equal(idOn('2027-01-30'), 'lunar_new_year', 'a week before: the lanterns are up');
  assert.equal(idOn('2027-02-20'), 'lunar_new_year', 'Chap Goh Mei, the fifteenth day');
  assert.equal(idOn('2027-02-21'), null);
  assert.equal(idOn('2026-03-21'), 'hari_raya_puasa');
  assert.equal(idOn('2026-11-08'), 'deepavali');
  assert.equal(idOn('2026-11-11'), 'deepavali');
  assert.equal(idOn('2026-11-12'), null);
  assert.equal(idOn('2026-09-25'), 'mid_autumn');
  assert.equal(idOn('2028-10-03'), 'mid_autumn');
  assert.equal(idOn('2026-08-09'), 'national_day');
  assert.equal(idOn('2026-08-03'), 'national_day');
  assert.equal(idOn('2026-08-10'), 'national_day');
  assert.equal(idOn('2026-08-11'), null);
  assert.equal(idOn('2026-12-15'), 'christmas');
  assert.equal(idOn('2026-12-25'), 'christmas');
  assert.equal(idOn('2026-12-26'), 'christmas');
  assert.equal(idOn('2026-12-27'), null);
  assert.equal(idOn('2026-12-31'), 'new_year');
  assert.equal(idOn('2027-01-01'), 'new_year', "New Year's Day carries on from the eve");
  assert.equal(currentFestival(on('2027-01-01')).key, 'new_year-2026');
  assert.equal(idOn('2027-01-02'), null);
});

test('an ordinary day has no festival', () => {
  for (const d of ['2026-11-30', '2026-06-15', '2027-04-20', '2028-07-01', '2030-05-05']) assert.equal(idOn(d), null, d);
  assert.deepEqual(festivalsOn(new Date('not a date')), []);
});

test('the date tables cover 2026 to 2035, and a year outside them has only the fixed festivals', () => {
  for (const id of FESTIVAL_IDS) {
    if (typeof DATES[id] === 'string') continue;
    for (let y = 2026; y <= 2035; y++) assert.ok(DATES[id][y], `${id} ${y}`);
  }
  assert.equal(idOn('2036-08-09'), 'national_day');
  assert.equal(idOn('2036-01-28'), null, 'no table for 2036: no Lunar New Year guessed');
});

test('the dates match the gazetted public holidays (MOM) for 2026 and 2027', () => {
  assert.deepEqual(DATES.lunar_new_year[2026], [2, 17]);
  assert.deepEqual(DATES.hari_raya_puasa[2026], [3, 21]);
  assert.deepEqual(DATES.deepavali[2026], [11, 8]);
  assert.deepEqual(DATES.lunar_new_year[2027], [2, 6]);
  assert.deepEqual(DATES.hari_raya_puasa[2027], [3, 10]);
  assert.deepEqual(DATES.deepavali[2027], [10, 28]);
});

test('2031 to 2035: the new years are on, and every listed day is a real date', () => {
  assert.equal(idOn('2031-01-23'), 'lunar_new_year');
  assert.equal(idOn('2032-01-14'), 'hari_raya_puasa');
  assert.equal(idOn('2033-09-08'), 'mid_autumn');
  assert.equal(idOn('2034-11-09'), 'deepavali');
  assert.equal(idOn('2035-02-08'), 'lunar_new_year');
  assert.equal(idOn('2035-12-02'), 'hari_raya_puasa');
  for (const id of FESTIVAL_IDS) {
    if (typeof DATES[id] === 'string') continue;
    for (const [y, md] of Object.entries(DATES[id])) {
      for (const [m, d] of Array.isArray(md[0]) ? md : [md]) {
        const dt = new Date(Number(y), m - 1, d, 12);
        assert.equal(dt.getMonth(), m - 1, `${id} ${y}-${m}-${d}`);
        assert.equal(dt.getDate(), d, `${id} ${y}-${m}-${d}`);
      }
    }
  }
});

test('Hari Raya comes twice in 2033, each with its own greeting key', () => {
  assert.equal(currentFestival(on('2033-01-03')).key, 'hari_raya_puasa-2033');
  assert.equal(currentFestival(on('2033-12-23')).key, 'hari_raya_puasa-2033-2');
  // Its window starts in late December 2032, the year before its main day.
  assert.ok(festivalsOn(on('2032-12-28')).some((f) => f.key === 'hari_raya_puasa-2033'));
  assert.equal(idOn('2032-12-25'), 'christmas', 'Christmas Day itself still leads');
  // 2034: Hari Raya on 12 December, a week ahead of the Christmas lights.
  assert.equal(idOn('2034-12-12'), 'hari_raya_puasa');
  assert.equal(idOn('2034-12-25'), 'christmas');
});

test('overlapping festivals: the one nearer its main day leads, the other is still listed', () => {
  // 2029: Lunar New Year on 13 Feb, Hari Raya Puasa on 15 Feb.
  assert.deepEqual(festivalsOn(on('2029-02-12')).map((f) => f.id), ['lunar_new_year', 'hari_raya_puasa']);
  assert.equal(idOn('2029-02-15'), 'hari_raya_puasa');
  assert.equal(idOn('2029-02-14'), 'lunar_new_year', 'a tie goes to the table order');
  assert.equal(idOn('2030-02-05'), 'hari_raya_puasa');
  assert.equal(idOn('2030-02-03'), 'lunar_new_year');
});

test('treats are only foods that exist; fireworks only for National Day and New Year', () => {
  for (const f of Object.values(FESTIVALS)) if (f.gift) assert.ok(getItem(f.gift).heal > 0, f.gift);
  assert.equal(fireworksTonight(currentFestival(on('2026-08-09'))), 'bay');
  assert.equal(fireworksTonight(currentFestival(on('2026-12-31'))), 'sky');
  assert.equal(fireworksTonight(currentFestival(on('2026-11-08'))), null);
  assert.equal(fireworksTonight(null), null);
});

test('the greeting and treat come once a festival, and survive a save and load', () => {
  const storage = fakeStorage();
  const g = newGame(storage);
  let date = on('2026-08-09');
  g.festivals.now = () => date;
  const banners = [];
  g.banner = (html) => banners.push(html);
  const before = g.inventory.count('kaya_toast');
  assert.equal(g.festivals.check()?.id, 'national_day');
  assert.equal(g.inventory.count('kaya_toast'), before + 1);
  assert.equal(banners.length, 1);
  assert.match(banners[0], /National Day/);
  // Logging in again during the same festival: nothing more.
  assert.equal(g.festivals.check(), null);
  assert.equal(g.inventory.count('kaya_toast'), before + 1);
  assert.ok(saveGame(g));

  const g2 = new Game();
  g2.ui = new Proxy({}, { get: () => () => {} });
  assert.ok(loadGame(g2));
  g2.festivals.now = () => date;
  g2.banner = (html) => banners.push(html);
  assert.equal(g2.festivals.check(), null, 'already greeted in this save');
  assert.equal(g2.inventory.count('kaya_toast'), before + 1);
  // A festival without a treat still greets; next year's National Day greets and gives again.
  date = on('2026-12-25'); g2.festivals._cacheAt = -Infinity;
  assert.equal(g2.festivals.check()?.id, 'christmas');
  date = on('2027-08-09'); g2.festivals._cacheAt = -Infinity;
  assert.equal(g2.festivals.check()?.id, 'national_day');
  assert.equal(g2.inventory.count('kaya_toast'), before + 2);
  assert.equal(banners.length, 3);
});

test('a save from before festivals loads with nothing greeted', () => {
  const g = newGame();
  g.festivals.load(undefined);
  assert.deepEqual(g.festivals.serialize(), { greeted: [], gifted: [] });
  g.festivals.load({ greeted: ['deepavali-2026', 7, null], gifted: 'nonsense' });
  assert.deepEqual(g.festivals.serialize(), { greeted: ['deepavali-2026'], gifted: [] });
});

test('headless games never greet by themselves from the real date', () => {
  const g = newGame();
  g.festivals.now = () => on('2026-11-08');
  for (let i = 0; i < 60; i++) g.update(600);
  assert.deepEqual(g.festivals.greeted, []);
});

test('decorations: strings in Kampong Glam during a festival, nothing on an ordinary day', () => {
  const g = newGame();
  const lay = festivalLayout(g.world);
  assert.ok(lay.kampong.spans.length >= 16 && lay.bay.spans.length >= 6 && lay.chinatown.spans.length >= 12);
  const fx = new FestivalFx();
  const box = [44, 44, 72, 66], out = [];
  g.festivals.now = () => on('2026-11-30');
  fx.collect(g, () => null, ...box, 0, 0, 0, false, out);
  assert.equal(out.length, 0);
  const lights = [];
  fx.lights(g, ...box, (...a) => lights.push(a));
  assert.equal(lights.length, 0);
  g.festivals.now = () => on('2027-02-06'); g.festivals._cacheAt = -Infinity;
  fx.collect(g, () => null, ...box, 0, 0, 0, false, out);
  assert.ok(fx.drawn >= 16, 'the plaza ring is strung');
  assert.ok(out.length > fx.drawn, 'with bamboo poles');
  fx.lights(g, ...box, (...a) => lights.push(a));
  assert.ok(lights.length > 0 && lights.length <= 14, 'a capped handful of light pools');
  // Without a canvas the sky draws nothing and doesn't throw.
  fx.drawSky({ save() {}, restore() {}, fillRect() {} }, g, 390, 844, 16, false);
});

test('the oil lamps, pelita and fairy lights glow at phone scale; low graphics drops the halos and extra pools', () => {
  const g = newGame();
  const fx = new FestivalFx(), box = [44, 44, 72, 66];
  // A stand-in canvas that counts round shapes (bulbs, flames' halos) and their size.
  const counter = () => {
    const c = { arcs: 0, maxR: 0 };
    return new Proxy(c, {
      get: (o, k) => (k in o ? o[k] : k === 'arc' ? (x, y, r) => { o.arcs++; o.maxR = Math.max(o.maxR, r); } : () => {}),
      set: (o, k, v) => { o[k] = v; return true; },
    });
  };
  const run = (ymd, low) => {
    g.festivals.now = () => on(ymd); g.festivals._cacheAt = -Infinity;
    g.lowFx = low;
    const ctx = counter(), out = [], lights = [];
    fx.drawGround(ctx, g, ...box, 0, 0, 0, false);
    fx.collect(g, () => ctx, ...box, 0, 0, 0, false, out);
    for (const d of out) d.draw();
    fx.lights(g, ...box, (...a) => lights.push(a));
    return { arcs: ctx.arcs, maxR: ctx.maxR, lights };
  };
  for (const ymd of ['2026-11-08', '2027-03-10', '2026-12-24']) {
    const full = run(ymd, false), low = run(ymd, true);
    assert.ok(full.maxR >= 9, `${ymd}: halos round the lights`);
    assert.ok(low.arcs < full.arcs, `${ymd}: low graphics draws fewer shapes`);
    assert.ok(low.lights.length <= full.lights.length, `${ymd}: and no more light pools`);
    assert.ok(full.lights.length <= 22, `${ymd}: a capped number of pools`);
    assert.ok(full.lights.every((l) => l[2] >= 40 && l[2] <= 90), 'pools a sensible size');
  }
  // Deepavali's clay lamps and Hari Raya's pelita warm the paving round them.
  assert.ok(run('2026-11-08', false).lights.length > run('2026-11-08', true).lights.length);
  assert.ok(run('2027-03-10', false).lights.length > run('2027-03-10', true).lights.length);
});

test('festival pictures: drawn straight onto the canvas headless, baked once and blitted with a DOM', () => {
  const calls = { drawImage: 0, ellipse: 0 };
  const ctx = new Proxy({}, {
    get: (o, k) => (k in o ? o[k] : (...a) => { if (k in calls) calls[k]++; }),
    set: (o, k, v) => { o[k] = v; return true; },
  });
  const kinds = [['lantern', '#e8483f'], ['bulb', '#ff6f73'], ['ketupat'], ['flag', '#ffffff', 3], ['pole', '#f5c542', 32], ['diya'], ['pelita'], ['flame'], ['kolam']];
  // Headless (no document): every picture draws its shapes directly, no bitmap.
  for (const [k, a, b] of kinds) assert.doesNotThrow(() => drawArt(ctx, k, 10, 10, a, b), k);
  assert.equal(calls.drawImage, 0);
  assert.ok(calls.ellipse > 10);
  assert.doesNotThrow(() => drawGlow(ctx, 0, 0, 9, '#ffd24d', 0.5));
  // With a DOM: the first draw bakes (a few canvases), later ones only blit.
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  let made = 0;
  globalThis.document = { createElement: () => { made++; return { width: 0, height: 0, getContext: () => ctx }; } };
  try {
    drawArt(ctx, 'bulb', 0, 0, '#123456');
    const baked = made;
    assert.ok(baked >= 3, 'art, ink and the finished picture');
    const blits = calls.drawImage;
    for (let i = 0; i < 20; i++) drawArt(ctx, 'bulb', i, 0, '#123456');
    assert.equal(made, baked, 'never baked again');
    assert.equal(calls.drawImage, blits + 20, 'one blit a draw');
  } finally {
    if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document;
  }
});

test('festival pictures: the painted stickers draw about their anchors once loaded, the code shapes stand in before', async () => {
  const { festArt, wickOf, DIYA_WICK, PELITA_WICK } = await import('../src/render/festivalart.js');
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const onDisk = readdirSync(fileURLToPath(new URL('../assets/world/', import.meta.url))).filter((f) => /^fest-.*\.webp$/.test(f)).map((f) => f.slice(0, -5));
  assert.deepEqual([...festArt()].sort(), onDisk.sort(), 'FEST_ART in lock-step with assets/world/fest-*.webp');
  assert.equal(onDisk.length, 26);
  // Headless, the lamps keep the code wicks.
  assert.deepEqual(wickOf('diya'), DIYA_WICK);
  assert.deepEqual(wickOf('pelita'), PELITA_WICK);
  const blits = [];
  const ctx = new Proxy({}, {
    get: (o, k) => (k in o ? o[k] : k === 'drawImage' ? (img, x, y, w, h) => blits.push([img.src, x, y, w, h]) : () => {}),
    set: (o, k, v) => { o[k] = v; return true; },
  });
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 50; this.naturalHeight = 60; } };
  try {
    // Every colour the looks use has its painting, by the look's near-twin where they differ a shade.
    drawArt(ctx, 'bulb', 100, 200, '#5fc488');
    assert.deepEqual(blits.pop(), ['assets/world/fest-bulb-green.webp', 95, 200, 10, 12], 'hung from its socket');
    drawArt(ctx, 'lantern', 100, 200, '#7fd1c7');
    assert.deepEqual(blits.pop(), ['assets/world/fest-lantern-teal.webp', 91.5, 200, 17, 24], 'hung from the top of its cord');
    drawArt(ctx, 'pole', 100, 200, '#3fae5a', 32);
    assert.deepEqual(blits.pop(), ['assets/world/fest-pole-green.webp', 94, 158, 12, 48], 'its foot just below the tie point');
    drawArt(ctx, 'flag', 100, 200, '#ffffff', 2.5);
    assert.deepEqual(blits.pop(), ['assets/world/fest-flag-white.webp', 97.5, 200, 5, 11], 'narrowed where the string runs away');
    for (const [i, file] of ['fest-kolam', 'fest-kolam-2', 'fest-kolam-3'].entries()) {
      drawArt(ctx, 'kolam', 100, 200, i);
      assert.deepEqual(blits.pop(), [`assets/world/${file}.webp`, 72, 182, 56, 36], 'each plaza spot its own design');
    }
    drawArt(ctx, 'flame', 100, 200, null, null, 1, 0.9);
    assert.deepEqual(blits.pop(), ['assets/world/fest-flame.webp', 96, 200 - 11 * 0.9, 8, 11 * 0.9], 'stretched up from its base to flicker');
    // The flames move to the painted lamps' wicks.
    assert.notDeepEqual(wickOf('diya'), DIYA_WICK);
    assert.ok(wickOf('pelita')[1] < -36, 'the pelita wick tops its painted cup');
    // A colour with no painting keeps the code drawing.
    const n = blits.length;
    drawArt(ctx, 'bulb', 0, 0, '#123456');
    assert.ok(blits.slice(n).every(([src]) => !String(src).includes('fest-')));
    // Every festival's decorations come out painted.
    const game = newGame();
    const fx = new FestivalFx();
    let looks = 0;
    for (const ymd of ['2026-02-17', '2026-03-20', '2026-09-25', '2026-08-09', '2026-11-08', '2026-12-24', '2026-12-31']) {
      game.festivals.now = () => on(ymd); game.festivals._cacheAt = -Infinity;
      if (!fx.festival(game)) continue;
      looks++;
      blits.length = 0;
      const out = [];
      fx.drawGround(ctx, game, 0, 0, 999, 999, 0, 0, 0, false);
      fx.collect(game, () => ctx, 0, 0, 999, 999, 0, 0, 0, false, out);
      for (const d of out) d.draw();
      const pics = blits.filter(([src]) => String(src).startsWith('assets/world/fest-'));
      assert.ok(pics.length > 20, `${ymd}: painted decorations`);
      assert.equal(pics.length, blits.length, `${ymd}: nothing left drawn in code`);
    }
    assert.ok(looks >= 5, 'the dates cover the festivals');
  } finally { delete globalThis.Image; }
});

test('festival strings: baked whole once their pictures load, then one blit a string', () => {
  const g = newGame();
  g.festivals.now = () => on('2026-12-24'); g.festivals._cacheAt = -Infinity;
  g.lowFx = true;   // no halos, no twinkle
  const fx = new FestivalFx();
  let blits = 0;
  const ctx = new Proxy({}, {
    get: (o, k) => (k in o ? o[k] : k === 'getTransform' ? () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 })
      : k === 'drawImage' ? () => { blits++; } : () => {}),
    set: (o, k, v) => { o[k] = v; return true; },
  });
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  let made = 0;
  globalThis.document = { createElement: () => { made++; return { width: 0, height: 0, getContext: () => ctx }; } };
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 50; this.naturalHeight = 60; } };
  try {
    const frame = () => { const out = []; fx.collect(g, () => ctx, 44, 44, 72, 66, 0, 0, 0, true, out); for (const d of out) d.draw(); return out; };
    frame();
    const strings = fx.drawn;
    assert.ok(strings >= 16, 'the plaza ring is strung');
    assert.ok(stringBakeCount() >= strings, 'each string baked');
    const baked = made;
    blits = 0;
    const out = frame();
    assert.equal(made, baked, 'never baked again at the same scale');
    assert.equal(blits, out.length, 'one blit a string (and a pole)');
  } finally {
    delete globalThis.Image;
    if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document;
  }
});

test('festival strings: a view with more strings than the bake cache holds never bakes them all again each frame', () => {
  const g = newGame();
  g.festivals.now = () => on('2027-02-06'); g.festivals._cacheAt = -Infinity;   // lanterns round both squares
  g.lowFx = true;
  const fx = new FestivalFx();
  const ctx = new Proxy({}, {
    get: (o, k) => (k in o ? o[k] : k === 'getTransform' ? () => ({ a: 4, b: 0, c: 0, d: 4, e: 0, f: 0 }) : () => {}),
    set: (o, k, v) => { o[k] = v; return true; },
  });
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');
  let made = 0;
  globalThis.document = { createElement: () => { made++; return { width: 0, height: 0, getContext: () => ctx }; } };
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 50; this.naturalHeight = 60; } };
  try {
    // Both squares at 4x: more canvas pixels than the cache keeps.
    const frame = () => { const out = []; fx.collect(g, () => ctx, 40, 40, 98, 70, 0, 0, 0, true, out); for (const d of out) d.draw(); };
    frame(); frame();
    const settled = made;
    frame(); frame();
    assert.ok(fx.drawn >= 24, 'both squares are in view');
    assert.equal(made, settled, 'the strings that fit stay baked; the rest draw piece by piece');
  } finally {
    delete globalThis.Image;
    if (had) Object.defineProperty(globalThis, 'document', had); else delete globalThis.document;
  }
});
