import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { fishingBlocker, gatherAccess } from '../src/game/gatheraccess.js';
import { Gathering, makeContracts, nodeXp } from '../src/game/gathering.js';
import { bestWorkable, nearUnlock } from '../src/game/whatnext.js';
import { fishingBite } from '../src/game/fishingConditions.js';
import { fishCatchXp } from '../src/game/skilling.js';
import { lifeAutoPlan, lifeShortcutPlan, startLifeAuto } from '../src/game/quickbar.js';
import { OBJECTS } from '../src/data/objects.js';
import { FISH_CAST_TICKS, fishingPool, selectCatches, siteLevel, TACKLE, WATER_SITES, weightedFishXp } from '../src/data/fishingWaters.js';
import { xpForLevel } from '../src/data/xp.js';

function angler() {
  const g = new Game();
  g.npcs = [];
  g.inventory.add('fishing_rod', 1);
  g.skills.xp.fishing = xpForLevel(30000);
  return g;
}

test('Egi skips a saved pond, waits for its actual unlock and targets only squid waters', () => {
  const g = angler(), pond = OBJECTS.kampong_pond, sea = OBJECTS.sentosa_coast;
  const picks = ['kampong_pond', 'sentosa_coast'];
  g.toggleGatherPick(picks);
  g.setGatherRange('fishing', 0);   // travel to the coast from town
  g.inventory.add('egi_jig', 1);   // tackle is a bag item
  assert.ok(g.setFishingTackle('egi'));
  const level = siteLevel(sea, 'egi');
  g.skills.xp.fishing = xpForLevel(level - 1);
  assert.equal(nearUnlock(g, 'fishing').src.level, level);
  assert.equal(fishingBlocker(g, picks).level, level);
  assert.equal(bestWorkable(g, 'fishing'), null);
  assert.equal(lifeAutoPlan(g, 'fishing').blocked, true);
  g.skills.xp.fishing = xpForLevel(level);
  const access = gatherAccess(g);
  assert.equal(access(pond).code, 'tackle');
  assert.equal(access(sea), null);
  assert.equal(fishingBlocker(g, picks), null);
  assert.equal(lifeShortcutPlan(g, 'fishing').hint, sea.name);
  assert.equal(lifeAutoPlan(g, 'fishing').hint, sea.name);
  assert.deepEqual(bestWorkable(g, 'fishing').pool.map((c) => c.id), ['raw_bigfin_reef_squid']);
  assert.ok(startLifeAuto(g, 'fishing'));
  assert.equal(g._autoLife.objId, 'sentosa_coast');
  assert.deepEqual(g._gatherPicksFor('fishing'), picks);
});

test('Auto pauses on the last bait, keeps its picks and resumes when restocked', () => {
  const g = angler(), id = TACKLE.worm.itemId;
  const picks = ['kampong_pond', 'sentosa_coast'];
  g.toggleGatherPick(picks);
  g.inventory.add(id, 1);
  g.setFishingTackle('worm');
  const spot = g.world.objects.find((o) => o.objId === 'sentosa_coast');
  const bank = [[0, 1], [0, -1], [-1, 0], [1, 0]]
    .map(([dx, dy]) => ({ x: spot.x + dx, y: spot.y + dy })).find((t) => !g.world.isBlocked(t.x, t.y));
  g.player.x = g.player.tx = bank.x;
  g.player.y = g.player.ty = bank.y;
  assert.ok(startLifeAuto(g, 'fishing'));
  // Casts are timed (FISH_CAST_TICKS ticks): play until the last worm is
  // spent and the next cast finds none.
  for (let i = 0; i < 4 * FISH_CAST_TICKS && (g.inventory.count(id) || g.player.action); i++) g.resolvePlayerAction();
  assert.equal(g.inventory.count(id), 0);
  assert.equal(g.autoGatherPause().code, 'tackle');
  assert.match(g.autoGatherStatus(), /Out of marine worm/i);
  assert.equal(bestWorkable(g, 'fishing'), null);
  g._autoLifeTick();
  assert.equal(g.player.action, null);
  assert.deepEqual(g._gatherPicksFor('fishing'), picks);
  assert.equal(g.fishingTackle, 'worm');
  assert.ok(nodeXp(spot.def, 30000, 'worm') > 0, 'last bait still awards lucky XP');
  g.inventory.add(id, 1);
  g._autoLifeTick();
  assert.equal(g.player.action?.obj.objId, 'sentosa_coast');
});

test('best available water and lucky find use the weighted on-tackle catch pool', () => {
  const g = angler();
  for (const [id, t] of Object.entries(TACKLE)) {
    if (t.itemId) g.inventory.add(t.itemId, 1);
    assert.ok(g.setFishingTackle(id));
    const best = bestWorkable(g, 'fishing');
    const values = Object.keys(WATER_SITES).map((key) => {
      const def = OBJECTS[key], pool = fishingPool(g, def);
      return weightedFishXp(pool, c => fishCatchXp(g, def, c)) * fishingBite(g, def, id).mult;
    });
    assert.equal(best.fishingValue, Math.max(...values));
    assert.equal(nodeXp(OBJECTS[best.key], 30000, id), best.xp);
    assert.ok(best.pool.length >= (id === 'egi' ? 1 : 2));
  }
});

test('daily fishing contracts stay possible using free tackle and migrate old IDs without losing progress', () => {
  const present = new Set(Object.keys(WATER_SITES));
  const [k] = makeContracts('2026-12-13', { fishing: 1 }, present);
  assert.equal(k.skill, 'fishing');
  assert.ok(selectCatches(OBJECTS[k.objId], 'grub', 1).length >= 2);
  assert.equal(Gathering.contractText(k), `Fish ${k.need} at ${k.name}`);
  const g = angler();
  g.gathering.load({ contracts: { list: [{ ...k, objId: 'fishing_spot', have: 4 }] } });
  const [job] = g.gathering.contracts.list;
  assert.equal(job.objId, 'sentosa_coast');
  assert.equal(job.have, 4);
  assert.equal(job.xp, k.xp);
});
