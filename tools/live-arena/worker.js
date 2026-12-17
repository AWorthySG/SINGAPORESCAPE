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
import { DurableObject } from 'cloudflare:workers';
import { createLiveMatch, advanceLiveMatch, forfeitLiveFighter } from '../../src/arena/liveCombat.js';
import { idleInput as idle, readLiveInput } from '../../src/arena/liveInput.js';
import { FORMAT_SIZE, LIVE_FORMATS } from '../../src/arena/liveProtocol.js';
import { sanitiseLook } from '../../src/arena/liveLook.js';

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
function version(origin) {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return new Response(JSON.stringify({ protocol: 3, formats: LIVE_FORMATS, maps: [MAP] }), { headers });
}
const location = { locationHint: 'apac' };
const queue = (env, format) => env.QUEUE.getByName('sg-' + protocol + '-' + format, location);

// Matchmaking only, one object per format. Synchronous storage keeps
// claiming a seat and updating the waiting room atomic. Each fight has its
// own object. A waiting room fills its seats in order; a player who leaves
// before the start frees their seat for the next one.
export class Matchmaker extends DurableObject {
  allocate(user, cls, format) {
    const now = Date.now(), db = this.ctx.storage.kv, size = sizeOf(format);
    const pending = db.get('next');
    if (pending && pending.expires > now) {
      const mine = pending.users.findIndex(u => u?.user === user);
      if (mine >= 0) return { code: pending.code, expires: pending.expires, seat: mine };
      const seat = pending.users.findIndex(u => !u);
      pending.users[seat] = { user, cls };
      if (pending.users.every(Boolean)) db.delete('next');
      else db.put('next', pending);
      return { code: pending.code, expires: pending.expires, seat };
    }
    const entry = { code: makeCode(), expires: now + INVITE, users: Array.from({ length: size }, (_, i) => i ? null : { user, cls }) };
    db.put('next', entry);
    this.ctx.waitUntil(this.ctx.storage.setAlarm(entry.expires));
    return { code: entry.code, expires: entry.expires, seat: 0 };
  }
  release(code, seat) {
    const db = this.ctx.storage.kv, pending = db.get('next');
    if (pending?.code !== code) return;
    pending.users[seat] = null;
    if (pending.users.some(Boolean)) db.put('next', pending);
    else db.delete('next');
  }
  forget(code) {
    const db = this.ctx.storage.kv;
    if (db.get('next')?.code === code) db.delete('next');
  }
  alarm() {
    const db = this.ctx.storage.kv;
    if (db.get('next')?.expires <= Date.now()) db.delete('next');
  }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const origin = request.headers.get('Origin');
    if (path === '/v3/version') return version(origin);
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
    for (let attempt = 0; attempt < 3; attempt++) {
      const slot = mode === 'quick' ? await queue(env, format).allocate(user, cls, format) : { code: code || makeCode() };
      const stub = env.DUELS.getByName(protocol + '-' + slot.code, location);
      // Only this outer Worker can reach the room. Start with fresh headers
      // so no browser can supply its own seat, class or account identity.
      const result = await stub.fetch('https://room.invalid/socket', { headers: {
        Upgrade: 'websocket', 'Sec-WebSocket-Protocol': protocol,
        'X-Seat': JSON.stringify({ user, cls, mode, format, ...slot }),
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
    const { user, cls, mode, format, code, expires, seat: assigned } = JSON.parse(request.headers.get('X-Seat'));
    const now = Date.now();
    const fail = message => new Response(message, { status: 403 });
    const retry = () => new Response(null, { status: 409 });
    let r = this.room;
    const quick = mode === 'quick';
    if (!r) {
      if (!quick && mode !== 'create') return fail('No room found. Check the code or ask for a new one.');
      if (quick && expires <= now) return retry();
      const size = sizeOf(format);
      r = this.room = { protocol, mode, format, code, users: new Array(size).fill(null), expires: expires || now + INVITE,
        absent: new Array(size).fill(now), state: null };
      this.inputs = Array.from({ length: size }, idle);
      this.links = new Array(size).fill(null);
      this.ctx.waitUntil(this.ctx.storage.setAlarm(r.expires));
    } else if (mode === 'create' || (quick && (r.mode !== 'quick' || r.format !== format || expires !== r.expires
        || (r.users[assigned] && r.users[assigned].user !== user)))) return retry();
    if (r.expires <= now) return quick ? retry() : fail('The invitation has expired.');
    let seat = r.users.findIndex(u => u?.user === user);
    if (seat === -1) {
      if (mode === 'resume' || (r.mode === 'quick' && !quick)) return fail('That room belongs to other players.');
      seat = quick ? assigned : r.users.findIndex(u => !u);
      if (seat === -1 || r.state) return fail('Every seat is already taken.');
      r.users[seat] = { user, cls };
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
      if (r.mode === 'quick') this.ctx.waitUntil(queue(this.env, r.format).release(r.code, seat));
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
    for (const [seat, gone] of expired.entries()) if (gone) forfeitLiveFighter(fight, seat, 'disconnect');
    if (fight.winner === null) advanceLiveMatch(fight, this.inputs, now);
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
  }

  cancel() {
    const r = this.room;
    if (r.expires === 0) return;
    // Keep a short tombstone for a concurrent Quick match allocation.
    r.expires = 0;
    this.persist();
    this.ctx.waitUntil(this.ctx.storage.setAlarm(Date.now() + 15000));
    if (r.mode === 'quick') this.ctx.waitUntil(queue(this.env, r.format).forget(r.code));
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
