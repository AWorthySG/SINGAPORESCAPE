// Fishing uses local waters, leveled catch pools and selected tackle.
import { WATER_SITES, TACKLE, selectCatches, siteLevel, fishingPool } from '../src/data/fishingWaters.js';
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { COOKING } from '../src/game/skilling.js';
import { xpForLevel } from '../src/data/xp.js';
import { fishCatalogue, fishSpotList, guideEntries } from '../src/game/skillguide.js';
import { worldArt, drawObjectSprite, fishLeap, fishCalm, CATCH_BADGE, CATCH_FISH, FISH_LEAP, FISH_LEAP_EVERY, FISH_FACING } from '../src/render/sprites.js';
import { itemArtSrc } from '../src/render/icons.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
let _game = null;
function game() {
  if (_game) return _game;
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  return (_game = g);
}

const SPOTS = Object.keys(OBJECTS).filter((id) => OBJECTS[id].type === 'fishing');
// All species, including the Egi target and the twenty additional catches.
const FISH = ['raw_anchovy', 'raw_sardine', 'raw_mackerel', 'raw_trout', 'raw_salmon', 'raw_tilapia', 'raw_climbing_perch', 'raw_ikan_keli',
  'raw_marble_goby', 'raw_pike', 'raw_peacock_bass', 'raw_belida', 'raw_eel', 'raw_speckled_temensis', 'raw_giant_snakehead', 'raw_arapaima',
  'raw_arowana', 'raw_red_snapper', 'raw_milkfish', 'raw_barramundi', 'raw_mangrove_jack', 'raw_queenfish', 'raw_red_drum', 'raw_golden_snapper',
  'raw_threadfin', 'raw_white_pomfret', 'raw_tenggiri', 'raw_longfin_trevally', 'raw_coral_trout', 'raw_diamond_trevally', 'raw_cobia',
  'raw_hybrid_grouper', 'raw_giant_trevally', 'raw_lobster', 'raw_grouper', 'raw_tuna', 'raw_swordfish', 'raw_stingray', 'raw_shark',
  'raw_manta_ray', 'raw_dorado', 'raw_bluefin_tuna', 'raw_sailfish', 'raw_moonfish', 'raw_rift_eel', 'raw_dragon_arowana',
  'raw_gourami', 'raw_striped_mullet', 'raw_rabbitfish', 'raw_tiger_barb', 'raw_sand_whiting', 'raw_glass_perchlet', 'raw_flower_crab', 'raw_empyrean_voidfin',
  'raw_crescent_grunter', 'raw_longfin_squid', 'raw_bigfin_reef_squid',
  'raw_harlequin_rasbora', 'raw_lemon_barb', 'raw_sultan_fish', 'raw_jungle_perch', 'raw_oscar', 'raw_malayan_mahseer',
  'raw_banded_archerfish', 'raw_spotted_scat', 'raw_indo_pacific_tarpon', 'raw_spotted_sicklefish', 'raw_yellowtail_scad',
  'raw_pink_ear_emperor', 'raw_bluebarred_parrotfish', 'raw_batfish', 'raw_blacktip_fusilier', 'raw_great_barracuda',
  'raw_wahoo', 'raw_opah', 'raw_lantern_koi', 'raw_abyssal_stargazer'];
const SQUID = 'raw_bigfin_reef_squid';

