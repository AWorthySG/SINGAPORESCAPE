// The game signs the player in. Only a single-use, 45-second Arena ticket
// crosses to this Worker. Never log it or include it in a URL.
//
// Protocol awa-v3: the battleground map with '1v1', '2v2' and 'ffa4'
// (four-player free-for-all) matches, pickups, the closing ring and the
// hawker centre objective. GET /v3/version lets the site detect this
// version; a site that finds an older Worker falls back to awa-v2.
// A client may send { type: 'look', look } (at most 256 characters, like
// every message): a cosmetic look from the player's RPG character, cleaned
// by sanitiseLook and shown as fighter.look in frames. It never changes a
// number in the fight, and a Worker without this code simply ignores it.
//
// Ranked play: Quick match has a ranked and an unranked queue per format.
// The ranked queue pairs players of similar rating. A LiveDuel that ends a
// rated match reports it straight to the Ladder object (src/arena/
// liveRanked.js has the rules, ./ladder.js the bookkeeping). Browsers never
// report results. GET /ladder/top is public; GET /ladder/me answers only
// the site's API, which proves itself with the LADDER_SECRET header.
import { DurableObject } from 'cloudflare:workers';
import { createLiveMatch, advanceLiveMatch, forfeitLiveFighter } from '../../src/arena/liveCombat.js';
import { idleInput as idle, readLiveInput } from '../../src/arena/liveInput.js';
import { FORMAT_SIZE, LIVE_FORMATS } from '../../src/arena/liveProtocol.js';
import { sanitiseLook } from '../../src/arena/liveLook.js';
import { AUTO_MAJORITY, START_RATING, pickRoom, roomToMerge, teamPlaces } from '../../src/arena/liveRanked.js';
import { LadderBook } from './ladder.js';

const SITE = 'https://adventure.a-worthy.com';
const ORIGINS = new Set([SITE, 'https://singaporescape-hlj6.vercel.app', 'https://aworthysg.github.io',
  'https://singaporescape-hlj6-aworthy.vercel.app', 'https://singaporescape-hlj6-git-main-aworthy.vercel.app']);
const INVITE = 180_000, GRACE = 12_000, KEEP_RESULT = 90_000;
const protocol = 'awa-v3';
const MAP = 'battleground';
const refresh = 'Live PvP has changed. Refresh the game and start a new match.';
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function makeCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), n => alphabet[n % 32]).join('');
}
const sizeOf = format => FORMAT_SIZE[format] || 2;
// Send only public poses, effects in flight and completed events. In
// particular, never leak buffered commands to an opponent before a cast.
function snapshot(state, now) {
  return JSON.stringify({ type: 'frame', now, state }, (key, value) =>
    key === 'queued' || key === 'effect' ? undefined : value);
}
function upgrade(socket, version = protocol) {
  return new Response(null, { status: 101, webSocket: socket, headers: { 'Sec-WebSocket-Protocol': version } });
}
function refused(error, version = protocol) {
  const [client, server] = Object.values(new WebSocketPair());
  server.accept();
  server.send(JSON.stringify({ type: 'error', error }));
  server.close(4001, 'Arena unavailable');
  return upgrade(client, version);
}
function json(origin, body, status = 200) {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return new Response(JSON.stringify(body), { status, headers });
}
const version = origin => json(origin, { protocol: 3, formats: LIVE_FORMATS, maps: [MAP], ladder: true });
const location = { locationHint: 'apac' };
// The unranked queues keep their old names, so a rollout leaves them alone.
const queue = (env, format, ranked) => env.QUEUE.getByName('sg-' + protocol + '-' + format + (ranked ? '-ranked' : ''), location);
// One Ladder object holds every season and every format.
const ladder = env => env.LADDER?.getByName('sg-ladder', location) || null;
const USER = /^[a-z0-9_]{3,20}$/;
// Compare the API's key without leaking how much of it matched.
function sameKey(given, wanted) {
  if (typeof given !== 'string' || typeof wanted !== 'string' || wanted.length < 16) return false;
  let diff = given.length ^ wanted.length;
  for (let i = 0; i < wanted.length; i++) diff |= (given.charCodeAt(i) || 0) ^ wanted.charCodeAt(i);
  return diff === 0;
}
async function ladderRoute(request, env, path, origin) {
  const stub = ladder(env);
  if (!stub) return json(origin, { error: 'The ranked ladder is not set up yet.' }, 503);
  const query = new URL(request.url).searchParams;
  const format = LIVE_FORMATS.includes(query.get('format')) ? query.get('format') : '1v1';
  if (path === '/ladder/top') return json(origin, await stub.top(format, query.get('season'), query.get('n')));
  // Your own standing: only the site's API, which has checked the account.
  if (!sameKey(request.headers.get('X-Ladder-Key'), env.LADDER_SECRET)) return json(origin, { error: 'Not allowed.' }, 403);
  const user = query.get('user');
  if (!USER.test(user || '')) return json(origin, { error: 'Unknown player.' }, 400);
  const [standing, board] = await Promise.all([stub.standing(user), stub.top(format, null, 50)]);
  return json(origin, { ...standing, board });
}

