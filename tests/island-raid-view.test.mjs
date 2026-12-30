import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Portrait } from '../src/world-3d/portrait.js';
import { raidDensity, raidPrompt } from '../src/ui/islandRaidView.js';
import { createRaid, publicRaid } from '../tools/shared-island/raid.js';

function sample() {
  const raid = publicRaid(createRaid('night_safari_tiger', [
    { id: 'a', cls: 'sniper', name: 'Rain' },
    { id: 'b', cls: 'monk', name: 'Sun' },
  ], 0));
  raid.warning = { targets: ['a'], name: 'Pounce', damage: 42, startedAt: 4400, hitsAt: 7000 };
  return raid;
}

test('party prompts distinguish who is marked, the guard window and existing protection', () => {
  const raid = sample();
  const [a, b] = raid.players;
  assert.match(raidPrompt(raid, a, 0)[0], /Starting in 3/);
  assert.match(raidPrompt(raid, a, 4500)[1], /Wait to guard/);
  assert.match(raidPrompt(raid, a, 6000)[1], /Guard now/);
  assert.match(raidPrompt(raid, b, 6000)[1], /Ally targeted/);
  a.cd.guard = 8000;
  assert.match(raidPrompt(raid, a, 6200)[1], /cooling down/);
  a.guardUntil = 7000;
  assert.equal(raidPrompt(raid, a, 6200)[2], 'safe');
});

test('an interrupt alert gives way to personal danger, then resurrection guidance', () => {
  const raid = sample();
  const [a, b] = raid.players;
  raid.warning.breakLeft = 35;
  assert.match(raidPrompt(raid, a, 5500)[1], /35 more damage/);
  assert.equal(raidPrompt(raid, a, 6000)[2], 'danger');
  assert.equal(raidPrompt(raid, b, 6000)[2], 'break');
  raid.warning = null;
  a.hp = 0;
  assert.equal(raidPrompt(raid, a, 7050)[0], 'Knocked down');
  assert.match(raidPrompt(raid, b, 7050)[1], /Use Aid/);
});

test('the raid field respects the device and effects budgets without changing its CSS size', () => {
  const phone = { deviceProfile: { detected: 'phone' } };
  assert.equal(raidDensity(phone, 400, 300, 3), 2);
  assert.equal(raidDensity({ ...phone, lowFx: true }, 400, 300, 3), 1.5);
  assert.ok(raidDensity(phone, 1800, 1200, 2) < 1);
  assert.equal(raidDensity(null, 900, 400, 1), 1);
});

test('a raid copy preserves its rings, a normal portrait clears its own field', () => {
  const gl = new Proxy({}, { get: () => () => {} });
  const portrait = Object.assign(Object.create(Portrait.prototype), {
    scene: { canvas: { width: 500, height: 400 }, gl, game: { lowFx: true } },
    mesh: { count: 24 }, painter: { draw() {} },
  });
  const calls = [];
  const ctx = { canvas: { width: 200, height: 200 },
    save() {}, restore() {}, setTransform() {},
    clearRect() { calls.push('clear'); }, drawImage() { calls.push('draw'); },
  };
  const cam = { width: 200, height: 200 };
  portrait.copy(ctx, cam, 0, 24, 0, true);
  assert.deepEqual(calls, ['draw']);
  portrait.copy(ctx, cam, 0, 24);
  assert.deepEqual(calls, ['draw', 'clear', 'draw']);
});