test('each habitat has unique, obtainable catches with a consistent level and XP across waters', () => {
  assert.deepEqual(new Set(SPOTS), new Set(Object.keys(WATER_SITES)));
  const seen = new Map();
  for (const id of SPOTS) {
    const d = OBJECTS[id];
    assert.equal(d.tool, 'rod');
    assert.equal(d.catches.length, new Set(d.catches.map(c => c.id)).size);
    assert.ok(d.catches.length >= 2 && d.name && d.label && d.verb && d.examine);
    assert.ok(worldArt().has(d.art));
    const possible = new Set(Object.keys(TACKLE).flatMap(key => selectCatches(d, key).map(c => c.id)));
    for (const c of d.catches) {
      assert.ok(possible.has(c.id), id + ' can yield ' + c.id);
      assert.ok(ITEMS[c.id]?.tags.includes('raw') && COOKING[c.id]);
      if (seen.has(c.id)) assert.deepEqual(c, seen.get(c.id));
      seen.set(c.id, c);
    }
  }
  assert.deepEqual([...seen.keys()].sort(), [...FISH].sort());
  const sorted = [...seen.values()].sort((a, b) => a.level - b.level || a.xp - b.xp);
  for (const [i, c] of sorted.entries()) if (i) {
    const prev = sorted[i - 1];
    assert.ok(c.xp > prev.xp, `${prev.id} to ${c.id}`);
  }
});

test('the fish catalogue lists each catch once without field finds and shows its first viable water and rig', () => {
  const catalogue = fishCatalogue();
  assert.deepEqual(catalogue.map(f => f.id).sort(), [...FISH].sort());
  for (const fish of catalogue) {
    const sites = SPOTS.filter(key => OBJECTS[key].catches.some(c => c.id === fish.id));
    assert.deepEqual(fish.waters.map(w => w.key).sort(), sites.sort(), fish.id);
    assert.equal(fish.level, Math.min(...fish.waters.map(w => w.level)));
    assert.equal(fish.level, fish.waters[0].level);
    for (const water of fish.waters) {
      const def = OBJECTS[water.key];
      assert.deepEqual(fish.catch, def.catches.find(c => c.id === fish.id));
      const rigs = Object.keys(TACKLE).filter(key => selectCatches(def, key).some(c => c.id === fish.id));
      assert.deepEqual(water.rigs.map(r => r.id).sort(), rigs.sort(), fish.id);
      assert.equal(water.level, Math.min(...water.rigs.map(r => r.level)));
      assert.equal(water.level, water.rigs[0].level);
      for (const rig of water.rigs) {
        const canCatch = level => selectCatches(def, rig.id, level).some(c => c.id === fish.id);
        assert.ok(canCatch(rig.level) && !canCatch(rig.level - 1), `${fish.id} at ${water.key} with ${rig.id}`);
      }
    }
  }
});

test('only Egi can yield a single species, even part way through an unlock ladder', () => {
  for (const [key, rig] of Object.entries(TACKLE)) {
    const caught = new Set();
    for (const id of SPOTS) {
      const d = OBJECTS[id];
      for (const level of new Set([1, ...d.catches.map(c => c.level), 30000])) {
        const pool = selectCatches(d, key, level);
        assert.equal(!!pool.length, level >= siteLevel(d, key), id + ' ' + key);
        if (!pool.length) continue;
        assert.ok(!rig.coastal || d.water !== 'freshwater');
        for (const c of pool) {
          assert.ok(c.weight > 0 && c.level <= level);
          assert.equal(c.id === SQUID, key === 'egi');
          caught.add(c.id);
        }
        if (key === 'egi') {
          assert.equal(d.water, 'saltwater');
          assert.deepEqual(pool.map(c => c.id), [SQUID]);
        } else assert.ok(new Set(pool.map(c => c.id)).size >= 2);
      }
    }
    assert.ok(key === 'egi' ? caught.size === 1 : caught.size > 1);
  }
  assert.deepEqual(SPOTS.filter(id => siteLevel(OBJECTS[id], 'egi') === 313).sort(),
    ['hantu_lagoon', 'sentosa_coast', 'southern_islands']);
});

