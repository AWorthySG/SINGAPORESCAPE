import assert from 'node:assert/strict';
import { test } from 'node:test';
import { VALID_CLASSES } from '../src/arena/rules.js';
import { RAID_BOSSES, raidKit } from '../src/arena/islandRaid.js';
import { createRaid, advanceRaid, actRaid, publicRaid } from '../tools/shared-island/raid.js';

const players = [
  { id: 'a', cls: 'sniper', name: 'Kay', perk: 'fang', privateId: 'never relay' },
  { id: 'b', cls: 'priest', name: 'Tiger', perk: 'orchid' },
];
const room = (boss = 'merlion') => createRaid(boss, players, 0);

test('require 2 to 4 unique players and support all playable classes', () => {
  assert.equal(createRaid('merlion', [players[0]], 0), null);
  assert.equal(createRaid('merlion', [players[0], players[0]], 0), null);
  assert.equal(createRaid('merlion', Array.from({ length: 5 }, (_, i) => ({ ...players[0], id: String(i) })), 0), null);
  assert.equal(createRaid('constructor', players, 0), null);
  for (const cls of VALID_CLASSES) {
    assert.ok(raidKit(cls)?.name, cls);
    const raid = createRaid('merlion', [players[0], { ...players[1], cls, perk: 'scale' }], 0);
    assert.equal(raid.players[1].maxHp, 115);
    assert.equal(actRaid(raid, 'b', 'skill', raid.startsAt), '');
    assert.ok(raid.hp < raid.maxHp);
    assert.ok(!JSON.stringify(publicRaid(raid)).includes('never relay'));
  }
});

test('only manual hits count and the server tracks per-player cooldowns', () => {
  const raid = room();
  assert.ok(actRaid(raid, 'a', 'attack', 2999));
  assert.ok(actRaid(raid, 'c', 'attack', 3000));
  assert.ok(actRaid(raid, 'a', { damage: 100 }, 3000));
  assert.ok(actRaid(raid, 'a', 'constructor', 3000));
  assert.ok(actRaid(raid, 'b', 'aid', 3000));
  assert.equal(actRaid(raid, 'a', 'attack', 3000), '');
  assert.ok(actRaid(raid, 'a', 'attack', 3001));
  assert.ok(actRaid(raid, 'a', 'skill', 3329));
  assert.equal(actRaid(raid, 'b', 'attack', 3329), '');
  assert.equal(raid.hp, raid.maxHp - 13 - 12);
  assert.equal(raid.players[0].contribution, 13);
  assert.equal(actRaid(raid, 'a', 'skill', 3330), '');
});

test('late guard cannot undo an impact, and Aid revives first', () => {
  const raid = room();
  advanceRaid(raid, raid.startsAt + 1400);
  const hit = raid.warning.hitsAt;
  raid.players[0].hp = 12;
  assert.equal(actRaid(raid, 'b', 'guard', hit - 800), '');
  assert.ok(actRaid(raid, 'a', 'guard', hit));
  assert.deepEqual(raid.players.map(p => p.hp), [0, 100]);
  assert.equal(actRaid(raid, 'b', 'aid', hit + 1), '');
  assert.equal(raid.players[0].hp, 52);
  assert.equal(raid.players[1].lastTarget, 'a');
  assert.equal(raid.players[1].contribution, 52);
  assert.ok(raid.players[0].guardUntil > hit + 1);
});

test('phase two pounces change targets, and telegraphs survive a JSON round trip', () => {
  const raid = room('night_safari_tiger');
  raid.hp = raid.maxHp / 2;
  actRaid(raid, 'a', 'attack', raid.startsAt);
  assert.equal(raid.phase, 2);
  advanceRaid(raid, raid.nextAt);
  assert.deepEqual(raid.warning.targets, ['a']);
  const resumed = JSON.parse(JSON.stringify(raid));
  advanceRaid(resumed, raid.warning.hitsAt + 350);
  assert.deepEqual(resumed.warning.targets, ['b']);
  assert.equal(resumed.warning.name, 'Second pounce');
});

test('Hydra regrowth is stopped by coordinated damage before the deadline', () => {
  const raid = room('mangrove_hydra');
  raid.hp -= 200;
  advanceRaid(raid, raid.nextAt);
  advanceRaid(raid, raid.nextAt);
  advanceRaid(raid, raid.nextAt);
  assert.equal(raid.warning.name, 'Regrowth');
  const ignored = JSON.parse(JSON.stringify(raid));
  advanceRaid(ignored, raid.warning.hitsAt);
  assert.ok(ignored.hp > raid.hp);
  const t = raid.now;
  for (const p of raid.players) assert.equal(actRaid(raid, p.id, 'attack', t), '');
  assert.ok(raid.warning.breakLeft);
  for (const p of raid.players) assert.equal(actRaid(raid, p.id, 'skill', t + 500), '');
  assert.equal(raid.warning, null);
  assert.match(raid.event.text, /interrupted/);
});

test('victory and loss close the battle for all players and cannot be reversed', () => {
  for (const boss of Object.keys(RAID_BOSSES)) {
    const won = room(boss);
    won.hp = 2;
    assert.equal(actRaid(won, 'a', 'attack', won.startsAt), '');
    assert.equal(won.status, 'won');
    assert.ok(actRaid(won, 'b', 'attack', won.startsAt));
    advanceRaid(won, won.endsAt + 1);
    assert.equal(won.status, 'won');
    assert.equal(won.players[0].contribution, 2);
    const lost = room(boss);
    advanceRaid(lost, lost.endsAt);
    assert.equal(lost.status, 'lost');
    assert.ok(actRaid(lost, 'a', 'attack', lost.endsAt + 1));
    assert.equal(lost.hp, lost.maxHp);
  }
});
