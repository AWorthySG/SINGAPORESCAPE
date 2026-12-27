import { CALL_TARGET, JOBS, atResponse, responseClock } from '../../src/arena/response.js';

const board = 'island:response';
const crewKey = board + ':crew';
const personal = me => board + ':' + me.account;
function round(db, id) {
  const old = db.get(board);
  return old?.id === id ? old : { id, total: 0, counts: [0, 0, 0, 0], players: 0, won: false };
}
function member(db, me, id) {
  const old = db.get(personal(me));
  return old?.id === id ? old : { id, points: 0, ready: 0, paid: 0 };
}

// Only players with the event open get score updates. Refresh from durable
// records after hibernation. Reconnecting cannot reset a cooldown or reward.
export class IslandResponse {
  constructor(coop) { this.coop = coop; this.watching = new Set(); }
  disconnect(me) { this.watching.delete(me.id); }
  restore(me) { if (me.watchingResponse) this.watching.add(me.id); }
  join(me) { this.announce(me, responseClock(Date.now())); }
  announce(me, clock) {
    if (me.lastCall === clock.id) return;
    me.lastCall = clock.id;
    if (clock.active && !round(this.coop.db, clock.id).won) this.coop.send(me.id, { type: 'response', data: { alert: clock.incident[2], id: clock.id } });
  }
  alert(now) {
    const clock = responseClock(now);
    for (const me of this.coop.online.values()) this.announce(me, clock);
  }
  view(me, now, state) {
    const { db, send } = this.coop;
    const id = responseClock(now).id;
    send(me.id, { type: 'response', data: { now, state: state || round(db, id), mine: member(db, me, id) } });
  }
  command(me, msg, now) {
    const { db, online, trades } = this.coop;
    if (msg.op === 'response.close') {
      me.watchingResponse = false;
      return this.disconnect(me);
    }
    if (msg.op === 'response.watch') {
      if (now < me.nextWatch) return;
      me.nextWatch = now + 500;
      me.watchingResponse = true;
      this.watching.add(me.id);
      return this.view(me, now);
    }
    const clock = responseClock(now);
    if (!this.watching.has(me.id) || msg.id !== clock.id || !me.pose) return this.view(me, now);
    if (msg.op !== 'response.act' || !Number.isInteger(msg.role) || !JOBS[msg.role]) return;
    if (now < me.nextResponse) return;
    me.nextResponse = now + 750;
    if (me.pose.country || !atResponse(clock.incident, me.pose)) {
      this.coop.notice(me.id, 'Move closer to the rescue point and try again.');
      return this.view(me, now);
    }
    const result = db.atomic(() => {
      const state = round(db, clock.id), mine = member(db, me, clock.id);
      if (state.won || !clock.active || mine.ready > now || this.coop.teamOf.get(me.id)?.raid) return null;
      // Keep the roster separate from the public score, including when
      // everyone disconnects. At most 67 first contributions fill the meter.
      if (!mine.points) {
        const members = state.players ? db.get(crewKey) || [] : [];
        members.push(me.account);
        db.put(crewKey, members);
        state.players++;
      }
      const effort = msg.role === clock.focus ? 24 : 12;
      const extra = state.last !== undefined && state.last !== msg.role && now - state.at < 9000 ? 6 : 0;
      state.last = msg.role;
      state.at = now;
      state.counts[msg.role] += effort + extra;
      state.total += effort + extra;
      state.won = state.total >= CALL_TARGET;
      mine.points += effort + extra;
      mine.ready = now + 3500;
      // Award automatically at three contribution milestones, including
      // players who leave before the island reaches its collective goal.
      const payout = [12, 100, 250].filter(n => mine.points >= n).length;
      const earned = payout - mine.paid;
      if (earned) {
        const vault = trades.inventory(me);
        vault.items.token = Math.min(999999999, vault.items.token + earned);
        trades.save(me, vault);
        mine.paid = payout;
      }
      db.put(personal(me), mine);
      // The last contribution and all completion bonuses commit together.
      if (state.won) {
        for (const account of db.get(crewKey)) {
          const vault = trades.inventory({ account });
          if (vault.items.token < 999999999) {
            vault.items.token++;
            trades.save({ account }, vault);
          }
        }
      }
      db.put(board, state);
      return { state, earned };
    });
    if (!result) return this.view(me, now);
    if (result.earned && !result.state.won) this.coop.trade(me.id);
    for (const id of this.watching) {
      const player = online.get(id);
      if (player) this.view(player, now, result.state);
    }
    if (result.state.won) {
      const crew = new Set(db.get(crewKey));
      for (const player of online.values()) {
        if (crew.has(player.account)) this.coop.trade(player.id);
        this.coop.notice(player.id, clock.incident[2] + ' complete! Every contributor earned a bonus raid token.');
      }
    }
  }
}