test('the starting grub works on both sides of the coast and empty bait never falls back', () => {
  // Tackle is a bag item (#1086): the grub works only while it is in the bag.
  const bag = { soft_grub_lure: 1 };
  const g = { fishingTackle: 'grub', skills: { level: () => 1 }, inventory: { count: (id) => bag[id] || 0 } };
  assert.deepEqual(fishingPool(g, OBJECTS.kampong_pond).map(c => c.id).sort(), ['raw_gourami', 'raw_tilapia']);
  assert.deepEqual(fishingPool(g, OBJECTS.sentosa_coast).map(c => c.id).sort(), ['raw_anchovy', 'raw_sardine']);
  bag.soft_grub_lure = 0;
  assert.deepEqual(fishingPool(g, OBJECTS.kampong_pond), [], 'no grub in the bag, no bite');
  g.fishingTackle = 'worm';
  assert.deepEqual(fishingPool(g, OBJECTS.sentosa_coast), []);
  g.inventory.count = () => 1;
  assert.equal(fishingPool(g, OBJECTS.sentosa_coast).length, 2);
  assert.deepEqual(fishingPool(g, OBJECTS.kampong_pond), []);
});

test('every spot kind remains on shore water you can walk up to', () => {
  const g = game(), W = g.world;
  // Every tile you can walk to from Kampong Glam (four ways: a stricter walk than the game's).
  const seen = new Uint8Array(W.width * W.height), start = W.spawnPoint || { x: 58, y: 55 };
  const queue = [[start.x, start.y]];
  seen[start.y * W.width + start.x] = 1;
  while (queue.length) {
    const [x, y] = queue.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!W.inBounds(nx, ny) || seen[ny * W.width + nx] || W.isBlocked(nx, ny)) continue;
      seen[ny * W.width + nx] = 1; queue.push([nx, ny]);
    }
  }
  const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const id of SPOTS) {
    const placed = W.objects.filter((o) => o.objId === id);
    assert.ok(placed.length >= 1, `${id}: ${placed.length} placed`);
    for (const o of placed) {
      assert.equal(W.terrainAt(o.x, o.y), 2, `${id} at ${o.x},${o.y} is on water`);
      assert.ok(N8.some(([dx, dy]) => W.inBounds(o.x + dx, o.y + dy) && seen[(o.y + dy) * W.width + o.x + dx]), `${id} at ${o.x},${o.y} can be reached`);
    }
  }
});

test('the guide lists every placed water and species, including unavailable tackle choices', () => {
  const g = game(), list = fishSpotList(g);
  assert.deepEqual(list.map(f => f.objId).sort(), [...SPOTS].sort());
  for (const f of list) {
    assert.equal(f.count, g.world.objects.filter(o => o.objId === f.objId).length);
    assert.deepEqual(f.pool, fishingPool(g, OBJECTS[f.objId]));
    assert.ok(f.text.includes(f.name) && f.text.includes(f.water));
  }
  const rows = guideEntries('fishing');
  for (const fish of FISH) assert.ok(rows.some(e => e.source?.gives.some(r => r.id === fish)), fish);
});

test('a fishing quest stops before spending the wrong bait and accepts a compatible lure', () => {
  const g = game();
  g.quests.island_provisions.state = 'active';
  g.skills.xp.fishing = xpForLevel(313);
  for (const id of ['raw_salmon', 'salmon']) g.inventory.remove(id, g.inventory.count(id));
  const step = g.questGuide('island_provisions');
  assert.equal(step.objId, 'ubin_quarry');
  g.inventory.add('egi_jig', 1);   // tackle is a bag item
  assert.ok(g.setFishingTackle('egi'));
  assert.equal(g._questTackleReady(step), false);
  assert.ok(g.setFishingTackle('grub'));
  assert.ok(g._questTackleReady(step));
});

test('all local catches have a sticker and known orientations stay valid', () => {
  for (const id of SPOTS) {
    for (const { id: fish } of OBJECTS[id].catches) {
      const source = itemArtSrc(fish)?.split('?')[0];
      assert.ok(source && existsSync(new URL('../' + source, import.meta.url)), fish);
    }
  }
  // The way each sticker faces (so it leaps head first) names only fish caught at spots.
  const caught = new Set(SPOTS.flatMap(id => OBJECTS[id].catches.map(c => c.id)));
  for (const [fish, face] of Object.entries(FISH_FACING)) {
    assert.ok(caught.has(fish), `${fish} is caught at a spot`);
    assert.ok(['left', 'up'].includes(face), `${fish}: ${face}`);
  }
  for (const fish of ['arowana', 'barramundi', 'belida', 'cobia', 'giant_trevally', 'ikan_keli', 'milkfish', 'queenfish', 'threadfin']) {
    assert.equal(FISH_FACING[`raw_${fish}`], 'left', `${fish} has a left-facing head in its painted art`);
  }
});

