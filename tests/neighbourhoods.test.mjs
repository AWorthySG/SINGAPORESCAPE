import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { getItem } from '../src/data/items.js';
import { getShop } from '../src/data/shops.js';
import { BRANCHES, FOOD_COUNTERS } from '../src/data/neighbourhoods.js';
import { RECLAIM_SITES } from '../src/data/freeganism.js';
import { TERRAIN } from '../src/data/world.js';
import { nearestShopkeeper } from '../src/game/encyclopedia.js';
import { resolveForage } from '../src/game/islandTrades.js';
import { itemSources } from '../src/game/skillguide.js';
import { visibleDistrictScenery } from '../src/render/districtscenery.js';
import { DISTRICT_VIEWS } from '../src/render/neighbourhoods.js';
import { SHOPFRONTS } from '../src/render/shopfronts.js';
import { HOUSING } from '../src/render/housing.js';
import { babyDrawable } from '../src/render/baby.js';

for (const layout of ['legacy', 'singapore']) {
  test(`${layout} outlets and collection sites stay in their neighbourhoods`, () => {
    const g = new Game({ layout }), w = g.world;
    for (const [region, chain] of BRANCHES) {
      const o = g.foodCounters.find((p) => p.def.chain === chain && w.zoneAt(p.x, p.y)?.name === region);
      assert.ok(o, region + ' ' + chain);
      assert.equal(w.objectAt(o.x, o.y), o);
      assert.equal(w.isBlocked(o.x, o.y + 1), false);
      const shop = getShop(o.def.shop);
      assert.equal(typeof SHOPFRONTS[chain].draw, 'function');
      assert.equal(shop.name, FOOD_COUNTERS[chain][0]);
      assert.equal(nearestShopkeeper(g, o.def.shop).obj.def.chain, chain);
      for (const item of shop.stock) {
        assert.ok(getItem(item.id).heal > 0);
        assert.ok(itemSources(item.id).some((s) => s.shopId === o.def.shop));
      }
    }
    for (const { objId, level, gives, fibre } of RECLAIM_SITES) {
      const o = g.reclaimSites.find((p) => p.objId === objId);
      assert.ok(o, objId);
      assert.equal(o.def.skill, 'freeganism');
      assert.equal(w.objectAt(o.x, o.y), o);
      assert.equal(w.isBlocked(o.x, o.y), false);
      assert.equal(o.def.level, level);
      assert.ok(getItem(gives) && getItem(fibre));
    }
    const places = visibleDistrictScenery(w, 0, 0, w.width, w.height, [], g.npcs).filter((p) => p.design);
    for (const [district, design] of Object.entries(DISTRICT_VIEWS)) {
      const p = places.find((v) => v.design === design);
      assert.ok(p, district);
      assert.equal(w.zoneAt(p.x, p.y).name, district);
    }
    for (const p of places) {
      assert.equal(w.objectAt(p.x, p.y), null);
      assert.ok(![TERRAIN.PATH, TERRAIN.WATER, TERRAIN.WOOD].includes(w.terrainAt(p.x, p.y)));
    }
    assert.ok(places.some((p) => Object.values(HOUSING).includes(p.design)));
  });
}

test('Freeganism takes the final pair together and restocks without using Foraging XP', () => {
  const g = new Game(), obj = g.reclaimSites.find((p) => p.objId === 'surplus_tray');
  const xp = g.skills.xp.foraging;
  obj.picksLeft = 1;
  const before = g.inventory.count(obj.def.gives);
  const also = g.inventory.count(obj.def.fibre);
  assert.equal(resolveForage(g, { obj }), false);
  assert.ok(obj.depleted);
  assert.equal(g.inventory.count(obj.def.gives), before + 1);
  assert.equal(g.inventory.count(obj.def.fibre), also + 1);
  assert.equal(g.skills.xp.foraging, xp);
  assert.ok(g.skills.xp.freeganism > 0);
  for (let n = 0; n < obj.def.respawn; n++) g.world.tick();
  assert.equal(obj.depleted, false);
});

test('baby follows independently of a pet, stays on land and can be hidden', () => {
  const game = { parenting: { visible: true }, player: { x: 5, y: 6, alive: true },
    world: { isBlocked: (x, y) => y < 6 }, pets: { follower: { x: 6, y: 6 } } };
  const before = babyDrawable(game, {}, 0, 0, 0, false);
  assert.ok(before && before.sortY >= 6);
  game.player.y = 34;
  assert.ok(babyDrawable(game, {}, 0, 0, 600, false).sortY >= 33);
  game.parenting.visible = false;
  assert.equal(babyDrawable(game, {}, 0, 0, 700, true), null);
  assert.deepEqual(game.pets.follower, { x: 6, y: 6 });
});
