import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { ALL_MONSTER_IDS, ALL_BOSS_IDS, NPCS } from '../src/data/npcs.js';
import { reachableFrom } from '../src/data/gatheringLayout.js';
import { habitatOf } from '../src/data/habitats.js';
import { TERRAIN } from '../src/data/world.js';
import { canInhabit, waterRange } from '../src/game/habitats.js';

test('habitats cover every active boss, family, rank and field form', () => {
  const ids = [...ALL_MONSTER_IDS, ...ALL_BOSS_IDS];
  assert.deepEqual(ids.filter((id) => !habitatOf(id)), []);
  for (const id of ids) {
    if (NPCS[id].fieldParent) assert.equal(habitatOf(id), habitatOf(NPCS[id].fieldParent), id);
  }
  assert.equal(habitatOf('reef_shark'), 'marine');
  assert.equal(habitatOf('sentosa_megalodon'), 'marine');
  assert.equal(habitatOf('excavator_crab'), 'settlement');
  assert.equal(habitatOf('cloud_koi'), 'sky');
});

for (const layout of ['singapore', 'legacy']) {
  test('permanent encounters use reachable habitat on the ' + layout + ' map', () => {
    const { world, npcs } = new Game({ layout });
    const roster = new Set([...ALL_MONSTER_IDS, ...ALL_BOSS_IDS]);
    const anchors = new Set(world.npcSpawns.map((s) => s.npcId + ':' + world.idx(s.x, s.y)));
    const misplaced = [], missing = new Set(roster);
    const { width: w, mapHeight: h } = world;
    const arrivals = [world.spawnPoint, ...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
    const land = reachableFrom(w, h, arrivals, (i) => !world.isBlocked(i % w, Math.floor(i / w)),
      (a, b) => world.stepOk(a % w, Math.floor(a / w), b % w, Math.floor(b / w)));
    const other = new Map(), isolated = [];
    let total = 0, aquatic = 0, sharks = 0, lairs = 0;
    for (const n of npcs) {
      if (!roster.has(n.npcId)) continue;
      const { npcId: id, spawnX: x, spawnY: y } = n;
      total++;
      missing.delete(id);
      if (n.def.boss) lairs++;
      const r = waterRange(id);
      const zone = world.zoneAt(x, y)?.name;
      const label = id + ' at ' + x + ',' + y + ' in ' + zone;
      assert.ok(anchors.has(id + ':' + world.idx(x, y)), label);
      if (!land[world.idx(x, y)]) isolated.push(label);
      if (!r) {
        // The starter chickens live on the paved plaza, and the two story
        // guardians are placed by hand beside their quest landmarks.
        if (id === 'chicken' && zone === 'Kampong Glam') continue;
        if (!n.def.fixed && !canInhabit(world, id, x, y)) {
          const group = (n.def.boss ? id : habitatOf(id)) + ' in ' + zone;
          other.set(group, 1 + (other.get(group) || 0));
        }
        continue;
      }
      aquatic++;
      // Check the map itself, independently of the AI's cached distances.
      let wet = false;
      for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) {
        if (world.inBounds(i, j) && world.terrainAt(i, j) === TERRAIN.WATER) wet = true;
      }
      if (!wet || world.isBlocked(x, y) || !canInhabit(world, id, x, y)) misplaced.push(label);
      if (n.def.family === 'reef_shark' || id === 'sentosa_megalodon') {
        sharks++;
        assert.equal(r, 1);
        assert.ok(!['Mandai Rainforest', 'Jurong Forest', 'Bukit Timah', 'Kranji Farmlands'].includes(zone), label);
      }
    }
    console.log('habitat audit', layout, JSON.stringify({ total, aquatic, sharks, lairs, missing: missing.size, misplaced: misplaced.length, isolated: isolated.length, other: Object.fromEntries(other) }));
    assert.deepEqual(misplaced.slice(0, 20), []);
    assert.deepEqual([...missing], []);
    assert.deepEqual(isolated.slice(0, 15), []);
    assert.deepEqual([...other], []);
    assert.ok(sharks > 0 && lairs >= ALL_BOSS_IDS.length);
  });
}
