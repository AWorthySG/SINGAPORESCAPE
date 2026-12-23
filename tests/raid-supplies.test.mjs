import './seed.mjs';
import { finishWaves } from './raid-wave-helper.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXPEDITIONS, EXPEDITION_TIERS } from '../src/data/expeditions.js';
import { getItem } from '../src/data/items.js';
import { TOWN_RAIDS } from '../src/data/townRaids.js';
import { buildOverseasWorld } from '../src/data/overseasWorld.js';
import Malaysia from '../src/data/travelMalaysia.js';
import Indonesia from '../src/data/travelIndonesia.js';
import { startTownRaid, defeatRaidFoe } from '../src/game/townRaid.js';
import { Game } from '../src/game/game.js';
import { prepareCountry, changeCountry } from '../src/game/overseasTravel.js';
import { claimRaidSupplies, raidCargo, raidSupplyReward, raidSupplyState, startRaidSupplies } from '../src/game/raidSupplies.js';
import { snapshot, restoreSnapshot } from '../src/game/save.js';

const jb = TOWN_RAIDS.find(t => t.id === 'johor_bahru');
const batam = TOWN_RAIDS.find(t => t.id === 'batam');
function fresh() {
  const g = new Game({ wildTrees: false });
  g.newGame();
  g.chooseClass('knight');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}

function win(g, place) {
  assert.ok(startTownRaid(g, place, 0));
  for (let n = 0; n < 3; n++) {
    const { foe } = g.townRaid;
    foe.takeDamage(foe.maxHp);
    assert.ok(defeatRaidFoe(g, foe));
  }
  finishWaves(g);
}

test('each town adds a local material to its two staples on every clear, growing with difficulty', () => {
  const specialities = {
    johor_bahru: ['resak_logs', 1], melaka: ['jonker_cassiterite', 1], george_town: ['telang_petals', 8],
    batam: ['barelang_malachite', 1], tanjung_pinang: ['pandan_strips', 2], pekanbaru: ['siak_plume', 1],
  };
  for (const place of TOWN_RAIDS) {
    const base = raidCargo(place, 0);
    assert.equal(base.length, 3);
    assert.equal(new Set(base.map(([id]) => id)).size, 3);
    assert.deepEqual(base[2], specialities[place.id]);
    for (const [id, qty] of base) {
      assert.ok(getItem(id).stackable && Number.isSafeInteger(qty) && qty > 0);
    }
    for (const tier of EXPEDITION_TIERS.keys()) {
      assert.deepEqual(raidCargo(place, tier), base.map(([id, qty]) => [id, qty * (tier + 1)]));
    }
  }
  assert.deepEqual(raidCargo(EXPEDITIONS[0], 0), []);
  assert.deepEqual(raidCargo(jb, -1), []);
  assert.deepEqual(raidCargo(jb, EXPEDITION_TIERS.length), []);
});

test('new wins only, either order, one open shipment, one reward per country', () => {
  for (const [first, second] of [[jb, batam], [batam, jb]]) {
    const g = fresh(), xp = {};
    g.skills.addXp = (id, amount) => { xp[id] = (xp[id] || 0) + amount; return amount; };
    const visit = town => {
      if (g.world.country) assert.ok(changeCountry(g));
      if (!town) return;
      const scene = g._overseasScenes?.[town.country] ||
        prepareCountry(g, buildOverseasWorld(town.country, { Malaysia, Indonesia }[town.country]));
      assert.ok(changeCountry(g, scene));
    };
    visit(first);
    win(g, first);
    assert.ok(startRaidSupplies(g));
    assert.equal(startRaidSupplies(g), false);
    assert.equal(raidSupplyState(g).pending, null);
    win(g, first);
    for (const [id, qty] of raidCargo(first, 0)) assert.equal(g.inventory.count(id), 2 * qty);
    assert.equal(claimRaidSupplies(g), false);
    visit(second);
    win(g, second);
    assert.equal(raidSupplyState(g).pending, first.id);
    visit(null);
    const coins = g.inventory.count('coins');
    assert.ok(claimRaidSupplies(g));
    assert.equal(claimRaidSupplies(g), false);
    assert.equal(g.inventory.count('coins'), coins + raidSupplyReward(0).coins);
    assert.deepEqual(xp, { attack: 4500, sailing: 2250 });
    visit(first);
    win(g, first);
    assert.equal(raidSupplyState(g).pending, null);
    visit(second);
    win(g, second);
    visit(null);
    assert.ok(claimRaidSupplies(g));
    assert.equal(claimRaidSupplies(g), false);
    assert.equal(startRaidSupplies(g), false);
    assert.deepEqual(xp, { attack: 13500, sailing: 6750 });
    assert.deepEqual(raidSupplyState(g), {
      claimed: [first.country, second.country], pending: null, active: false, complete: true,
    });
  }
});

test('a shipment survives saving overseas and can be claimed once back in Singapore', () => {
  const g = fresh(), restored = fresh();
  assert.ok(startRaidSupplies(g));
  assert.ok(changeCountry(g, prepareCountry(g, buildOverseasWorld('Malaysia', Malaysia))));
  win(g, jb);
  const data = snapshot(g);
  assert.ok(restoreSnapshot(restored, data));
  assert.equal(raidSupplyState(restored).pending, jb.id);
  assert.ok(claimRaidSupplies(restored));
  assert.deepEqual(raidSupplyState(snapshot(restored)).claimed, ['Malaysia']);
  assert.equal(raidSupplyState({ ...data, expeditions: {} }).pending, null);
  delete data.raidSupplies;
  assert.ok(restoreSnapshot(restored, data));
  assert.deepEqual(raidSupplyState(restored), { active: false, claimed: [], pending: null, complete: false });
});