test('a spot\'s fish lies half-sunk, then every 5-7 s leaps a short arc, the other way each time, on its own beat', () => {
  assert.ok(CATCH_FISH >= 20 && CATCH_FISH <= 24, 'about 22 px across');
  assert.ok(FISH_LEAP > 0 && FISH_LEAP <= 14, 'a short leap: it stays off the tile above, which draws first');
  assert.deepEqual(FISH_LEAP_EVERY, [5000, 7000]);
  // A stretch of shore: eight spots side by side, watched for a minute.
  const f = {}, xs = [120, 121, 122, 123, 124, 125, 126, 127], y = 64, firsts = [];
  for (const x of xs) {
    const leaps = [];
    let was = 1, top = -Infinity, resting = 0, n = 0;   // (a leap already under way at 0 is not counted)
    for (let t = 0; t < 60000; t += 10, n++) {
      fishLeap(x, y, t, false, f);
      if (f.dir && !was) leaps.push([t, f.dir]);
      was = f.dir;
      top = Math.max(top, f.lift);
      if (!f.dir && Math.abs(f.lift) <= 1) resting++;   // at the water line, half of it showing
    }
    firsts.push(leaps[0][0]);
    assert.ok(leaps.length >= 8 && leaps.length <= 12, `${x}: ${leaps.length} leaps a minute`);
    for (let k = 1; k < leaps.length; k++) {
      const gap = leaps[k][0] - leaps[k - 1][0];
      assert.ok(gap >= FISH_LEAP_EVERY[0] - 10 && gap <= FISH_LEAP_EVERY[1] + 10, `${x}: ${gap} ms between leaps`);
      assert.equal(leaps[k][1], -leaps[k - 1][1], `${x}: each leap heads the other way`);
    }
    assert.ok(top > FISH_LEAP * 0.95 && top <= FISH_LEAP, `${x}: it leaps ${top.toFixed(1)} px`);
    assert.ok(resting / n > 0.5, `${x}: it mostly lies in the water (${Math.round(resting / n * 100)}%)`);
  }
  // Each keeps its own beat: they start apart, and two neighbours are in the air
  // together about as often as chance has it, nowhere near in step.
  assert.ok(Math.max(...firsts) - Math.min(...firsts) > 2000, `first leaps at ${firsts.join(', ')} ms`);
  let both = 0, all = 0, samples = 0;
  for (let t = 0; t < 60000; t += 10) {
    const up = xs.map((x) => fishLeap(x, y, t, false, f).dir !== 0);
    for (let i = 1; i < up.length; i++) both += up[i] && up[i - 1] ? 1 : 0;
    all = Math.max(all, up.filter(Boolean).length);
    samples += up.length - 1;
  }
  assert.ok(both / samples < 0.05, `neighbours in the air together ${(both / samples * 100).toFixed(1)}% of the time`);
  assert.ok(all < xs.length, 'never the whole stretch at once');
  // While a school swirls at the spot, its fish rests.
  for (let t = 0; t < 30000; t += 10) {
    fishLeap(120, y, t, true, f);
    assert.ok(!f.dir && f.ring < 0 && Math.abs(f.lift) <= 1, `still at ${t} ms`);
  }
});

