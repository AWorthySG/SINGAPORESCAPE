// Schools of fish (src/game/fishschool.js): now and then a school visits a
// fishing spot near you for 20-40 seconds. While it stays, every catch at that
// spot is its one species and a cast there takes half the time. There is no
// whole-school payout (#1085).
import { seedRandom } from './seed.mjs';   // seeded Math.random (and FISH_SCHOOL off before every test)
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { OBJECTS } from '../src/data/objects.js';
import { fishingPool, siteLevel } from '../src/data/fishingWaters.js';
import { resolveFish } from '../src/game/skilling.js';
import { xpForLevel } from '../src/data/xp.js';
import { chebyshev } from '../src/core/utils.js';
import { mulberry32 } from '../src/game/pets.js';
import { FISH_SCHOOL, SCHOOL_STAY, SCHOOL_GAP, SCHOOL_NEAR, SCHOOL_AUTO } from '../src/game/fishschool.js';
import { SKILL_GUIDES } from '../src/game/skillguide.js';
import { drawFishSchool } from '../src/render/fishschoolfx.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
const squidLevel = siteLevel(OBJECTS.sentosa_coast, 'egi');
function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  g.npcs = [];   // nothing to interrupt the fishing
  g.fishSchools.rand = mulberry32(7);   // its own rolls, pinned
  g.inventory.add('egi_jig', 1);   // tackle is a bag item; a new character has only the grub
  g.fishingTackle = 'egi';
  g.skills.xp.fishing = xpForLevel(squidLevel);
  if (!g.inventory.has('fishing_rod')) g.inventory.add('fishing_rod', 1);
  g.playMs = 0.5 * 10 * 60 * 1000;   // noon
  return g;
}
const step = (g, n) => { for (let i = 0; i < n; i++) g.update(600); };
function standBy(g, obj) {
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const x = obj.x + dx, y = obj.y + dy;
    if (!g.world.isBlocked(x, y) && !g.world.objectAt(x, y)) { g.player.x = g.player.tx = x; g.player.y = g.player.ty = y; return; }
  }
  throw new Error(`no room beside ${obj.objId}`);
}
function listen(g) {
  const said = [];
  const msg = g.msg.bind(g);
  g.msg = (m, c) => { said.push(m); return msg(m, c); };
  return said;
}
const squidSpot = (g) => g.world.objects.find((o) => o.objId === 'sentosa_coast');
const squid = (g) => g.inventory.count('raw_bigfin_reef_squid');

beforeEach(() => { FISH_SCHOOL.on = true; });

test('a school turns up at a spot near you, is announced, and swims off after its time', () => {
  const g = newGame();
  const said = listen(g);
  const spot = squidSpot(g);
  standBy(g, spot);
  const fs = g.fishSchools;
  step(g, 1);   // the first tick sets when the first school is due
  assert.ok(fs.nextAt >= g.tickCount + SCHOOL_GAP[0] - 1 && fs.nextAt <= g.tickCount + SCHOOL_GAP[1], 'the first school is a few minutes off');
  fs.nextAt = g.tickCount + 1;
  step(g, 2);
  assert.equal(fs.list.length, 1, 'a school arrived');
  const s = fs.list[0];
  assert.equal(s.obj.def.type, 'fishing');
  assert.ok(chebyshev(s.obj.x, s.obj.y, g.player.x, g.player.y) <= SCHOOL_NEAR, 'at a spot near you');
  assert.equal(s.fishId, 'raw_bigfin_reef_squid');
  const stay = s.until - s.from;
  assert.ok(stay >= SCHOOL_STAY[0] && stay <= SCHOOL_STAY[1], `stays 20-40 seconds (${stay} ticks)`);
  assert.ok(said.some((m) => /^School at .+! Catch only bigfin reef squid in half the time while the swirl lasts\.$/.test(m)), 'announced in the chat');
  // It swims off when its time is up.
  step(g, s.until - g.tickCount + 1);
  assert.equal(fs.at(s.obj), null, 'gone');
  assert.ok(said.some((m) => /^The school of .+ swims off\.$/.test(m)), 'told it swam off');
});

