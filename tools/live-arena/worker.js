// The game signs the player in. Only a single-use, 45-second Arena ticket
// crosses to this Worker. Never log it or include it in a URL.
import { DurableObject } from 'cloudflare:workers';
import { createLiveMatch, advanceLiveMatch } from '../../src/arena/liveCombat.js';
import { idleInput as idle, readLiveInput } from '../../src/arena/liveInput.js';

const SITE = 'https://adventure.a-worthy.com';
const ORIGINS = new Set([SITE, 'https://singaporescape-hlj6.vercel.app', 'https://aworthysg.github.io',
  'https://singaporescape-hlj6-aworthy.vercel.app', 'https://singaporescape-hlj6-git-main-aworthy.vercel.app']);
const INVITE = 180_000, GRACE = 12_000, KEEP_RESULT = 90_000;
const protocol = 'awa-v2';
const refresh = 'Live PvP controls have changed. Refresh the game and start a new match.';
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function makeCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), n => alphabet[n % 32]).join('');
}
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
const location = { locationHint: 'apac' };
const queue = env => env.QUEUE.getByName('sg-' + protocol, location);

// Matchmaking only. Synchronous storage keeps claiming the other player
// and removing their waiting entry atomic. Each fight has its own object.
export class Matchmaker extends DurableObject {
  allocate(user, cls) {
    const now = Date.now(), db = this.ctx.storage.kv;
    const pending = db.get('next');
    if (pending && pending.expires > now) {
      if (pending.host.user === user) return { ...pending, seat: 0 };
      db.delete('next');
      return { ...pending, seat: 1 };
    }
    const entry = { host: { user, cls }, code: makeCode(), expires: now + INVITE };
    db.put('next', entry);
    this.ctx.waitUntil(this.ctx.storage.setAlarm(entry.expires));
    return { ...entry, seat: 0 };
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
    if (path !== '/v2' && path !== '/v1') return new Response('Not found', { status: 404 });
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket' || !ORIGINS.has(request.headers.get('Origin'))) {
      return new Response('Open Live PvP in the Arena.', { status: 403 });
    }
    const [version, ticket] = (request.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(s => s.trim());
    if (path === '/v1' && version === 'awa-v1') return refused(refresh, version);
    if (path !== '/v2' || version !== protocol || !/^[a-f0-9]{64}$/.test(ticket)) return new Response(null, { status: 401 });
    const response = await fetch(SITE + '/api/arena', {
      method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'liveRedeem', ticket }),
    });
    if (!response.ok) return refused('Your Arena pass expired. Please connect again.');
    const { user, cls, mode, code } = await response.json();
    for (let attempt = 0; attempt < 3; attempt++) {
      const slot = mode === 'quick' ? await queue(env).allocate(user, cls) : { code: code || makeCode() };
      const stub = env.DUELS.getByName(protocol + '-' + slot.code, location);
      // Only this outer Worker can reach the room. Start with fresh headers
      // so no browser can supply its own seat, class or account identity.
      const result = await stub.fetch('https://room.invalid/socket', { headers: {
        Upgrade: 'websocket', 'Sec-WebSocket-Protocol': protocol,
        'X-Seat': JSON.stringify({ user, cls, mode, ...slot }),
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
    this.inputs = [idle(), idle()];
    this.links = [null, null];
    this.timer = null;
    this.savedAt = Date.now();
    // Hibernated v1 sockets may be restored once during the rollout.
    // Let their existing alarm expire the room without replaying old inputs.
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
      for (const i of [0, 1]) if (!this.links[i]) this.room.absent[i] ||= Date.now();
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

  hello(seat) {
    const { code, users, mode, state } = this.room;
    if (state) {
      this.tell(seat, { type: 'match', seat, code, users: users.map(u => u.user) });
      this.links[seat].socket.send(snapshot(state, Date.now()));
      if (state.winner === null) this.tell(1 - seat, { type: 'status', text: '' });
    } else this.tell(seat, { type: 'waiting', seat, code, mode });
  }

  fetch(request) {
    const { user, cls, mode, code, host, expires, seat: assigned } = JSON.parse(request.headers.get('X-Seat'));
    const now = Date.now();
    const fail = message => new Response(message, { status: 403 });
    const retry = () => new Response(null, { status: 409 });
    let r = this.room;
    const quick = mode === 'quick';
    if (!r) {
      if (!quick && mode !== 'create') return fail('No room found. Check the code or ask for a new one.');
      if (quick && expires <= now) return retry();
      r = this.room = { protocol, mode, code, users: [host || { user, cls }, null], expires: expires || now + INVITE,
        absent: [now, now], state: null };
      this.ctx.waitUntil(this.ctx.storage.setAlarm(r.expires));
    } else if (mode === 'create' || (quick && (r.mode !== 'quick' || host.user !== r.users[0].user
        || expires !== r.expires || (r.state && assigned !== 0)))) return retry();
    if (r.expires <= now) return quick ? retry() : fail('The invitation has expired.');
    let seat = r.users.findIndex(u => u?.user === user);
    if (seat === -1) {
      if (mode === 'resume' || (r.mode === 'quick' && !quick)) return fail('That room belongs to other players.');
      if (r.users[1] || r.state) return fail('Both seats are already taken.');
      r.users[1] = { user, cls };
      seat = 1;
    } else if (mode === 'join' && seat === 0) return fail('Share your code with a different player.');
    if (r.state?.winner === null && r.absent[seat] && now - r.absent[seat] >= GRACE) this.tick();
    const [client, server] = Object.values(new WebSocketPair());
    const old = this.links[seat]?.socket;
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment(seat);
    this.link(seat, server);
    if (old) old.close(4002, 'Connected on another tab');
    // Wait for both live connections, even when an invitation owner
    // closed the window while a friend was entering the code.
    if (!r.state && this.links.every(Boolean)) {
      r.state = createLiveMatch(r.users.map(u => u.cls), now);
      r.expires = r.state.end + KEEP_RESULT;
      this.ctx.waitUntil(this.ctx.storage.setAlarm(r.expires));
      this.persist();
      this.hello(0);
      this.hello(1);
      this.run();
    } else {
      this.persist();
      this.hello(seat);
      if (r.state && r.state.winner !== null) server.close(1000, 'Finished');
    }
    return upgrade(client);
  }

  webSocketMessage(ws, data) {
    const seat = ws.deserializeAttachment(), link = this.links[seat], r = this.room;
    if (!r || link?.socket !== ws) return;
    const now = Date.now();
    if (now - link.window >= 1000) { link.count = 0; link.window = now; }
    if (typeof data !== 'string' || data.length > 192 || ++link.count > 64) {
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
      if (r.state) this.finish(1 - seat, 'forfeit');
      else this.cancel();
      return;
    }
    if (input.type === 'ping') {
      this.tell(seat, { type: 'pong' });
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

  lost(ws) {
    const seat = ws.deserializeAttachment(), r = this.room;
    if (!r || this.links[seat]?.socket !== ws) return;
    this.links[seat] = null;
    this.inputs[seat] = idle();
    if (r.state && r.state.winner !== null) return;
    r.absent[seat] = Date.now();
    if (r.mode === 'quick' && !r.state) return this.cancel();
    this.persist();
    if (r.state) this.tell(1 - seat, { type: 'status', text: 'Opponent disconnected. They have 12s to return.' });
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
    if (expired.some(Boolean)) return this.finish(expired.every(Boolean) ? -1 : expired[0] ? 1 : 0, 'disconnect');
    advanceLiveMatch(fight, this.inputs, now);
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
    if (r.mode === 'quick') this.ctx.waitUntil(queue(this.env).forget(r.code));
    for (const i of [0, 1]) {
      this.tell(i, { type: 'error', error: 'The invitation is no longer active.' });
      this.links[i]?.socket.close(1000, 'Room closed');
    }
  }

  async alarm() {
    if (this.room?.expires > Date.now()) return;
    for (const i of [0, 1]) {
      this.tell(i, { type: 'error', error: 'The invitation has expired. Start a new match.' });
      this.links[i]?.socket.close(1000, 'Expired');
    }
    clearInterval(this.timer);
    this.timer = this.room = null;
    await this.ctx.storage.deleteAll();
  }
}
