// Singapore's festivals on the real calendar. When the player's own date falls
// in a festival's window the island dresses up for it: strings of lanterns,
// oil lamps, kolam patterns, bunting, fairy lights or fireworks (drawn by
// src/render/festivalfx.js). It is all cosmetic. The first time you log in
// during a festival a gentle greeting goes up in the notice lane, and a few
// festivals hand you one small treat a year that is already a food in the game.
//
// Decorations are lights, lanterns, flowers, colours, fireworks and food only:
// no religious symbols, idols or scripture.
//
// The lunar and Islamic festivals move every year, so they come from a small
// table of dates (2026-2035, see DATES); a year outside the table simply has
// none of those. National Day, Christmas and New Year's Eve are fixed dates.
//
// Other systems can ask `currentFestival(date)` (or game.festivals.current())
// what is on: townsfolk remarks and music may hook in later.

import { getItem } from '../data/items.js';

const DAY = 86400000;

/**
 * The festivals, in priority order (the first wins a tie when two overlap).
 *   look      which decorations festivalfx.js puts up
 *   before    days before the main day the decorations go up
 *   after     days after the main day they stay up
 *   fireworks 'bay' (over Marina Bay, nightly) or 'sky' (over the whole
 *             island on the night itself) or null
 *   gift      a small treat once a year, an item id that already exists
 */
export const FESTIVALS = {
  lunar_new_year: {
    name: 'Lunar New Year', look: 'lanterns', before: 7, after: 14, fireworks: null, gift: null,
    greet: 'Happy Lunar New Year! Strings of red lanterns hang across the kampong.',
  },
  hari_raya_puasa: {
    name: 'Hari Raya Puasa', look: 'pelita', before: 10, after: 7, fireworks: null, gift: 'satay',
    greet: 'Selamat Hari Raya! Green and gold pelita lamps glow around the kampong tonight.',
  },
  deepavali: {
    name: 'Deepavali', look: 'diya', before: 10, after: 3, fireworks: null, gift: 'teh_tarik',
    greet: 'Happy Deepavali! The kampong is lit with oil lamps tonight.',
  },
  mid_autumn: {
    name: 'Mid-Autumn Festival', look: 'moon', before: 7, after: 2, fireworks: null, gift: null,
    greet: 'Happy Mid-Autumn Festival! Glowing lanterns are out under the full moon.',
  },
  national_day: {
    name: 'National Day', look: 'bunting', before: 6, after: 1, fireworks: 'bay', gift: 'kaya_toast',
    greet: 'Happy National Day! Red and white bunting is up, with fireworks over Marina Bay after dark.',
  },
  christmas: {
    name: 'Christmas', look: 'fairy', before: 10, after: 1, fireworks: null, gift: null,
    greet: 'Merry Christmas! Fairy lights twinkle along the streets tonight.',
  },
  new_year: {
    name: "New Year's Eve", look: 'fairy', before: 0, after: 1, fireworks: 'sky', gift: null,
    greet: 'Happy New Year! Look up after dark: fireworks over the island.',
  },
};
export const FESTIVAL_IDS = Object.keys(FESTIVALS);

// Main days that move every year, as [month (1-12), day] by year (or a list
// of them when a festival comes twice in one calendar year). Lunar New Year
// and Mid-Autumn are fixed by the Chinese calendar.
// Hari Raya Puasa and Deepavali:
//   gazetted  2026 and 2027, Singapore's public holidays as published by the
//             Ministry of Manpower (mom.gov.sg, "Public Holidays for 2027",
//             18 June 2026). Update the next year when MOM publishes it
//             (usually mid-year).
//   expected  2028-2035. Hari Raya Puasa from timeanddate.com's tentative
//             Singapore dates (the real day hangs on the moon sighting and
//             can shift by one). Deepavali is Tamil Deepavali (Naraka
//             Chaturdashi), the day Singapore keeps, from timeanddate.com to
//             2030 and drikpanchang.com's Tamil Deepavali after that.
// 2033 has two Hari Raya Puasa (early January and late December).
export const DATES = {
  lunar_new_year: { 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3],
    2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8] },
  hari_raya_puasa: { 2026: [3, 21], 2027: [3, 10], 2028: [2, 27], 2029: [2, 15], 2030: [2, 5],
    2031: [1, 25], 2032: [1, 14], 2033: [[1, 3], [12, 23]], 2034: [12, 12], 2035: [12, 2] },
  deepavali: { 2026: [11, 8], 2027: [10, 28], 2028: [10, 17], 2029: [11, 5], 2030: [10, 26],
    2031: [11, 13], 2032: [11, 1], 2033: [10, 21], 2034: [11, 9], 2035: [10, 29] },
  mid_autumn: { 2026: [9, 25], 2027: [9, 15], 2028: [10, 3], 2029: [9, 22], 2030: [9, 12],
    2031: [10, 1], 2032: [9, 19], 2033: [9, 8], 2034: [9, 27], 2035: [9, 16] },
  national_day: 'fixed:8-9',
  christmas: 'fixed:12-25',
  new_year: 'fixed:12-31',
};

