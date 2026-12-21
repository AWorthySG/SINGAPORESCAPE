// Temporary team and tickets. Only the results persist, credited directly
// into the island vault by the same authority that settles a raid.
import { SHIFT_MS, ROTATION_MS, TIPS_PER_TOKEN, STATIONS, DISHES, assignment, roleAt } from '../../src/arena/islandKitchen.js';

const check = (ok, text) => { if (!ok) throw new Error(text); };
const record = me => 'kitchen:' + me.account;
const random = n => Math.floor(Math.random() * n);
const visible = (me, peer) => !!me && !!peer && me.channel === peer.channel &&
  !me.muted?.includes(peer.id) && !peer.muted?.includes(me.id);
const reset = room => room.crew.forEach(p => { p.ready = false; });
const publicSeat = ({ id, name, cls, ready, tasks }) => ({ id, name, cls, ready, tasks });

export class Kitchen {
  constructor(coop) {
    this.coop = coop;
    this.rooms = new Map();
    this.seated = new Map();
    this.viewers = new Map();
  }
  get pending() { return this.rooms.size > 0; }
  busy(id) { return this.seated.has(id); }
  crewAvailable(me, room) {
    return room.channel === me.channel && room.crew.every(p => visible(me, this.coop.online.get(p.id)));
  }
  snapshot(me, now) {
    const room = this.seated.get(me.id);
    if (!room) {
      const lobbies = [];
      for (const r of this.rooms.values()) {
        if (!r.start && r.crew.length < 4 && this.crewAvailable(me, r)) {
          lobbies.push({ id: r.id, name: r.crew[0].name, size: r.crew.length });
        }
      }
      return { now, lobbies, report: this.viewers.get(me.id) };
    }
    const { id, start, round, until, queue, score, served, missed, streak, note } = room;
    return { now, id, start, round, until, queue, score, served, missed, streak, note, crew: room.crew.map(publicSeat) };
  }
  refresh(id, now) {
    const me = this.coop.online.get(id);
    if (me && this.viewers.has(id)) this.coop.send(id, { type: 'kitchen', data: this.snapshot(me, now) });
  }
  publish(room, now, changed = false) {
    for (const p of room.crew) this.refresh(p.id, now);
    if (changed) {
      for (const id of this.viewers.keys()) {
        if (!this.seated.has(id) && this.coop.online.get(id)?.channel === room.channel) this.refresh(id, now);
      }
    }
  }
  disconnect(me, now) {
    this.viewers.delete(me.id);
    this.leave(me, now);
  }
  mute(me, target, muted) {
    if (!muted) return;
    const room = this.seated.get(me.id);
    if (room && this.seated.get(target) === room) this.leave(me, Date.now());
    this.refresh(target, Date.now());
    this.refresh(me.id, Date.now());
  }
  leave(me, now) {
    const room = this.seated.get(me.id);
    if (!room) return;
    // A shift can end early, but a departing player cannot farm an
    // individual cash-out. Every participant's shares settle together.
    if (room.start && (room.crew.length <= 2 || now >= room.until)) return this.finish(room, now);
    const seat = room.crew.find(p => p.id === me.id);
    if (room.start) room.departed.push(seat);
    this.seated.delete(me.id);
    room.crew = room.crew.filter(p => p !== seat);
    if (!room.crew.length) this.rooms.delete(room.id);
    if (!room.start) reset(room);
    room.note = 'A teammate left. Check your station.';
    this.publish(room, now, true);
  }
  command(me, msg, now) {
    const { op } = msg;
    if (op === 'kitchen.close') return this.disconnect(me, now);
    if (op === 'kitchen.view') {
      if (!this.viewers.has(me.id)) this.viewers.set(me.id, this.coop.db.get(record(me)) || null);
      return this.refresh(me.id, now);
    }
    check(this.viewers.has(me.id), 'Open the hawker shift again.');
    if (op === 'kitchen.leave') return this.leave(me, now);
    const team = this.coop.teamOf.get(me.id);
    check(!team?.raid && !team?.seats.find(p => p.id === me.id)?.ready, 'Unready in Party before joining a shift.');
    check(!this.coop.trades.busy(me), 'Finish trading before working a shift.');
    let r = this.seated.get(me.id);
    if (op === 'kitchen.create' || op === 'kitchen.join') {
      check(!r, 'You already have a station.');
      if (op === 'kitchen.create') {
        r = { id: crypto.randomUUID(), channel: me.channel, crew: [], departed: [], round: 0, until: now + 180000,
          queue: [], score: 0, served: 0, missed: 0, streak: 0, nextId: 0, note: '', start: 0 };
        this.rooms.set(r.id, r);
      } else {
        r = this.rooms.get(msg.id);
        check(r && !r.start && now < r.until && r.crew.length < 4 && this.crewAvailable(me, r), 'That kitchen is unavailable.');
      }
      r.crew.push({ id: me.id, name: me.name, cls: me.cls, account: me.account, tasks: 0, tips: 0, next: 0 });
      reset(r);
      this.seated.set(me.id, r);
      return this.publish(r, now, true);
    }
    check(r && msg.id === r.id && now < r.until, 'That shift has closed.');
    const seat = r.crew.find(p => p.id === me.id);
    if (op === 'kitchen.ready') {
      check(!r.start && r.crew.length >= 2, 'Wait for a second player to join.');
      seat.ready = msg.ready === true;
      if (r.crew.every(p => p.ready)) {
        r.start = now;
        r.until = now + SHIFT_MS;
        r.arrival = now + 10000;
        this.ticket(r, now);
        this.ticket(r, now);
        r.note = 'First orders in. Start at Prep.';
      }
      return this.publish(r, now, !!r.start);
    }
    check(op === 'kitchen.work' && r.start, 'Ready up to begin.');
    if (this.advance(r, now)) this.publish(r, now);
    const order = r.queue.find(o => o.id === msg.order);
    check(order && order.step === msg.step, 'That order has changed.');
    check(roleAt(order.step, r.round, r.crew) === seat, 'Check your station.');
    check(now >= seat.next, 'Let the counter clear for a moment.');
    seat.next = now + 600;
    if (msg.choice !== assignment(order)) {
      order.expires -= 4000;
      r.streak = 0;
      r.note = 'Order #' + order.id + ' · Wrong choice. Lost 4s.';
      if (now >= order.expires) this.advance(r, now);
    } else {
      seat.tasks++;
      order.workers.add(seat);
      order.step++;
      if (order.step < STATIONS.length) {
        r.note = '#' + order.id + ' · ' + seat.name + ' passed it to ' + roleAt(order.step, r.round, r.crew).name + '.';
      } else {
        r.served++;
        r.streak++;
        const tip = (3 + (order.expires - now > 12000 ? 1 : 0) + (r.streak >= 3 ? 1 : 0)) * (order.vip ? 2 : 1);
        r.score += tip;
        for (const worker of order.workers) worker.tips += tip;
        r.note = '#' + order.id + ' served · +' + tip + ' tips per helper!';
        r.queue = r.queue.filter(o => o !== order);
      }
    }
    this.publish(r, now);
  }
  ticket(room, at) {
    const id = ++room.nextId;
    const order = { id, dish: random(DISHES.length), extra: random(3), drop: random(6), position: random(3),
      step: 0, vip: id % 5 === 0, expires: at + 32000 };
    // Keep account-bearing participation records out of serialised frames.
    Object.defineProperty(order, 'workers', { value: new Set() });
    room.queue.push(order);
  }
  advance(r, now) {
    const round = Math.floor((now - r.start) / ROTATION_MS);
    let changed = false;
    if (r.round !== round) {
      r.round = round;
      r.note = 'Stations rotated! ' + (round === 1 || round === 2 ? 'Lunch rush is on.' : 'Last orders.');
      changed = true;
    }
    const before = r.queue.length;
    r.queue = r.queue.filter(o => o.expires > now);
    if (r.queue.length < before) {
      r.streak = 0;
      r.missed += before - r.queue.length;
      r.note = 'A customer left the queue.';
      changed = true;
    }
    if ((now >= r.arrival || !r.queue.length) && r.queue.length < 4 && r.until - now > 6000) {
      this.ticket(r, now);
      r.arrival = now + (round === 1 || round === 2 ? 6000 : 10000);
      changed = true;
    }
    return changed;
  }
  finish(room, now) {
    const workers = [...room.crew, ...room.departed];
    const { db, trades } = this.coop;
    const reports = room.start ? db.atomic(() => workers.map(p => {
      const prev = db.get(record(p)) || {};
      if (prev.shift === room.id) return prev;
      const vault = trades.inventory(p);
      const balance = (prev.balance || 0) + p.tips;
      const tokens = Math.min(Math.floor(balance / TIPS_PER_TOKEN), 999999999 - vault.items.token);
      if (tokens) {
        vault.items.token += tokens;
        trades.save(p, vault);
      }
      const result = { shift: room.id, served: room.served, missed: room.missed, tasks: p.tasks, tips: p.tips,
        balance: balance - tokens * TIPS_PER_TOKEN, tokens, best: Math.max(prev.best || 0, room.served) };
      db.put(record(p), result);
      return result;
    })) : [];
    this.rooms.delete(room.id);
    for (const p of room.crew) this.seated.delete(p.id);
    workers.forEach((p, i) => {
      if (!reports[i] || !this.coop.online.has(p.id)) return;
      if (this.viewers.has(p.id)) this.viewers.set(p.id, reports[i]);
      if (reports[i].tokens) this.coop.trade(p.id);
      this.coop.notice(p.id, 'Hawker shift complete. You earned ' + p.tips + ' tips and ' + reports[i].tokens + ' raid tokens.');
    });
    this.publish(room, now, true);
  }
  tick(now) {
    for (const r of this.rooms.values()) {
      if (now >= r.until) this.finish(r, now);
      else if (r.start && this.advance(r, now)) this.publish(r, now);
    }
  }
}
