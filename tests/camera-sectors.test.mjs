import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Camera } from '../src/preview-3d/camera.js';
import { ModelCache } from '../src/preview-3d/modelCache.js';
import { CameraSectors } from '../src/world-3d/sectors.js';
import { ObjectWindow } from '../src/render/objectWindow.js';
import { Ground } from '../src/world-3d/ground.js';

test('a camera sector never hides a padded projection at a ramp, shore or screen edge', () => {
  const cam = new Camera(), grid = new CameraSectors();
  let skipped = 0;
  for (const [width, height] of [[393, 852], [852, 393], [1680, 960]]) {
    for (const angle of [-2.515, -1.571, 0, 1.084, 3.14]) for (const pitch of [.21, .77, 1.19]) {
      cam.angle = angle; cam.tilt = pitch;
      cam.follow({ x: 12.75, z: 15.25 }, width, height);
      grid.update(cam);
      const rev = grid.revision;
      grid.update(cam);
      assert.equal(grid.revision, rev);
      for (let z = -28; z <= 54; z += 2.75) for (let x = -30; x <= 53; x += 3.25) {
        for (const pad of [0, 2.14, 8.25]) {
          if (!grid.outside(x, z, pad)) continue;
          skipped++;
          for (const y of [-.044, .625, 1.75]) {
            const p = cam.onScreen(x, y, z);
            if (!p) continue;
            const r = pad * p.scale;
            assert.ok(p.x < -r || p.x >= width + r || p.y < -r || p.y >= height + r);
          }
        }
      }
    }
  }
  assert.ok(skipped > 0);
});

test('a street can be reused without freezing damage, regrowth, object order or moving nodes', () => {
  let queries = 0;
  const a = { x: 14, y: 32 }, b = { x: 24, y: 33 }, c = { x: 15, y: 33 };
  const world = {
    _objRev: 5, objects: [a, b, c],
    objectsIn(l, t, r, bottom, out) {
      queries++;
      out.length = 0;
      for (const o of this.objects) if (o.x >= l && o.x <= r && o.y >= t && o.y <= bottom) out.push(o);
      return out;
    },
  };
  const cache = new ObjectWindow(), out = [];
  const at = left => cache.objectsIn(world, left, 32, left + 9, 34, out);
  assert.deepEqual(at(14), [a, c]);
  out.push({ decoration: true });
  a.siege = { hp: 0 }; c.depleted = true;
  assert.deepEqual(at(14), [a, c]);
  assert.equal(at(14)[0].siege.hp, 0);
  assert.equal(at(14)[1].depleted, true);
  assert.deepEqual(at(15), [b, c]);
  assert.equal(queries, 1);
  c.x = 41; world._objRev++;
  assert.deepEqual(at(15), [b]);
  world.objects = [a, c];
  assert.deepEqual(at(15), []);
  world.objects.push(b);
  assert.deepEqual(at(15), [b]);
  assert.deepEqual(at(40), [c]);
  assert.equal(queries, 5);
});

test('only the current camera keeps its terrain pages and the resident limit stays bounded', () => {
  const w = { width: 400, height: 280 }, cam = new Camera();
  cam.sectors = new CameraSectors();
  cam.distance = cam.zoom;
  const pages = new ModelCache();
  const ground = Object.assign(Object.create(Ground.prototype), {
    active: [], pages, sorted: [], spares: [], patch: (_, x, z) => ({ x, z }),
    gl: { deleteBuffer() {}, deleteTexture() {} },
  });
  for (const x of [56, 101, 190, 315]) {
    cam.x = x; cam.z = 80;
    cam.follow(cam, 1366, 768);
    cam.sectors.update(cam);
    assert.equal(ground.select(cam, w, 48, 22), true);
    assert.ok(ground.active.length > 0 && pages.size <= 22);
    assert.equal(ground.select(cam, w, 48, 22), false);
    assert.ok(ground.active.every(p => pages.get(p.z * w.width + p.x) === p));
  }
});
