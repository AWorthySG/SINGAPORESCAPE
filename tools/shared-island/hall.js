// One ledger owner makes an exchange across two accounts a single SQLite
// transaction. Each channel has a separate presence index. No positions,
// credentials, live offers or unfinished battles are written to the ledger.
import { DurableObject } from 'cloudflare:workers';
import { HALL_PROTOCOL, ISLAND_CAP, REACTIONS, EMOTE_MS, nearby, readPose } from '../../src/arena/islandProtocol.js';
import { Cooperation } from './cooperation.js';
import { Community } from './community.js';
import { Kitchen } from './kitchen.js';
import { IslandResponse } from './islandResponse.js';

function records(storage) {
  const sql = storage.sql;
  sql.exec('CREATE TABLE IF NOT EXISTS records (k TEXT PRIMARY KEY, value TEXT NOT NULL)');
  return {
    atomic: fn => storage.transactionSync(fn),
    get(key) {
      const row = sql.exec('SELECT value FROM records WHERE k=?', key).toArray()[0];
      return row && JSON.parse(row.value);
    },
    put(key, value) {
      sql.exec('INSERT INTO records (k,value) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET value=excluded.value', key, JSON.stringify(value));
    },
    delete(key) { sql.exec('DELETE FROM records WHERE k=?', key); },
  };
}

const upgrade = client => new Response(null, { status: 101, webSocket: client,
  headers: { 'Sec-WebSocket-Protocol': HALL_PROTOCOL } });
const poseOf = (m, now) => ({ type: 'pose', player: { id: m.id, cls: m.cls, name: m.name, ...m.pose,
  emote: m.until > now ? m.emote : '', left: Math.max(0, m.until - now) } });

