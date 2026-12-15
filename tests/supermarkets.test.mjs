import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { getItem } from '../src/data/items.js';
import { getShop } from '../src/data/shops.js';
import { SUPERMARKETS, SUPERMARKET_BRANCHES } from '../src/data/supermarkets.js';
import { nearestShopkeeper } from '../src/game/encyclopedia.js';
import { itemSources } from '../src/game/skillguide.js';
import { regionInfo } from '../src/game/regioninfo.js';
import { SHOPFRONTS } from '../src/render/shopfronts.js';
import { planPlaza } from '../src/render/rail/plaza.js';
import { RAIL_LANDMARKS } from '../src/render/rail/landmarks.js';
import { mrtMatches } from '../src/ui/mrtDirectory.js';

test('each advertised supermarket can be reached, opened and shopped at beside its MRT', () => {
  const game = new Game({ layout: 'singapore' });
  game.chooseClass('rogue');
  game.inventory.add('coins', 10000);
  const w = game.world;
  const branches = game.foodCounters.filter(o => o.branch);
  const intended = Object.entries(SUPERMARKET_BRANCHES);
  assert.deepEqual(intended.filter(([id]) => !w.station(id)?.supermarket).map(([id]) => id), []);
  assert.equal(branches.length, intended.length);
  let opened;
  game.ui = { openShop(id) { opened = id; } };
  for (const [id, branch] of intended) {
    const st = w.station(id);
    const shop = branches.find(o => w.zoneAt(o.x, o.y)?.stationId === id);
    assert.ok(shop && !st.preview, id);
    assert.deepEqual(st.supermarket, { ...branch, x: shop.x, y: shop.y });
    assert.equal(shop.branch, st.supermarket);
    const { tiles } = planPlaza(w, { station: st, street: RAIL_LANDMARKS[id].street });
    assert.ok(tiles.some(t => t.tx === shop.x && t.ty === shop.y + 1 && t.type === 'walk'), id + ' pavement');
    assert.equal(shop.def.verb, 'Shop at');
    assert.equal(w.objectAt(shop.x, shop.y), shop);
    assert.ok(!w.isBlocked(shop.x, shop.y) && !w.isBlocked(shop.x, shop.y + 1), id);
    assert.equal(w._walkComponent(shop), w._walkComponent(st), id);
    assert.ok(regionInfo(game, st.name).shops.some(s => s.name.includes(branch.site) && s.x === shop.x && s.y === shop.y), id);
    game._placePlayer(st.x, st.y);
    assert.ok(game.defaultObjectAction(shop), 'walk from ' + id);
    game._placePlayer(shop.x, shop.y + 1);
    opened = null;
    assert.ok(game.defaultObjectAction(shop));
    assert.equal(opened, 'counter_' + branch.chain);
    assert.equal(nearestShopkeeper(game, opened).obj, shop);
    const coins = game.inventory.count('coins'), before = game.inventory.count('rice');
    assert.equal(game.buyItem(opened, 'rice', 1), 1);
    assert.equal(game.inventory.count('rice'), before + 1);
    assert.equal(game.inventory.count('coins'), coins - game.shopUnitPrice(opened, 'rice', 'buy'));
  }
});

test('each chain has its own artwork and usable grocery selection in the item guide', () => {
  const drawings = new Set(), lists = new Set();
  for (const [chain, [name, ...groceries]] of Object.entries(SUPERMARKETS)) {
    const shopId = 'counter_' + chain;
    const shop = getShop(shopId);
    assert.equal(shop.name, name);
    assert.equal(typeof SHOPFRONTS[chain].draw, 'function');
    drawings.add(SHOPFRONTS[chain].draw);
    assert.deepEqual(shop.stock.map(i => i.id), groceries);
    assert.equal(new Set(groceries).size, groceries.length);
    for (const id of groceries) {
      assert.ok(getItem(id).value > 0);
      assert.ok(itemSources(id).some(s => s.shopId === shopId && s.price > 0), id);
    }
    lists.add(groceries.sort().join(','));
  }
  assert.equal(drawings.size, 4);
  assert.equal(lists.size, 4);
});

test('MRT shopping searches combine with line and visit filters and preserve station priority', () => {
  const stations = Object.entries(SUPERMARKET_BRANCHES).map(([id, supermarket]) =>
    ({ id, name: id.replaceAll('_', ' '), supermarket }));
  stations.push({ id: 'orchard', name: 'Orchard' });
  const find = (query, filters = {}) => mrtMatches(stations, { query, ...filters }).map(s => s.id);
  assert.equal(find('', { supermarkets: true }).length, 46);
  assert.equal(find('Sheng Siong').length, 20);
  assert.deepEqual(find('Sheng shiong'), find('Sheng Siong'));
  assert.equal(find('supermarkets').length, 46);
  assert.deepEqual(find('mar').sort(), ['marine_parade', 'marine_terrace', 'marsiling']);
  assert.deepEqual(find('sheng-siong', { line: 'TE', unvisited: true, found: new Set(['bright_hill', 'woodlands', 'woodlands_south']) }), ['mayflower']);
  assert.deepEqual(find('Blk 161'), ['mayflower']);
  assert.deepEqual(find('AMK Hub'), ['ang_mo_kio']);
  assert.equal(find('NTUC').length, 9);
  assert.deepEqual(find('Giant', { line: 'DT' }), ['beauty_world']);
  assert.ok(find('Cold Storage').includes('great_world'));
  assert.equal(find('orchard')[0], 'orchard');
  assert.deepEqual(find('orchard', { supermarkets: true }), []);
  assert.deepEqual(find('Sheng Siong', { legacy: true }), []);
});
