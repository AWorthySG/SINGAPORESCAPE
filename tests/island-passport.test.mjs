import test from 'node:test';
import assert from 'node:assert/strict';
import { RAIL_CASES } from '../src/data/railCases.js';
import { RAIL_STATIONS } from '../src/data/transport.js';
import {
  CASE_COINS, selectCase, currentCase, nameStop, inspectStop, solveCase, railAlbum, claimLine, readPassport, readPhonePins,
} from '../src/game/passport.js';

function island() {
  const stations = RAIL_STATIONS.map((s, i) => ({ ...s, x: i * 10 + 10, y: 40 }));
  return {
    world: { stations, station: id => stations.find(s => s.id === id), zoneAt: () => null },
    stationsFound: new Set(['kampong_glam']), player: { alive: true, x: 0, y: 0 },
    inventory: { goods: {}, add(id, qty) { this.goods[id] = (this.goods[id] || 0) + qty; } },
    msg() {},
  };
}

test('An interchange has one stamp in the book and one on each connecting line', () => {
  const game = island();
  game.stationsFound.add('ang_mo_kio');
  const { have, lines, all } = railAlbum(game);
  assert.equal(have, 1);
  assert.deepEqual(lines.filter(l => l.have).map(l => l.id), ['NS', 'CR']);
  assert.equal(new Set(lines.flatMap(l => l.stops.map(s => s.id))).size, all.length);
  for (const line of lines) {
    for (const s of line.stops) game.stationsFound.add(s.id);
    assert.ok(claimLine(game, line.id));
    game.passport = readPassport(game.passport);
    assert.equal(claimLine(game, line.id), false);
  }
  assert.equal(game.inventory.goods.forager_lamp, lines.length);
});

test('A partial map or a missing station cannot qualify a line for its reward', () => {
  const game = island();
  const [line] = railAlbum(game).lines;
  const missed = line.stops.at(-1);
  for (const s of line.stops.slice(0, -1)) game.stationsFound.add(s.id);
  assert.equal(claimLine(game, line.id), false);
  game.world.stations = game.world.stations.filter(st => st.id !== missed.id);
  assert.equal(claimLine(game, line.id), false);
});

test('Every case can be solved once, after identifying and visiting each real stop', () => {
  const game = island();
  for (const s of game.world.stations) game.stationsFound.add(s.id);
  for (const story of RAIL_CASES) {
    assert.ok(selectCase(game, story.id));
    assert.equal(solveCase(game, story.id, story.answer), false);
    for (const [i, stop] of story.stops.entries()) {
      const station = game.world.station(stop.id);
      assert.equal(stop.choices.length, 3);
      assert.ok(stop.choices.every(id => game.world.station(id)));
      assert.ok(stop.choices.includes(stop.id));
      assert.equal(nameStop(game, story.id, i, stop.choices.find(id => id !== stop.id)), false);
      assert.ok(nameStop(game, story.id, i, stop.id));
      assert.equal(inspectStop(game, story.id, i), false);
      Object.assign(game.player, { x: station.x, y: station.y });
      game.passport = readPassport(game.passport);
      assert.ok(inspectStop(game, story.id, i));
      assert.equal(inspectStop(game, story.id, i), false);
    }
    assert.equal(solveCase(game, story.id, (story.answer + 1) % 3), false);
    assert.ok(solveCase(game, story.id, story.answer));
    game.passport = readPassport(game.passport);
    assert.equal(solveCase(game, story.id, story.answer), false);
    assert.equal(selectCase(game, story.id), false);
  }
  assert.equal(game.inventory.goods.coins, RAIL_CASES.length * CASE_COINS);
});

test('Switching cases preserves clues and ignores stale buttons, unknown pages and duplicate pins', () => {
  const game = island();
  const [a, b] = RAIL_CASES;
  selectCase(game, a.id);
  nameStop(game, a.id, 0, a.stops[0].id);
  selectCase(game, b.id);
  assert.equal(inspectStop(game, a.id, 0), false);
  selectCase(game, '');
  assert.equal(currentCase(game), null);
  game.passport = readPassport({ ...game.passport, solved: ['bad'], lines: ['NS','NS','fake'], cover: 'bad' });
  selectCase(game, a.id);
  assert.equal(currentCase(game).page.located, true);
  assert.deepEqual(game.passport.lines, ['NS']);
  assert.equal(game.passport.cover, '');
  assert.deepEqual(readPhonePins([1, 'Pets', 'Pets', 'Guild', null, 'Makan', 'Pasar', 'Trade']), ['Pets','Guild','Makan','Pasar']);
});
