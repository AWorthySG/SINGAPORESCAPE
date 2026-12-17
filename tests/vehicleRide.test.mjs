import test from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_BY_ID } from '../src/data/abilities.js';
import { startVehicleRide, vehicleContacts, checkVehicleRide } from '../src/game/vehicleRide.js';

function road(id) {
  const ab = ABILITY_BY_ID[id];
  const player = { hp: 20, alive: true, x: 0, y: 0, _lx: 0, _ly: 0, _clear: (ax, ay, x) => x !== 5 };
  const foes = [1, 2, 3, 4, 5, 6].map(x => ({ x, y: x === 3 ? 1.3 : 0, alive: true, attackable: true, hp: 100 }));
  foes[3].ally = true;
  const game = {
    player, tickCount: 12, jobClass: ab.cls, combatMode: () => 'melee',
    bus: { emit() {} }, skills: { addXp() {} }, combatXpMult: () => 1,
    _actionNpcs: () => foes, _aoeSpares: n => n === foes[5],
    _aoeCrit: dmg => ({ dmg }), _aoeShare: dmg => dmg,
    _damageFoeFromAttack: (n, d) => { n.hp -= d; }, addHitsplat() {}, spawnHitSparks() {},
  };
  startVehicleRide(game, ab, foes[0]);
  player.vehicleRide.damage = 10;
  return { player, game, foes };
}

test('one swept contact per enemy on a return journey, no double opener or hits through walls', () => {
  for (const id of ['last_bus', 'last_delivery']) {
    const { player, game, foes } = road(id);
    player.vehicleRide.track.push(0, 0, 7, 0, 0, 0);
    vehicleContacts(game);
    assert.deepEqual(foes.map(n => n.hp), [100, 90, id === 'last_bus' ? 90 : 100, 100, 100, 100]);
    player.vehicleRide.track.push(0, 0, 7, 0);
    vehicleContacts(game);
    assert.equal(foes[1].hp, 90);
  }
});

test('rides end on expiry, interruption, teleport or class change', () => {
  for (const id of ['last_bus', 'last_delivery']) {
    for (const change of [
      g => { g.tickCount = g.player.vehicleRide.until; },
      g => { g.playerStun = 1; }, g => { g.playerRoot = 1; },
      g => { g.player.alive = false; }, g => { g.player.x += 20; },
      g => { g.jobClass = 'sniper'; },
    ]) {
      const { player, game } = road(id);
      game.tickCount = player.vehicleRide.until - 1;
      checkVehicleRide(game);
      assert.ok(player.vehicleRide);
      change(game);
      checkVehicleRide(game);
      assert.equal(player.vehicleRide, null);
    }
  }
});
