// All multiplayer authority lives on the server. Position is only used to
// find people to invite. It can never supply a balance, hit, heal or win.
import { nearby } from '../../src/arena/islandProtocol.js';
import { RAID_BOSSES } from '../../src/arena/islandRaid.js';
import { actRaid, advanceRaid, createRaid, publicRaid } from './raid.js';
import { Trades } from './trades.js';
import { guildCommand, guildKey, guildView, guildWin } from './guilds.js';

const requireThat = (ok, message) => { if (!ok) throw new Error(message); };
const player = ({ id, account, channel, name, cls }) => ({ id, account, channel, name, cls, ready: false });
const reset = team => { for (const seat of team.seats) seat.ready = false; };

export class Cooperation {
  constructor(db, online, send) {
    this.db = db;
    this.online = online;
    this.send = send;
    this.trades = new Trades(db);
    this.teams = new Set();
    this.teamOf = new Map();
    this.invites = new Map();
    this.results = new Map();
    this.guilds = new Map();
  }
  notice(id, message) { this.send(id, { type: 'notice', message }); }
  trade(id) {
    const me = this.online.get(id);
    if (me) this.send(id, { type: 'trade', data: this.db.atomic(() => this.trades.view(me)) });
  }
  guild(me) {
    this.guilds.set(me.id, guildKey(this.db, me));
    this.send(me.id, { type: 'guild', data: guildView(this.db, me) });
  }
  updateGuilds(keys, actor) {
    // Include both the old roster and the joining/leaving player.
    for (const [id, key] of this.guilds) {
      if (id === actor || (key && keys.has(key))) this.guild(this.online.get(id));
    }
  }
  party(id) {
    if (!this.online.has(id)) return;
    const team = this.teamOf.get(id), invite = this.invites.get(id);
    const party = team ? {
      id: team.id, leader: team.leader, bossId: team.bossId, active: !!team.raid,
      players: team.seats.map(({ id, name, cls, ready }) => ({ id, name, cls, ready, online: this.online.has(id) })),
    } : null;
    this.send(id, { type: 'party', data: { party,
      invite: invite ? { id: invite.id, name: invite.name } : null, result: this.results.get(id) || null } });
  }
  roster(team) { for (const seat of team.seats) this.party(seat.id); }
  join(me) {
    // Switching channel during the reconnect grace period must not give
    // the same account two seats or two simultaneous routes to rewards.
    for (const team of this.teams) {
      const other = team.seats.find(p => p.account === me.account && p.id !== me.id);
      if (other) this.remove(team, other.id);
    }
    const team = this.teamOf.get(me.id);
    this.trade(me.id);
    this.guild(me);
    if (!team) return this.party(me.id);
    const seat = team.seats.find(p => p.id === me.id);
    seat.offlineUntil = 0;
    if (!team.raid) Object.assign(seat, player(me));
    this.roster(team);
    if (team.raid) this.frame(team);
  }
  disconnect(me, now, explicit = false) {
    this.guilds.delete(me.id);
    this.invites.delete(me.id);
    this.results.delete(me.id);
    for (const id of this.trades.drop(me)) if (id !== me.id) this.trade(id);
    const team = this.teamOf.get(me.id);
    if (!team) return;
    if (explicit) return this.remove(team, me.id);
    const seat = team.seats.find(p => p.id === me.id);
    seat.offlineUntil = now + 45000;
    seat.ready = false;
    this.roster(team);
  }
  remove(team, id) {
    this.teamOf.delete(id);
    this.results.delete(id);
    team.seats = team.seats.filter(p => p.id !== id);
    if (team.raid) {
      team.raid.players = team.raid.players.filter(p => p.id !== id);
      if (!team.raid.players.some(p => p.hp > 0)) team.raid.status = 'lost';
    }
    if (!team.seats.length) this.teams.delete(team);
    if (team.leader === id) {
      team.leader = team.seats.find(p => this.online.has(p.id))?.id || team.seats[0]?.id;
      for (const [key, invite] of this.invites) if (invite.team === team) {
        this.invites.delete(key);
        this.party(key);
      }
    }
    reset(team);
    this.party(id);
    this.roster(team);
  }
  create(me) {
    requireThat(!this.teamOf.has(me.id), 'You already have a party.');
    const team = { id: crypto.randomUUID(), seats: [player(me)], leader: me.id, bossId: 'merlion' };
    this.invites.delete(me.id);
    this.teams.add(team);
    this.teamOf.set(me.id, team);
    this.results.delete(me.id);
    this.roster(team);
    return team;
  }
  peer(me, id) {
    const peer = this.online.get(id);
    requireThat(peer && peer !== me && peer.channel === me.channel && nearby(me.pose, peer.pose) &&
      !peer.muted?.includes(me.id) && !me.muted?.includes(id), 'Choose an available nearby player.');
    return peer;
  }
  separate(me, id) {
    if (this.trades.busy(me) && this.trades.view(me).trade?.peer.id === id) {
      for (const key of this.trades.drop(me)) {
        this.trade(key);
        this.notice(key, 'The trade ended. Both players keep their items.');
      }
    }
    for (const [guest, host] of [[me.id, id], [id, me.id]]) {
      const invitation = this.invites.get(guest);
      if (invitation?.team.leader === host && (!invitation.friend || me.muted?.includes(id))) {
        this.invites.delete(guest);
        this.party(guest);
      }
    }
  }
  invite(me, peer, now, friend = false) {
    const team = this.teamOf.get(me.id) || this.create(me);
    requireThat(team.leader === me.id && !team.raid, 'Only the party leader can invite between battles.');
    requireThat(team.seats.length < 4, 'Your party is full.');
    requireThat(!this.teamOf.has(peer.id) && !this.invites.has(peer.id), 'That player already has a party or offer.');
    this.invites.set(peer.id, { id: crypto.randomUUID(), team, friend, name: me.name, expires: now + 45000 });
    this.party(peer.id);
    this.notice(me.id, 'Party invitation sent to ' + peer.name + '.');
  }
  respond(me, msg, now) {
    const invite = this.invites.get(me.id);
    requireThat(invite && invite.id === msg.id && invite.expires > now, 'That invitation has expired.');
    this.invites.delete(me.id);
    const team = invite.team;
    if (msg.op === 'party.decline') return this.party(me.id);
    this.party(me.id);
    requireThat(!this.teamOf.has(me.id) && !team.raid && team.seats.length < 4, 'This party is not available.');
    if (invite.friend) requireThat(this.community?.canInvite(me, this.online.get(team.leader)),
      'This invitation is no longer available.');
    else this.peer(me, team.leader);
    this.addGuest(me, team);
  }
  addGuest(me, team) {
    this.invites.delete(me.id);
    team.seats.push(player(me));
    this.teamOf.set(me.id, team);
    this.results.delete(me.id);
    reset(team);
    this.roster(team);
  }

