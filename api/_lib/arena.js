// Signed-in Arena modes include live matches, ranked ghosts and private friend matches.
//
// Entering the ghost ladder stores your fighter card, with your class, level and the
// few numbers a ghost needs (life, damage a second, max hit, swing time) plus
// what you wear, all worked out by the game (src/game/arena.js). Another
// player challenges that card: the server hands them a one-use duel ticket and
// the card, the fight runs in their game against an AI ghost built from it,
// and the result comes back with the ticket. Ratings are Elo (both sides
// move, the ghost's owner by half). A win pays coins and a piece of gear (the
// game picks one the winner can wear), for up to DAILY_PAID wins a day.
//
// Saves live on each player's device, so a determined player could fake a
// win; the one-use tickets, the daily pay cap and the rate limits keep that
// from being worth much.
//
// POST /api/arena with { action }:
//   enter      { card }      -> { rating, rec, paidLeft }      stores your card, joins the ladder
//   opponents                -> { rating, opponents: [card + rating] }
//   challenge  { opponent }  -> { duel, opponent: card, rating }
//   result     { duel, won } -> { won, rating, delta, rec, reward, capped, paidLeft }
//   ladder                   -> { top: [{ rank, user, rating, cls, lvl }], me }
//
// Live match connections use a separate one-use ticket.
//   liveTicket { cls, mode, code?, format? } -> { ticket }   signed-in game
//   liveRedeem { ticket } -> { user, cls, mode, code, format, ranked }   match server
//   liveLadder { format? } -> { configured, available, ...standing, board }   see liveLadder.js
//   islandTicket { name, cls, channel } -> { ticket }   opt-in overworld presence
//   islandRedeem { ticket } -> { id, name, cls, channel, expires }   island service
//
// Private matches have separate short-lived records and rate limits.
//   roomCreate { cls }      -> waiting room with invitation code
//   roomJoin   { code, cls } -> active match
//   roomRead   { code }     -> current state and lock flags
//   roomPlay   { code, round, choice: { move, step } } -> state after locking
//   roomLeave  { code }     -> cancellation or forfeit
import { randomBytes } from 'node:crypto';
import { duelRoom, ROOM_ACTIONS } from './duelRooms.js';
import { liveTicket, liveRedeem } from './liveTickets.js';
import { islandTicket, islandRedeem } from './islandTickets.js';
import { prepareTrade, settleTrade } from './characterTrades.js';
import { resolveTrade } from './resolveTrade.js';
import { projects } from './projects.js';
import { liveLadder } from './liveLadder.js';
import { HttpError, send, sendError, checkOrigin, readJson } from './http.js';
import { envDeps, ready, limit, requireUser, USERNAME_RE } from './accounts.js';

export const START_RATING = 1000;
export const K_FACTOR = 32;
export const MIN_RATING = 100;
export const DAILY_PAID = 10;          // paid wins a day (UTC)
export const DUEL_TTL = 30 * 60;       // a ticket lasts 30 minutes
export const MIN_DUEL_MS = 5000;       // a "win" sooner than this is not believable
const PICKS = 6;                       // opponents offered at a time

const k = {
  card: (u) => `awa:arena:card:${u}`,
  rec: (u) => `awa:arena:rec:${u}`,
  duel: (id) => `awa:arena:duel:${id}`,
  paid: (u, day) => `awa:arena:paid:${u}:${day}`,
  ladder: 'awa:arena:ladder',
};

const ID_RE = /^[a-z0-9_]{1,48}$/;
const STYLES = ['melee', 'ranged', 'magic', 'dance'];
const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo; };
const parse = (raw) => { try { return raw ? JSON.parse(raw) : null; } catch { return null; } };
const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);

/** A fighter card as sent by the game, checked and trimmed. */
export function cleanCard(c, user) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) throw new HttpError(400, 'No fighter card was sent.', 'bad_card');
  const cls = String(c.cls || '');
  if (!ID_RE.test(cls)) throw new HttpError(400, 'That class is not known.', 'bad_card');
  const gear = {};
  if (c.gear && typeof c.gear === 'object') {
    for (const [slot, id] of Object.entries(c.gear).slice(0, 16)) if (ID_RE.test(slot) && typeof id === 'string' && ID_RE.test(id)) gear[slot] = id;
  }
  return {
    user, cls, style: STYLES.includes(c.style) ? c.style : 'melee',
    lvl: Math.round(num(c.lvl, 1, 100000)), hp: Math.round(num(c.hp, 10, 1e9)),
    dps: Math.round(num(c.dps, 0.1, 1e9) * 10) / 10, hit: Math.round(num(c.hit, 1, 1e9)),
    spd: Math.round(num(c.spd, 0.3, 10) * 100) / 100, gear,
  };
}