// Matchmaking only, one object per queue (format, ranked or not).
// Synchronous storage keeps claiming a seat and updating the waiting rooms
// atomic. Each fight has its own object. A newcomer joins the open room
// whose players' average rating is closest, within a band that widens the
// longer that room has waited (±100, ±200, ±400, then anyone after 45 s);
// the unranked queue pairs anyone. Every 5 s an alarm looks for two waiting
// rooms whose bands now meet and sends the younger room's players back to
// the queue (a 'requeue' message), where they join the older room.
export class Matchmaker extends DurableObject {
  rooms(now = Date.now()) {
    return (this.ctx.storage.kv.get('rooms') || []).filter(r => r.expires > now);
  }
  save(rooms) {
    if (rooms.length) this.ctx.storage.kv.put('rooms', rooms);
    else this.ctx.storage.kv.delete('rooms');
  }
  allocate(user, cls, format, rating = START_RATING, ranked = false) {
    const now = Date.now(), rooms = this.rooms(now), size = sizeOf(format);
    for (const room of rooms) {
      const mine = room.users.findIndex(u => u?.user === user);
      if (mine >= 0) return { code: room.code, expires: room.expires, seat: mine };
    }
    const room = pickRoom(rooms, rating, now, ranked);
    if (room) {
      const seat = room.users.findIndex(u => !u);
      room.users[seat] = { user, cls, rating };
      this.save(room.users.every(Boolean) ? rooms.filter(r => r !== room) : rooms);
      return { code: room.code, expires: room.expires, seat };
    }
    const entry = { code: makeCode(), expires: now + INVITE, created: now,
      users: Array.from({ length: size }, (_, i) => i ? null : { user, cls, rating }) };
    rooms.push(entry);
    this.save(rooms);
    this.ctx.waitUntil(this.ctx.storage.setAlarm(ranked ? now + 5000 : entry.expires));
    return { code: entry.code, expires: entry.expires, seat: 0 };
  }
  release(code, seat) {
    const rooms = this.rooms(), room = rooms.find(r => r.code === code);
    if (!room) return;
    room.users[seat] = null;
    this.save(room.users.some(Boolean) ? rooms : rooms.filter(r => r !== room));
  }
  forget(code) {
    this.save(this.rooms().filter(r => r.code !== code));
  }
  async alarm() {
    const now = Date.now();
    let rooms = this.rooms(now);
    const younger = roomToMerge(rooms, now);
    if (younger) {
      rooms = rooms.filter(r => r !== younger);
      this.save(rooms);
      try { await this.env.DUELS.getByName(protocol + '-' + younger.code, location).requeue(); } catch { /* it expires */ }
    } else this.save(rooms);
    if (rooms.length) await this.ctx.storage.setAlarm(Math.min(now + 5000, ...rooms.map(r => r.expires)));
  }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const origin = request.headers.get('Origin');
    if (path === '/v3/version') return version(origin);
    if ((path === '/ladder/top' || path === '/ladder/me') && request.method === 'GET') return ladderRoute(request, env, path, origin);
    if (path !== '/v3' && path !== '/v2' && path !== '/v1') return new Response('Not found', { status: 404 });
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket' || !ORIGINS.has(origin)) {
      return new Response('Open Live PvP in the Arena.', { status: 403 });
    }
    const [offered, ticket] = (request.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(s => s.trim());
    // A cached older page. Tell it to refresh instead of failing silently.
    if ((path === '/v1' && offered === 'awa-v1') || (path === '/v2' && offered === 'awa-v2')) return refused(refresh, offered);
    if (path !== '/v3' || offered !== protocol || !/^[a-f0-9]{64}$/.test(ticket)) return new Response(null, { status: 401 });
    const response = await fetch(SITE + '/api/arena', {
      method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'liveRedeem', ticket }),
    });
    if (!response.ok) return refused('Your Arena pass expired. Please connect again.');
    const redeemed = await response.json();
    const { user, cls, mode, code } = redeemed;
    // Tickets from a site older than v3 carry no format: a classic 1v1.
    const format = LIVE_FORMATS.includes(redeemed.format) ? redeemed.format : '1v1';
    // Ranked needs the Ladder object; without it every match is unranked.
    const ranked = redeemed.ranked === true && !!ladder(env);
    let rating = START_RATING;
    if (ranked && mode === 'quick') {
      try { rating = await ladder(env).ratingFor(user, format); } catch { /* match at 1000 */ }
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      const slot = mode === 'quick' ? await queue(env, format, ranked).allocate(user, cls, format, rating, ranked) : { code: code || makeCode() };
      const stub = env.DUELS.getByName(protocol + '-' + slot.code, location);
      // Only this outer Worker can reach the room. Start with fresh headers
      // so no browser can supply its own seat, class or account identity.
      const result = await stub.fetch('https://room.invalid/socket', { headers: {
        Upgrade: 'websocket', 'Sec-WebSocket-Protocol': protocol,
        'X-Seat': JSON.stringify({ user, cls, mode, format, ranked, ...slot }),
      } });
      if (result.status === 101) return result;
      if (result.status !== 409) return refused(await result.text());
      // A cancelled queue entry or a random code collision. Reallocate
      // without ever letting a stranger replace an occupied seat.
    }
    return refused('Matchmaking is busy. Please try again.');
  },
};