/** A calendar date's day number (the player's local date; daylight saving can't shift it). */
const dayNumber = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / DAY);
const localDay = (date) => dayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate());

/** The main days of festival `id` in `year`, as day numbers (none, one, or two
 *  when it comes twice that year). */
function mainDays(id, year) {
  const t = DATES[id];
  if (typeof t === 'string') {
    const [m, d] = t.slice(6).split('-').map(Number);
    return [dayNumber(year, m, d)];
  }
  const md = t?.[year];
  if (!md) return [];
  return (Array.isArray(md[0]) ? md : [md]).map(([m, d]) => dayNumber(year, m, d));
}

/**
 * Every festival on at `date`, nearest to its main day first (then in the
 * table's order). Each is { id, key, year, day, ...def }: `day` is how many
 * days from its main day (negative before it), `key` names this year's
 * festival ('deepavali-2026') for once-a-year flags.
 */
export function festivalsOn(date = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return [];
  const today = localDay(date), y = date.getFullYear();
  const on = [];
  FESTIVAL_IDS.forEach((id, order) => {
    const f = FESTIVALS[id];
    // Last year's too (New Year's Eve runs into 1 January) and next year's
    // (an early-January Hari Raya is decorated for in late December).
    for (const year of [y - 1, y, y + 1]) {
      mainDays(id, year).forEach((main, n) => {
        const day = today - main;
        // A second one in the same year gets its own key, so it greets again.
        if (day >= -f.before && day <= f.after) on.push({ ...f, id, year, day, key: n ? `${id}-${year}-${n + 1}` : `${id}-${year}`, order });
      });
    }
  });
  // Two at once (Lunar New Year and Hari Raya fall days apart in 2029 and
  // 2030): the one nearer its main day leads, and the island dresses for it.
  on.sort((a, b) => (Math.abs(a.day) - Math.abs(b.day)) || (a.order - b.order));
  return on;
}

/** The festival on at `date` (the leading one if two overlap), or null. */
export function currentFestival(date = new Date()) {
  return festivalsOn(date)[0] || null;
}

/** Fireworks tonight? Over the bay on every night of the National Day week,
 *  over the whole island on New Year's Eve and New Year's Day. */
export const fireworksTonight = (f) => f?.fireworks || null;

const KEEP = 24;   // flags kept in the save (a few years' worth)

export class Festivals {
  /** `now` gives the date to go by (tests and the browser check inject one). */
  constructor(game, now = () => new Date()) {
    this.game = game;
    this.now = now;
    // Greetings and treats run by themselves in the browser; headless runs
    // (tests) call check() by hand, so the real date never changes a test.
    this.auto = typeof document !== 'undefined';
    this.greeted = [];   // festival keys already greeted (saved)
    this.gifted = [];    // festival keys whose treat was given (saved)
    this._cache = null; this._cacheAt = -Infinity;
  }

  /** The festival on now, worked out at most once a real minute (cheap to ask every frame). */
  current() {
    const d = this.now();
    const t = d.getTime();
    if (Math.abs(t - this._cacheAt) > 60000) { this._cache = currentFestival(d); this._cacheAt = t; }
    return this._cache;
  }

  tick() {
    if (!this.auto || this.game.tickCount % 25 !== 0) return;   // every 15 seconds is plenty
    this.check();
  }

  /** Greet the player once for this year's festival, and hand over its treat. */
  check() {
    const g = this.game, f = this.current();
    if (!f || this.greeted.includes(f.key)) return null;
    if (!g.player?.alive || g.pendingClassChoice || g.pendingStyleChoice || g.story?.scene) return null;
    this.greeted.push(f.key);
    // The notice lane's two-line card: the wish big, the rest under it.
    const cut = f.greet.indexOf('! ');
    g.banner?.(cut > 0 ? `<span class="big">${f.greet.slice(0, cut + 1)}</span>${f.greet.slice(cut + 2)}` : f.greet, 'festival');
    g.msg?.(f.greet, 'game');
    this.giveTreat(f);
    if (g.saveSoon !== undefined) g.saveSoon = true;
    return f;
  }

  /** The festival's small treat, once a year per save. */
  giveTreat(f) {
    const g = this.game;
    if (!f?.gift || this.gifted.includes(f.key) || !g.inventory) return false;
    this.gifted.push(f.key);
    g.inventory.add(f.gift, 1);
    const name = getItem(f.gift)?.name || f.gift;
    g.msg?.(`A neighbour shares a festive treat with you: ${name}.`, 'game');
    g.bus?.emit?.('inventory');
    return true;
  }

  serialize() {
    return { greeted: this.greeted.slice(-KEEP), gifted: this.gifted.slice(-KEEP) };
  }

  load(d) {
    // Older saves have none: nothing greeted or given yet.
    const keys = (a) => (Array.isArray(a) ? a.filter((k) => typeof k === 'string').slice(-KEEP) : []);
    this.greeted = keys(d?.greeted);
    this.gifted = keys(d?.gifted);
  }
}
