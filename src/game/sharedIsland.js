import { islandOutfit, animationCue } from './islandOutfit.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { HALL_PROTOCOL, EMOTE_MS, REACTIONS, validChannel, validNickname, readPose } from '../arena/islandProtocol.js';
import { GATHER_SKILL } from './gathering.js';
import { islandRallies, travelToRally, approachPlayer } from './islandTravel.js';

const ENDPOINT = 'wss://singaporescape-island.jeremylimguanfong.workers.dev/v1';
const INTERVAL = 125;
const activity = { attack: 'fight', woodcut: 'chop', mine: 'mine', fish: 'fish' };

export function localPose(game) {
  const p = game.player;
  const kind = p.action?.type;
  return readPose({ x: p.fx, y: p.fy, dx: p.facing?.dx, dy: p.facing?.dy,
    country: game.world?.country, activity: p.isMoving ? 'walk' : game.casting || game._attackMotion ? 'fight' :
      activity[kind] || (GATHER_SKILL[kind] ? 'gather' : 'idle') }, true);
}

// Keep a stable display object per visitor. The minimap and the renderer
// can both sample this without creating a second set of actors or paths.
function sample(peer, now) {
  const t = Math.max(0, Math.min(1, (now - peer.start) / INTERVAL));
  peer.x = peer.fromX + (peer.tx - peer.fromX) * t;
  peer.y = peer.fromY + (peer.ty - peer.fromY) * t;
  if (now >= peer.until) peer.emote = '';
  peer.age=Math.max(0,now-peer.since)*.001;
  peer.cueAge=peer.cue?Math.max(0,now-peer.cueAt)*.001:0;
  peer.reaction=peer.emote?1-(peer.until-now)/EMOTE_MS:0;
  return peer;
}

export class SharedIsland {
  constructor(game, sync, canShare) {
    this.game = game;
    this.sync = sync;
    this.canShare = canShare;
    this.channel = 'public';
    this.rallyId = 'kampong_glam';
    this.name = '';
    this.state = 'off';
    this.message = '';
    this.population = 0;
    this.listeners = new Set();
    this.channels = new Map();
    this.peers = new Map();
    this.hiddenPeers = new Map();
    this.shown = [];
    this.generation = 0;
    this.social = {};
    this.showOutfit = false;this.cue=0;
    this.country = game.world?.country || null;
    this.countryMaps = false;
    this.tick = () => this.update(Date.now());
  }

  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  listen(topic, fn) {
    if (!this.channels.has(topic)) this.channels.set(topic, new Set());
    const listeners = this.channels.get(topic);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  publish(topic, data) {
    for (const fn of this.channels.get(topic) || []) {
      try { fn(data); } catch (error) { console.warn('Island window:', error); }
    }
  }
  notify() { for (const fn of this.listeners) fn(); }
  setState(state, message = '') {
    if (this.state === state && this.message === message) return;
    this.state = state;
    this.message = message;
    this.notify();
  }
  newChannel() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from(crypto.getRandomValues(new Uint8Array(8)), n => chars[n % chars.length]).join('');
  }
  setChannel(channel) {
    if (this.state !== 'off' || !validChannel(channel)) return false;
    this.channel = channel;
    return true;
  }
  rallies() { return islandRallies(this.game); }
  rallyLink(id) {
    if (!this.rallies().some(stop => stop.id === id)) return '';
    this.rallyId = id;
    return 'https://adventure.a-worthy.com/#island=' + this.channel + '.' + id;
  }
  travel(id) {
    this.rallyId = id;
    return travelToRally(this.game, id);
  }
  approach(id) {
    const peer = this.peers.get(id);
    return !!peer && this.country === (this.game.world?.country || null) &&
      !this.hiddenPeers.has(id) && approachPlayer(this.game, { x: peer.tx, y: peer.ty });
  }
  changedMap() {
    const country = this.game.world?.country || null;
    if (this.country === country) return;
    this.country = country;
    this.peers.clear();
    this.queued = this.previous = '';
    this.cue = this.emoteUntil = 0;
    this.refresh();
  }
  visible() {
    if (this.country !== (this.game.world?.country || null)) return [];
    if (this.peers.size) {
      const now = Date.now();
      for (const peer of this.shown) sample(peer, now);
    }
    return this.shown;
  }
  refresh() {
    this.shown = [...this.peers.values()].filter(peer => !this.hiddenPeers.has(peer.id));
    this.notify();
  }
  select(id) {
    for (const peer of this.peers.values()) peer.selected = peer.id === id;
    this.notify();
  }
  mute(id) {
    const peer = this.peers.get(id);
    if (!peer) return;
    peer.selected = false;
    this.hiddenPeers.set(id, { id, name: peer.name, channel: this.channel });
    this.publish('wardrobe',id);
    this.command({ op: 'social.mute', target: id, muted: true });
    this.refresh();
  }
  unmute(id) {
    if (this.hiddenPeers.delete(id)) {
      this.command({ op: 'social.mute', target: id, muted: false });
      this.publish('wardrobe',id);
      this.refresh();
    }
  }
  muted() { return [...this.hiddenPeers.values()].filter(entry => entry.channel === this.channel); }

