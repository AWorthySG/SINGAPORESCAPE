// The public ID belongs to this island only. A friendship has a fresh, random
// handle visible to its two participants. Neither that handle nor a name
// authorises access without a matching record on the authenticated account.
import { RAID_BOSSES } from '../../src/arena/islandRaid.js';

const key = account => 'contacts:' + account;
const check = (ok, message) => { if (!ok) throw new Error(message); };
const allowed = ['Exploring', 'Boss battles', 'Fishing', 'Crafting', 'Trading', 'Hawkering', 'PvP'];
const activities = new Set([...Object.keys(RAID_BOSSES), 'fishing', 'gathering', 'hawker', 'mentor', 'explore']);
const load = (db, account) => db.get(key(account)) || {
  links: [], blocked: [], seen: 0, wins: 0, teaching: 0, learning: 0,
  settings: { requests: true, messages: true, presence: true, favourite: 'Exploring' },
};
const linkTo = (book, account) => book.links.find(row => row.account === account);
const connected = (a, b) => a && b && !a.muted?.includes(b.id) && !b.muted?.includes(a.id);
const refs = (ids, n) => Array.isArray(ids) ? ids.filter(id => typeof id === 'string' && /^[a-z0-9_]{1,90}$/.test(id)).slice(0, n) : [];
const badges = record => [
  record.teaching >= 3 && 'Kampong Guide', record.learning >= 3 && 'Island Graduate',
  record.wins >= 1 && (record.wins >= 10 ? 'Raid veteran' : 'Boss slayer'),
].filter(Boolean);

function room(data) {
  const valid = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
  check(valid(data?.p, 6) && Array.isArray(data.t) && data.t.length <= 12 &&
    data.t.every(row => Array.isArray(row) && row.length === 3 && refs([row[0]], 1).length &&
      valid(row[1], 100) && valid(row[2], 100)), 'Invalid home layout.');
  return { p: data.p, t: data.t };
}

export class Community {
  constructor(coop) {
    this.coop = coop;
    this.db = coop.db;
    this.live = new Map();
  }

  restore(me) { this.live.set(me.account, me); }

  join(me) {
    this.restore(me);
    this.refresh(me, true);
  }

  disconnect(me, now) {
    this.live.delete(me.account);
    const book = load(this.db, me.account);
    if (book.links.length && book.settings.presence) {
      book.seen = now;
      this.db.put(key(me.account), book);
      this.notifyFriends(book);
    }
    const team = this.coop.teamOf.get(me.id);
    if (team?.leader === me.id) delete team.listing;
  }

  mute(me, target) {
    const peer = this.coop.online.get(target);
    this.refresh(me);
    if (peer && peer.channel === me.channel && linkTo(load(this.db, me.account), peer.account)) this.refresh(peer);
  }

  send(me, data) { this.coop.send(me.id, { type: 'community', data }); }
  notifyFriends(book) {
    for (const row of book.links) {
      const peer = this.live.get(row.account);
      if (row.state === 'friend' && peer) this.send(peer, { kind: 'refresh' });
    }
  }
  canInvite(me, peer) {
    if (!connected(me, peer) || me.channel !== peer.channel) return false;
    const a = load(this.db, me.account), b = load(this.db, peer.account);
    const link = linkTo(a, peer.account);
    return link?.state === 'friend' && !link.quiet && !linkTo(b, me.account)?.quiet &&
      a.settings.messages && b.settings.messages;
  }
  refresh(me, friends = false) {
    if (!me) return;
    const book = load(this.db, me.account);
    const contacts = book.links.map(row => {
      const other = this.live.get(row.account);
      const own = { id: row.id, state: row.state, name: row.name, cls: row.cls };
      if (row.state !== 'friend') return own;
      const peer = load(this.db, row.account);
      const back = linkTo(peer, me.account);
      const hidden = row.quiet || back?.quiet || other && !connected(me, other);
      const visible = !hidden && peer.settings.presence;
      return {
        ...own, quiet: !!row.quiet, role: row.role, guided: row.guided || 0,
        name: visible && other ? other.name : row.name, cls: visible && other ? other.cls : row.cls,
        online: visible ? !!other : null, seen: visible ? peer.seen : null,
        same: !!(visible && other && other.channel === me.channel),
        canTalk: !hidden && peer.settings.messages && book.settings.messages,
        favourite: hidden ? null : peer.settings.favourite, badges: hidden ? [] : badges(peer),
      };
    });
    this.send(me, { kind: 'contacts', contacts, settings: book.settings, wins: book.wins,
      teaching: book.teaching, learning: book.learning, badges: badges(book),
      blocks: book.blocked.map(({ id, name }) => ({ id, name })) });
    if (friends) this.notifyFriends(book);
  }

