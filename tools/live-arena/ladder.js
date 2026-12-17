// The ranked ladder's bookkeeping, kept apart from the Durable Object so
// the tests can run it on a Map. The Worker's Ladder object wraps one
// LadderBook around its synchronous SQLite key-value storage.
//
// Storage keys (one Ladder object holds every season):
//   r:<season>:<format>:<user>  a season record: rating, W/L/D, streaks,
//                               matches played, matches on Auto, last played
//   p:<user>                    the account: cosmetics earned, seasons
//                               played, seasons already rewarded, the last
//                               ten results
//   pair:<a>:<b>                when two accounts last met in rated play
//                               (the last day only), for farming damping
//   seen                        the last 500 match ids, so a report that is
//                               retried after a restart counts once
//
// Season changes need no timer. The first time an account is touched in a
// new season, every earlier season it played is settled: its best placed
// tier across the formats grants that tier's cosmetics. A new season's
// record starts from the last season's rating pulled halfway to 1000.
import {
  RANKED_FORMATS, START_RATING, RATING_FLOOR, PAIR_WINDOW_MS, PLACEMENT_MATCHES, AUTO_MAJORITY,
  seasonOf, seasonEnd, seasonLabel, softReset, tierOf, cosmeticsForTier, grantCosmetics, rateMatch, isSeasonId, TIERS,
} from '../../src/arena/liveRanked.js';

const SIZE = { '1v1': 2, '2v2': 4, ffa4: 4 };
const USER = /^[a-z0-9_]{3,20}$/;
const RECENT = 10, SEEN = 500;
const rk = (season, format, user) => 'r:' + season + ':' + format + ':' + user;
const pk = user => 'p:' + user;
const pairKey = (a, b) => 'pair:' + [a, b].sort().join(':');

export function memoryKv() {
  const map = new Map();
  return {
    get: k => map.has(k) ? structuredClone(map.get(k)) : undefined,
    put: (k, v) => { map.set(k, structuredClone(v)); },
    delete: k => map.delete(k),
    *list(prefix) { for (const [k, v] of [...map].sort(([a], [b]) => a < b ? -1 : 1)) if (k.startsWith(prefix)) yield [k, structuredClone(v)]; },
    map,
  };
}

export class LadderBook {
  constructor(kv) {
    this.kv = kv;
    this.boards = new Map();   // season:format -> sorted entries, dropped on every report
  }

  profile(user) {
    return this.kv.get(pk(user)) || { user, cosmetics: [], seasons: [], rewarded: [], last: {}, recent: [] };
  }

  /** Settle every finished season the account played: award cosmetics for
   *  its best placed tier. Saves and returns the profile. */
  settle(user, now) {
    const prof = this.profile(user), current = seasonOf(now);
    let changed = false;
    for (const season of prof.seasons) {
      if (season >= current || prof.rewarded.includes(season)) continue;
      let best = -1;
      for (const format of RANKED_FORMATS) {
        const rec = this.kv.get(rk(season, format, user));
        const tier = rec && tierOf(rec.rating, rec.played);
        if (tier) best = Math.max(best, TIERS.indexOf(tier));
      }
      if (best >= 0) prof.cosmetics = grantCosmetics(prof.cosmetics, cosmeticsForTier(TIERS[best].id), season);
      prof.rewarded.push(season);
      changed = true;
    }
    if (changed) this.kv.put(pk(user), prof);
    return prof;
  }

  /** A season record, or a fresh one seeded from the last season played. */
  record(user, format, season, prof = this.profile(user)) {
    const saved = this.kv.get(rk(season, format, user));
    if (saved) return saved;
    const before = prof.last?.[format];
    const prior = before && before < season ? this.kv.get(rk(before, format, user)) : null;
    const rating = prior ? softReset(prior.rating) : START_RATING;
    return { user, rating, peak: rating, w: 0, l: 0, d: 0, streak: 0, best: 0, played: 0, autoGames: 0, last: 0 };
  }

  ratingFor(user, format, now) {
    if (!USER.test(user) || !RANKED_FORMATS.includes(format)) return START_RATING;
    return this.record(user, format, seasonOf(now)).rating;
  }

  // How many rated matches two accounts played together in the last day.
  meetings(a, b, now) {
    return (this.kv.get(pairKey(a, b)) || []).filter(t => now - t < PAIR_WINDOW_MS).length;
  }

