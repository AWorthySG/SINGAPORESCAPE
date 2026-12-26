import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TILE } from '../src/config.js';
import { Camera } from '../src/engine/camera.js';
import { TERRAIN } from '../src/data/world.js';
import { Game } from '../src/game/game.js';
import { liftPx, RAMP, RELIEF_STEP } from '../src/game/relief.js';
import { DepthView } from '../src/render/depthview.js';
import { IslandGround } from '../src/render/island-ground.js';
import { IslandWater } from '../src/render/island-water.js';
import { buildGroundChunk, GROUND_CHUNK, ISLAND_OCEAN_RGB, ISLAND_WATER_DROP } from '../src/render/island-mesh.js';
import { DEPTH_TILT, makeProjection } from '../src/render/projection.js';
import { Renderer } from '../src/render/renderer.js';

const VERTEX = 6;
const TRIANGLE = 3 * VERTEX;

let singapore;
function singaporeGame() {
  return singapore ??= new Game({ layout: 'singapore', wildTrees: false });
}

function smallWorld(width, height) {
  return {
    width, height, terrain: new Uint8Array(width * height).fill(TERRAIN.GRASS), relief: null,
    terrainAt(x, y) {
      return x >= 0 && x < width && y >= 0 && y < height ? this.terrain[y * width + x] : TERRAIN.WATER;
    },
    objectAt() { return null; },
  };
}

test('adjacent ground chunks meet at their boundary and stop at the island edge', () => {
  const world = smallWorld(GROUND_CHUNK + 2, GROUND_CHUNK + 1);
  world.terrain[world.width - 1] = TERRAIN.WATER;
  world.terrain[world.terrain.length - 1] = TERRAIN.STONE;

  for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const mesh = buildGroundChunk(world, cx, cy);
    assert.ok(mesh instanceof Float32Array);
    assert.ok(mesh.length > 0);
    assert.equal(mesh.length % TRIANGLE, 0);
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (let i = 0; i < mesh.length; i += VERTEX) {
      const x = mesh[i], z = mesh[i + 1];
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, z);
      bottom = Math.max(bottom, z);
    }
    assert.deepEqual([left, right, top, bottom], [
      cx * GROUND_CHUNK * TILE, Math.min((cx + 1) * GROUND_CHUNK, world.width) * TILE,
      cy * GROUND_CHUNK * TILE, Math.min((cy + 1) * GROUND_CHUNK, world.height) * TILE,
    ]);
  }
  assert.equal(buildGroundChunk(world, 2, 0).length, 0);
  assert.equal(buildGroundChunk(world, 0, 2).length, 0);
});

test('grass, sand and the Peaks’ exposed stone share surface colours across chunk edges', () => {
  const world = smallWorld(GROUND_CHUNK + 2, 6);
  const zone = { name: 'The Celestial Peaks' };
  world.zoneAt = () => zone;
  for (let row = 0; row < world.height; row++) {
    const start = row * world.width;
    const east = [TERRAIN.GRASS, TERRAIN.SAND, TERRAIN.STONE][Math.floor(row / 2)];
    world.terrain.fill(TERRAIN.DARKGRASS, start, start + GROUND_CHUNK);
    world.terrain.fill(east, start + GROUND_CHUNK, start + world.width);
  }
  const seam = GROUND_CHUNK * TILE;
  function coloursOnEdge(mesh) {
    const colours = new Map();
    for (let i = 0; i < mesh.length; i += VERTEX) {
      const x = mesh[i], z = mesh[i + 1], lift = mesh[i + 2];
      if (x !== seam || lift !== 0 || z <= 0 || z >= world.height * TILE) continue;
      const rgb = mesh.slice(i + 3, i + VERTEX);
      if (colours.has(z)) assert.deepEqual(rgb, colours.get(z), `shared colour at row ${z / TILE}`);
      else colours.set(z, rgb);
    }
    return colours;
  }

  const west = coloursOnEdge(buildGroundChunk(world, 0, 0));
  const east = coloursOnEdge(buildGroundChunk(world, 1, 0));
  for (let row = 1; row < world.height; row++) assert.ok(west.has(row * TILE), `base surface at row ${row}`);
  assert.deepEqual(west, east);
});

