import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getItem } from '../src/data/items.js';
import { RAID_TREASURES, raidTreasureId } from '../src/data/raidTreasures.js';
import { TOWN_RAIDS, VILLAGE_RAIDS } from '../src/data/townRaids.js';
import {
  readRaidTreasury, raidTreasury, featuredRaids, recordGroundHit, contractDefeat,
  redeemTreasure, settleTreasury, treasureChance, victorySeals,
} from '../src/game/raidTreasury.js';

function raider() {
  const bag = [];
  return { inventory: { add: (...entry) => bag.push(entry) }, bag, bus: { emit() {} }, msg() {}, tickCount: 0 };
}

test('the featured rotation changes Monday midnight Singapore and includes all twelve settlements', () => {
  const monday = Date.UTC(2026, 11, 20, 16);
  const g = raider();
  assert.equal(raidTreasury(g, monday - 1).resetAt, monday);
  const seen = new Set();
  for (let week = 0; week < 6; week++) {
    const offers = featuredRaids(g, monday + 604800000 * week);
    assert.deepEqual(offers.map(f => f.place.country), ['Malaysia', 'Indonesia']);
    assert.equal(offers.filter(f => f.place.port).length, 1);
    for (const offer of offers) seen.add(offer.place.id);
  }
  assert.equal(seen.size, 12);
});

test('the weekly bonus pays once and every paid clear still rolls a local reward', () => {
  const g = raider();
  for (const contract of featuredRaids(g)) {
    const place = contract.place, pillage = !!place.port;
    const run = () => ({ place, pillage, contract, paid: true, secured: 3, tier: 2 });
    const raid = g.townRaid = run();
    assert.equal(settleTreasury(g, { ...raid }), null);
    const first = settleTreasury(g, raid, () => 0);
    assert.equal(first.seals, victorySeals(2, pillage) + 4);
    assert.deepEqual(g.bag.at(-1), [raidTreasureId(place), 1, 'mythic']);
    assert.equal(settleTreasury(g, raid), null);
    const again = g.townRaid = run();
    const next = settleTreasury(g, again, () => treasureChance(2, pillage) / 100);
    assert.equal(next.weekly, 0);
    assert.equal(next.id, null);
    assert.equal(next.seals, victorySeals(2, pillage));
  }
  g.raidTreasury = readRaidTreasury(g.raidTreasury);
  assert.ok(featuredRaids(g).every(f => f.complete));
});

test('an optional goal can fail without cancelling the base reward', () => {
  const g = raider(), place = TOWN_RAIDS[0];
  for (const key of ['pursuit', 'tide', 'signals']) {
    const raid = g.townRaid = { contract: { key, bonus: 4, week: 100 }, place, tier: 0,
      paid: true, watch: [], foe: {}, objective: { done: false } };
    if (key === 'tide') recordGroundHit(g, raid.foe, 1);
    else if (key === 'signals') contractDefeat(g, raid, raid.foe);
    else {
      g.tickCount = 30;
      contractDefeat(g, raid, { leaderAt: 0 });
      assert.ok(!raid.contract.failed);
      g.tickCount++;
      contractDefeat(g, raid, { leaderAt: 0 });
    }
    assert.ok(raid.contract.failed);
    assert.equal(settleTreasury(g, raid, () => .99).seals, 1);
  }
});

test('seals unlock an exact choice after either local clear, with no duplicate debit', () => {
  const g = raider();
  const { cost, relics } = raidTreasury(g);
  assert.equal(relics.length, 6);
  assert.equal(new Set(relics.map(row => row.id)).size, 6);
  for (const { id, place } of relics) {
    const village = VILLAGE_RAIDS.find(v => v.port === place.id);
    assert.equal(raidTreasureId(village), id);
    assert.equal(getItem(id).name, RAID_TREASURES[id].name);
    g.raidTreasury = readRaidTreasury({ seals: cost });
    g.expeditions = {};
    assert.equal(redeemTreasure(g, id), false);
    g.expeditions[village.id] = [{ wins: 1 }];
    assert.ok(redeemTreasure(g, id));
    assert.equal(redeemTreasure(g, id), false);
    assert.deepEqual(g.bag.at(-1), [id, 1, 'mythic']);
    assert.equal(raidTreasury(g).seals, 0);
    assert.deepEqual(readRaidTreasury(g.raidTreasury).earned, [id]);
  }
});