test('a school coming or going lets a leap under way finish and the next begin from rest: the fish never pops', () => {
  const x = 120, y = 64, f = {}, frame = 16;
  // Its first leap in the air, and when it began (ducking under) and ended (back up).
  let air = -1, start = -1, up = -1;
  for (let t = 0, was = 1; t < 20000; t += 1) {
    fishLeap(x, y, t, false, f);
    if (f.dir && !was && air < 0) air = t;
    was = f.dir;
  }
  for (let t = air; ; t--) { fishLeap(x, y, t, false, f); if (Math.abs(f.lift) <= 1 && !f.dir) { start = t + 1; break; } }
  for (let t = air; ; t++) { fishLeap(x, y, t, false, f); if (!f.dir && Math.abs(f.lift) <= 1 && t > air + 400) { up = t; break; } }
  const steps = (calmFor) => {   // the fish frame by frame, a school there while calmFor(t)
    const spot = { x, y }, out = [];
    for (let t = start - 2000; t < up + 8000; t += frame) {
      fishLeap(x, y, t, fishCalm(spot, calmFor(t), t), f);
      out.push({ t, ...f });
    }
    return out;
  };
  const seen = (s) => Math.max(s.lift, -CATCH_FISH / 2);   // (any lower is out of sight)
  const smooth = (run, what) => {
    for (let i = 1; i < run.length; i++) {
      const a = run[i - 1], b = run[i];
      assert.ok(Math.abs(seen(b) - seen(a)) < 4, `${what}: no jump at ${b.t} ms (${a.lift.toFixed(1)} to ${b.lift.toFixed(1)})`);
      if (seen(a) > -CATCH_FISH / 2 && seen(b) > -CATCH_FISH / 2) assert.ok(Math.abs(b.dx - a.dx) < 2, `${what}: no jump along at ${b.t} ms`);
    }
  };
  // Arriving with the fish in the air: it lands and comes back up, then rests.
  const mid = air + 200, arrive = steps((t) => t >= mid);
  smooth(arrive, 'arriving mid-leap');
  assert.ok(arrive.some((s) => s.t > mid && s.dir), 'the leap under way finishes');
  assert.ok(arrive.filter((s) => s.t > up + 100).every((s) => !s.dir && Math.abs(s.lift) <= 1), 'then it rests while the school stays');
  // Leaving at a moment its own beat has it in the air: it stays resting, and
  // only the next leap, begun from rest, is seen.
  const leave = steps((t) => t < mid);
  smooth(leave, 'leaving mid-leap');
  for (const s of leave.filter((s) => s.t >= start && s.t < up)) {
    assert.ok(!s.dir && Math.abs(s.lift) <= 1, `still resting at ${s.t} ms, after the school has gone`);
  }
  assert.ok(leave.some((s) => s.t > up && s.dir), 'its next leap comes in time');
  // A school there for a moment, mid-leap, changes nothing; and a plain true
  // keeps it resting whatever its beat.
  smooth(steps((t) => t >= air && t < air + 100), 'a passing school');
  fishLeap(x, y, mid, true, f);
  assert.ok(!f.dir && Math.abs(f.lift) <= 1);
  // Without a school, a spot has no calm and leaps as ever.
  assert.equal(fishCalm({}, null, 0), null);
});

