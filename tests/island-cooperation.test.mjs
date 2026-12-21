import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Cooperation } from '../tools/shared-island/cooperation.js';

// Emulate the room's synchronous transaction and the wire's value semantics.
// No external network, browser or database is needed to exercise these flows.
function setup() {
  let storage = new Map();
  const db = {
    get: key => structuredClone(storage.get(key)),
    put: (key, value) => storage.set(key, structuredClone(value)),
    delete: key => storage.delete(key),
    atomic(run) {
      const previous = structuredClone(storage);
      try { return run(); }
      catch (error) { storage = previous; throw error; }
    },
  };
  const online = new Map(), out = new Map();
  const coop = new Cooperation(db, online, (id, packet) => {
    if (online.has(id)) out.set(id + ':' + packet.type, structuredClone(packet));
  });
  const read = (id, type = 'party') => out.get(id + ':' + type);
  const member = (id, cls) => ({ id, cls, name: 'Player ' + id, account: 'private-' + id,
    pose: { x: 18, y: 47 }, channel: 'public', muted: [] });
  const join = me => { online.set(me.id, me); coop.join(me); };
  const disconnect = (me, now) => { online.delete(me.id); coop.disconnect(me, now); };
  const [a, b, c] = [member('a', 'pistoler'), member('b', 'sniper'), member('c', 'monk')];
  for (const me of [a, b, c]) join(me);
  const cmd = (me, op, fields = {}, now = 0) => coop.command(me, { op, ...fields }, now);
  const invite = peer => {
    cmd(a, 'party.invite', { target: peer.id });
    cmd(peer, 'party.accept', { id: read(peer.id).data.invite.id });
  };
  const ready = (...peers) => peers.forEach(p => cmd(p, 'party.ready', { ready: true }));
  const items = p => read(p.id, 'trade').data.inventory.items;
  return { a, b, c, cmd, invite, ready, read, items, join, disconnect, coop, out };
}

test('party invites respect island, range, mute, expiry and single use', () => {
  const { a, b, c, cmd, read, coop } = setup();
  const invite = () => cmd(a, 'party.invite', { target: b.id });
  b.channel = 'ABC12345';
  assert.throws(invite);
  b.channel = a.channel;
  b.pose.x += 33;
  assert.throws(invite);
  b.pose.x -= 33;
  b.muted = [a.id];
  assert.throws(invite);
  b.muted = [];
  invite();
  const { id } = read(b.id).data.invite;
  assert.throws(() => cmd(c, 'party.accept', { id }));
  coop.tick(45000);
  assert.equal(read(b.id).data.invite, null);
  assert.throws(() => cmd(b, 'party.accept', { id }, 45001));
  cmd(a, 'party.invite', { target: b.id }, 45002);
  const next = read(b.id).data.invite.id;
  assert.notEqual(id, next);
  assert.throws(() => cmd(b, 'party.accept', { id }, 45003));
  cmd(b, 'party.accept', { id: next }, 45004);
  assert.throws(() => cmd(b, 'party.accept', { id: next }, 45005));
  assert.equal(read(b.id).data.party.players.length, 2);
});

test('the leader needs consent after roster or boss changes and cannot interrupt trades', () => {
  const { a, b, c, read, invite, ready, cmd } = setup();
  cmd(a, 'party.create');
  ready(a);
  assert.throws(() => cmd(a, 'party.start'));
  invite(b);
  assert.ok(read(a.id).data.party.players.every(p => !p.ready));
  ready(a, b);
  assert.throws(() => cmd(b, 'party.choose', { bossId: 'mangrove_hydra' }));
  assert.throws(() => cmd(b, 'party.start'));
  assert.throws(() => cmd(a, 'party.choose', { bossId: 'constructor' }));
  cmd(a, 'party.choose', { bossId: 'mangrove_hydra' });
  assert.ok(read(b.id).data.party.players.every(p => !p.ready));
  assert.throws(() => cmd(a, 'party.start'));
  ready(a, b);
  cmd(c, 'trade.invite', { target: b.id });
  assert.throws(() => cmd(a, 'party.start'));
  const { id, rev } = read(b.id, 'trade').data.trade;
  cmd(b, 'trade.cancel', { id, rev });
  cmd(a, 'party.start');
  assert.equal(read(b.id, 'raid').data.bossId, 'mangrove_hydra');
  assert.throws(() => cmd(a, 'party.kick', { target: b.id }));
  assert.throws(() => cmd(c, 'trade.invite', { target: a.id }));
});

