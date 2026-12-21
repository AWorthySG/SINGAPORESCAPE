import { RAIL_CASES } from '../data/railCases.js';
import { MRT_BRANCHES, MRT_ROUTES } from '../data/mrtNetwork.js';
import { MRT_FARE, MRT_LINES } from '../data/transport.js';

export const PIN_LIMIT = 4;
export const CASE_COINS = MRT_FARE * 6;
export const RAIL_LINES = Object.entries(MRT_BRANCHES).map(([id, routes]) => ({
  id, ...MRT_LINES[routes[0]], stops: [...new Set(routes.flatMap(r => MRT_ROUTES[r]))],
}));

export function readPhonePins(value) {
  return Array.isArray(value) ? [...new Set(value.filter(v => typeof v === 'string' && v.length <= 40))].slice(0, PIN_LIMIT) : [];
}

// Only saves the case notes and claimed rewards. The same station set
// drives the album, the train directory and the Discovery collection.
export function readPassport(raw) {
  const book = { active: '', pages: {}, solved: [], lines: [], cover: '' };
  for (const { id, stops } of RAIL_CASES) {
    if (Array.isArray(raw?.solved) && raw.solved.includes(id)) {
      book.solved.push(id);
      if (raw.cover === id) book.cover = id;
      continue;
    }
    const page = raw?.pages?.[id];
    if (!Number.isInteger(page?.step) || page.step < 0 || page.step > stops.length) continue;
    book.pages[id] = { step: page.step, located: page.step < stops.length && page.located === true };
    if (raw.active === id) book.active = id;
  }
  if (Array.isArray(raw?.lines)) book.lines = RAIL_LINES.map(l => l.id).filter(id => raw.lines.includes(id));
  return book;
}

export const passport = g => g.passport ??= readPassport();

export function railAlbum(g) {
  const all = g.world.stations.filter(st => st.codes?.length);
  const byId = new Map(all.map(st => [st.id, st]));
  const count = stops => stops.reduce((n, st) => n + Number(g.stationsFound.has(st.id)), 0);
  const lines = RAIL_LINES.map(line => {
    const stops = line.stops.map(id => byId.get(id)).filter(Boolean);
    const have = count(stops);
    return { ...line, stops, have, complete: have === line.stops.length };
  }).filter(l => l.stops.length);
  return { all, have: count(all), lines };
}

export function claimLine(g, id) {
  const book = passport(g);
  if (book.lines.includes(id) || !railAlbum(g).lines.some(l => l.id === id && l.complete)) return false;
  book.lines.push(id);
  g.inventory.add('forager_lamp', 1);
  g.saveSoon = true;
  g.msg('All stamps collected on ' + id + '! A Forager’s lamp is in your Bag.', 'level');
  return true;
}

export function selectCase(g, id) {
  const book = passport(g);
  const story = RAIL_CASES.find(s => s.id === id);
  if (id && (!story || book.solved.includes(id) || !story.stops.every(s => g.world.station(s.id)?.codes?.length))) return false;
  if (story) book.pages[id] ??= { step: 0, located: false };
  book.active = id || '';
  g.saveSoon = true;
  return true;
}

export function currentCase(g) {
  const id = g.passport?.active;
  if (!id) return null;
  const story = RAIL_CASES.find(s => s.id === id);
  const page = g.passport.pages[id];
  if (!story || !page) return null;
  const stop = story.stops[page.step];
  return { story, page, stop, station: stop && g.world.station(stop.id) };
}

export function nameStop(g, id, step, guess) {
  const c = currentCase(g);
  if (c?.story.id !== id || !c.stop || c.page.step !== step || c.page.located || c.stop.id !== guess) return false;
  c.page.located = true;
  g.saveSoon = true;
  return true;
}

// A stamp from a previous visit counts towards the line, but the player
// needs to return in person to pick up this particular piece of evidence.
export function atStop(g, station) {
  const p = g.player;
  if (!station || !p.alive || g.pvpScene || g.arenaDuel || g.waves?.active) return false;
  const zone = g.world.zoneAt(p.x, p.y);
  return !zone?.instance && (zone?.stationId === station.id ||
    Math.max(Math.abs(p.x - station.x), Math.abs(p.y - station.y)) <= 2);
}

export function inspectStop(g, id, step) {
  const c = currentCase(g);
  if (c?.story.id !== id || c.page.step !== step || !c.page.located || !atStop(g, c.station)) return false;
  c.page.step++;
  c.page.located = false;
  g.stationsFound.add(c.station.id);
  g.saveSoon = true;
  g.checkAchievements?.();
  return true;
}

export function solveCase(g, id, choice) {
  const c = currentCase(g);
  if (c?.story.id !== id || c.stop || c.story.answer !== choice) return false;
  const book = g.passport;
  book.active = '';
  book.solved.push(id);
  delete book.pages[id];
  book.cover ||= id;
  g.saveSoon = true;
  g.inventory.add('coins', CASE_COINS);
  g.msg(c.story.name + ' solved! You earned ' + CASE_COINS + ' coins and a new passport cover.', 'level');
  return true;
}