  command(me, msg, now) {
    const { id } = me, { op } = msg;
    const team = this.teamOf.get(id);
    if (op === 'raid.act') {
      requireThat(team?.raid && team.battleId === msg.id, 'The battle has ended.');
      advanceRaid(team.raid, now);
      if (team.raid.status !== 'active') return this.finish(team);
      const error = actRaid(team.raid, id, msg.action, now);
      if (error) return this.notice(id, error);
      if (team.raid.status !== 'active') return this.finish(team);
      return this.frame(team);
    }
    if (op === 'party.leave' && team && !team.raid) return this.remove(team, id);
    requireThat(!team?.raid, 'Finish the current battle first.');
    if (op.startsWith('guild.')) {
      const prior = this.guilds.get(id);
      const message = this.db.atomic(() => guildCommand(this.db, me, msg));
      this.updateGuilds(new Set([prior, guildKey(this.db, me)]), id);
      if (message) this.notice(id, message);
      return;
    }
    if (op.startsWith('trade.')) {
      const peer = op === 'trade.invite' ? this.peer(me, msg.target) : null;
      requireThat(!peer || !this.teamOf.get(peer.id)?.raid, 'That player is fighting a boss.');
      if (peer && msg.kind === 'character') requireThat(peer.bagTrades && me.bagTrades,
        'Both players must refresh the game to trade Bag and bank items.');
      if (this.trades.busy(me) && op !== 'trade.cancel') {
        const other = this.trades.view(me).trade?.peer;
        this.peer(me, other?.id);
      }
      if (op === 'trade.prepare') {
        const payload = this.trades.prepare(me, msg, now);
        if (payload) for (const p of payload.players) this.trade(p.id);
        return payload;
      }
      const ids = this.db.atomic(() => this.trades.command(me, msg, peer, now));
      for (const key of ids) this.trade(key);
      return;
    }
    if (op === 'party.invite') return this.invite(me, this.peer(me, msg.target), now);
    if (op === 'party.create') return this.create(me);
    if (op === 'party.accept' || op === 'party.decline') return this.respond(me, msg, now);
    requireThat(team, 'Join or create a party first.');
    if (op === 'party.ready') {
      requireThat(!msg.ready || !this.kitchen?.busy(me.id), 'Finish your kitchen shift first.');
      requireThat(!msg.ready || !this.trades.busy(me), 'Finish or cancel your trade first.');
      team.seats.find(p => p.id === id).ready = msg.ready === true;
      return this.roster(team);
    }
    requireThat(team.leader === id, 'Only the leader can do that.');
    if (op === 'party.kick') {
      requireThat(msg.target !== id && this.teamOf.get(msg.target) === team, 'Choose a teammate.');
      this.remove(team, msg.target);
      return this.notice(msg.target, 'You were removed from the party.');
    }
    if (op === 'party.choose') {
      requireThat(typeof msg.bossId === 'string' && Object.hasOwn(RAID_BOSSES, msg.bossId), 'Choose a boss.');
      if (team.bossId !== msg.bossId) delete team.listing;
      team.bossId = msg.bossId;
      reset(team);
      return this.roster(team);
    }
    requireThat(op === 'party.start', 'Unknown party action.');
    requireThat(team.seats.length >= 2 && team.seats.every(p => p.ready && this.online.has(p.id)),
      'At least two players are needed. Everyone must be online and ready.');
    requireThat(team.seats.every(p => !this.trades.busy(p)), 'Finish all trade requests before starting.');
    requireThat(team.seats.every(p => !this.kitchen?.busy(p.id)), 'Finish all kitchen shifts before starting.');
    const fighters = this.db.atomic(() => team.seats.map(({ id, cls, name, account }) =>
      ({ id, cls, name, perk: this.trades.perk({ account }) })));
    team.raid = createRaid(team.bossId, fighters, now);
    requireThat(team.raid, 'Could not begin that battle.');
    team.battleId = crypto.randomUUID();
    delete team.listing;
    for (const p of team.seats) this.results.delete(p.id);
    for (const [key, invite] of this.invites) if (invite.team === team) {
      this.invites.delete(key);
      this.party(key);
    }
    this.roster(team);
    this.frame(team);
  }
  frame(team) {
    const packet = { type: 'raid', id: team.battleId, now: team.raid.now, data: publicRaid(team.raid) };
    for (const p of team.seats) this.send(p.id, packet);
  }
  finish(team) {
    const battle = team.raid;
    if (!battle || battle.status === 'active') return;
    const won = battle.status === 'won', changed = new Set();
    const contributors = new Set(team.seats.filter(seat =>
      battle.players.some(p => p.id === seat.id && p.contribution > 0)).map(p => p.account));
    // All grants and guild credit commit together. No client-facing claim
    // endpoint, and no terminal raid remains playable after a commit.
    const receipts = this.db.atomic(() => team.seats.map(seat => {
      const fighter = battle.players.find(p => p.id === seat.id);
      let summary = won ? 'Participate to earn loot next time.' : 'Regroup, then ready up to try again.';
      if (won && fighter?.contribution > 0) {
        summary = this.trades.reward(seat, battle.bossId);
        if (this.community) summary += this.community.victory(seat, contributors);
        const guild = guildWin(this.db, seat);
        if (guild) { changed.add(guild); summary += ' · +1 guild point'; }
      }
      return { won, summary, bossId: battle.bossId };
    }));
    team.raid = null;
    reset(team);
    for (let i = 0; i < team.seats.length; ++i) {
      const seat = team.seats[i], live = this.online.get(seat.id);
      if (live) Object.assign(seat, player(live));
      if (live || seat.offlineUntil) this.results.set(seat.id, receipts[i]);
      this.trade(seat.id);
    }
    this.roster(team);
    if (changed.size) this.updateGuilds(changed);
  }
  get pending() { return this.teams.size || this.trades.active.size || this.invites.size; }
  tick(now) {
    for (const id of this.trades.expire(now)) this.trade(id);
    for (const [id, invite] of this.invites) if (now >= invite.expires) {
      this.invites.delete(id);
      this.party(id);
    }
    let rapid = false;
    for (const team of this.teams) {
      if (team.raid) {
        advanceRaid(team.raid, now);
        if (team.raid.status !== 'active') this.finish(team);
        else { this.frame(team); rapid = true; }
      } else {
        for (const p of team.seats) if (p.offlineUntil && p.offlineUntil <= now) this.remove(team, p.id);
      }
    }
    return rapid;
  }
}