test('water shares coastal colours across chunk boundaries and meets the ocean at the map edge', () => {
  const world = smallWorld(GROUND_CHUNK + 2, 5);
  world.terrain.fill(TERRAIN.WATER);
  world.terrain[world.width + GROUND_CHUNK - 1] = TERRAIN.SAND;
  const west = { name: 'Punggol Waterway', x0: 0, x1: GROUND_CHUNK - 1, y0: 0, y1: world.height - 1 };
  const east = { name: 'Changi Coast', x0: GROUND_CHUNK, x1: world.width - 1, y0: 0, y1: world.height - 1 };
  world.zoneAt = (x) => x < GROUND_CHUNK ? west : east;

  const seam = GROUND_CHUNK * TILE, waterLift = -ISLAND_WATER_DROP;
  const ocean = new Float32Array(ISLAND_OCEAN_RGB);
  function waterColours(mesh, x) {
    const colours = new Map();
    for (let i = 0; i < mesh.length; i += TRIANGLE) {
      if (mesh[i + 2] !== waterLift || mesh[i + VERTEX + 2] !== waterLift || mesh[i + 2 * VERTEX + 2] !== waterLift) continue;
      for (let j = i; j < i + TRIANGLE; j += VERTEX) {
        if (mesh[j] !== x) continue;
        const y = mesh[j + 1], rgb = mesh.slice(j + 3, j + VERTEX);
        if (colours.has(y)) assert.deepEqual(rgb, colours.get(y), `water corner at ${x},${y}`);
        else colours.set(y, rgb);
      }
    }
    return colours;
  }

  const a = buildGroundChunk(world, 0, 0), b = buildGroundChunk(world, 1, 0);
  const westSeam = waterColours(a, seam), eastSeam = waterColours(b, seam);
  assert.ok(westSeam.has(2 * TILE), 'the shore meets an interior seam corner');
  assert.deepEqual(westSeam, eastSeam);
  assert.deepEqual(waterColours(a, 0).get(2 * TILE), ocean);
  assert.deepEqual(waterColours(b, world.width * TILE).get(2 * TILE), ocean);
});

test('a land and water boundary stays closed when it falls between chunks', () => {
  const world = smallWorld(GROUND_CHUNK + 1, 1);
  world.terrain[GROUND_CHUNK] = TERRAIN.WATER;
  const west = buildGroundChunk(world, 0, 0);
  const east = buildGroundChunk(world, 1, 0);
  const seam = GROUND_CHUNK * TILE;
  function hasWall(mesh) {
    for (let i = 0; i < mesh.length; i += TRIANGLE) {
      if (mesh[i] !== seam || mesh[i + VERTEX] !== seam || mesh[i + 2 * VERTEX] !== seam) continue;
      const depths = [mesh[i + 2], mesh[i + VERTEX + 2], mesh[i + 2 * VERTEX + 2]];
      if (Math.min(...depths) < Math.max(...depths)) return true;
    }
    return false;
  }

  assert.ok(hasWall(west) || hasWall(east), 'the surface step has a wall at the chunk seam');
  assert.ok(groundHeights(west, seam - TILE / 2, TILE / 2).some((height) => height === 0));
  assert.ok(groundHeights(east, seam + TILE / 2, TILE / 2).some((height) => height < 0));
});

test('island foam keeps a shoreline chunk seam on the lowered water surface', () => {
  const world = smallWorld(GROUND_CHUNK + 2, 1);
  world.terrain[GROUND_CHUNK] = TERRAIN.WATER;
  const water = new IslandWater();
  const visible = () => water.visible(world, 0, 0, world.width - 1, 0);
  const [wet] = visible();
  assert.equal(visible().length, 1, 'the dry chunk contributes no water drawing');
  assert.equal(visible()[0], wet, 'the shoreline plan is reused');
  assert.deepEqual(wet.fx.shore, [
    { x: (GROUND_CHUNK + 1) * TILE, y: 0, dx: 0, dy: 1 },
    { x: GROUND_CHUNK * TILE, y: TILE, dx: 0, dy: -1 },
  ]);

  const moves = [];
  let strokes = 0;
  const ctx = { save() {}, restore() {}, beginPath() {}, quadraticCurveTo() {},
    moveTo(x, y) { moves.push([x, y]); }, stroke() { strokes++; } };
  water.drawFoam(ctx, GROUND_CHUNK * TILE, -ISLAND_WATER_DROP, TILE, TILE + ISLAND_WATER_DROP, 250, true);
  assert.equal(strokes, 1, 'the shoreline shares a stroke');
  assert.equal(moves.length, 2);
  for (const [x, y] of moves) assert.ok(x > 0 && x < TILE && y > ISLAND_WATER_DROP && y < TILE + ISLAND_WATER_DROP);
});

