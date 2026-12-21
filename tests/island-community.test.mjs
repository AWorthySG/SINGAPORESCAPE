import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Cooperation } from '../tools/shared-island/cooperation.js';
import { Community } from '../tools/shared-island/community.js';

function setup() {
  const rows = new Map(), packets = [], online = new Map();
  const db = {
    atomic: fn => fn(), get: k => structuredClone(rows.get(k)),
    put: (k, v) => rows.set(k, structuredClone(v)), delete: k => rows.delete(k),
  };
  const coop = new Cooperation(db, online, (id, packet) => packets.push([id, structuredClone(packet)]));
  const app = coop.community = new Community(coop);
  const players = ['Kaya', 'Toast', 'Teh'].map((name, i) => ({
    id: 'visitor' + i, account: 'hidden' + i, cls: 'sniper', name, pose: { x: 3, y: 4 }, channel: 'public', muted: [],
  }));
  for (const p of players) {
    online.set(p.id, p);
    app.join(p);
  }
  let now = 0;
  const say = (p, action, args = {}) => app.command(p, { op: 'community.' + action, ...args }, now += 6000);
  const last = (p, kind) => packets.findLast(([id, packet]) => id === p.id && packet.data?.kind === kind)?.[1].data;
  const [a, b, c] = players;
  const request = () => {
    say(a, 'request', { target: b.id });
    return last(b, 'contacts').contacts[0].id;
  };
  return { a, b, c, request, last, say, coop, app, packets };
}

test('a mutual contact is required, ephemeral messages stay private and both mute controls work', () => {
  const { a, b, c, request, last, say, packets } = setup();
  const id = request(), message = { id, text: 'See you at the station!' };
  assert.throws(() => say(a, 'accept', { id }));
  assert.throws(() => say(a, 'message', message));
  say(b, 'accept', { id });
  say(a, 'message', message);
  assert.equal(last(b, 'message').text, message.text);
  assert.equal(last(c, 'message'), undefined);
  assert.throws(() => say(c, 'profile', { id }));
  assert.throws(() => say(b, 'message', { id, text: 'a'.repeat(161) }));
  assert.throws(() => say(b, 'home', { id, room: { p: 4, t: [['table', 1, -20]] } }));
  say(a, 'quiet', { id, quiet: true });
  assert.throws(() => say(b, 'message', message));
  say(a, 'quiet', { id, quiet: false });
  b.muted = [a.id];
  assert.throws(() => say(a, 'message', message));
  say(b, 'block', { id });
  b.muted = [];
  assert.throws(request);
  assert.doesNotMatch(JSON.stringify(packets), /hidden[012]/);
});

test('private island codes require an explicit invitation, gear and awards require profile sharing', () => {
  const { a, b, request, last, say } = setup();
  const id = request();
  say(b, 'accept', { id });
  b.channel = 'ABCDEF12';
  say(a, 'sync');
  assert.doesNotMatch(JSON.stringify(last(a, 'contacts')), /ABCDEF12/);
  say(a, 'profile', { id });
  assert.deepEqual(last(a, 'profile').gear, []);
  say(b, 'rally', { id });
  assert.equal(last(a, 'message').channel, b.channel);
  say(b, 'settings', { favourite: 'Fishing', requests: true, messages: false, presence: false,
    gear: ['bronze_sword'], awards: ['first_blood'] });
  say(a, 'sync');
  assert.equal(last(a, 'contacts').contacts[0].online, null);
  assert.throws(() => say(a, 'message', { id, text: 'Hi' }));
  say(a, 'profile', { id });
  assert.deepEqual(last(a, 'profile').gear, ['bronze_sword']);
});

test('direct joining needs an open same-island listing and resets ready votes', () => {
  const { a, b, c, last, say, coop } = setup();
  const spec = { activity: 'merlion', friendly: true };
  say(a, 'quick', spec);
  const id = last(a, 'finder').listings[0].id;
  const team = coop.teamOf.get(a.id);
  team.seats[0].ready = true;
  b.pose.x = 300;
  say(b, 'quick', spec);
  assert.equal(coop.teamOf.get(b.id), team);
  assert.equal(team.seats[0].ready, false);
  c.channel = 'ABCDEF12';
  assert.throws(() => say(c, 'join', { ...spec, id }));
  c.channel = 'public';
  b.muted = [c.id];
  assert.throws(() => say(c, 'join', { ...spec, id }));
  b.muted = [];
  say(a, 'unlist');
  assert.throws(() => say(c, 'join', { ...spec, id }));
});

test('mentor rewards require consent and joint participation and stop at three tokens per role', () => {
  const { a, b, app, coop, request, say, last } = setup();
  const id = request();
  say(b, 'accept', { id });
  assert.throws(() => say(a, 'mentor', { id }));
  app.victory(a, new Set([a.account]));
  say(a, 'mentor', { id });
  say(b, 'approve', { id });
  app.victory(a, new Set([a.account]));
  assert.equal(coop.trades.inventory(a).items.token, 0);
  const both = new Set([a.account, b.account]);
  for (let i = 0; i < 5; ++i) for (const p of [a, b]) app.victory(p, both);
  for (const p of [a, b]) {
    assert.equal(coop.trades.inventory(p).items.token, 3);
    say(p, 'sync');
  }
  assert.ok(last(a, 'contacts').badges.includes('Kampong Guide'));
  assert.ok(last(b, 'contacts').badges.includes('Island Graduate'));
});