  get myEmote() { return Date.now() < this.emoteUntil ? this.reaction : ''; }
  emote(kind) {
    if (this.state !== 'online' || !REACTIONS.includes(kind) || this.myEmote) return false;
    this.emoteUntil = Date.now() + EMOTE_MS;
    this.reaction = this.queued = kind;
    return true;
  }

  // The timer and page hooks exist only after an explicit join. This state
  // never goes into a save, auto-play or server-side away progression.
  join(name) {
    if (this.state !== 'off' || !validNickname(name) || !this.game.jobClass) return false;
    this.name = name;
    this.failures = this.retryAt = 0;
    this.timer = setInterval(this.tick, INTERVAL);
    document.addEventListener('visibilitychange', this.tick);
    window.addEventListener('pagehide', this.onHide);
    window.addEventListener('offline', this.tick);
    window.addEventListener('online', this.tick);
    this.setState('connecting');
    this.tick();
    return true;
  }
  // A page reload may rejoin the same party within its grace period.
  onHide = () => this.leave('', false);
  leave(error = '', explicit = true) {
    this.showOutfit=false;this.cue=0;
    if (explicit && !error) this.command({ op: 'social.leave' });
    clearInterval(this.timer);
    document.removeEventListener('visibilitychange', this.tick);
    window.removeEventListener('pagehide', this.onHide);
    window.removeEventListener('offline', this.tick);
    window.removeEventListener('online', this.tick);
    this.disconnect();
    this.setState(error ? 'error' : 'off', error);
  }
  disconnect() {
    ++this.generation;
    const socket = this.socket;
    this.socket = this.cls = this.id = null;
    this.countryMaps = false;
    this.peers.clear();
    this.shown = [];
    this.population = this.emoteUntil = this.lastPing = 0;
    this.queued = this.previous = '';
    this.social = {};
    this.onPacket?.({ type: 'reset' });
    for (const topic of this.channels.keys()) this.publish(topic, null);
    try { socket?.close(1000); } catch { /* closing */ }
  }
  retry() {
    this.disconnect();
    this.retryAt = Date.now() + Math.min(30000, 1000 * 2 ** Math.min(5, this.failures++)) + Math.random() * 500;
    this.setState('retrying', 'Connection lost. Trying again…');
  }
  ready() { return this.canShare() && navigator.onLine !== false && !document.hidden; }
  command(msg) {
    if (this.state !== 'online' || this.socket?.readyState !== 1 || this.socket.bufferedAmount > 8192) return false;
    try { this.socket.send(JSON.stringify(msg)); return true; }
    catch { this.retry(); return false; }
  }
  shareOutfit(enable) {
    if (this.state !== 'online') return;
    this.showOutfit=!!enable;
    this.cue=0;
    this.previous=null;
  }
  recordMotion(frame) {
    if(!this.showOutfit||this.state!=='online')return;
    this.cue=animationCue(frame);
  }
  update(now) {
    if (this.state === 'off' || this.state === 'error') return;
    this.changedMap();
    if (!this.ready()) {
      if (this.cls) this.disconnect();
      this.setState('retrying', navigator.onLine === false ? 'Offline. Waiting for a connection.' : 'Sharing paused until you return to the island.');
      return;
    }
    if (this.cls && this.cls !== this.game.jobClass) this.disconnect();
    if (!this.cls) {
      if (now >= this.retryAt) this.connect(now);
      return;
    }
    if (now - this.lastReply > 16000) return this.retry();
    if (this.state !== 'online' || this.socket.readyState !== 1 || this.socket.bufferedAmount > 2048) return;
    if (this.country && !this.countryMaps) return this.leave('Return to Singapore to use this version of Shared island.');
    const pose = localPose(this.game);
    if (!pose) return;
    if (this.game.pvpScene?.format === 'island-raid') pose.activity = 'fight';
    if(this.showOutfit){
      pose.wear=islandOutfit(this.game);
      if(this.cue&&!this.game.pvpScene)pose.cue=this.cue;
    }
    const key = JSON.stringify(pose);
    const ping = !this.lastPing || now - this.lastPing >= 6000;
    if (!ping && !this.queued && this.previous === key) return;
    if (ping) { pose.ping = true; pose.bagTrades = true; this.lastPing = now; }
    if (this.queued && this.myEmote) pose.emote = this.queued;
    this.queued = '';
    this.previous = key;
    try { this.socket.send(JSON.stringify(pose)); } catch { this.retry(); }
  }
  async connect(now) {
    const generation = ++this.generation;
    this.cls = this.game.jobClass;
    this.lastReply = now;
    this.setState('connecting');
    try {
      const pass = await this.sync.api.call('arena', { method: 'POST', token: this.sync.account?.token,
        timeoutMs: 6000, body: { action: 'islandTicket', coop: true, cls: this.cls, name: this.name, channel: this.channel } });
      if (this.generation !== generation) return;
      if (!this.ready() || this.cls !== this.game.jobClass) return this.tick();
      if (!pass.ok) {
        if (pass.offline || pass.status >= 500) return this.retry();
        return this.leave(pass.error || 'Unable to join the island.');
      }
      const socket = this.socket = new WebSocket(ENDPOINT, [HALL_PROTOCOL, pass.data.ticket]);
      socket.onclose = event => {
        if (this.generation !== generation) return;
        if (event.code === 4002) return this.leave('This account joined the island in another window.');
        if (event.code === 4003 || event.code === 4004) return this.leave('Unable to join. Try a different nickname or island.');
        this.retry();
      };
      socket.onmessage = event => {
        if (this.generation !== generation || typeof event.data !== 'string' || event.data.length > 32768) return;
        let msg;
        try { msg = JSON.parse(event.data); } catch { return; }
        if (msg?.type === 'error') return this.leave(msg.message || 'Island unavailable.');
        if (msg?.type === 'ack' || msg?.type === 'welcome') this.lastReply = Date.now();
        if (msg?.type === 'exchange') return this.onPacket?.(msg);
        if (['community', 'kitchen', 'response'].includes(msg?.type)) {
          this.social[msg.type] = msg;
          return this.publish(msg.type, msg.data);
        }
        if (msg?.type === 'notice') this.publish('notice', msg.message);
        if (['trade', 'party', 'guild', 'raid', 'notice'].includes(msg?.type)) {
          const previous = this.social[msg.type];
          if (msg.type !== 'notice') this.social[msg.type] = msg;
          if (msg.type === 'party' && !msg.data.party?.active) delete this.social.raid;
          this.onPacket?.(msg, previous);
          return;
        }
        if (msg?.type === 'welcome') {
          this.countryMaps = msg.countryMaps === true;
          this.id = msg.id;
          this.failures = 0;
          this.population = msg.count;
          this.setState('online');
          this.tick();
        } else if (msg?.type === 'count' && this.population !== msg.count) {
          this.population = msg.count;
          this.notify();
        } else if (msg?.type === 'pose') this.receive(msg.player, Date.now());
        else if (msg?.type === 'gone' && this.peers.delete(msg.id)) {
          this.publish('wardrobe',msg.id);
          this.refresh();
        }
      };
    } catch { if (this.generation === generation) this.retry(); }
  }
  receive(player, now) {
    const pose = readPose(player,true);
    if (!pose || (pose.country || null) !== (this.game.world?.country || null) ||
        player.id === this.id || !/^[a-f0-9]{24}$/.test(player.id) ||
        !validNickname(player.name) || !Object.hasOwn(CLASS_BY_ID, player.cls)) return;
    const { id, name, cls } = player;
    const existing = this.peers.get(id);
    const peer = existing ? sample(existing, now) : { id, name, cls, selected: false };
    // Snap station rides and large corrections instead of drawing someone
    // sprinting through buildings. Blend only ordinary walking distances.
    const blend = existing && Math.hypot(pose.x - peer.x, pose.y - peer.y) < 3;
    peer.fromX = blend ? peer.x : pose.x;
    peer.fromY = blend ? peer.y : pose.y;
    peer.tx = pose.x; peer.ty = pose.y;
    peer.dx = pose.dx; peer.dy = pose.dy;
    if(peer.activity!==pose.activity||peer.since==null)peer.since=now;
    if(peer.cue!==(pose.cue||0))peer.cueAt=now;
    peer.cue=pose.cue||0;
    const style=pose.wear?.join('/')||'';
    const wardrobeChanged=style!==(peer.visual||'');
    if(style!==peer.visual){
      peer.visual=style;
      peer.wear=pose.wear;peer.outfit3d=null;
    }
    peer.activity=pose.activity;
    peer.start = now;
    peer.until = now + Math.min(EMOTE_MS, Math.max(0, Number(player.left) || 0));
    peer.emote = REACTIONS.includes(player.emote) ? player.emote : '';
    if (!existing) {
      this.peers.set(id, sample(peer, now));
      if (this.hiddenPeers.has(id)) this.command({ op: 'social.mute', target: id, muted: true });
      this.refresh();
    }
    if(wardrobeChanged)this.publish('wardrobe',id);
  }
}
