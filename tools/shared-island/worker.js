// A separate Durable Object per island. Live poses exist only on accepted
// WebSockets and their hibernation attachments. No movement history or saves.
import { DurableObject } from 'cloudflare:workers';
import { ISLAND_PROTOCOL, HALL_PROTOCOL, ISLAND_CAP, EMOTE_MS, REACTIONS, nearby, readPose, validChannel } from '../../src/arena/islandProtocol.js';
export { IslandHall } from './hall.js';

const SITE = 'https://adventure.a-worthy.com';
const ORIGINS = new Set([SITE, 'https://singaporescape-hlj6.vercel.app', 'https://aworthysg.github.io',
  'https://singaporescape-hlj6-aworthy.vercel.app', 'https://singaporescape-hlj6-git-main-aworthy.vercel.app']);
const LIFETIME = 20000;
const upgrade = socket => new Response(null, { status: 101, webSocket: socket,
  headers: { 'Sec-WebSocket-Protocol': ISLAND_PROTOCOL } });
const tell = (ws, message) => {
  try { ws.send(message); } catch { /* webSocketClose cleans up the seat */ }
};

export default {
  async fetch(request, env) {
    if (request.method !== 'GET' || new URL(request.url).pathname !== '/v1' ||
        !ORIGINS.has(request.headers.get('Origin')) || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Open Shared island in the game.', { status: 403 });
    }
    const [version, ticket] = (request.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(s => s.trim());
    if (![ISLAND_PROTOCOL, HALL_PROTOCOL].includes(version) || !/^[a-f0-9]{64}$/.test(ticket)) return new Response(null, { status: 401 });
    const response = await fetch(SITE + '/api/arena', { method: 'POST', redirect: 'error',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'islandRedeem', ticket }) });
    if (!response.ok) return new Response(null, { status: 401 });
    const pass = await response.json();
    if (!validChannel(pass.channel) || !pass.id || !(pass.expires > Date.now())) return new Response(null, { status: 401 });
    // Only a redeemed pass can pick the room and identity. Build fresh
    // headers so callers cannot inject a second identity or a credential.
    const social = version === HALL_PROTOCOL;
    if (social && !/^[a-f0-9]{64}$/.test(pass.account)) return new Response(null, { status: 401 });
    // v1 clients retain their existing presence-only rooms. The new server
    // can atomically update both sides of a trade, independent of channel.
    const island = social ? env.HALL.getByName('singapore', { locationHint: 'apac' }) :
      env.ISLANDS.getByName('v1-' + pass.channel, { locationHint: 'apac' });
    return island.fetch('https://island.internal/join', { headers: { Upgrade: 'websocket', 'X-Player': JSON.stringify(pass) } });
  },
};

const show = (member, now) => ({ id: member.id, name: member.name, cls: member.cls, ...member.pose,
  emote: member.until > now ? member.emote : '', left: Math.max(0, member.until - now) });

export class SharedIsland extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.members = new Map();
    for (const ws of ctx.getWebSockets()) {
      const data = ws.deserializeAttachment();
      if (data?.id && ws.readyState === WebSocket.OPEN) this.members.set(ws, data);
    }
  }

  async fetch(request) {
    const { id, name, cls, expires } = JSON.parse(request.headers.get('X-Player'));
    const [client, ws] = new WebSocketPair();
    const now = Date.now();
    this.prune(now);
    const previous = [...this.members].find(([, other]) => other.id === id);
    const taken = [...this.members.values()].some(other => other.id !== id && other.name.toLowerCase() === name.toLowerCase());
    if (taken || (!previous && this.members.size >= ISLAND_CAP)) {
      ws.accept();
      ws.send(JSON.stringify({ type: 'error', message: taken ? 'That nickname is in use. Choose another.' : 'Island full. Try a private island.' }));
      ws.close(4003, 'Unavailable');
      return upgrade(client);
    }
    if (previous) this.remove(previous[0], 4002);
    const member = { id, name, cls, expires, last: now, start: now, packets: 0, pose: null, until: 0, emote: '' };
    this.ctx.acceptWebSocket(ws);
    this.members.set(ws, member);
    ws.serializeAttachment(member);
    tell(ws, JSON.stringify({ type: 'welcome', id, count: this.members.size }));
    this.count();
    if (this.members.size === 1) await this.ctx.storage.setAlarm(now + 10000);
    return upgrade(client);
  }

  count() {
    const msg = JSON.stringify({ type: 'count', count: this.members.size });
    for (const socket of this.members.keys()) tell(socket, msg);
  }

  webSocketMessage(ws, raw) {
    const me = this.members.get(ws);
    if (!me) return;
    const now = Date.now();
    if (now >= me.expires) return this.remove(ws, 4000);
    if (now - me.start >= 1000) { me.start = now; me.packets = 0; }
    if (typeof raw !== 'string' || raw.length > 256 || ++me.packets > 16) return this.remove(ws, 4004);
    let msg;
    try { msg = JSON.parse(raw); } catch { return this.remove(ws, 4004); }
    const pose = readPose(msg);
    if (!pose) return this.remove(ws, 4004);
    const old = me.pose;
    me.pose = pose;
    me.last = now;
    if (REACTIONS.includes(msg.emote) && now >= me.until) {
      me.emote = msg.emote;
      me.until = now + EMOTE_MS;
    }
    ws.serializeAttachment(me);
    // Announce both directions when a pair enters or leaves range. A still
    // player gets updates as the other walks. No remote combat commands.
    const update = JSON.stringify({ type: 'pose', player: show(me, now) });
    for (const [peer, other] of this.members) {
      if (peer === ws || !other.pose) continue;
      const was = nearby(old, other.pose);
      if (nearby(pose, other.pose)) {
        tell(peer, update);
        if (!was) tell(ws, JSON.stringify({ type: 'pose', player: show(other, now) }));
      } else if (was) {
        tell(peer, JSON.stringify({ type: 'gone', id: me.id }));
        tell(ws, JSON.stringify({ type: 'gone', id: other.id }));
      }
    }
    if (msg.ping) tell(ws, '{"type":"ack"}');
  }

  remove(ws, code) {
    const member = this.members.get(ws);
    if (!member) return;
    this.members.delete(ws);
    try { ws.serializeAttachment(null); ws.close(code, 'Left island'); } catch { /* already gone */ }
    const gone = JSON.stringify({ type: 'gone', id: member.id });
    for (const [peer, other] of this.members) if (nearby(member.pose, other.pose)) tell(peer, gone);
    this.count();
  }
  webSocketClose(ws) { this.remove(ws, 1000); }
  webSocketError(ws) { this.remove(ws, 1011); }
  prune(now) {
    for (const [ws, member] of this.members) {
      if (member.expires <= now || now - member.last > LIFETIME) this.remove(ws, 4000);
    }
  }
  async alarm() {
    this.prune(Date.now());
    if (this.members.size) await this.ctx.storage.setAlarm(Date.now() + 10000);
  }
}
