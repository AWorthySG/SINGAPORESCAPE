import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guildView, guildCommand, guildKey, guildWin } from '../tools/shared-island/guilds.js';

function hall() {
  const storage = new Map();
  const db = {
    get: key => structuredClone(storage.get(key)),
    put: (key, val) => storage.set(key, structuredClone(val)),
    delete: key => storage.delete(key),
  };
  const show = p => guildView(db, p);
  const act = (p, action, fields) => guildCommand(db, p, { op: 'guild.' + action, consent: true,
    self: show(p)?.members.find(m => m.self).id, ...fields });
  const join = (p, code) => act(p, 'join', { code });
  const a = { account: 'private-a', id: 'peer-a', name: 'Dawn', cls: 'sniper', channel: 'public' };
  const b = { account: 'private-b', id: 'peer-b', name: 'Cove', cls: 'rogue', channel: 'B22XYZ4Y' };
  const c = { account: 'private-c', id: 'peer-c', name: 'Reef', cls: 'rogue', channel: 'B22XYZ4Y' };
  return { db, a, b, c, show, act, join };
}

test('guild membership persists independently of island identity and consent is required', () => {
  const { db, a, b, c, show, act, join } = hall();
  assert.equal(show(a), null);
  assert.throws(() => act(a, 'create', { name: '<Hello>' }));
  assert.throws(() => act(a, 'create', { name: 'Otters', consent: false }));
  act(a, 'create', { name: 'East  Coast' });
  assert.throws(() => act(b, 'create', { name: 'east coast' }));
  assert.throws(() => join(b, '0000000000'));
  const code = show(a).code;
  assert.match(code, /^[A-Z2-9]{10}$/);
  assert.throws(() => act(b, 'join', { code, consent: false }));
  join(b, code.slice(0, 5) + '-' + code.slice(5));
  assert.throws(() => join(b, code));
  assert.throws(() => join({ ...c, name: 'cove' }, code));
  const view = show({ ...b, name: 'HiddenAlias', id: 'moved', channel: 'public' });
  assert.equal(view.members.find(m => m.self).name, 'Cove');
  assert.equal(view.members.length, 2);
  assert.equal(view.code, undefined);
  assert.doesNotMatch(JSON.stringify(view), /peer-|private-|HiddenAlias|B22XYZ4Y/);
  assert.ok(!JSON.stringify(view).includes(guildKey(db, b)));
  assert.equal(guildKey(db, b), guildKey(db, a));
});

test('guild points accumulate from wins, unlock crests and stay with the guild after leaving', () => {
  const { db, a, b, show, act, join } = hall();
  assert.equal(guildWin(db, a), null);
  act(a, 'create', { name: 'Night Owls' });
  join(b, show(a).code);
  const former = show(b).members.find(m => m.self).id;
  for (const fighter of [a, b, a, b, b]) assert.equal(guildWin(db, fighter), guildKey(db, a));
  assert.equal(show(a).rank.name, 'Jade');
  assert.equal(show(b).members.find(m => m.self).wins, 3);
  act(b, 'leave');
  assert.equal(show(b), null);
  assert.equal(show(a).points, 5);
  join(b, show(a).code);
  assert.throws(() => act(b, 'leave', { self: former }));
  assert.equal(show(b).members.find(m => m.self).wins, 0);
});

test('only the leader controls invitations and succession, and removal invalidates old codes', () => {
  const { db, a, b, c, show, act, join } = hall();
  act(a, 'create', { name: 'Westies' });
  const code = show(a).code;
  join(b, code);
  const [leader, member] = show(a).members;
  assert.throws(() => act(a, 'leave'));
  assert.throws(() => act(a, 'kick', { target: leader.id }));
  assert.throws(() => act(b, 'kick', { target: leader.id }));
  assert.throws(() => act(b, 'rotate'));
  act(a, 'rotate');
  assert.throws(() => join(c, code));
  const rotated = show(a).code;
  act(a, 'transfer', { target: member.id });
  assert.equal(show(a).code, undefined);
  assert.throws(() => join(c, rotated));
  assert.throws(() => act(a, 'rotate'));
  const next = show(b).code;
  act(b, 'kick', { target: leader.id });
  assert.equal(guildKey(db, a), null);
  assert.throws(() => join(a, next));
  const final = show(b).code;
  act(b, 'leave');
  assert.equal(show(b), null);
  assert.throws(() => join(c, final));
  act(c, 'create', { name: 'Westies' });
  assert.equal(show(c).members.length, 1);
});