// Interpolate the height of any triangle above a point on the world grid.
// Vertical cliff faces have no area in this plane and are skipped.
function groundHeights(mesh, x, z) {
  const heights = [];
  for (let i = 0; i < mesh.length; i += TRIANGLE) {
    const [ax, az, ah] = mesh.subarray(i, i + 3);
    const [bx, bz, bh] = mesh.subarray(i + VERTEX, i + VERTEX + 3);
    const [cx, cz, ch] = mesh.subarray(i + 2 * VERTEX, i + 2 * VERTEX + 3);
    const area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    if (area === 0) continue;
    const b = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / area;
    const c = ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / area;
    const a = 1 - b - c;
    if (a >= 0 && b >= 0 && c >= 0) heights.push(a * ah + b * bh + c * ch);
  }
  return heights;
}

test('sunlit shoulders stay on exposed edges and leave the middle of each tile clear', () => {
  const world = smallWorld(7, 4);
  world.terrain.fill(TERRAIN.STONE, world.width + 1, world.width + 4);
  for (let y = 0; y < world.height; y++) {
    world.terrain[y * world.width + 4] = TERRAIN.SAND;
    world.terrain[y * world.width + 5] = TERRAIN.WATER;
    world.terrain[y * world.width + 6] = TERRAIN.WATER;
  }
  const mesh = buildGroundChunk(world, 0, 0);
  const top = (x, z) => Math.max(...groundHeights(mesh, x, z));
  const middle = 1.5 * TILE;
  assert.ok(top(2.5 * TILE, 2 * TILE - 1.9) > .9, 'a bevel where the plaza meets the grass');
  assert.ok(top(2 * TILE + 1.9, middle) < .3, 'no bevel between adjoining paving slabs');
  assert.ok(top(5 * TILE + 1, middle) > -ISLAND_WATER_DROP, 'a light shelf in the shallows');
  assert.equal(top(5.5 * TILE, middle), -ISLAND_WATER_DROP, 'open water keeps its true depth');
  assert.equal(top(6 * TILE + 1, middle), -ISLAND_WATER_DROP, 'no grid of shelves out at sea');
});

test('the Singapore terrain covers all regions, ferry shores, and the Endless Gate below the atlas', () => {
  const { world, waves } = singaporeGame();
  const start = waves.arena.start;
  assert.ok(start.y >= world.mapHeight && start.y < world.height);
  assert.equal(world.zoneAt(start.x, start.y)?.name, 'The Endless Gate');
  assert.equal(world.terrainAt(start.x, start.y), TERRAIN.STONE);
  assert.ok(world.boardwalk, 'the geographic wetland deck is present');
  const lookout = world.boardwalk.lookout;
  assert.equal(world.isBlocked(lookout.x, lookout.y), false);
  assert.equal(world.terrainAt(lookout.x, lookout.y), TERRAIN.WATER);

  const chunks = new Map();
  const regionCentres = world.zones.map(({ name, x0, x1, y0, y1 }) =>
    ({ name, x: Math.floor((x0 + x1) / 2), y: Math.floor((y0 + y1) / 2) }));
  const landings = world.ferryLinks.flatMap(({ from, to }) => [from, to]);
  for (const { name, x, y } of [...regionCentres, ...landings, lookout, start]) {
    assert.ok(world.inBounds(x, y), `${name || 'world sample'} is inside the world`);
    assert.equal(world.terrainAt(x, y), world.terrain[world.idx(x, y)]);
    const cx = Math.floor(x / GROUND_CHUNK), cy = Math.floor(y / GROUND_CHUNK);
    const key = `${cx},${cy}`;
    if (!chunks.has(key)) chunks.set(key, buildGroundChunk(world, cx, cy));
    const px = (x + 0.5) * TILE, py = (y + 0.5) * TILE;
    const top = world.terrainAt(x, y) === TERRAIN.WATER ? -ISLAND_WATER_DROP : liftPx(world.relief, px, py);
    assert.ok(groundHeights(chunks.get(key), px, py).some((height) => Math.abs(height - top) < 1e-4),
      `${name || 'world sample'} has its terrain surface at ${x},${y}`);
  }
});

test('ground chunks bake deterministically and follow the ramp and terrace heights', () => {
  const world = smallWorld(GROUND_CHUNK + 1, 3);
  const { width, height } = world;
  const level = new Uint8Array(width * height);
  const ramp = new Uint8Array(width * height);
  level.fill(1);
  level[width] = 0;
  level[width + 1] = 0;
  ramp[width + 1] = RAMP.E;
  world.relief = { w: width, h: height, x0: 0, y0: 0, x1: width - 1, y1: height - 1, level, ramp };

  const mesh = buildGroundChunk(world, 0, 0);
  buildGroundChunk(world, 1, 0);
  assert.deepEqual(buildGroundChunk(world, 0, 0), mesh);

  for (const [x, expected] of [[0.5, 0], [1.25, RELIEF_STEP / 4], [1.75, 3 * RELIEF_STEP / 4], [2.5, RELIEF_STEP]]) {
    const heights = groundHeights(mesh, x * TILE, 1.5 * TILE);
    assert.ok(heights.some((height) => Math.abs(height - expected) < 1e-4), `ground at tile x = ${x} should lift ${expected} px`);
  }
});

