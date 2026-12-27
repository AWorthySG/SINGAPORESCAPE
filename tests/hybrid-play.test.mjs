import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sampleThumb } from '../src/engine/movepad.js';
import { Player, stickSpeed, thumbSpeed } from '../src/game/player.js';
import { nearby, readPose } from '../src/arena/islandProtocol.js';
import { SharedIsland } from '../src/game/sharedIsland.js';
import { islandRallies, meetingPlace } from '../src/game/islandTravel.js';
import { travelCues } from '../src/render/travelCues.js';
import { appLaunch } from '../src/pwa.js';

const pose = { x: 22, y: 23, dx: 1, dy: 0, activity: 'walk' };
const friend = { ...pose, name: 'Tree Frog', cls: 'sniper', id: 'd'.repeat(24) };

test('a country change at the same coordinates clears the old neighbours', () => {
  const game = { world: {} };
  const session = new SharedIsland(game, {}, () => false);
  session.receive(friend, 3000);
  assert.equal(session.visible().length, 1);
  game.world = { country: 'Malaysia' };
  assert.equal(session.visible().length, 0);
  session.changedMap();
  session.receive(friend, 3300);
  assert.equal(session.visible().length, 0);
  session.receive({ ...friend, country: 'Malaysia' }, 3400);
  assert.equal(session.visible().length, 1);
  assert.equal(nearby(pose, { ...pose, country: 'Indonesia' }), false);
  assert.equal(nearby(pose, { ...pose, x: 54 }), true);
  assert.equal(nearby(pose, { ...pose, x: 55 }), false);
});

test('legacy presence stays in Singapore and the Hall only shares bounded artwork', () => {
  const wear = Array(13).fill(0);
  const packet = { ...pose, country: 'Indonesia', wear, cue: 48, inventory: ['coins'] };
  assert.equal(readPose(packet), null);
  const shared = readPose(packet, true);
  assert.deepEqual(shared, { ...pose, country: 'Indonesia', wear, cue: 48 });
  assert.notEqual(shared.wear, wear);
  assert.equal(readPose({ ...packet, x: 300 }, true), null);
  assert.equal(readPose({ ...packet, y: 204 }, true), null);
  assert.equal(readPose({ ...packet, country: 'unknown' }, true), null);
  assert.equal(readPose({ ...packet, cue: 49 }, true).cue, undefined);
  assert.equal(readPose({ ...packet, wear: [1] }, true).wear, undefined);
});

test('meeting links suggest a known town and a camera without issuing a move', () => {
  const home = 'https://adventure.a-worthy.com/';
  for (const country of ['Malaysia', 'Indonesia']) {
    const game = { world: { country } };
    const [town] = islandRallies(game);
    assert.equal(town.country, country);
    assert.deepEqual(meetingPlace(game, town.id), town);
    const code = 'public.' + town.id;
    const cleanURL = home + '?view=3d';
    assert.deepEqual(appLaunch(cleanURL + '#island=' + code, home), { camera: '3d', view: 'island', code, cleanURL });
    assert.equal(meetingPlace(game, 'town_no_such_place'), undefined);
  }
  assert.equal(appLaunch('https://example.com/?view=3d', home), undefined);
  assert.equal(appLaunch(home + '?view=2d', home).camera, '2d');
});

test('long swipes carry the stick, reverse promptly and respect a fixed layout', () => {
  const origin = { x: 0, y: 0 }, controls = { deadZone: 10, sensitivity: 110 }, stick = {};
  const move = (clientX, fixed = false) => sampleThumb(origin, { clientX, clientY: 0 }, 40, fixed, controls, stick, {});
  move(2);
  assert.equal(stick.x, 0);
  move(200);
  assert.equal(stickSpeed(stick.x), 1);
  assert.ok(origin.x > 150);
  move(140);
  assert.ok(stick.x < 0);
  const home = origin.x;
  move(400, true);
  assert.equal(origin.x, home);
  assert.equal(thumbSpeed(.5, 0, 16), 0);
  assert.equal(thumbSpeed(undefined, 1, 48), 1);
});

test('a glancing corner never adds a second movement step', () => {
  const p = new Player(10, 10);
  p._free = (x, y) => x <= 10 || y >= 10.1;
  const distance = p._slide(.08, .003);
  assert.ok(distance > .07 && distance <= Math.hypot(.08, .003));
  assert.equal(p.fx, 10);
});

test('manual route marks turn with the route and never show an automatic route', () => {
  const path = [{ x: 4, y: 1 }, { x: 4, y: 5 }];
  const game = { player: { fx: 1, fy: 1, alive: true, path }, _manualWalk: path };
  const marks = [];
  travelCues(game, (x, y) => marks.push([x, y]));
  assert.ok(marks.length > 1 && marks.every(([x, y]) => x === 4.5 || y === 1.5));
  game._manualWalk = null;
  travelCues(game, () => assert.fail('automatic route'));
});
