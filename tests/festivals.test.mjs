// Singapore's festivals on the real calendar (src/game/festivals.js) and their
// decorations (src/render/festivalfx.js).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { saveGame, loadGame, clearSave } from '../src/game/save.js';
import { FESTIVALS, FESTIVAL_IDS, DATES, festivalsOn, currentFestival, fireworksTonight } from '../src/game/festivals.js';
import { FestivalFx, festivalLayout } from '../src/render/festivalfx.js';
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

test('the date tables cover 2026 to 2030, and a year outside them has only the fixed festivals', () => {
  for (const id of FESTIVAL_IDS) {
    if (typeof DATES[id] === 'string') continue;
    for (let y = 2026; y <= 2030; y++) assert.ok(DATES[id][y], `${id} ${y}`);
  }
  assert.equal(idOn('2031-08-09'), 'national_day');
  assert.equal(idOn('2031-01-23'), null, 'no table for 2031: no Lunar New Year guessed');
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
