import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MRT_NETWORK, MRT_ROUTES } from '../src/data/mrtNetwork.js';
import { MRT_STATION_SIGNS, STATIONS } from '../src/data/transport.js';
import { MRT_BRANCHES, mrtBadgesHTML, mrtMatches } from '../src/ui/mrtDirectory.js';

test('the MRT directory finds neighbourhoods, interchanges and former codes', () => {
  const first = query => mrtMatches(MRT_NETWORK, { query })[0]?.name;
  assert.equal(first(' Mayflower MRT Station '), 'Mayflower');
  assert.equal(first('te 6'), 'Mayflower');
  assert.equal(first('ang-mo-kio'), 'Ang Mo Kio');
  assert.equal(first('AMK'), 'Ang Mo Kio');
  assert.equal(first('NS16'), 'Ang Mo Kio');
  assert.equal(first('NS1'), 'Jurong East');
  assert.equal(first('CG2'), 'Changi Airport');
  const interchange = mrtBadgesHTML(MRT_STATION_SIGNS.ang_mo_kio.badges);
  assert.match(interchange, /CR11, Cross Island Line, future service/);
  assert.doesNotMatch(interchange, /NS16, North–South Line, future service/);
  for (const stop of MRT_NETWORK) {
    const html = mrtBadgesHTML(MRT_STATION_SIGNS[stop.id].badges);
    for (const code of stop.codes) {
      assert.ok(html.includes(`>${code}</span>`), code);
      assert.equal(first(code), stop.name, code);
    }
    for (const alias of stop.aliases || []) assert.equal(first(alias), stop.name, alias);
  }
});

test('each line shows its branches in travel order and each stop once', () => {
  assert.deepEqual(Object.values(MRT_BRANCHES).flat().sort(), Object.keys(MRT_ROUTES).sort());
  for (const [line, routes] of Object.entries(MRT_BRANCHES)) {
    const ids = mrtMatches(MRT_NETWORK, { line }).map(s => s.id);
    assert.deepEqual(ids, [...new Set(routes.flatMap(key => MRT_ROUTES[key]))], line);
  }
  assert.equal(mrtMatches(MRT_NETWORK, { line: 'TE', query: 'NS27' })[0].name, 'Marina Bay');
});

test('MRT filtering respects visits, local links and each layout’s playable stops', () => {
  const here = 'mayflower', found = new Set(['ang_mo_kio']);
  const link = { id: 'kampong_glam', name: 'Kampong Glam', localLink: true };
  const stations = [...MRT_NETWORK, link];
  const unseen = mrtMatches(stations, { here, found, unvisited: true });
  assert.equal(unseen.length, stations.length - 2);
  assert.ok(!unseen.some(s => s.id === here || found.has(s.id)));
  assert.equal(mrtMatches(stations, { here })[0].id, here);
  assert.deepEqual(mrtMatches(stations, { line: 'links' }), [link]);
  assert.deepEqual(mrtMatches(stations, { query: 'Bugis' }).map(s => s.name), ['Bugis']);
  assert.equal(mrtMatches(STATIONS, { legacy: true, query: 'Bugis' })[0].name, 'Kampong Glam');
  assert.deepEqual(mrtMatches([link], { query: 'Mayflower' }), []);
});