/** What everyone may see of a card in the opponent list. */
const publicCard = (c) => ({ user: c.user, cls: c.cls, style: c.style, lvl: c.lvl, weapon: c.gear?.weapon || null });

async function readRec(deps, user) {
  return { w: 0, l: 0, streak: 0, best: 0, dw: 0, dl: 0, ...parse(await deps.store.get(k.rec(user))) };
}

async function paidToday(deps, user) {
  return Number(await deps.store.get(k.paid(user, dayOf(deps.now())))) || 0;
}

/** Elo: the rating change for the challenger, given the result. */
export function eloDelta(mine, theirs, won) {
  const expected = 1 / (1 + 10 ** ((theirs - mine) / 400));
  return Math.round(K_FACTOR * ((won ? 1 : 0) - expected));
}

/** A win's coins: more for a stronger ghost and for beating a higher rating. */
export function winCoins(oppLevel, mine, theirs) {
  const edge = Math.min(2, Math.max(0.5, 1 + (theirs - mine) / 400));
  return Math.round((150 + 15 * Math.min(Number(oppLevel) || 1, 2000)) * edge);
}

async function enter(deps, user, raw) {
  const card = { ...cleanCard(raw, user), at: deps.now() };
  await deps.store.set(k.card(user), JSON.stringify(card));
  let rating = await deps.store.zscore(k.ladder, user);
  if (rating == null) { rating = START_RATING; await deps.store.zadd(k.ladder, rating, user); }
  return { rating: Math.round(rating), rec: await readRec(deps, user), paidLeft: Math.max(0, DAILY_PAID - await paidToday(deps, user)) };
}

async function opponents(deps, user) {
  const mine = await deps.store.zscore(k.ladder, user);
  if (mine == null) throw new HttpError(409, 'Enter the Arena first.', 'not_entered');
  // Closest ratings first, widening until there are enough to choose from.
  const seen = new Set([user]), pool = [];
  const take = (ids) => { for (const id of ids) if (!seen.has(id)) { seen.add(id); pool.push(id); } };
  for (const span of [150, 400, 1200]) {
    take(await deps.store.zrangeByScore(k.ladder, mine - span, mine + span, 60));
    if (pool.length >= PICKS) break;
  }
  if (pool.length < PICKS) take((await deps.store.zrevrange(k.ladder, 0, 59)).map((e) => e.member));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const pick = pool.slice(0, PICKS);
  const [cards, scores] = await Promise.all([
    deps.store.mget(pick.map(k.card)),
    Promise.all(pick.map((id) => deps.store.zscore(k.ladder, id))),
  ]);
  const list = pick.map((id, i) => {
    const c = parse(cards[i]);
    return c ? { ...publicCard(c), rating: Math.round(scores[i] ?? START_RATING) } : null;
  }).filter(Boolean).sort((a, b) => b.rating - a.rating);
  return { rating: Math.round(mine), opponents: list };
}

async function challenge(deps, user, opponent) {
  const opp = String(opponent || '').trim().toLowerCase();
  if (!USERNAME_RE.test(opp) || opp === user) throw new HttpError(400, 'Pick someone else to duel.', 'bad_opponent');
  const [mine, theirs, raw] = await Promise.all([
    deps.store.zscore(k.ladder, user), deps.store.zscore(k.ladder, opp), deps.store.get(k.card(opp)),
  ]);
  if (mine == null) throw new HttpError(409, 'Enter the Arena first.', 'not_entered');
  const card = parse(raw);
  if (!card) throw new HttpError(404, 'That fighter has left the Arena.', 'no_opponent');
  const id = randomBytes(12).toString('base64url');
  await deps.store.setEx(k.duel(id), JSON.stringify({ u: user, o: opp, at: deps.now(), lvl: card.lvl }), DUEL_TTL);
  return { duel: id, opponent: card, rating: Math.round(theirs ?? START_RATING) };
}

