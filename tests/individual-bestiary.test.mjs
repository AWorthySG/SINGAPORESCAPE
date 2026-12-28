import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Mesh } from '../src/preview-3d/mesh.js';
import { NPCS, ALL_MONSTER_IDS, ALL_BOSS_IDS } from '../src/data/npcs.js';
import { creature, speciesFor } from '../src/world-3d/wildlife.js';

const ids = new Set([...ALL_MONSTER_IDS, ...ALL_BOSS_IDS,
  ...Object.keys(NPCS).filter(id => NPCS[id].attackable || NPCS[id].boss || NPCS[id].worldBoss)]);
const actor = npcId => ({ npcId, def: NPCS[npcId], hp: 100, maxHp: 100 });

test('active monsters and historical lair forms each get their own stable model recipe', () => {
  const seen = new Set();
  for (const id of ids) {
    const model = speciesFor(actor(id));
    assert.equal(model?.key, id);
    assert.equal(model.form.id, id);
    assert.ok(!seen.has(model), id);
    assert.equal(model, speciesFor(actor(id)));
    seen.add(model);
  }
});

// Compare the unordered vertex positions in one fixed pose. Ignore material,
// normal, colour, location, triangle order and even non-uniform resizing.
function fingerprint(m) {
  const data = m.buffer;
  const lo = [Infinity,Infinity,Infinity], hi = [-Infinity,-Infinity,-Infinity];
  for (let i = 0; i < data.length; i += 9) {
    for (let a = 0; a < 3; a++) {
      lo[a] = Math.min(lo[a], data[i + a]);
      hi[a] = Math.max(hi[a], data[i + a]);
    }
  }
  assert.ok(lo.every((a, i) => Number.isFinite(a) && Number.isFinite(hi[i]) && a < hi[i]));
  const points = new Uint32Array(m.count);
  for (let i = 0; i < m.count; i++) {
    let xyz = 0;
    for (let a = 0; a < 3; a++) {
      xyz = xyz * 1024 + Math.round(512 * (data[i * 9 + a] - lo[a]) / (hi[a] - lo[a]));
    }
    points[i] = xyz;
  }
  return createHash('sha256').update(points.sort()).digest('hex');
}

test('no two monsters or bosses have the same unpainted resting geometry', () => {
  const m = new Mesh(), seen = new Map();
  for (const id of ids) {
    const n = actor(id);
    m.reset();
    m.coarse = 0;
    creature(m, speciesFor(n), n, .49, 0, 0, 0);
    const key = fingerprint(m);
    assert.ok(!seen.has(key), id + ' duplicated ' + seen.get(key));
    seen.set(key, id);
  }
});
