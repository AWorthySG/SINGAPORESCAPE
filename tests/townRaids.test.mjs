import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXPEDITIONS, EXPEDITION_TIERS } from '../src/data/expeditions.js';
import { TOWN_RAIDS } from '../src/data/townRaids.js';
import malaysia from '../src/data/travelMalaysia.js';
import indonesia from '../src/data/travelIndonesia.js';
import {
  entryIssue, payExpedition, readExpeditions, startExpedition,
} from '../src/game/expeditions.js';

test('each separate travel chart reaches every town in that country exactly once', () => {
  for (const [country, chart] of Object.entries({ Malaysia: malaysia, Indonesia: indonesia })) {
    const ids = chart.points.map(p => p[2]).filter(Boolean);
    assert.deepEqual(ids.sort(), TOWN_RAIDS.filter(p => p.country === country).map(p => p.id).sort());
    for (const [x, y] of chart.points) assert.ok(x >= 0 && x <= 1000 && y >= 0 && y <= 680);
  }
});

function traveller(place = TOWN_RAIDS[0]) {
  const bag = [];
  return {
    jobClass: 'knight', player: { alive: true, x: 9, y: 9 }, world: { country: place.country, towns: [{ id: place.id, x: 9, y: 9 }], zoneAt: () => null }, _inCombat: () => false,
    bag, inventory: { add: (...args) => bag.push(args) }, msg() {},
  };
}

test('the saved book keeps raids and Singapore dungeons separate and gates each difficulty', () => {
  const g = traveller(), place = TOWN_RAIDS[0];
  const clear = { wins: 2, best: 33000, clean: true };
  assert.equal(TOWN_RAIDS.length, 6);
  assert.equal(new Set([...TOWN_RAIDS, ...EXPEDITIONS].map(p => p.id)).size, TOWN_RAIDS.length + EXPEDITIONS.length);
  g.expeditions = readExpeditions({
    [place.id]: [{ ...clear, captured: 7 }, null, clear], [EXPEDITIONS[0].id]: [clear], nowhere: [clear],
  });
  assert.deepEqual(g.expeditions, { [place.id]: [clear], [EXPEDITIONS[0].id]: [clear] });
  assert.equal(entryIssue(g, place, 1), '');
  assert.ok(entryIssue(g, TOWN_RAIDS[1], 1));
  assert.ok(entryIssue(g, place, 2));
  assert.ok(entryIssue(g, { ...place }, 0));
});

test('town clears cannot be started or paid through the Singapore lane game', () => {
  for (const place of TOWN_RAIDS) {
    const g = traveller(place);
    assert.equal(entryIssue(g, place, 0), '');
    assert.equal(startExpedition(g, place, 0), null);
    assert.equal(payExpedition(g, {
      place, cls: g.jobClass, tier: 0, rules: EXPEDITION_TIERS[0], stage: 'won',
      final: true, captured: 7, foeHp: 0, hp: 100, elapsed: 100,
    }), null);
    assert.deepEqual(g.bag, []);
  }
});