  // The board advertises no coordinates. A leader opts their party in, and a
  // join must still check capacity, current membership and every member's mute.
  visibleTo(me, team) {
    const leader = this.coop.online.get(team.leader);
    return !!team.listing && !team.raid && team.listing.owner === team.leader &&
      leader?.channel === me.channel && team.seats.every(p => connected(me, this.coop.online.get(p.id)));
  }
  board(me) {
    const listings = [];
    for (const team of this.coop.teams) {
      if (!this.visibleTo(me, team)) continue;
      const leader = this.coop.online.get(team.leader);
      listings.push({ id: team.listing.id, activity: team.listing.activity, friendly: team.listing.friendly,
        name: leader.name, cls: leader.cls, size: team.seats.length, mine: me.id === team.leader });
    }
    this.send(me, { kind: 'finder', listings });
  }
  finder(me, msg) {
    const coop = this.coop;
    let team = coop.teamOf.get(me.id);
    if (msg.op === 'community.unlist') {
      check(team?.leader === me.id, 'Only the leader can close this listing.');
      delete team.listing;
    } else if (msg.op !== 'community.board') {
      check(!coop.trades.busy(me) && !coop.kitchen?.busy(me.id), 'Finish your current activity first.');
      check(activities.has(msg.activity), 'Choose a listed activity.');
      if (msg.op === 'community.quick' || msg.op === 'community.join') {
        check(!team, 'Leave your party before joining another.');
        const match = [...coop.teams].find(t => this.visibleTo(me, t) && t.seats.length < 4 &&
          t.listing.activity === msg.activity && (!msg.friendly || t.listing.friendly) &&
          (msg.op === 'community.quick' || t.listing.id === msg.id));
        if (match) {
          coop.addGuest(me, match);
          this.board(coop.online.get(match.leader));
          coop.notice(match.leader, me.name + ' joined your open party.');
          this.send(me, { kind: 'joined', activity: match.listing.activity });
          return;
        }
        check(msg.op === 'community.quick', 'This group is full or no longer listed.');
      }
      team ||= coop.create(me);
      check(team.leader === me.id && !team.raid && team.seats.length < 4, 'Only the leader of an open party can list it.');
      if (Object.hasOwn(RAID_BOSSES, msg.activity) && team.bossId !== msg.activity) {
        team.bossId = msg.activity;
        for (const p of team.seats) p.ready = false;
        coop.roster(team);
      }
      team.listing = { id: crypto.randomUUID(), activity: msg.activity, friendly: !!msg.friendly, owner: team.leader };
    }
    this.board(me);
  }