export class IslandHall extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.online = new Map();
    this.sockets = new Map();
    this.people = new Map();
    this.channels = new Map();
    this.accounts = new Map();
    this.coop = new Cooperation(records(ctx.storage), this.online, (id, data) => this.send(id, data));
    this.apps = {
      community: this.coop.community = new Community(this.coop),
      kitchen: this.coop.kitchen = new Kitchen(this.coop),
      response: new IslandResponse(this.coop),
    };
    for (const ws of ctx.getWebSockets()) {
      const me = ws.deserializeAttachment();
      if (me && ws.readyState === WebSocket.OPEN) this.register(ws, me);
    }
    // A timer prevents hibernation while a party or offer is in progress.
    // Rebuild passive guild subscriptions after ordinary socket hibernation.
    for (const me of this.online.values()) {
      this.coop.guild(me);
      for (const app of Object.values(this.apps)) app.restore?.(me);
    }
  }
  send(id, data) {
    try { this.sockets.get(id)?.send(JSON.stringify(data)); } catch { /* close callback removes the member */ }
  }
  register(ws, me) {
    this.online.set(me.id, me);
    this.sockets.set(me.id, ws);
    this.people.set(ws, me);
    this.accounts.set(me.account, ws);
    if (!this.channels.has(me.channel)) this.channels.set(me.channel, new Set());
    this.channels.get(me.channel).add(me);
  }
  count(channel) {
    const players = this.channels.get(channel);
    for (const p of players) this.send(p.id, { type: 'count', count: players.size });
    if (!players.size) this.channels.delete(channel);
  }

  async fetch(request) {
    const { id, name, cls, expires, account, channel } = JSON.parse(request.headers.get('X-Player'));
    const [client, ws] = new WebSocketPair();
    const now = Date.now();
    this.prune(now);
    const room = this.channels.get(channel);
    const taken = room && [...room].some(p => p.id !== id && p.name.toLowerCase() === name.toLowerCase());
    if (taken || (room?.size >= ISLAND_CAP && !this.online.has(id))) {
      ws.accept();
      ws.send(JSON.stringify({ type: 'error', message: taken ? 'That nickname is in use. Choose another.' : 'Island full. Try a private island.' }));
      ws.close(4003, 'Unavailable');
      return upgrade(client);
    }
    const previous = this.accounts.get(account);
    if (previous) this.remove(previous, 4002, this.people.get(previous).channel !== channel);
    const me = { id, name, cls, expires, account, channel, last: now, start: now, poses: 0, commands: 0,
      pose: null, until: 0, emote: '', muted: [] };
    this.ctx.acceptWebSocket(ws);
    this.register(ws, me);
    ws.serializeAttachment(me);
    this.send(id, { type: 'welcome', id, count: this.channels.get(channel).size, countryMaps: true });
    this.count(channel);
    this.coop.join(me);
    for (const app of Object.values(this.apps)) app.join?.(me);
    if (this.online.size === 1) await this.ctx.storage.setAlarm(now + 10000);
    return upgrade(client);
  }

  webSocketMessage(ws, raw) {
    const me = this.people.get(ws);
    if (!me) return;
    const now = Date.now();
    if (now >= me.expires) return this.remove(ws, 4000);
    if (now - me.start >= 1000) { me.start = now; me.poses = me.commands = 0; }
    if (typeof raw !== 'string' || raw.length > 4096) return this.remove(ws, 4004);
    let msg;
    try { msg = JSON.parse(raw); } catch { return this.remove(ws, 4004); }
    if (typeof msg?.op === 'string') {
      if (++me.commands > 24) return this.remove(ws, 4004);
      if (msg.op === 'social.leave') return this.remove(ws, 1000, true);
      if (msg.op === 'social.mute') {
        if (typeof msg.target !== 'string' || !/^[0-9a-f]{24}$/.test(msg.target)) return;
        me.muted = me.muted.filter(id => id !== msg.target);
        if (msg.muted === true) {
          me.muted.push(msg.target);
          if (me.muted.length > 48) me.muted.shift();
          this.coop.separate(me, msg.target);
        }
        for (const app of Object.values(this.apps)) app.mute?.(me, msg.target, msg.muted);
        ws.serializeAttachment(me);
        return;
      }
      try {
        if (msg.op === 'party.invite' || msg.op === 'trade.invite' || msg.op === 'guild.join') {
          if (now < me.nextInvite) return this.coop.notice(me.id, 'Please wait a moment before another invitation.');
          me.nextInvite = now + 1800;
        }
        const prefix = msg.op.split('.')[0];
        if (Object.hasOwn(this.apps, prefix)) return this.apps[prefix].command(me, msg, now);
        const payload = this.coop.command(me, msg, now);
        if (msg.op === 'trade.prepare' && payload) return this.settle(payload);
        if (msg.op === 'party.start' && this.timer) {
          clearTimeout(this.timer);
          this.timer = null;
        }
      } catch (e) {
        // Expected errors are short game messages. Keep storage details private.
        const text = String(e?.message || '');
        this.coop.notice(me.id, /^[A-Z][^\n:]{1,145}[.!]$/.test(text) ? text : 'Action unavailable. Please try again.');
      } finally {
        ws.serializeAttachment(me);
        this.schedule();
      }
      return;
    }
    const pose = readPose(msg, true);
    if (!pose || ++me.poses > 16) return this.remove(ws, 4004);
    const old = me.pose;
    if (msg.bagTrades === true) me.bagTrades = true;
    me.pose = pose;
    me.last = now;
    if (REACTIONS.includes(msg.emote) && now >= me.until) {
      me.emote = msg.emote;
      me.until = now + EMOTE_MS;
    }
    ws.serializeAttachment(me);
    const update = poseOf(me, now);
    for (const p of this.channels.get(me.channel)) {
      if (p === me || !p.pose) continue;
      const was = nearby(old, p.pose);
      if (nearby(me.pose, p.pose)) {
        this.send(p.id, update);
        if (!was) this.send(me.id, poseOf(p, now));
      } else if (was) {
        this.send(p.id, { type: 'gone', id: me.id });
        this.send(me.id, { type: 'gone', id: p.id });
        this.coop.separate(me, p.id);
      }
    }
    if (msg.ping) this.send(me.id, { type: 'ack' });
  }

  async settle(payload) {
    // The authenticated API consumes both approvals and updates both saves
    // together. An ambiguous reply is resolved from the player's own save.
    let message = '';
    const body = JSON.stringify({ action: 'settleTrade', ...payload });
    try {
      const response = await fetch('https://adventure.a-worthy.com/api/arena', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'error',
        signal: AbortSignal.timeout(18000), body,
      });
      if (!response.ok && response.status < 500) {
        const result = await response.json();
        if (typeof result.error === 'string' && result.error.length < 160) message = result.error;
      }
    } catch { /* each browser checks the committed revision before resuming */ }
    for (const id of this.coop.trades.resolve(payload.id)) {
      this.send(id, { type: 'exchange', id: payload.id, message });
      this.coop.trade(id);
    }
  }

  schedule() {
    if (this.timer || !(this.coop.pending || Object.values(this.apps).some(a => a.pending))) return;
    const active = [...this.coop.teams].some(t => t.raid);
    this.timer = setTimeout(() => {
      this.timer = null;
      try {
        const now = Date.now();
        this.coop.tick(now);
        for (const app of Object.values(this.apps)) app.tick?.(now);
      } finally { this.schedule(); }
    }, active ? 250 : 1000);
  }
  remove(ws, code, explicit = false) {
    const me = this.people.get(ws);
    if (!me) return;
    this.people.delete(ws);
    this.accounts.delete(me.account);
    this.sockets.delete(me.id);
    this.online.delete(me.id);
    const room = this.channels.get(me.channel);
    room.delete(me);
    try { ws.serializeAttachment(null); ws.close(code, 'Left island'); } catch { /* closed */ }
    for (const p of room) if (nearby(me.pose, p.pose)) this.send(p.id, { type: 'gone', id: me.id });
    this.count(me.channel);
    this.coop.disconnect(me, Date.now(), explicit);
    for (const app of Object.values(this.apps)) app.disconnect?.(me, Date.now(), explicit);
    this.schedule();
  }
  webSocketClose(ws) { this.remove(ws, 1000); }
  webSocketError(ws) { this.remove(ws, 1011); }
  prune(now) {
    for (const [ws, me] of this.people) if (me.expires <= now || now - me.last > 20000) this.remove(ws, 4000);
  }
  async alarm() {
    this.prune(Date.now());
    this.apps.response.alert(Date.now());
    if (this.online.size) await this.ctx.storage.setAlarm(Date.now() + 10000);
  }
}
