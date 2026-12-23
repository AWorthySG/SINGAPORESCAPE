import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { trainingBand } from '../src/data/trainingBands.js';
import { SUMMIT_MONSTERS, SUMMIT_PACK_BY_ID } from '../src/data/summitHunts.js';
import { getNpc, hpScaleFor } from '../src/data/npcs.js';
import { minimumDropLevel } from '../src/data/dropEquipment.js';
import { regionalMonster } from '../src/game/regionalLevels.js';
import { trainingSpots, bestSpotsFor } from '../src/game/skillguide.js';
import { mapTrainingTarget } from '../src/ui/terrainmap.js';
import { fightTarget } from '../src/game/whatnext.js';
import { CHAMPION_HP_MULT } from '../src/game/npc.js';

for (const layout of ['singapore', 'legacy']) {
  test(layout + ' ordinary encounters match their home range, including field forms and Monsoon hunts', () => {
    const game = new Game({ layout });
    const counts = new Map(), stray = [];
    const checked = new Set();
    for (const n of game.npcs) {
      if (!n.def.attackable || n.def.boss || n.def.fixed || n.temporary || n.ally || n.wave) continue;
      const zone = game.world.zoneAt(n.spawnX, n.spawnY);
      if (!zone) { stray.push([n.npcId, n.spawnX, n.spawnY]); continue; }
      const band = trainingBand(zone);
      const def = regionalMonster(game, n.npcId, zone.name);
      const key = zone.name + ' · ' + n.npcId;
      const pack = SUMMIT_PACK_BY_ID[n.npcId];
      if (pack) {
        assert.equal(n.def.level, pack.level, key);
        assert.equal(n.def.summitGround, pack.ground, key);
        assert.equal(n.def.aggressive, false, key);
        assert.ok(n.def.groundMove.name && !game.world.isBlocked(n.spawnX, n.spawnY), key);
      } else assert.ok(band && n.def.level >= band.lo && n.def.level <= band.hi, key);
      assert.equal(n.def.level, def.level, key);
      assert.equal(n.def.zone, zone.name, key);
      assert.equal(n.def.hpScale, hpScaleFor(n.def.level), key);
      counts.set(zone.name, (counts.get(zone.name) || 0) + 1);
      if (checked.has(def)) continue;
      checked.add(def);
      for (const row of [...def.alwaysDrop, ...def.dropTable]) {
        if (!row.nothing) assert.ok(minimumDropLevel(row.id) <= def.level, key + ' · ' + row.id);
      }
    }
    const spots = trainingSpots(game);
    assert.equal(spots.filter(s => !s.ground).length, counts.size);
    const packs = spots.filter(s => s.ground);
    assert.equal(packs.length, 8);
    assert.equal(SUMMIT_MONSTERS.length, 24);
    assert.deepEqual(packs.flatMap(s => s.ids), SUMMIT_MONSTERS.map(m => m.id));
    assert.equal(new Set(SUMMIT_MONSTERS.map(m => m.groundMove.name)).size, 24);
    const route = spots.filter(s => !s.optional);
    for (let i = 1; i < route.length; i++) {
      assert.ok(route[i - 1].hi < route[i].lo, route[i].region);
      assert.ok(route[i - 1].hi >= Math.floor((route[i].lo - 1) * .75), route[i].region);
    }
    assert.ok(counts.size >= 22 && checked.size > 1500);
    assert.deepEqual(stray, []);
    for (const level of [1, 2, 3, 5, 9, 10, 16, 20, 30, 52, 70, 100, 130, 179, 260, 405, 650, 920, 1500, 2600, 3950, 4950, 5600, 10000, 30000, 55500, 79500, 99999]) {
      game.fightLevel = () => level;
      const [best] = bestSpotsFor(game, level);
      assert.ok(best && !best.optional && best.lo <= level, 'safe choice at ' + level);
      const pin = mapTrainingTarget(game);
      assert.equal(pin?.label, best.region, 'map at ' + level);
      const target = fightTarget(game);
      assert.ok(target && !target.champion && !target.def.boss && !game.world.zoneAt(target.spawnX, target.spawnY).wilderness, 'fight at ' + level);
      assert.ok(target.def.level >= Math.floor(level * .75) && target.def.level <= level + 20, 'suitable at ' + level);
    }
  });
}

test('a promoted visitor respawns at the same local level without changing its species elsewhere', () => {
  const game = new Game();
  const route = new Set(trainingSpots(game).filter(s => !s.optional).map(s => s.region));
  const n = game.npcs.find(n => route.has(n.def.zone) && n._homeProfile && !n.champion && !n._spawnOpts &&
    n.def.level > 100 && n.def.level !== getNpc(n.npcId).level);
  const original = getNpc(n.npcId).level;
  const { level, maxHp, maxHit, dropTable } = n.def;
  n.makeChampion();
  assert.equal(n.maxHp, Math.round(n._homeProfile.maxHp * CHAMPION_HP_MULT));
  n.die();
  n.respawn();
  assert.equal(n.def.level, level);
  assert.equal(n.maxHp, maxHp);
  assert.equal(n.def.maxHit, maxHit);
  assert.equal(n.def.dropTable, dropTable);
  assert.equal(getNpc(n.npcId).level, original);
  game.player.x = n.spawnX;
  game.player.y = n.spawnY;
  assert.equal(bestSpotsFor(game, level)[0].region, n.def.zone);
});

test('bounties pay only for the requested population of a shared species', () => {
  const game = new Game();
  const other = game.npcs.find(n => n._homeProfile && game.firstHabitat.get(n.npcId).level < n.def.level);
  const { npcId: id, def: { zone } } = other;
  const task = { id, zone, need: 5, have: 0 };
  game.bounties.list = [task];
  game.progressBounties(game.npcs.find(n => n.npcId === id && n.def.zone !== zone));
  assert.equal(task.have, 0);
  game.progressBounties(other);
  assert.equal(task.have, 1);
});
