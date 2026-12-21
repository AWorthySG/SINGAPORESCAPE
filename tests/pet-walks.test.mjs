import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Player } from '../src/game/player.js';
import { bond, following, readPersonal } from '../src/game/personal.js';
import { chooseOuting, currentOuting, readPetWalks, walkTile } from '../src/game/petWalks.js';

function start(id = 'kopi') {
  const events = [];
  const g = {
    pets: { active: 'pet_kopi_chick', owned: { pet_kopi_chick: 1, pet_kaya_otter: 1 } },
    playMs: 1000, player: new Player(0, 0), district: 'Kampong Glam', msg() {},
    bus: { emit(type, payload) { if (type === 'pet-outing') events.push(payload); } },
    world: { zoneAt() { return { name: g.district }; } },
  };
  const pal = following(g);
  g.player.onWalkTile = () => walkTile(g, bond);
  chooseOuting(g, pal, id);
  return { g, pal, events };
}

test('the movement hook skips placement, dodging, auto paths, and repeat tiles', () => {
  const { g } = start(), p = g.player;
  p.x = 30; p.y = 30;
  p.update(100);
  p.quickStep = { x: 1, y: 0, speed: .01, remaining: 1 };
  p.update(100);
  p.setPath([{ x: 32, y: 30 }], false);
  p.update(440);
  assert.equal(currentOuting(g).have, 0);
  p.setPath([{ x: 33, y: 30 }], false);
  g._manualWalk = p.path;
  p.update(440);
  assert.equal(currentOuting(g).have, 1);
  p.stick = { x: -1, y: 0 };
  p.update(420);
  p.stick.x = 1;
  p.update(420);
  assert.equal(currentOuting(g).have, 2);
});

test('dismissal and changes of companion cannot transfer credit, including between offspring', () => {
  const { g, pal } = start();
  g.player.stick = { x: 1, y: 0 };
  walkTile(g,bond);
  g.personal.young.push({ id: pal.id, bond: 0 });
  g.personal.child = 1;
  assert.equal(currentOuting(g), null);
  assert.equal(chooseOuting(g,pal,'forest'), false);
  assert.equal(chooseOuting(g,following(g),'coast'), true);
  assert.equal(currentOuting(g).id,'coast');
  g.pets.active = null;
  assert.equal(currentOuting(g), null);
  g.pets.active = pal.id; g.personal.child = 0;
  assert.equal(currentOuting(g).have, 1);
});

test('leg progress survives switching, pausing and save/load, then pays each reward once', () => {
  const { g, pal, events } = start('glow');
  const visit = i => { g.player.x = i; walkTile(g,bond); };
  g.player.stick = { x: 1, y: 0 };
  visit(20);
  assert.equal(currentOuting(g).have, 0);
  g.district = 'Chinatown';
  for (let i=0; i<18; i++) visit(i);
  assert.equal(pal.bond, 3);
  assert.equal(currentOuting(g).district, 'Marina Bay');
  g.district = 'Marina Bay'; visit(0);
  chooseOuting(g,pal,'forest');
  chooseOuting(g,pal,null);
  assert.equal(currentOuting(g), null);
  g.personal = readPersonal(JSON.parse(JSON.stringify(g.personal)),g.pets);
  chooseOuting(g,following(g),'glow');
  assert.equal(currentOuting(g).have, 1);
  for (let i=0; i<26; i++) visit(i);
  assert.equal(events.length, 1);
  assert.equal(events[0].id, 'glow');
  assert.equal(following(g).bond, 9);
  assert.equal(chooseOuting(g,following(g),'glow'), false);
  assert.equal(currentOuting(g), null);
});

test('older saves have no active trip, and invalid or repeated spots cannot complete a stop', () => {
  assert.equal(readPetWalks(null),undefined);
  const book = readPetWalks({ active: 'kopi', trips: {
    kopi: { step: 0, tiles: [-1, 0, 0, 1, 1, '2', 2 ** 32] },
    coast: { step: 12, day: -1 }, other: { step: 1 },
  } });
  assert.deepEqual(book, { active: 'kopi', trips: { kopi: { step: 0, tiles: [0,1] } } });
});
