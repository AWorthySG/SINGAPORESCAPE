import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ArtCache, trimArtCaches } from '../src/render/artCache.js';

test('drawing a warm sprite changes the eviction order without replacing map entries', () => {
  const released = [];
  const c = new ArtCache(3, { maxWeight: 10, release: art => released.push(art) });
  c.set('tree', 'leaves', 4);
  c.set('fish', 'fins', 3);
  c.set('rig', 'coat', 3);
  assert.equal(c.get('tree'), 'leaves');
  assert.equal(c.peek('fish'), 'fins'); // an arriving image conversion is not a draw
  assert.deepEqual([...c.rows.keys()], ['tree', 'fish', 'rig']);
  c.set('building', 'roof', 6);
  assert.deepEqual(released, ['fins', 'coat']);
  assert.equal(c.peek('fish'), undefined);
  assert.equal(c.weight, 10);
  c.set('building', 'detail', 9);
  assert.deepEqual(released, ['fins', 'coat', 'roof', 'leaves']);
  assert.equal(c.weight, 9);
  c.set('building', 'detail', 12);
  assert.equal(c.get('building'), 'detail');
  c.clear();
  assert.equal(c.weight, 0);
  assert.deepEqual(released, ['fins', 'coat', 'roof', 'leaves', 'detail']);
});

test('retiring individual rig crops unlinks the correct record and releases each image once', () => {
  const released = [];
  const c = new ArtCache(3, { release: art => released.push(art) });
  for (const id of ['base', 'head', 'tail']) c.set(id, id);
  assert.equal(c.delete('head'), true);
  assert.equal(c.delete('head'), false);
  c.get('base');
  c.set('arm', 'arm');
  c.set('blink', 'blink');
  assert.equal(c.delete('blink'), true);
  c.set('other', 'other');
  assert.deepEqual(released, ['head', 'tail', 'blink']);
  assert.equal(c.get('base'), 'base');
  assert.equal(c.size, 3);
  c.clear();
});

test('sprite retirement follows active play time and respects spare frame work limits', () => {
  const c = new ArtCache(4, { manualTrim: true });
  trimArtCaches(1000, false);
  for (const id of ['a', 'b', 'c', 'd']) c.set(id, id);
  // A paused tab has the same presentation time even if wall time advances.
  trimArtCaches(1000, true);
  c.trim(60000, 3);
  assert.equal(c.size, 4);
  trimArtCaches(65000, true);
  assert.equal(c.size, 4);
  c.get('a');
  c.trim(60000, 1);
  assert.equal(c.size, 3);
  assert.equal(c.peek('b'), undefined);
  c.trim(60000, 8);
  assert.equal(c.size, 1);
  assert.equal(c.peek('a'), 'a');
  c.clear();
});