async function result(deps, user, body) {
  const id = String(body.duel || '');
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(id)) throw new HttpError(400, 'That is not a duel ticket.', 'bad_duel');
  // One result per ticket: read and deleted in one step, so a repeat can't pay twice.
  const duel = parse(await deps.store.take(k.duel(id)));
  if (!duel || duel.u !== user) throw new HttpError(404, 'That duel has ended or expired.', 'no_duel');
  const won = body.won === true && deps.now() - duel.at >= MIN_DUEL_MS;
  const [m, t] = await Promise.all([deps.store.zscore(k.ladder, user), deps.store.zscore(k.ladder, duel.o)]);
  const mine = m ?? START_RATING, theirs = t ?? START_RATING;
  const delta = eloDelta(mine, theirs, won);
  const nextMine = Math.max(MIN_RATING, mine + delta), nextTheirs = Math.max(MIN_RATING, theirs - Math.round(delta / 2));
  const [rec, theirRec] = await Promise.all([readRec(deps, user), readRec(deps, duel.o)]);
  if (won) { rec.w++; rec.streak++; rec.best = Math.max(rec.best, rec.streak); theirRec.dl++; }
  else { rec.l++; rec.streak = 0; theirRec.dw++; }
  await Promise.all([
    deps.store.zadd(k.ladder, nextMine, user), deps.store.zadd(k.ladder, nextTheirs, duel.o),
    deps.store.set(k.rec(user), JSON.stringify(rec)), deps.store.set(k.rec(duel.o), JSON.stringify(theirRec)),
  ]);
  let reward = null, capped = false, paid = await paidToday(deps, user);
  if (won) {
    paid = await deps.store.incr(k.paid(user, dayOf(deps.now())), 2 * 86400);
    if (paid <= DAILY_PAID) reward = { coins: winCoins(duel.lvl, mine, theirs), gear: true, level: Number(duel.lvl) || 1 };
    else capped = true;
  }
  return { won, opponent: duel.o, rating: Math.round(nextMine), delta: Math.round(nextMine - mine), rec, reward, capped, paidLeft: Math.max(0, DAILY_PAID - paid) };
}

async function ladder(deps, user) {
  const top = await deps.store.zrevrange(k.ladder, 0, 19);
  const [cards, rank, mine] = await Promise.all([
    deps.store.mget(top.map((e) => k.card(e.member))), deps.store.zrevrank(k.ladder, user), deps.store.zscore(k.ladder, user),
  ]);
  return {
    top: top.map((e, i) => { const c = parse(cards[i]); return { rank: i + 1, user: e.member, rating: Math.round(e.score), cls: c?.cls || null, lvl: c?.lvl || null }; }),
    me: rank == null ? null : { rank: rank + 1, rating: Math.round(mine) },
  };
}

export function makeArenaHandler(getDeps = envDeps) {
  return async function handler(req, res) {
    try {
      if (req.method !== 'POST') throw new HttpError(405, 'Use POST.', 'method');
      checkOrigin(req);
      const deps = getDeps();
      ready(deps);
      const body = await readJson(req, 16 * 1024);
      if (body.action === 'liveRedeem' || body.action === 'islandRedeem' || body.action === 'settleTrade') {
        // Only the match server should exchange a ticket. Browser requests
        // and requests carrying account credentials cannot consume one.
        if (req.headers?.origin || req.headers?.['sec-fetch-site'] || req.headers?.authorization) {
          throw new HttpError(403, 'Connect through the live match server.', 'server_only');
        }
        if (body.action === 'settleTrade') return send(res, 200, await settleTrade(deps, body));
        const redeem = body.action === 'islandRedeem' ? islandRedeem : liveRedeem;
        return send(res, 200, await redeem(deps, body.ticket));
      }
      const account = await requireUser(req, deps);
      if (body.action === 'projects') {
        await limit(deps, 'exchangeUser', account.username);
        return send(res, 200, await projects(deps, account, body));
      }
      if (body.action === 'market') {
        await limit(deps, 'marketUser', account.username);
        const { market } = await import('./market.js');
        return send(res, 200, await market(deps, account, body));
      }
      if (body.action === 'prepareTrade' || body.action === 'resolveTrade') {
        await limit(deps, 'exchangeUser', account.username);
        const action = body.action === 'prepareTrade' ? prepareTrade : resolveTrade;
        return send(res, 200, await action(deps, account, body));
      }
      if (body.action === 'islandTicket') return send(res, 200, await islandTicket(deps, account, body));
      const user = account.username;
      if (body.action === 'liveTicket') return send(res, 200, await liveTicket(deps, user, body));
      if (ROOM_ACTIONS.has(body.action)) return send(res, 200, await duelRoom(deps, user, body));
      await limit(deps, 'arenaUser', user);
      switch (body.action) {
        case 'enter': return send(res, 200, await enter(deps, user, body.card));
        case 'opponents': return send(res, 200, await opponents(deps, user));
        case 'challenge':
          await limit(deps, 'arenaChallenge', user);
          return send(res, 200, await challenge(deps, user, body.opponent));
        case 'result': return send(res, 200, await result(deps, user, body));
        case 'ladder': return send(res, 200, await ladder(deps, user));
        case 'liveLadder': return send(res, 200, await liveLadder(deps, user, body));
        default: throw new HttpError(400, 'Unknown action.', 'bad_action');
      }
    } catch (err) { sendError(res, err); }
  };
}
