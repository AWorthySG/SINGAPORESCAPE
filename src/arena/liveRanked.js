// Ranked live PvP: the rules every side agrees on. The live Worker
// (tools/live-arena) uses them to rate finished matches and to pair players
// of similar rating; the lobby's ladder panel (src/ui/liveLadder.js) uses
// them to name tiers and count down the season. Pure functions only: no
// storage, no clock of their own, no DOM.
//
// Results are decided only on the server. The Worker reports each match it
// simulated straight to its Ladder object; nothing a browser sends can
// change a rating.

export const RANKED_FORMATS = ['1v1', '2v2', 'ffa4'];
export const START_RATING = 1000;
export const RATING_FLOOR = 100;
// Matches before a player has a tier for the season (and earns its reward).
export const PLACEMENT_MATCHES = 5;
// A match must run at least this long after the countdown to count. Below
// it, only a player who forfeited or disconnected is rated (as a loss), and
// nobody gains rating, so two accounts can't trade quick wins.
export const MIN_RATED_MS = 60_000;
// Auto combat is allowed in ranked play. A fighter who spent at least half
// the match on Auto moves by this share of the usual change, up or down, and
// the ladder marks players who play mostly on Auto.
export const AUTO_WEIGHT = 0.75;
export const AUTO_MAJORITY = 0.5;
// The first matches of a season move further, so new players find their level.
export const K_PROVISIONAL = 48;
export const K_SETTLED = 32;
export const PROVISIONAL_MATCHES = 10;
// Same-pair farming: rated matches between the same two accounts in a day.
// The first three count fully, then the change halves, quarters and stops.
export const PAIR_WINDOW_MS = 24 * 3600_000;
const PAIR_DAMPING = [1, 1, 1, 0.5, 0.25];
// At a new season every rating moves halfway back to 1000.
export const SOFT_RESET = 0.5;

// ---- Seasons: one per calendar month, in UTC. The id is 'YYYY-MM'. ----

const pad = n => String(n).padStart(2, '0');
export function seasonOf(ms) {
  const d = new Date(ms);
  return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1);
}
export const isSeasonId = id => typeof id === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(id);
export function seasonStart(id) {
  const [y, m] = id.split('-').map(Number);
  return Date.UTC(y, m - 1, 1);
}
export function seasonEnd(id) {
  const [y, m] = id.split('-').map(Number);
  return Date.UTC(y, m, 1);
}
export const nextSeason = id => seasonOf(seasonEnd(id));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function seasonLabel(id) {
  const [y, m] = id.split('-').map(Number);
  return MONTHS[m - 1] + ' ' + y;
}
export const softReset = rating => Math.round(START_RATING + (rating - START_RATING) * SOFT_RESET);

// ---- Tiers and their cosmetic rewards (never stats). ----

export const TIERS = [
  { id: 'bronze', name: 'Bronze', min: 0, title: 'Kopi Scrapper', badge: 'Kopi cup' },
  { id: 'silver', name: 'Silver', min: 1100, title: 'Hawker Hero', badge: 'Silver tingkat' },
  { id: 'gold', name: 'Gold', min: 1250, title: 'Void Deck Victor', badge: 'Gold ang pow', frame: 'Gold shophouse frame' },
  { id: 'jade', name: 'Jade', min: 1400, title: 'Jade Lion', badge: 'Jade lion head', frame: 'Jade peranakan frame' },
  { id: 'merlion', name: 'Merlion', min: 1600, title: 'Merlion Legend', badge: 'Merlion crest', frame: 'Merlion fountain frame' },
];

/** The tier for a rating, or null before the placement matches are done. */
export function tierOf(rating, played = PLACEMENT_MATCHES) {
  if (played < PLACEMENT_MATCHES) return null;
  let tier = TIERS[0];
  for (const t of TIERS) if (rating >= t.min) tier = t;
  return tier;
}

/** The cosmetics one season-end tier grants: a title, a name-pill badge and,
 *  from Gold up, a portrait frame. */
export function cosmeticsForTier(tierId) {
  const t = TIERS.find(x => x.id === tierId);
  if (!t) return [];
  const out = [
    { id: 'title-' + t.id, kind: 'title', tier: t.id, name: t.title },
    { id: 'badge-' + t.id, kind: 'badge', tier: t.id, name: t.badge },
  ];
  if (t.frame) out.push({ id: 'frame-' + t.id, kind: 'frame', tier: t.id, name: t.frame });
  return out;
}

/** A cosmetic's display details from its id ('title-gold' …), or null. */
export function describeCosmetic(id) {
  const [kind, tier] = String(id || '').split('-');
  return cosmeticsForTier(tier).find(c => c.kind === kind) || null;
}

/** Add a season's grants to an owned list; an item already owned just
 *  remembers the extra season. Returns a new list. */
export function grantCosmetics(owned, items, season) {
  const list = (owned || []).map(c => ({ ...c, seasons: [...(c.seasons || [])] }));
  for (const item of items) {
    const have = list.find(c => c.id === item.id);
    if (have) { if (!have.seasons.includes(season)) have.seasons.push(season); }
    else list.push({ ...item, seasons: [season] });
  }
  return list;
}

// ---- Rating maths. ----

export const expectedScore = (mine, theirs) => 1 / (1 + 10 ** ((theirs - mine) / 400));
export const kFactor = played => played < PROVISIONAL_MATCHES ? K_PROVISIONAL : K_SETTLED;
export const pairDamping = repeats => repeats < PAIR_DAMPING.length ? PAIR_DAMPING[Math.max(0, repeats)] : 0;

