import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPORTS, cupTier, gameEntryIssue, medalTier, readGames, readScoreCode, recordGame, scoreCode,
} from '../src/game/neighbourhoodGames.js';
import { FINISHES, finishAvailable, outfitOptions } from '../src/game/personal.js';

function island() {
  const stations = new Map(SPORTS.map((s, i) => [s.station, { id: s.station, x: 10 * i, y: 2 }]));
  return {
    world: { station: id => stations.get(id), zoneAt: () => null },
    player: { alive: true, x: 0, y: 2 },
    inventory: { total: 0, add(id, qty) { assert.equal(id, 'coins'); this.total += qty; } },
    msg() {},
  };
}

test('A practice record and two friendly modes never pay competition prizes', () => {
  const g = island(), sport = SPORTS[0];
  assert.equal(recordGame(g, sport.id, 'practice', 100).best, 100);
  for (const mode of ['duel', 'challenge', 'invalid']) assert.equal(recordGame(g, sport.id, mode, 100), null);
  assert.equal(recordGame(g, sport.id, 'venue', 28).coins, 0);
  assert.equal(g.neighbourhoodGames[sport.id].venue.best, 28);
  assert.equal(g.inventory.total, 0);
  assert.equal(cupTier(g), 0);
});

test('Medals pay once at the correct venue even across a saved game', () => {
  const g = island(), sport = SPORTS[0];
  assert.deepEqual([29,30,59,60,84,85,100].map(medalTier), [0,1,1,2,2,3,3]);
  assert.equal(recordGame(g, SPORTS[1].id, 'venue', 97), null);
  assert.equal(recordGame(g, sport.id, 'venue', 60).coins, 240);
  g.neighbourhoodGames = readGames(g.neighbourhoodGames);
  assert.equal(recordGame(g, sport.id, 'venue', 42).coins, 0);
  assert.equal(recordGame(g, sport.id, 'venue', 85).coins, 240);
  assert.equal(recordGame(g, sport.id, 'venue', 100).coins, 0);
  assert.equal(g.inventory.total, 480);
  assert.equal(g.neighbourhoodGames[sport.id].venue.count, 4);
});

test('The cup rewards the lowest medal across the four disciplines and preserves existing finishes', () => {
  const g = island();
  const i = FINISHES.length - 1;
  g.personal = { finish: i };
  assert.equal(finishAvailable(g, 0), true);
  assert.equal(outfitOptions(g).weaponTint, undefined);
  for (const s of SPORTS) {
    g.player.x = g.world.station(s.station).x;
    const result = recordGame(g, s.id, 'venue', 90);
    assert.equal(result.unlocked.length, s === SPORTS.at(-1) ? 3 : 0);
  }
  g.neighbourhoodGames = readGames(g.neighbourhoodGames);
  assert.equal(cupTier(g), 3);
  assert.equal(outfitOptions(g).weaponTint, FINISHES[i][1]);
});

test('Rejected rounds do not change records', () => {
  const g = island(), sport = SPORTS[0];
  g.hasNpcAttacker = () => true;
  assert.ok(gameEntryIssue(g, sport, 'practice'));
  assert.equal(recordGame(g, sport.id, 'venue', 100), null);
  g.hasNpcAttacker = () => false;
  for (const score of [-1, NaN, 0.5, 101, '100']) assert.equal(recordGame(g, sport.id, 'venue', score), null);
  assert.equal(g.neighbourhoodGames, undefined);
  assert.deepEqual(readGames({ fake: {}, carrom: { venue: { best: -1, count: 20 } } }), { carrom: {} });
});

test('Challenge codes represent one event, seed and target only', () => {
  for (const sport of SPORTS) for (const seed of [0, 1, 0xffffffff]) {
    assert.deepEqual(readScoreCode(scoreCode(sport, seed, 90).toLowerCase()), { id: sport.id, seed, target: 90 });
  }
  for (const bad of [null, 'NG1-STA-1-101', 'NG1-XYZ-0-10', 'NG1-STA-ZZZZZZZ-55', 'NG1-STA-1-5x']) {
    assert.equal(readScoreCode(bad), null);
  }
});