test('a school sets the species at its spot and halves the cast there, with no extra haul', () => {
  const g = newGame();
  const spot = squidSpot(g);
  standBy(g, spot);
  const fs = g.fishSchools;
  fs.nextAt = Infinity;   // no other school wanders in
  // Casts landed in `ticks` ticks of steady fishing at the spot.
  const casts = (ticks) => {
    let n = 0;
    const count = () => { n++; };
    g.bus.on('fishcatch', count);
    step(g, ticks);
    g.bus.off('fishcatch', count);
    return n;
  };
  g.fishingTackle = 'grub';
  g.defaultObjectAction(spot);
  step(g, 1);
  const plain = casts(60);
  assert.ok(plain >= 6, `casts land without a school (${plain})`);
  const s = fs.spawn(spot);
  assert.ok(fishingPool(g, spot.def).some((c) => c.id === s.fishId), 'a species your tackle can catch there');
  s.until = g.tickCount + 1000;
  const counts = () => new Map(spot.def.catches.map((c) => [c.id, g.inventory.count(c.id)]));
  const c0 = counts();
  const schooled = casts(60);
  assert.ok(schooled >= 2 * plain - 2, `about twice the casts in the same time (${plain} then ${schooled})`);
  const c1 = counts();
  for (const [id, n] of c1) if (id !== s.fishId) assert.equal(n, c0.get(id), `nothing but the school's fish (${id})`);
  const got = c1.get(s.fishId) - c0.get(s.fishId);
  assert.ok(got >= schooled && got <= 3 * schooled, `one cast's catch each time, no whole-school haul (${got} from ${schooled} casts)`);
});

test('auto gather moves to a usable school at a spot of the same kind close by', () => {
  const g = newGame();
  // Two known usable banks in the starter pond. Production shores now
  // deliberately avoid close copies, so set up this school-following case.
  g.fishingTackle = 'grub';
  const [a, b] = [[62, 70], [65, 69]].map(([x, y]) => {
    const bank = g.world.authoredTile({ x, y });
    const spot = g.world.objectAt(bank.x, bank.y);
    if (spot?.objId === 'kampong_pond') return spot;
    assert.ok(!spot);
    return g.world.addObject('kampong_pond', bank.x, bank.y);
  });
  assert.ok(chebyshev(a.x, a.y, b.x, b.y) <= SCHOOL_AUTO - 2);
  standBy(g, a);
  g.fishSchools.nextAt = Infinity;
  g.toggleAutoGather(true);
  g.defaultObjectAction(a);
  step(g, 2);
  assert.equal(g.player.action?.obj, a);
  g.fishSchools.spawn(b);
  assert.equal(g.player.action?.obj, b, 'off to the school');
  // Without auto gather, you stay put.
  g.toggleAutoGather(false);
  g.fishSchools.leave(g.fishSchools.at(b));
  g.defaultObjectAction(a); step(g, 2);
  g.fishSchools.spawn(b);
  assert.equal(g.player.action?.obj, a);
  // Losing your rod between casts blocks a background follow.
  g.fishSchools.leave(g.fishSchools.at(b));
  g.toggleAutoGather(true);
  g.inventory.remove('fishing_rod', g.inventory.count('fishing_rod'));
  assert.equal(g.hasTool('rod'), false);
  const said = listen(g);
  assert.ok(g.fishSchools.spawn(b));
  assert.equal(g.player.action?.obj, a);
  assert.ok(!said.includes('Auto gather follows the school.'));
});

test('with the switch off, fishing is unchanged: no schools, and a school left at the spot does nothing', () => {
  const run = (withSchool) => {
    FISH_SCHOOL.on = false;
    seedRandom();
    const g = newGame();
    const spot = squidSpot(g);
    standBy(g, spot);
    if (withSchool) { const s = g.fishSchools.spawn(spot); s.until = Infinity; }
    g.defaultObjectAction(spot);
    step(g, 200);
    return { xp: g.skills.xp.fishing, squid: squid(g), schools: g.fishSchools.list.length, at: !!g.fishSchools.at(spot) };
  };
  const plain = run(false), schooled = run(true);
  assert.equal(plain.schools, 0, 'none turned up on their own');
  assert.equal(schooled.at, false, 'the one left there does not count');
  assert.deepEqual({ ...schooled, schools: 0 }, plain, 'the same catches and XP either way');
});

