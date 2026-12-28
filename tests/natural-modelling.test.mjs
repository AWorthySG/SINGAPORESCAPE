import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh } from '../src/preview-3d/mesh.js';
import { sheet, piping } from '../src/preview-3d/modelling.js';
import { surface, finish, illuminated } from '../src/preview-3d/surfaces.js';
import { materialPage } from '../src/preview-3d/relief.js';
import { daylight } from '../src/world-3d/daylight.js';
import { cloudWeather } from '../src/world-3d/atmosphere.js';
import { bank } from '../src/world-3d/bank.js';
import { RAIL_BY_ID } from '../src/data/transport.js';
import { stopCard } from '../src/world-3d/stationCard.js';
import { travelModel } from '../src/world-3d/travel.js';
import { serveDish } from '../src/world-3d/kitchen/menu.js';

test('sun and moon use a bounded projection and fade at both horizons', () => {
  for (let i = 0; i <= 96; i++) {
    const phase = i / 96;
    const day = (1 - Math.cos(2 * Math.PI * phase)) / 2;
    const light = daylight(phase, day, 10, 0);
    const [x, y, z] = light.sunRay;
    assert.ok(Math.abs(Math.hypot(x, y, z) - 1) < 1e-8 && y >= 0);
    assert.ok(Math.hypot(...light.slope) < 3.2);
    assert.ok(x * light.slope[0] + z * light.slope[1] <= 0);
    assert.ok(daylight(phase, day, 10, 1).direct <= light.direct);
  }
  for (const phase of [.25, .75]) assert.equal(daylight(phase, .5, 5, 0).direct, 0);
  const noon = daylight(.5, 1, 0, 0), midnight = daylight(0, 0, 0, 0);
  assert.equal(midnight.moon, true);
  assert.equal(noon.moon, false);
  assert.ok(noon.direct > midnight.direct && midnight.direct > 0);
});

test('weather is repeatable and all relief swatches wrap inside their own gutters', () => {
  const clouds = cloudWeather(16);
  assert.equal(clouds.length, 16 * 16 * 4);
  assert.deepEqual(clouds, cloudWeather(16));
  const { data, width, height } = materialPage();
  assert.equal(width, 512);
  assert.equal(height, 256);
  assert.equal(data.length, width * height * 4);
  const pixel = (x, y) => {
    const offset = (y * width + x) * 4;
    return data.subarray(offset, offset + 4);
  };
  for (let top = 0; top < height; top += 64) {
    for (let left = 0; left < width; left += 64) {
      for (let k = 0; k < 64; k++) {
        for (const s of [0, 3, 4, 7]) {
          assert.deepEqual(pixel(left + s, top + k), pixel(left + s + 56, top + k));
          assert.deepEqual(pixel(left + k, top + s), pixel(left + k, top + s + 56));
        }
      }
    }
  }
});

test('curved pieces keep local grain and light flags through borrowed and retained meshes', () => {
  const m = new Mesh(), assembled = new Mesh();
  surface(m, illuminated.window, () => {
    sheet(m, (u, v) => [u, v, u * u + .2 * v], 6, 4, 0x445566);
    surface(m, finish.metal, () => piping(m, t => [0, t, .2 * t], 4, .01, 0xf7bd43));
    assert.equal(m.material, illuminated.window);
  });
  assert.equal(m.material, 0);
  const model = m.copy();
  assert.notEqual(model.surfaces.buffer, m.surfaces.buffer);
  assert.equal(m.modelView.surfaces.buffer, m.surfaces.buffer);
  assembled.group(10, 3, -4, .32, () => assembled.append(m.modelView));
  m.reset();
  m.box(0, 0, 0, 1, 1, 1, 0);
  assembled.append(model);
  const size = model.surfaces.length;
  assert.equal(assembled.count, size * 2);
  for (let i = 0; i < size; i++) {
    assert.equal(assembled.surfaces[i], model.surfaces[i]);
    assert.equal(assembled.surfaces[size + i], model.surfaces[i]);
  }
  assert.equal(model.surfaces[0] & 255, illuminated.window);
  assert.equal(model.surfaces[0] & 31, finish.glazing);
  assert.equal(model.surfaces[size - 1] & 255, finish.metal);
  assert.ok(assembled.litBuffer.every(Number.isFinite));
  for (const tag of Object.values(illuminated)) assert.ok(tag > 31 && tag < 128);
});

test('a close bank and a reduced bank agree at a patch boundary', () => {
  const positions = (x, lean, sand) => {
    const m = new Mesh();
    bank(m, [x, 0, 0], [x + 1, 0, 0], 0, 0, 16, sand, lean);
    const boundary = new Set();
    for (let i = 0; i < m.count * 9; i += 9) {
      if (m.data[i] === 16) boundary.add(m.data.subarray(i, i + 3).join(','));
    }
    assert.equal(boundary.size, 3);
    return boundary;
  };
  for (const sand of [true, false]) assert.deepEqual(positions(15, false, sand), positions(16, true, sand));
});

test('Mayflower retains its backlit sign and meals retain their glazed plates in the viewer', () => {
  const m = new Mesh();
  const card = stopCard(RAIL_BY_ID.get('mayflower'));
  card.mode = 'station';
  travelModel({ world: {} }, m, card, 0);
  const sign = tag => (tag & 255) === illuminated.sign;
  assert.ok(card.models[0].model.surfaces.some(sign));
  assert.ok(m.modelView.surfaces.some(sign));
  for (const id of ['chicken_rice', 'nasi_lemak', 'laksa']) {
    m.reset();
    serveDish(m, id);
    assert.ok(m.count > 0 && m.count % 3 === 0);
    assert.ok(m.modelView.surfaces.some(tag => (tag & 255) === finish.glaze));
    assert.ok(m.litBuffer.every(Number.isFinite));
  }
});