  command(me, msg, now) {
    const { op } = msg;
    if (op === 'community.sync') {
      if (now < me.nextContactSync) return;
      me.nextContactSync = now + 700;
      return this.refresh(me);
    }
    if (['community.list', 'community.unlist', 'community.quick', 'community.join', 'community.board'].includes(op)) {
      check(now >= (me.nextBoard || 0), 'Please wait a moment.');
      me.nextBoard = now + 200;
      return this.finder(me, msg);
    }
    check(now >= (me.nextContact || 0), 'Please wait a moment.');
    me.nextContact = now + 350;
    const book = load(this.db, me.account);
    const save = () => this.db.put(key(me.account), book);
    if (op === 'community.settings') {
      const f = msg.favourite;
      check(allowed.includes(f), 'Select a favourite activity.');
      book.settings = { requests: !!msg.requests, messages: !!msg.messages, presence: !!msg.presence, favourite: f,
        gear: refs(msg.gear, 10), awards: refs(msg.awards, 3) };
      if (!book.settings.presence) book.seen = 0;
      save();
      return this.refresh(me, true);
    }
    if (op === 'community.unblock') {
      book.blocked = book.blocked.filter(b => b.id !== msg.id);
      save();
      return this.refresh(me);
    }
    let row = book.links.find(p => p.id === msg.id);
    if (op === 'community.request') {
      check(now >= (me.nextFriendRequest || 0), 'Wait a few seconds before another request.');
      me.nextFriendRequest = now + 5000;
      const peer = this.coop.peer(me, msg.target);
      const target = load(this.db, peer.account);
      check(!linkTo(book, peer.account), 'Find this player in Friends or Requests.');
      check(target.settings.requests && !target.blocked.some(b => b.account === me.account) &&
        !book.blocked.some(b => b.account === peer.account), 'This player is unavailable.');
      check(book.links.length < 32 && target.links.length < 32 &&
        [book, target].every(b => b.links.filter(p => p.state !== 'friend').length < 8), 'A contact list is full.');
      const id = crypto.randomUUID();
      const ref = ({ name, cls, account }, state) => ({ id, name, cls, account, state });
      book.links.push(ref(peer, 'sent'));
      target.links.push(ref(me, 'received'));
      this.db.atomic(() => { save(); this.db.put(key(peer.account), target); });
      this.refresh(me);
      this.refresh(peer);
      return this.coop.notice(me.id, 'Friend request sent to ' + peer.name + '.');
    }
    check(row, 'This contact is no longer available.');
    const peer = this.live.get(row.account), target = load(this.db, row.account);
    const back = linkTo(target, me.account);
    check(back && back.id === row.id, 'Refresh your friends list.');
    if (op === 'community.remove' || op === 'community.block') {
      if (op === 'community.block') {
        check(book.blocked.length < 64, 'Unblock a player before adding another.');
        book.blocked.push({ id: crypto.randomUUID(), account: row.account, name: row.name });
      }
      book.links.splice(book.links.indexOf(row), 1);
      target.links.splice(target.links.indexOf(back), 1);
    } else if (op === 'community.accept') {
      check(row.state === 'received' && back.state === 'sent', 'Choose a pending request.');
      row.state = back.state = 'friend';
    } else {
      check(row.state === 'friend' && back.state === 'friend', 'Accept the friend request first.');
      if (op === 'community.quiet') row.quiet = !!msg.quiet;
      else if (op === 'community.end') {
        delete row.role;
        delete back.role;
      }
      else {
        check(!row.quiet && !back.quiet && (!peer || connected(me, peer)), 'This contact is unavailable.');
        if (op === 'community.profile') {
          return this.send(me, { kind: 'profile', id: row.id, gear: target.settings.gear || [], awards: target.settings.awards || [],
            wins: target.wins, teaching: target.teaching, learning: target.learning });
        }
        if (op === 'community.mentor' || op === 'community.approve') {
          const ask = op === 'community.mentor';
          check(ask ? !row.role && !back.role && book.wins > 0 : row.role === 'invited' && back.role === 'offered',
            'Win a raid before offering to mentor a friend.');
          check([book, target].every(b => !b.links.some(p => p.id !== row.id && p.role)), 'Finish your current mentorship first.');
          row.role = ask ? 'offered' : 'apprentice';
          back.role = ask ? 'invited' : 'mentor';
        } else {
          check(connected(me, peer), 'This contact is unavailable.');
          if (op === 'community.invite') {
            check(target.settings.messages && book.settings.messages && target.settings.presence &&
              me.channel === peer.channel && !this.coop.teamOf.get(me.id)?.raid, 'Meet on the same island with messages on.');
            check(now >= (me.nextInvite || 0), 'Please wait a moment before another invitation.');
            me.nextInvite = now + 1800;
            return this.coop.invite(me, peer, now, true);
          }
          check(book.settings.messages && target.settings.messages && target.settings.presence,
            'Both friends need to allow messages and your friend must be visible.');
          check(now >= (me.nextMessage || 0), 'Wait a moment between messages.');
          me.nextMessage = now + 1200;
          const packet = { kind: 'message', name: me.name, id: back.id, at: now };
          if (op === 'community.message') {
            const text = typeof msg.text === 'string' && msg.text.trim();
            check(text && text.length <= 160 && !/[\p{Cc}\p{Cf}]/u.test(text), 'Use a single line of up to 160 characters.');
            packet.text = text;
          } else if (op === 'community.rally') packet.channel = me.channel;
          else if (op === 'community.home') packet.room = room(msg.room);
          else throw new Error('Unknown contact action.');
          this.send(peer, packet);
          return this.send(me, { ...packet, own: true });
        }
      }
    }
    this.db.atomic(() => { save(); this.db.put(key(row.account), target); });
    this.refresh(me);
    this.refresh(peer);
  }

  // Called inside the same transaction as the raid rewards. Both participants
  // must have contributed. Account milestones survive re-pairing, so changing
  // partners cannot reset the introductory rewards.
  victory(seat, contributors) {
    const book = load(this.db, seat.account);
    book.wins++;
    const row = book.links.find(link => ['mentor', 'apprentice'].includes(link.role) &&
      !link.quiet && contributors.has(link.account));
    let extra = '';
    if (row && !linkTo(load(this.db, row.account), seat.account)?.quiet) {
      const field = row.role === 'mentor' ? 'teaching' : 'learning';
      row.guided = (row.guided || 0) + 1;
      book[field]++;
      if (book[field] <= 3) {
        const vault = this.coop.trades.inventory(seat);
        if (vault.items.token < 999999999) {
          vault.items.token++;
          this.coop.trades.save(seat, vault);
          extra = ' · +1 mentor raid token';
        }
        if (book[field] === 3) extra += ' · ' + (field === 'teaching' ? 'Kampong Guide' : 'Island Graduate');
      }
    }
    this.db.put(key(seat.account), book);
    return extra;
  }
}
