import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CombatClarity, combatPressure } from '../src/render/combatClarity.js';
import { crowdBudget } from '../src/world-3d/crowd.js';

const makeScene = () => ({
  now: 500, heroPos: { x: 4, z: 5 },
  game: { player: {}, world: {}, graphicsProfile: 'automatic', effects: [], particles: [], cfx: { live: 0 } },
});

test('crowds use only the camera count and recover gradually after a raid volley', () => {
  const scene = makeScene(), { game } = scene;
  game.townRaid = { pillage: true };
  crowdBudget(scene, 3, 0);
  assert.equal(scene.crowd, 0);
  assert.equal(scene.actorBudget, 13);
  crowdBudget(scene, 18, 6);
  assert.equal(scene.crowd, 2);
  assert.equal(scene.actorBudget, 5);
  scene.now += 800;
  crowdBudget(scene, 3, 0);
  assert.equal(scene.crowd, 2);
  scene.now += 200;
  crowdBudget(scene, 3, 0);
  assert.equal(scene.crowd, 1);
  scene.now += 600;
  crowdBudget(scene, 3, 0);
  assert.equal(scene.crowd, 0);
});

test('camera cuts, changing countries and photo mode discard old crowd limits', () => {
  const scene = makeScene();
  for (const change of [() => { scene.heroPos.x += 40; }, () => { scene.game.world = {}; },
    () => { scene.game.photoMode = true; }]) {
    crowdBudget(scene, 60, 12);
    assert.equal(scene.crowd, 2);
    change();
    crowdBudget(scene, 3, 0);
    assert.equal(scene.crowd, 0);
  }
  crowdBudget(scene, 90, 20);
  assert.equal(scene.crowd, 0);
  assert.equal(scene.actorBudget, 21);
});

test('Ultra restores the full frame immediately after an automatic crowd limit', () => {
  const scene = makeScene();
  crowdBudget(scene, 52, 23);
  assert.equal(scene.crowd, 2);
  scene.game.graphicsProfile = 'ultra';
  crowdBudget(scene, 52, 23);
  assert.equal(scene.crowd, 0);
  assert.equal(scene.actorBudget, 13);
});

test('siege attacks and busy raid streets use the shared battle presentation', () => {
  const { game } = makeScene();
  assert.equal(combatPressure(game, true), false);
  game.player.action = { type: 'siege' };
  assert.equal(combatPressure(game, true), true);
  game.player.action = null;
  game.townRaid = { pillage: true };
  assert.equal(combatPressure(game, true), true);
  game.photoMode = true;
  assert.equal(combatPressure(game, true), false);
});

test('interleaved hits group by target, keeping warnings, held damage and hero hits separate', () => {
  const { game } = makeScene(), focus = game.player.target = {}, other = {}, clarity = new CombatClarity();
  const hit = (entity, dmg, flags) => ({ entity, dmg, type: 'hitsplat', fan: 1, life: 500, ...flags });
  const events = game.effects = [
    hit(focus, 7), hit(other, 5), hit(focus, 4, { fan: -1 }), hit(game.player, 5),
    hit(focus, 9, { weak: true }), hit(other, 1, { crit: true }), hit(other, 6),
    hit(focus, 7, { _heldDmg: 2, _heldHits: 1 }), hit(other, 2), hit(focus, 3, { _showAt: 101 }),
    hit(game.player, 2), hit(focus, 4, { text: 'Block' }), hit(other, 100, { life: 0 }),
  ];
  const rows = clarity.labels(game, 100);
  assert.deepEqual(rows.map(e => e.dmg), [13, 1, 14, 4, 9, 4, 5, 2]);
  assert.equal(rows[0].hits, 3);
  assert.equal(rows[2]._heldDmg, 2);
  assert.equal(rows[2]._heldHits, 1);
  assert.equal(rows[5].text, 'Block');
  assert.equal(events[0].dmg, 7);
  clarity.clear();
  assert.ok(clarity.copies.every(c => !c.entity));
  assert.equal(clarity.last.size, 0);
});
