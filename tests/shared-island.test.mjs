import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SharedIsland, localPose } from '../src/game/sharedIsland.js';
import { appLaunch } from '../src/pwa.js';

const visitor = { id: 'a'.repeat(24), name: 'Myna', cls: 'sniper', x: 10, y: 20, dx: 1, dy: 0, activity: 'walk' };

test('local poses describe the current animation without sharing targets or inventory', () => {
  const player = { fx: 8.5, fy: 12, facing: { dx: -1, dy: 0 }, inventory: ['coins'] };
  assert.deepEqual(localPose({ player }), { x: 8.5, y: 12, dx: -1, dy: 0, activity: 'idle' });
  for (const [type, activity] of Object.entries({ woodcut: 'chop', mine: 'mine', fish: 'fish', hunt: 'gather', attack: 'fight' })) {
    player.action = { type, target: 'private' };
    assert.deepEqual(localPose({ player }), { x: 8.5, y: 12, dx: -1, dy: 0, activity });
  }
  player.isMoving = true;
  assert.equal(localPose({ player }).activity, 'walk');
});

test('walking blends between samples, station rides snap and reactions expire', t => {
  let now = 1000;
  t.mock.method(Date, 'now', () => now);
  const island = new SharedIsland({}, {}, () => false);
  island.receive(visitor, now);
  const [peer] = island.visible();
  island.receive({ ...visitor, x: 12, emote: 'wave', left: 125 }, now);
  now += 50;
  assert.equal(island.visible()[0], peer);
  assert.equal(peer.x, 10.8);
  assert.equal(peer.emote, 'wave');
  now += 75;
  assert.equal(island.visible()[0].x, 12);
  assert.equal(peer.emote, '');
  island.receive({ ...visitor, x: 500, y: 360 }, now);
  assert.deepEqual([island.visible()[0].x, peer.y], [500, 360]);
});

test('self and invalid visitors stay hidden and mute survives a new movement packet', () => {
  const island = new SharedIsland({}, {}, () => false);
  island.id = 'b'.repeat(24);
  for (const bad of [{ id: island.id }, { cls: 'unknown' }, { x: NaN }, { name: '<tag>' }]) {
    island.receive({ ...visitor, ...bad }, 1000);
  }
  assert.deepEqual(island.visible(), []);
  island.receive(visitor, 1000);
  island.select(visitor.id);
  assert.equal(island.visible()[0].selected, true);
  island.mute(visitor.id);
  island.receive({ ...visitor, activity: 'mine' }, 1100);
  assert.deepEqual(island.visible(), []);
  assert.equal(island.approach(visitor.id), false);
  island.unmute(visitor.id);
  assert.equal(island.visible()[0].selected, false);
  assert.equal(island.visible()[0].activity, 'mine');
});

test('meetup links return only a view suggestion and remove the invitation from the URL', () => {
  const home = 'https://adventure.a-worthy.com/';
  for (const code of ['public.mayflower', 'ABCD2345.ang_mo_kio']) {
    assert.deepEqual(appLaunch(home + '?open=arena#island=' + code, home), { view: 'island', code, cleanURL: home });
  }
  for (const url of ['https://other.test/#island=public.mayflower', home + 'api/#island=public.mayflower',
    home + '#island=ABC.mayflower', home + '#island=public.mayflower&join=1', home + '#island=public.']) {
    assert.equal(appLaunch(url, home), undefined);
  }
});