  /**
   * Rate a finished match the live server simulated. Only the Worker's
   * LiveDuel objects call this, never a browser.
   * match: { id, format, durationMs, seats: [{ user, team, auto, quit }], places: { team: place } }
   */
  report(match, now) {
    const { id, format, seats, places } = match || {};
    if (typeof id !== 'string' || !RANKED_FORMATS.includes(format) || !Array.isArray(seats) || seats.length !== SIZE[format]) {
      return { rated: false, reason: 'invalid' };
    }
    const users = seats.map(s => s?.user);
    if (!users.every(u => typeof u === 'string' && USER.test(u)) || new Set(users).size !== users.length) {
      return { rated: false, reason: 'invalid' };
    }
    const seen = this.kv.get('seen') || [];
    if (seen.includes(id)) return { rated: false, reason: 'duplicate' };
    seen.push(id);
    this.kv.put('seen', seen.slice(-SEEN));
    const season = seasonOf(now);
    const profiles = users.map(u => this.settle(u, now));
    const records = users.map((u, i) => this.record(u, format, season, profiles[i]));
    const input = seats.map((s, i) => ({
      team: s.team, rating: records[i].rating, played: records[i].played, auto: !!s.auto, quit: !!s.quit,
      repeats: Math.max(0, ...seats.filter(o => o.team !== s.team).map(o => this.meetings(s.user, o.user, now))),
    }));
    const result = rateMatch({ seats: input, places: places || {}, durationMs: Number(match.durationMs) || 0 });
    if (!result) return { rated: false, reason: 'not_counted' };
    const out = [];
    seats.forEach((s, i) => {
      const { delta, outcome } = result[i];
      const rec = records[i], prof = profiles[i];
      if (outcome === 'void') { out.push({ user: s.user, delta: 0, rating: rec.rating, outcome }); return; }
      const before = rec.rating;
      rec.rating = Math.max(RATING_FLOOR, rec.rating + delta);
      rec.peak = Math.max(rec.peak, rec.rating);
      if (outcome === 'win') rec.w++;
      else if (outcome === 'loss') rec.l++;
      else rec.d++;
      rec.streak = outcome === 'win' ? rec.streak + 1 : 0;
      rec.best = Math.max(rec.best, rec.streak);
      rec.played++;
      if (s.auto) rec.autoGames++;
      rec.last = now;
      this.kv.put(rk(season, format, s.user), rec);
      prof.last = { ...prof.last, [format]: season };
      if (!prof.seasons.includes(season)) prof.seasons.push(season);
      const entry = { at: now, format, outcome, delta: rec.rating - before, rating: rec.rating, auto: !!s.auto };
      prof.recent = [entry, ...(prof.recent || [])].slice(0, RECENT);
      this.kv.put(pk(s.user), prof);
      out.push({ user: s.user, delta: entry.delta, rating: rec.rating, outcome });
    });
    // Remember who met whom, for the same-pair damping.
    for (const a of seats) for (const b of seats) {
      if (a.user >= b.user || a.team === b.team) continue;
      const key = pairKey(a.user, b.user);
      this.kv.put(key, [...(this.kv.get(key) || []).filter(t => now - t < PAIR_WINDOW_MS), now]);
    }
    this.boards.clear();
    return { rated: true, season, seats: out };
  }

  board(season, format) {
    const key = season + ':' + format;
    if (!this.boards.has(key)) {
      const rows = [...this.kv.list('r:' + season + ':' + format + ':')].map(([, rec]) => rec)
        .sort((a, b) => b.rating - a.rating || b.played - a.played || (a.user < b.user ? -1 : 1));
      this.boards.set(key, rows);
    }
    return this.boards.get(key);
  }

  static row(rec, rank) {
    const tier = tierOf(rec.rating, rec.played);
    return {
      rank, user: rec.user, rating: rec.rating, tier: tier?.id || null, w: rec.w, l: rec.l, d: rec.d,
      played: rec.played, streak: rec.streak, auto: rec.played > 0 && rec.autoGames / rec.played > AUTO_MAJORITY,
    };
  }

  top(format, season, n, now) {
    season = isSeasonId(season) ? season : seasonOf(now);
    if (!RANKED_FORMATS.includes(format)) format = '1v1';
    const size = Math.max(1, Math.min(100, Math.floor(Number(n) || 50)));
    return {
      season, label: seasonLabel(season), endsAt: seasonEnd(season), format,
      top: this.board(season, format).slice(0, size).map((rec, i) => LadderBook.row(rec, i + 1)),
    };
  }

  /** One account's standing in every format this season, its cosmetics and
   *  its last results. */
  standing(user, now) {
    const season = seasonOf(now);
    const prof = this.settle(user, now);
    const formats = {};
    for (const format of RANKED_FORMATS) {
      const rec = this.record(user, format, season, prof);
      const index = this.board(season, format).findIndex(r => r.user === user);
      formats[format] = { ...LadderBook.row(rec, index >= 0 ? index + 1 : null), placement: Math.min(rec.played, PLACEMENT_MATCHES), peak: rec.peak };
    }
    return { user, season, label: seasonLabel(season), endsAt: seasonEnd(season), formats, cosmetics: prof.cosmetics, recent: prof.recent || [] };
  }
}