/**
 * Team places from a finished live match state: 0 is first, and teams the
 * live rules can't separate share a place. A match that ended with every
 * player gone has no standings, so every team shares first.
 * Returns { [team]: place }.
 */
export function teamPlaces(state) {
  const teams = [...new Set(state.fighters.map(f => f.team))];
  const places = Object.fromEntries(teams.map(t => [t, 0]));
  const list = state.standings;
  if (!Array.isArray(list) || !list.length) return places;
  const same = (a, b) => a.up === b.up && a.lasted === b.lasted && a.score === b.score
    && (state.mode === '2v2' || a.points === b.points);
  for (const entry of list) places[entry.team] = list.findIndex(other => same(other, entry));
  return places;
}

/**
 * Rate one finished match. Ratings are Elo with team averages: in 1v1 this
 * is plain Elo, in 2v2 each player moves with their team's average against
 * the other team's, and in free-for-all each player plays a pairwise Elo
 * game against every rival (scaled by 1/(rivals)) from the final placings.
 *
 * seats: [{ team, rating, played, auto, quit, repeats }]
 *   auto:    spent at least half the match on Auto
 *   quit:    forfeited or disconnected: always a loss, placed below everyone
 *   repeats: most rated matches against any rival here in the last day
 * places: { [team]: place } from teamPlaces()
 * Returns null when the match doesn't count, else one { delta, outcome }
 * per seat, outcome 'win' | 'loss' | 'draw' | 'void' (no change at all).
 */
export function rateMatch({ seats, places, durationMs }) {
  if (!seats.length || seats.every(s => s.quit)) return null;
  const short = durationMs < MIN_RATED_MS;
  if (short && !seats.some(s => s.quit)) return null;
  const teams = [...new Set(seats.map(s => s.team))];
  if (teams.length < 2) return null;
  const avg = Object.fromEntries(teams.map(t => {
    const members = seats.filter(s => s.team === t);
    return [t, members.reduce((sum, s) => sum + s.rating, 0) / members.length];
  }));
  const allEqual = teams.every(t => places[t] === places[teams[0]]);
  return seats.map(s => {
    const mine = s.quit ? teams.length : places[s.team];
    const rivals = teams.filter(t => t !== s.team);
    let sum = 0;
    for (const t of rivals) {
      const score = mine < places[t] ? 1 : mine === places[t] ? 0.5 : 0;
      sum += score - expectedScore(avg[s.team], avg[t]);
    }
    let delta = kFactor(s.played) * sum / rivals.length;
    if (s.auto) delta *= AUTO_WEIGHT;
    delta *= pairDamping(s.repeats || 0);
    const outcome = s.quit ? 'loss'
      : allEqual || (mine === 0 && teams.some(t => t !== s.team && places[t] === 0)) ? 'draw'
        : mine === 0 ? 'win' : 'loss';
    delta = Math.round(delta) || 0;   // never -0
    if (short) return s.quit ? { delta: Math.min(0, delta), outcome: 'loss' } : { delta: 0, outcome: 'void' };
    return { delta, outcome };
  });
}

// ---- Matchmaking. ----

/** How far apart (in rating) a Quick match may pair, by how long the room
 *  has waited: ±100, then ±200, ±400 and anyone after 45 seconds. */
export function ratingBand(waitMs) {
  if (waitMs < 15_000) return 100;
  if (waitMs < 30_000) return 200;
  if (waitMs < 45_000) return 400;
  return Infinity;
}

const present = room => room.users.filter(Boolean);
export const roomRating = room => {
  const users = present(room);
  return users.length ? users.reduce((sum, u) => sum + (u.rating ?? START_RATING), 0) / users.length : START_RATING;
};

/** The open room whose players are closest to `rating` within its band, or
 *  null. An unranked queue pairs anyone (`ranked` false). */
export function pickRoom(rooms, rating, now, ranked = true) {
  let best = null, gap = Infinity;
  for (const room of rooms) {
    if (room.expires <= now || !room.users.some(u => !u)) continue;
    const diff = Math.abs(rating - roomRating(room));
    if (ranked && diff > ratingBand(now - room.created)) continue;
    if (diff < gap) { best = room; gap = diff; }
  }
  return best;
}

/** Two waiting rooms whose bands have widened enough to meet, and whose
 *  players fit in one room: returns the younger room, whose players are
 *  sent back to the queue to join the older one; otherwise null. */
export function roomToMerge(rooms, now) {
  const open = rooms.filter(r => r.expires > now && present(r).length).sort((a, b) => a.created - b.created);
  for (let i = 0; i < open.length; i++) {
    for (let j = i + 1; j < open.length; j++) {
      const a = open[i], b = open[j];
      if (present(a).length + present(b).length > a.users.length) continue;
      if (Math.abs(roomRating(a) - roomRating(b)) <= ratingBand(now - a.created)) return b;
    }
  }
  return null;
}

// ---- The player's choice of Ranked or Unranked Quick match (per device). ----

export const RANKED_CHOICE_KEY = 'ss-live-ranked';
const local = () => { try { return globalThis.localStorage || null; } catch { return null; } };
export function readRankedChoice(storage = local()) {
  try { return storage?.getItem(RANKED_CHOICE_KEY) !== '0'; } catch { return true; }
}
export function saveRankedChoice(on, storage = local()) {
  try { storage?.setItem(RANKED_CHOICE_KEY, on ? '1' : '0'); } catch { /* private mode */ }
  return !!on;
}