test('reconnection restores a running battle and failure grants no prizes', () => {
  const { a, b, cmd, invite, ready, read, items, join, disconnect, coop } = setup();
  const before = items(b);
  invite(b);
  ready(a, b);
  cmd(a, 'party.start');
  const battle = read(a.id, 'raid');
  disconnect(b, 600);
  assert.equal(read(a.id).data.party.players.find(p => p.id === b.id).online, false);
  coop.tick(4000);
  join(b);
  assert.equal(read(b.id, 'raid').id, battle.id);
  assert.equal(read(b.id, 'raid').data.now, 4000);
  coop.tick(battle.data.endsAt);
  assert.equal(read(b.id).data.result.won, false);
  assert.equal(read(b.id).data.party.active, false);
  assert.deepEqual(items(b), before);
  disconnect(a, battle.data.endsAt + 1);
  coop.tick(battle.data.endsAt + 45002);
  assert.equal(read(b.id).data.party.leader, b.id);
});

test('joining a new channel removes the old battle seat during reconnect grace', () => {
  const { a, b, invite, ready, cmd, read, coop, disconnect, join } = setup();
  invite(b);
  ready(a, b);
  cmd(a, 'party.start');
  const { id, data } = read(a.id, 'raid');
  disconnect(b, 500);
  const moved = { ...b, channel: 'PRIVATE2', id: 'new-id' };
  join(moved);
  assert.equal(read(moved.id).data.party, null);
  assert.throws(() => cmd(moved, 'raid.act', { id, action: 'attack' }, data.startsAt));
  coop.tick(data.startsAt);
  assert.deepEqual(read(a.id, 'raid').data.players.map(p => p.id), [a.id]);
  assert.deepEqual(read(a.id).data.party.players.map(p => p.id), [a.id]);
});

test('two active players earn one reward each and guild credit, a spectator earns none', () => {
  const { a, b, c, cmd, invite, ready, read, items, coop, out } = setup();
  cmd(a, 'guild.create', { name: 'Kopi Club', consent: true });
  const code = read(a.id, 'guild').data.code;
  for (const peer of [b, c]) cmd(peer, 'guild.join', { code, consent: true });
  const before = [a, b, c].map(items);
  invite(b);
  invite(c);
  ready(a, b, c);
  cmd(a, 'party.start');
  const { id, data } = read(b.id, 'raid');
  assert.throws(() => cmd(a, 'raid.act', { id: 'wrong', action: 'attack' }, data.startsAt));
  // Play the actual battle using only valid player commands. The third
  // member readied up but never pressed any action button.
  for (let t = data.startsAt; t < data.endsAt && read(a.id).data.party.active; t += 900) {
    coop.tick(t);
    for (const p of [a, b]) {
      if (!read(a.id).data.party.active) break;
      const { warning } = read(p.id, 'raid').data;
      if (warning?.targets.includes(p.id) && warning.hitsAt - t <= 1300) {
        cmd(p, 'raid.act', { id, action: 'guard' }, t);
      }
      cmd(p, 'raid.act', { id, action: 'attack' }, t);
    }
  }
  assert.equal(read(a.id).data.result?.won, true);
  for (const [n, p] of [a, b].entries()) {
    assert.equal(items(p).orchid, before[n].orchid + 1);
    assert.equal(items(p).token, before[n].token + 2);
    assert.equal(read(p.id, 'guild').data.points, 2);
  }
  assert.deepEqual(items(c), before[2]);
  assert.ok(read(b.id).data.party.players.every(p => !p.ready));
  assert.throws(() => cmd(a, 'raid.act', { id, action: 'attack' }, data.endsAt));
  coop.tick(data.endsAt);
  assert.equal(items(a).token, before[0].token + 2);
  assert.equal(read(a.id, 'guild').data.points, 2);
  for (const packet of out.values()) assert.ok(!JSON.stringify(packet).includes('private-'));
});