test('changing tackle excludes incompatible schools and switching to Egi cannot land other species', () => {
  const g = newGame();
  const fs = g.fishSchools, spot = squidSpot(g);
  fs.nextAt = Infinity;
  fs.rand = () => 0.1;
  assert.equal(fs.spawn(g.world.objects.find((o) => o.objId === 'kampong_pond')), null);
  g.skills.xp.fishing = xpForLevel(squidLevel - 1);
  assert.equal(fs.spawn(spot), null);
  g.skills.xp.fishing = xpForLevel(squidLevel);
  assert.ok(g.setFishingTackle('grub'));
  const stale = fs.spawn(spot);
  assert.notEqual(stale.fishId, 'raw_bigfin_reef_squid');
  const before = g.inventory.count(stale.fishId);
  assert.ok(g.setFishingTackle('egi'));
  assert.equal(fs.at(spot), null, 'the change of tackle sends the school off');
  assert.ok(resolveFish(g, { obj: spot }));
  assert.equal(g.inventory.count(stale.fishId), before);
  assert.ok(squid(g) > 0);
});

test('a passing school uses the last bait’s eligible species and never costs a second bait', () => {
  const g = newGame(), spot = squidSpot(g);
  g.skills.xp.fishing = xpForLevel(30000);
  g.inventory.add('fishing_bait', 1);
  g.inventory.add('feather_lure', 4);
  assert.ok(g.setFishingTackle('worm'));
  const pool = fishingPool(g, spot.def);
  const fs = g.fishSchools;
  fs.nextAt = Infinity;
  fs.rand = () => 0.1;
  const school = fs.spawn(spot);
  assert.ok(pool.some((c) => c.id === school.fishId));
  const c0 = g.inventory.count(school.fishId);
  assert.ok(resolveFish(g, { obj: spot }));
  const got = g.inventory.count(school.fishId) - c0;
  assert.ok(got >= 1 && got <= 3, `one cast's catch of the school's fish (${got})`);
  assert.equal(g.inventory.count('fishing_bait'), 0);
  assert.equal(g.inventory.count('feather_lure'), 4);
  assert.equal(resolveFish(g, { obj: spot }), false);
  assert.equal(fs.spawn(spot), null);
});

test('the Fishing guide tells of schools', () => {
  assert.match(SKILL_GUIDES.fishing.use, /school/);
  assert.match(SKILL_GUIDES.fishing.use, /half the usual time/);
  assert.match(SKILL_GUIDES.fishing.use, /bait|lure/i);
});

test('drawing a school is cheap canvas work, simpler in low graphics', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => { calls++; }), set: (t, k, v) => { t[k] = v; return true; } });
  const s = { from: 0, until: 50 };
  drawFishSchool(ctx, 100, 100, 1234, s, 20, false);
  const full = calls; calls = 0;
  drawFishSchool(ctx, 100, 100, 1234, s, 20, true);
  assert.ok(full > 0 && full < 200, `a handful of shapes (${full} calls)`);
  assert.ok(calls < full, 'low graphics draws less');
});

test('a school fades to zero rather than vanishing at the tick it leaves', () => {
  const s = { from: 20, until: 70 };
  const alphaAt = (tick) => {
    const alphas = [];
    const ctx = new Proxy({ fill: () => alphas.push(ctx.globalAlpha) }, { get: (t, k) => (k in t ? t[k] : () => {}) });
    drawFishSchool(ctx, 100, 100, 1234, s, tick, true);
    return alphas[0] || 0;
  };
  assert.equal(alphaAt(20), 0);
  assert.ok(alphaAt(20.5) > 0 && alphaAt(20.5) < alphaAt(21.5));
  assert.equal(alphaAt(40), 0.6);
  assert.ok(alphaAt(69.99) > 0 && alphaAt(69.99) < 0.0001);
  assert.equal(alphaAt(70), 0);
});
