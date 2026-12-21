import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partyReadiness } from '../src/ui/islandParty.js';

const player = id => ({ id, online: true, ready: true });

test('a live two to four player team needs the leader and every ready vote', () => {
  const party = { leader: 'a', players: [player('a')], active: false };
  assert.equal(partyReadiness(party, 'a').canStart, false);
  for (const id of ['b', 'c', 'd']) {
    party.players.push(player(id));
    assert.equal(partyReadiness(party, 'a').canStart, true);
    assert.equal(partyReadiness(party, id).canStart, false);
    assert.equal(partyReadiness(party, id).canReady, true);
    party.players[0].ready = false;
    assert.equal(partyReadiness(party, 'a').canStart, false);
    party.players[0].ready = true;
  }
  party.active = true;
  assert.equal(partyReadiness(party, 'a').canStart, false);
  assert.equal(partyReadiness(party, 'b').canReady, false);
});

test('a disconnected player cannot count towards readiness or start the party', () => {
  const party = { leader: 'a', players: [player('a'), { ...player('b'), online: false }] };
  const lead = partyReadiness(party, 'a');
  assert.equal(lead.ready, 1);
  assert.equal(lead.canStart, false);
  assert.equal(partyReadiness(party, 'b').canReady, false);
  assert.equal(partyReadiness(party, 'unknown').canReady, false);
});
