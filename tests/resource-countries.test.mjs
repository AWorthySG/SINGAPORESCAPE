import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { PORT_RESOURCES } from '../src/data/portResources.js';
import { Inventory } from '../src/game/inventory.js';
import { resourceCatalogue } from '../src/game/resourceCatalogue.js';
import { Skills } from '../src/game/skillset.js';
import { fishGallery } from '../src/ui/fishCatalogue.js';
import { resourceGallery } from '../src/ui/resourceCatalogue.js';
import { resourceCountries, resourceCountry, resourcePlaces } from '../src/ui/resourceCountries.js';

function player() {
  const bus = new EventBus();
  return { skills: new Skills(bus), inventory: new Inventory(bus), player: {}, isNight: () => false };
}

test('port specialities stay local while common nodes appear on each relevant map', () => {
  assert.equal(resourceCountry({ world: {} }), 'Singapore');
  assert.equal(resourceCountry({ world: { country: 'Indonesia' } }), 'Indonesia');
  for (const { id, country } of PORT_RESOURCES) assert.deepEqual(resourceCountries(id), [country], id);
  assert.deepEqual(resourceCountries('bamboo'), ['Singapore', 'Malaysia', 'Indonesia']);
  assert.deepEqual(resourceCountries('gold_rock'), ['Singapore', 'Indonesia']);
  assert.ok(resourcePlaces('gold_rock', 'Indonesia').includes('Siak Quarry'));
});

test('a shared resource counts once and keeps its local unlock and item link', () => {
  const game = player();
  const reed = resourceCatalogue(game, 'foraging').find(row => row.id === 'paper_reed');
  // Isolate two sources with different unlocks. Other sources can grant the same item.
  const methods = ['penang_telang', 'riau_manau'].map(key => reed.methods.find(m => m.node?.key === key));
  const render = (country, filter = 'all') =>
    resourceGallery(game, 'foraging', { country, filter }, [{ ...reed, methods }]);
  const all = render('all');
  assert.equal(all.match(/data-item="paper_reed"/g)?.length, 1);
  assert.match(all, /data-resource-country="all" aria-pressed="true">\s*All <span>1<\/span>/);
  assert.match(render('Malaysia', 'level'), /data-method="0"/);
  assert.doesNotMatch(render('Indonesia', 'level'), /data-item="paper_reed"/);
  assert.match(render('Indonesia', 'locked'), /data-method="1"/);
  assert.match(render('Indonesia', 'locked'), /Riau Lowlands/);
});

test('a shared pond supports local name search without leaking into another country', () => {
  const game = player();
  const search = country => fishGallery(game, { country, text: 'Melaka town pond', filter: 'level' });
  assert.match(search('Malaysia'), /data-item="raw_tilapia"/);
  assert.doesNotMatch(search('Singapore'), /data-item="raw_tilapia"/);
  assert.match(search('Singapore'), /data-reset-gallery/);
});