test('the Transit Road mesh carries lane dividers only along the authored flat road', () => {
  const world = smallWorld(8, 10);
  const zone = { name: 'Transit Road, Nee Soon Camp', x0: 0, y0: 0, x1: 7, y1: 9 };
  world.zoneAt = () => zone;
  for (const y of [3, 4, 7, 8]) world.terrain.fill(TERRAIN.PATH, y * world.width + 1, y * world.width + 7);
  const hasDashCorner = (mesh, y) => {
    for (let i = 0; i < mesh.length; i += VERTEX) {
      if (mesh[i] === 4 * TILE + 5 && mesh[i + 1] === (y + 1) * TILE - 2) return true;
    }
    return false;
  };
  const mesh = buildGroundChunk(world, 0, 0);
  assert.ok(hasDashCorner(mesh, 3), 'the north lane owns the divider');
  assert.ok(!hasDashCorner(mesh, 4), 'the south lane does not repeat the divider');
  assert.ok(!hasDashCorner(mesh, 7), 'the park path keeps its unmarked material');
  world.terrain[3 * world.width + 5] = TERRAIN.STONE;
  assert.ok(!hasDashCorner(buildGroundChunk(world, 0, 0), 3), 'the divider stops at a break in the road');
});

test('headless rendering can fall back to Canvas without creating a WebGL context', () => {
  const ground = new IslandGround();
  const projection = makeProjection(DEPTH_TILT, 800, 600);
  assert.equal(ground.ready, false);
  assert.equal(ground.warp(null, projection, 1, 800, 600, smallWorld(1, 1), 0, 0, null, 1), false);
  assert.equal(ground.canvas, null);
});

test('ground clicks pick the visible east-facing ramp in the mesh view', () => {
  const camera = new Camera();
  camera.resize(800, 600);
  camera.tilt = DEPTH_TILT;
  const relief = { w: 3, h: 3, x0: 0, y0: 0, x1: 2, y1: 2, level: new Uint8Array(9), ramp: new Uint8Array(9) };
  relief.ramp[4] = RAMP.E;
  const pixel = camera.worldToScreen(1.95 * TILE, TILE - .8 * RELIEF_STEP);
  assert.equal(camera.screenToTile(pixel.x, pixel.y, relief).y, 0);
  camera.reliefSlopes = true;
  assert.deepEqual(camera.screenToTile(pixel.x, pixel.y, relief), { x: 1, y: 1 });
});

test('the hover outline follows the surface on both edges of an east-facing ramp', () => {
  const world = smallWorld(3, 3);
  world.relief = { w: 3, h: 3, x0: 0, y0: 0, x1: 2, y1: 2, level: new Uint8Array(9), ramp: new Uint8Array(9) };
  world.relief.ramp[4] = RAMP.E;
  const points = [];
  const point = (x, y) => points.push([x, y]);
  const ctx = { beginPath() {}, moveTo: point, lineTo: point, closePath() {}, fill() {}, stroke() {} };
  const renderer = { ctx, game: { world }, _islandFrame: true };
  Renderer.prototype._drawHoverTile.call(renderer, { x: 1, y: 1 }, TILE, TILE);

  const [nw, ne, se, sw] = points;
  const edgeRise = RELIEF_STEP * (ne[0] - nw[0]) / TILE;
  assert.equal(nw[1] - ne[1], edgeRise);
  assert.equal(sw[1] - se[1], edgeRise);
  assert.equal(sw[1] - nw[1], TILE - 3);
});

test('the depth overlay clears its previous frame and lets the ground mesh show through', () => {
  const calls = [];
  const context = new Proxy({}, {
    get: (target, key) => target[key] ?? (() => calls.push(key)),
  });
  const view = new DepthView();
  view.ok = true;
  // Since #1168 each frame paints into one of the layer's own canvases (full
  // or capped), so both slots get the recording context.
  view._full = { buf: { width: 0, height: 0 }, g: context };
  view._capped = { buf: { width: 0, height: 0 }, g: context };
  const projection = makeProjection(DEPTH_TILT, 800, 600);

  view.begin(projection, 1, '#16241a');
  view.finish();
  assert.ok(calls.includes('fillRect'));

  calls.length = 0;
  view.begin(projection, 1, null);
  view.finish();
  assert.ok(calls.includes('clearRect'));
  assert.ok(calls.indexOf('clearRect') < calls.indexOf('clip'));
  assert.ok(!calls.includes('fillRect'));
});
