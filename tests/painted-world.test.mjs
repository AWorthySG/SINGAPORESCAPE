import { test } from 'node:test';
import assert from 'node:assert/strict';
import { optionalModel } from '../src/ui/menuArt.js';
import { fieldArt, illustrate } from '../src/world-3d/paint/field.js';
import { painted } from '../src/world-3d/paint/palette.js';
import { resourceSiteArt } from '../src/ui/resourceCountries.js';
import { FIELD_BOSS_ART } from '../src/data/fieldEncounters.js';
import { bossModel } from '../src/world-3d/bosses/index.js';
import { bossPaint } from '../src/world-3d/paint/boss.js';

test('illustrated lairs have their own identity even when they share motion', () => {
  for (const id of FIELD_BOSS_ART) {
    assert.equal(bossModel(id)?.key, id);
    assert.notEqual(bossModel(id), bossModel(id.slice(5)));
    assert.ok(bossPaint[id]?.length);
  }
});

test('the same resource uses the selected country’s drawing, including when depleted', () => {
  const plant = { objId: 'bamboo', def: { type: 'tree' } };
  assert.equal(fieldArt(plant), 'bamboo');
  assert.equal(fieldArt({ ...plant, depleted: true }), 'stump_bamboo');
  for (const country of ['Malaysia', 'Indonesia']) {
    const art = resourceSiteArt('bamboo', country, 'tree');
    assert.equal(fieldArt({ ...plant, art }), 'port_' + country + '_bamboo');
    assert.equal(fieldArt({ ...plant, art, depleted: true }), 'port_stump');
  }
});

test('paint is scoped to a node and its motion, even with nested geometry', () => {
  const m = {}, swatches = [];
  const bake = mesh => swatches.push(mesh.paint);
  const move = (mesh, t, scale) => swatches.push(mesh.paint, t, scale);
  const spec = [bake, 1, 2, 3, 'ready', move];
  const site = illustrate({ objId: 'bamboo', def: { type: 'tree' } }, spec, true);
  assert.deepEqual(site.slice(1, 5), [1, 2, 3, 'bamboo/ready']);
  painted(m, [0x208542], () => {
    const outer = m.paint;
    site[0](m);
    site[5](m, .5, 3);
    assert.equal(m.paint, outer);
    assert.notEqual(swatches[0], outer);
    assert.equal(swatches[0], swatches[1]);
    assert.deepEqual(swatches.slice(2), [.5, 3]);
  });
  assert.equal(m.paint, undefined);
  assert.equal(spec[0], bake);
});

test('an item illustration stays available until and during inspection', () => {
  let mounts = 0, releases = 0;
  const doc = { createElement() {
    return {
      events: {}, attributes: {},
      addEventListener(type, fn) { this.events[type] = fn; },
      setAttribute(k, v) { this.attributes[k] = v; },
      append(child) { this.child = child; },
      replaceChildren(child) { this.child = child; },
    };
  } };
  const painting = { ownerDocument: doc, after(el) { this.next = el; } };
  const mount = () => { mounts++; return { release() { releases++; } }; };
  assert.equal(optionalModel(painting, {}, mount), undefined);
  assert.equal(painting.next, undefined);
  const game = { camera: { view3d: { portrait() {} } } };
  const option = optionalModel(painting, game, mount);
  assert.equal(mounts, 0);
  const button = painting.next.child;
  button.events.click();
  assert.equal(option.open, true);
  assert.equal(button.attributes['aria-expanded'], 'true');
  button.events.click();
  assert.equal(button.attributes['aria-expanded'], 'false');
  assert.equal(mounts, 1);
  assert.equal(releases, 1);
  assert.equal(painting.next, option.root);
});
