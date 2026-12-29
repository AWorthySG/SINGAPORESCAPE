import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES, classHeadwear } from '../src/data/classRoster.js';
import { PROFESSIONS, PROFESSION_BY_ID } from '../src/data/professions.js';
import { sleeveStyle } from '../src/preview-3d/models/sleeves.js';
import { Mesh } from '../src/preview-3d/mesh.js';
import { hero } from '../src/preview-3d/actors.js';
import { OVERSEAS_RESIDENTS } from '../src/data/overseasResidents.js';
import { WATCH_ART } from '../src/data/raidWatch.js';
import { townModel } from '../src/world-3d/town/residents.js';
import { creature } from '../src/world-3d/wildlife.js';
import { ticketAttendant } from '../src/world-3d/city/service.js';
import { costumeFinish, enamel, finish } from '../src/preview-3d/surfaces.js';
import { smile } from '../src/preview-3d/models/figure.js';
import { fitJacket } from '../src/preview-3d/models/fitMascot.js';

function face(brim, coarse = 0) {
  const m = new Mesh();
  m.coarse = coarse;
  smile(m, 0, brim);
  const bounds = { top: 0, cheek: 0, cross: 0, front: Infinity, count: m.count };
  for (let i = 0; i < m.count; i++) {
    const x = m.data[i * 9], y = m.data[i * 9 + 1], z = m.data[i * 9 + 2];
    const tag = m.surfaces[i] & 255;
    // Enamel must survive instance packing without lighting up like a lamp.
    assert.equal(tag & 32, 0);
    assert.ok(tag < 128);
    if (tag === enamel.ink) {
      bounds.cross = Math.max(y, bounds.cross);
      bounds.front = Math.min(z, bounds.front);
    } else {
      assert.equal(tag, enamel.ivory);
      bounds.top = Math.max(y, bounds.top);
      bounds.cheek = Math.max(Math.abs(x), bounds.cheek);
    }
  }
  return bounds;
}

test('a brim lowers the cross without squashing the head or moving the print behind it', () => {
  const open = face(0), cap = face(1);
  assert.ok(open.cross - cap.cross > .05);
  assert.ok(cap.cross > 1.2 && cap.front > 0 && open.front > 0);
  assert.ok(open.top > 1.49 && open.top < 1.5 && open.cheek > .35 && open.cheek < .38);
  assert.equal(open.top, cap.top);
  assert.equal(open.cheek, cap.cheek);
});

test('crowd meshes keep their silhouette and do not replace the close portrait', () => {
  const far = face(.54, 2), close = face(.54), mid = face(.54, 1);
  assert.ok(far.count < mid.count && mid.count < close.count);
  for (const model of [far, mid]) {
    assert.equal(model.top, close.top);
    assert.ok(Math.abs(model.cheek - close.cheek) < .004);
    assert.ok(Math.abs(model.cross - close.cross) < .004);
  }
  assert.deepEqual(face(.54), close);
});

test('all playable classes share the enamel figure and release the parent outfit and material', () => {
  const m = new Mesh(), parent = { id: 'parent' };
  for (const { id, style } of CLASSES) {
    m.reset();
    m.material = finish.leather;
    m.attire = parent;
    hero(m, { classId: id, kit: { armed: false }, time: .34, onFoot: true });
    assert.equal(m.attire, parent, id);
    assert.equal(m.material, finish.leather, id);
    assert.equal(m.count % 3, 0, id);
    assert.ok(m.buffer.every(Number.isFinite), id);
    if (style === 'melee' && !PROFESSION_BY_ID[id]) {
      assert.equal(classHeadwear(id), 'plate', id);
      // Exclude the breastplate, weapon and any trim below the forehead.
      assert.ok(m.modelView.surfaces.some((tag, i) => {
        const kind = tag & 255;
        return m.data[i * 9 + 1] > 1.33 && (kind === costumeFinish.metal || kind === finish.metal);
      }), id + ' wears a plated helmet');
    }
    for (const finish of [enamel.ink, enamel.ivory]) {
      assert.ok(m.modelView.surfaces.some(tag => (tag & 255) === finish), id);
    }
  }
});

test('job headgear follows the profession even with an equipped metal helmet', () => {
  for (const { id } of PROFESSIONS) {
    assert.equal(classHeadwear(id), 'work', id);
    assert.equal(sleeveStyle(id).headwear, 'work', id);
    assert.notEqual(sleeveStyle(id).hat, 'helm', id);
  }
  const roles = {
    hawker: 'chef', civil_servant: 'clerk', bus_captain: 'bus', delivery_rider: 'cycle',
    grab_driver: 'cap', policeman: 'officer', ns_regular: 'beret', estate_technician: 'hardhat',
    staff_nurse: 'scrubs', firefighter: 'rescue', personal_trainer: 'sweatband',
  };
  for (const [id, style] of Object.entries(roles)) {
    assert.equal(sleeveStyle(id).hat, style, id);
    const m = new Mesh();
    const p = { classId: id, time: .34, onFoot: true, kit: { armed: false } };
    hero(m, p);
    if (['cycle', 'hardhat', 'rescue'].includes(style)) {
      assert.ok(m.modelView.surfaces.some((tag, i) =>
        (tag & 255) === costumeFinish.shell && m.data[i * 9 + 1] > 1.33), id);
    }
    const uniform = m.buffer.slice();
    m.reset();
    p.kit.helm = 0x881111;
    p.kit.helmPattern = { id: 'iron_helm', family: 'plate', base: 'helm' };
    hero(m, p);
    assert.deepEqual(m.buffer, uniform, id);
  }
  assert.equal(sleeveStyle('bus_captain', 7).hat, 'winter');
  assert.equal(sleeveStyle('knight', 4).hat, 'chef');
});

test('residents, watch patrols, story visitors and the ferry attendant share the player face', () => {
  const m = new Mesh();
  const ids = [...Object.keys(OVERSEAS_RESIDENTS), ...Object.keys(WATCH_ART),
    'life_pagoda_keeper', 'life_pagoda_scout', 'life_lucky', 'moral_stray_dog', 'ferry_attendant'];
  for (const id of ids) {
    m.reset();
    if (id === 'ferry_attendant') ticketAttendant(m, true, .3);
    else {
      const model = townModel(id);
      assert.ok(model, id);
      creature(m, model, { npcId: id, def: { role: 'villager' }, alive: true }, .3, 0, 0, 0);
    }
    for (const material of [enamel.ink, enamel.ivory]) {
      assert.ok(m.modelView.surfaces.some(tag => (tag & 255) === material), id);
    }
  }
});

test('fitting a jacket affects only the appended garment and preserves the collar height', () => {
  const m = new Mesh();
  m.box(0, .4, 0, 1, .7, .75, 0x114444);
  const start = m.count, before = m.copy();
  m.append(before);
  fitJacket(m, start);
  assert.deepEqual(m.buffer.subarray(0, before.length), before);
  for (let i = 0; i < before.length; i += 9) {
    const worn = before.length + i;
    assert.ok(Math.abs(m.data[worn]) < Math.abs(before[i]));
    assert.equal(m.data[worn + 1], before[i + 1]);
    assert.ok(Math.abs(m.data[worn + 2]) < Math.abs(before[i + 2]));
  }
});