export class LiveDuel extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.room = ctx.storage.kv.get('room');
    const size = this.room?.users?.length || 2;
    this.inputs = Array.from({ length: size }, idle);
    this.links = new Array(size).fill(null);
    this.timer = null;
    this.savedAt = Date.now();
    // Hibernated sockets of an older protocol may be restored once during
    // the rollout. Let their existing alarm expire the room without replay.
    if (this.room && this.room.protocol !== protocol) {
      for (const socket of ctx.getWebSockets()) {
        if (socket.readyState !== 1) continue;
        socket.send(JSON.stringify({ type: 'error', error: refresh }));
        socket.close(4001, 'Update available');
      }
      return;
    }
    for (const socket of ctx.getWebSockets()) {
      const seat = socket.deserializeAttachment();
      if (socket.readyState === 1) this.link(seat, socket);
    }
    if (this.room?.state?.winner === null) {
      // Recover a running room after a Worker update even if the sockets
      // were lost during the restart. Players can reclaim their own seat.
      for (const i of this.links.keys()) if (!this.links[i]) this.room.absent[i] ||= Date.now();
      this.run();
    }
  }

  persist() {
    this.savedAt = Date.now();
    this.ctx.storage.kv.put('room', this.room);
  }

  link(seat, socket) {
    const now = Date.now();
    this.links[seat] = { socket, last: now, motion: 0, window: now, count: 0 };
    this.room.absent[seat] = 0;
    this.inputs[seat] = idle();
  }

  tell(seat, data) {
    const ws = this.links[seat]?.socket;
    if (ws?.readyState === 1) ws.send(JSON.stringify(data));
  }

  others(seat, data) {
    for (const i of this.links.keys()) if (i !== seat) this.tell(i, data);
  }

  hello(seat) {
    const { code, users, mode, format, state } = this.room;
    if (state) {
      this.tell(seat, { type: 'match', seat, code, users: users.map(u => u.user), format, map: state.map,
        teams: state.fighters.map(f => f.team), protocol: 3 });
      this.links[seat].socket.send(snapshot(state, Date.now()));
      if (state.winner === null) this.others(seat, { type: 'status', text: '' });
    } else {
      this.tell(seat, { type: 'waiting', seat, code, mode, format, joined: users.filter(Boolean).length, size: users.length });
    }
  }

  fetch(request) {
    const { user, cls, mode, format, code, expires, seat: assigned, ranked = false } = JSON.parse(request.headers.get('X-Seat'));
    const now = Date.now();
    const fail = message => new Response(message, { status: 403 });
    const retry = () => new Response(null, { status: 409 });
    let r = this.room;
    const quick = mode === 'quick';
    if (!r) {
      if (!quick && mode !== 'create') return fail('No room found. Check the code or ask for a new one.');
      if (quick && expires <= now) return retry();
      const size = sizeOf(format);
      // A Quick room is ranked when it came from the ranked queue; a private
      // room when its host asked, and it is rated only if every guest also
      // chose Ranked.
      r = this.room = { protocol, mode, format, code, users: new Array(size).fill(null), expires: expires || now + INVITE,
        absent: new Array(size).fill(now), state: null, ranked: !!ranked,
        quit: new Array(size).fill(false), auto: new Array(size).fill(0), steps: new Array(size).fill(0) };
      this.inputs = Array.from({ length: size }, idle);
      this.links = new Array(size).fill(null);
      this.ctx.waitUntil(this.ctx.storage.setAlarm(r.expires));
    } else if (mode === 'create' || (quick && (r.mode !== 'quick' || r.format !== format || expires !== r.expires
        || !!r.ranked !== !!ranked || (r.users[assigned] && r.users[assigned].user !== user)))) return retry();
    if (r.expires <= now) return quick ? retry() : fail('The invitation has expired.');
    let seat = r.users.findIndex(u => u?.user === user);
    if (seat === -1) {
      if (mode === 'resume' || (r.mode === 'quick' && !quick)) return fail('That room belongs to other players.');
      seat = quick ? assigned : r.users.findIndex(u => !u);
      if (seat === -1 || r.state) return fail('Every seat is already taken.');
      r.users[seat] = { user, cls, ranked: !!ranked };
    } else if (mode === 'join' && seat === 0) return fail('Share your code with a different player.');
    if (r.state?.winner === null && r.absent[seat] && now - r.absent[seat] >= GRACE) this.tick();
    const [client, server] = Object.values(new WebSocketPair());
    const old = this.links[seat]?.socket;
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment(seat);
    this.link(seat, server);
    if (old) old.close(4002, 'Connected on another tab');
    // Wait for every live connection, even when an invitation owner
    // closed the window while a friend was entering the code.
    if (!r.state && r.users.every(Boolean) && this.links.every(Boolean)) {
      r.state = createLiveMatch(r.users.map(u => u.cls), now, { mode: r.format, map: MAP });
      r.state.fighters.forEach((f, i) => { if (r.users[i].look) f.look = r.users[i].look; });
      r.expires = r.state.end + KEEP_RESULT;
      this.ctx.waitUntil(this.ctx.storage.setAlarm(r.expires));
      this.persist();
      for (const i of this.links.keys()) this.hello(i);
      this.run();
    } else {
      this.persist();
      if (r.state) this.hello(seat);
      else for (const i of this.links.keys()) if (this.links[i]) this.hello(i);
      if (r.state && r.state.winner !== null) server.close(1000, 'Finished');
    }
    return upgrade(client);
  }

  webSocketMessage(ws, data) {
    const seat = ws.deserializeAttachment(), link = this.links[seat], r = this.room;
    if (!r || link?.socket !== ws) return;
    const now = Date.now();
    if (now - link.window >= 1000) { link.count = 0; link.window = now; }
    if (typeof data !== 'string' || data.length > 256 || ++link.count > 64) {
      ws.close(1008, 'Invalid input');
      return;
    }
    let input;
    try { input = JSON.parse(data); } catch { return; }
    if (!input) return;
    // Resolve elapsed steps with their previous controls before accepting
    // a new command. A burst after a pause cannot backdate a cast or dodge.
    if (r.state?.winner === null && now >= r.state.now + 50) this.tick(false);
    if ((r.state && r.state.winner !== null) || this.links[seat] !== link) return;
    link.last = now;
    if (input.type === 'leave') {
      if (!r.state) return this.lost(ws, true);
      if (r.quit) r.quit[seat] = true;
      forfeitLiveFighter(r.state, seat, 'forfeit');
      if (r.state.winner !== null) return this.finish(r.state.winner, r.state.reason);
      this.others(seat, { type: 'status', text: r.users[seat].user + ' forfeited.' });
      this.links[seat] = null;
      ws.close(1000, 'Forfeited');
      this.persist();
      return;
    }
    if (input.type === 'ping') {
      this.tell(seat, { type: 'pong' });
      return;
    }
    // A cosmetic look (RPG class, outfit, levels, badges) shown on the
    // fighter in every frame. Never trusted for anything but display.
    if (input.type === 'look') {
      const look = sanitiseLook(input.look);
      if (!r.users[seat]) return;
      if (look) r.users[seat].look = look;
      else delete r.users[seat].look;
      if (r.state) {
        if (look) r.state.fighters[seat].look = look;
        else delete r.state.fighters[seat].look;
      }
      this.persist();
      return;
    }
    if (input.type !== 'input' || r.state?.winner !== null) return;
    if (readLiveInput(this.inputs[seat], input, r.state, seat, now)) link.motion = now;
  }

  webSocketClose(ws) {
    this.lost(ws);
    if (ws.readyState !== 3) ws.close(1000);
  }

  webSocketError(ws) { this.lost(ws); }

  lost(ws, leaving = false) {
    const seat = ws.deserializeAttachment(), r = this.room;
    if (!r || this.links[seat]?.socket !== ws) return;
    this.links[seat] = null;
    this.inputs[seat] = idle();
    if (r.state && r.state.winner !== null) return;
    r.absent[seat] = Date.now();
    if (!r.state && (r.mode === 'quick' || leaving)) {
      // Free a seat in a room that hasn't started. The host leaving a
      // private room, or the last player leaving, closes it for everyone.
      if (r.mode !== 'quick' && seat === 0) return this.cancel();
      r.users[seat] = null;
      if (!r.users.some(Boolean)) return this.cancel();
      if (r.mode === 'quick') this.ctx.waitUntil(queue(this.env, r.format, r.ranked).release(r.code, seat));
      this.persist();
      for (const i of this.links.keys()) if (this.links[i]) this.hello(i);
      if (leaving) ws.close(1000, 'Left');
      return;
    }
    this.persist();
    if (r.state) this.others(seat, { type: 'status', text: r.users[seat].user + ' disconnected. They have 12s to return.' });
  }

  run() {
    if (!this.timer) this.timer = setInterval(() => this.tick(), 50);
  }

  tick(broadcast = true) {
    const r = this.room, fight = r?.state;
    if (fight?.winner !== null) return;
    const now = Date.now();
    for (const [i, link] of this.links.entries()) {
      if (!link) continue;
      if (now - link.last > 6500) {
        this.lost(link.socket);
        link.socket.close(4003, 'Heartbeat lost');
      } else if (now - link.motion > 800) this.inputs[i] = idle();
    }
    const expired = r.absent.map(t => t > 0 && now - t >= GRACE);
    if (expired.every(Boolean)) return this.finish(-1, 'disconnect');
    // A player who stays away past the grace period is knocked out. The
    // match goes on while more than one team is still standing.
    for (const [seat, gone] of expired.entries()) {
      if (!gone) continue;
      if (r.quit && !fight.fighters[seat].outAt) r.quit[seat] = true;
      forfeitLiveFighter(fight, seat, 'disconnect');
    }
    if (fight.winner === null) advanceLiveMatch(fight, this.inputs, now);
    // How much of the match each fighter spent on Auto, for the ladder.
    if (r.steps && now > fight.start) {
      for (const f of fight.fighters) {
        if (f.outAt) continue;
        r.steps[f.seat]++;
        if (f.auto) r.auto[f.seat]++;
      }
    }
    if (fight.winner !== null) return this.finish(fight.winner, fight.reason || (now >= fight.end ? 'time' : 'knockout'));
    if (now - this.savedAt >= 2000) this.persist();
    if (!broadcast) return;
    const frame = snapshot(fight, now);
    for (const link of this.links) if (link?.socket.readyState === 1) link.socket.send(frame);
  }

  finish(winner, reason) {
    const r = this.room;
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
    r.state.winner = winner;
    r.state.reason = reason;
    r.expires = Date.now() + KEEP_RESULT;
    this.persist();
    this.ctx.waitUntil(this.ctx.storage.setAlarm(r.expires));
    const frame = snapshot(r.state, Date.now());
    for (const link of this.links) {
      if (link?.socket.readyState !== 1) continue;
      link.socket.send(frame);
      link.socket.close(1000, 'Finished');
    }
    this.report();
  }

  // Send a rated result to the Ladder. Only this object decides it.
  report() {
    const r = this.room, stub = ladder(this.env);
    if (!stub || !r.ranked || !r.quit || r.reported || !r.users.every(u => u?.ranked)) return;
    r.reported = true;
    this.persist();
    const state = r.state, now = Date.now();
    const match = {
      id: protocol + ':' + r.code + ':' + state.start, format: r.format, mode: r.mode, durationMs: now - state.start,
      places: teamPlaces(state),
      seats: r.users.map((u, i) => ({ user: u.user, cls: u.cls, team: state.fighters[i].team, quit: !!r.quit[i],
        auto: r.steps[i] > 0 && r.auto[i] / r.steps[i] >= AUTO_MAJORITY })),
    };
    this.ctx.waitUntil(stub.report(match).catch(() => {}));
  }

  // The matchmaker found an older room in range: send these waiting
  // players back to the queue. Only for a room that hasn't started.
  requeue() {
    const r = this.room;
    if (!r || r.state || r.expires === 0) return false;
    for (const i of this.links.keys()) {
      this.tell(i, { type: 'requeue' });
      this.links[i]?.socket.close(1000, 'Requeued');
      this.links[i] = null;
    }
    r.users.fill(null);
    r.expires = 0;
    this.persist();
    this.ctx.waitUntil(this.ctx.storage.setAlarm(Date.now() + 15000));
    return true;
  }

  cancel() {
    const r = this.room;
    if (r.expires === 0) return;
    // Keep a short tombstone for a concurrent Quick match allocation.
    r.expires = 0;
    this.persist();
    this.ctx.waitUntil(this.ctx.storage.setAlarm(Date.now() + 15000));
    if (r.mode === 'quick') this.ctx.waitUntil(queue(this.env, r.format, r.ranked).forget(r.code));
    for (const i of this.links.keys()) {
      this.tell(i, { type: 'error', error: 'The invitation is no longer active.' });
      this.links[i]?.socket.close(1000, 'Room closed');
    }
  }

  async alarm() {
    if (this.room?.expires > Date.now()) return;
    for (const i of this.links.keys()) {
      this.tell(i, { type: 'error', error: 'The invitation has expired. Start a new match.' });
      this.links[i]?.socket.close(1000, 'Expired');
    }
    clearInterval(this.timer);
    this.timer = this.room = null;
    await this.ctx.storage.deleteAll();
  }
}

// The ranked ladder: ratings, records, seasons and cosmetics for every
// account (see ./ladder.js). Only this Worker's own objects and routes call
// it; it has no fetch handler of its own.
export class Ladder extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const kv = ctx.storage.kv;
    this.book = new LadderBook({
      get: k => kv.get(k), put: (k, v) => kv.put(k, v), delete: k => kv.delete(k),
      list: prefix => kv.list({ prefix }),
    });
  }
  report(match) { return this.book.report(match, Date.now()); }
  ratingFor(user, format) { return this.book.ratingFor(user, format, Date.now()); }
  top(format, season, n) { return this.book.top(format, season, n, Date.now()); }
  standing(user) { return this.book.standing(user, Date.now()); }
}