test('the fish is drawn as one sticker over its spot; low graphics keeps the little badge', () => {
  const src = readFileSync(new URL('../src/render/sprites.js', import.meta.url), 'utf8');
  // The renderer passes the low-motion option and whether a school is at the spot.
  const rsrc = readFileSync(new URL('../src/render/renderer.js', import.meta.url), 'utf8');
  // (`type` is the object's o.def.type, read once per object.)
  assert.match(rsrc, /const type = o\.def\.type;/);
  assert.match(rsrc, /const still = (?:o\.def\.)?type === 'fishing' && \(calm \|\| fishCalm\(o, game\.fishSchools\?\.at\(o\), timeMs\)\);/);
  assert.match(rsrc, /drawObjectSprite\(ctx, o, cx, cy, timeMs, !!game\.lowFx \|\| calm, still(?=[,)])/);
  // Draw it with every picture loaded, through a context that records its calls.
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 160; this.naturalHeight = 160; } };
  try {
    const calls = [];
    const ctx = new Proxy({ globalAlpha: 1 }, { get: (o, k) => (k in o ? o[k] : (...a) => calls.push([k, ...a])), set: (o, k, v) => ((o[k] = v), true) });
    const spot = { objId: 'golden_snapper_spot', def: OBJECTS.golden_snapper_spot, x: 120, y: 64 };
    const sticker = 'assets/icons/item-raw_golden_snapper.webp';
    const frame = (time, low, still) => {
      calls.length = 0;
      drawObjectSprite(ctx, spot, 100, 100, time, low, still);
      const base = calls.findIndex(([method, pic]) => method === 'drawImage' && pic.src === 'assets/world/obj-golden_snapper_spot.webp');
      assert.ok(base >= 0, 'the spot art is drawn');
      const fish = calls.filter((c) => c[0] === 'drawImage' && c[1].src === sticker);
      for (const pic of fish) assert.ok(calls.indexOf(pic) > base, 'the fish is drawn over the spot');
      return { fish, ellipses: calls.filter((c) => c[0] === 'ellipse').length, arcs: calls.filter((c) => c[0] === 'arc').length };
    };
    // Low graphics: the 15 px badge on its white disc.
    const low = frame(1000, true, false);
    assert.equal(low.fish.length, 1);
    assert.equal(low.fish[0][4], CATCH_BADGE, 'the badge');
    assert.equal(low.arcs, 1, 'on its disc');
    // Otherwise, a frame at a time for eight seconds: never more than one picture
    // of the fish and two rings; cut at the water line resting, whole in the air.
    let whole = 0, cut = 0;
    for (let t = 0; t < 8000; t += 16) {
      const fr = frame(t, false, false);
      assert.ok(fr.fish.length <= 1 && fr.ellipses <= 2 && fr.arcs === 0, `at ${t} ms: ${fr.fish.length} fish, ${fr.ellipses} rings`);
      const d = fr.fish[0];
      if (!d) continue;
      if (d.length === 6) { whole++; assert.equal(d[4], CATCH_FISH); }   // drawImage(img, x, y, w, h)
      else { cut++; assert.equal(d[8], CATCH_FISH); assert.ok(d[5] < 160 && d[9] < CATCH_FISH, 'only its top shows'); }
    }
    assert.ok(whole > 10 && cut > whole, `in the air for ${whole} frames, resting for ${cut}`);
    // While a school swirls there, it only rests; a world event's shoal shows no fish.
    for (let t = 0; t < 8000; t += 16) assert.ok(frame(t, false, true).fish.every((d) => d.length === 10), `resting at ${t} ms`);
    calls.length = 0;
    drawObjectSprite(ctx, { ...spot, worldEvent: true }, 100, 100, 0);
    assert.ok(!calls.some((c) => c[0] === 'drawImage' && c[1].src === sticker), 'no fish on an event shoal');
  } finally { delete globalThis.Image; }
});

test('water art uses registered game assets, and the crabs move their repaints', async () => {
  for (const id of SPOTS) {
    const key = OBJECTS[id].art;
    assert.ok(worldArt().has(key));
    assert.ok(existsSync(new URL('../assets/world/' + key + '.webp', import.meta.url)));
  }
  // The mud crab's old parts were cut from the old green crab and retired; CRR-1 and
  // CRR-2 cut the repaints themselves into parts, so both crabs walk and snap again.
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  for (const c of ['mud_crab', 'kelong_crab']) {
    assert.ok(existsSync(new URL(`../assets/creatures/species/${c}.webp`, import.meta.url)), c);
    assert.ok(CREATURE_RIGS[c]?.parts.claw.swap && CREATURE_RIGS[c].parts.legs_near.swing, `${c} scuttles and snaps on its own parts`);
    for (const n of CREATURE_RIGS[c].files) assert.ok(existsSync(new URL(`../assets/creatures/species/rig/${c}_${n}.webp`, import.meta.url)), `${c}_${n}`);
  }
});
