import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TACKLE } from '../src/data/fishingWaters.js';
import { OBJECTS } from '../src/data/objects.js';
import { currentTackleLabel, fishingPreview, openFishingTackle } from '../src/ui/fishingui.js';
import { fishGallery, fishPortrait } from '../src/ui/fishCatalogue.js';
import { fishCatalogue } from '../src/game/skillguide.js';

// Tackle is a bag item (#1086): this angler carries one of each lure and bait.
const CARRIED = new Set(Object.values(TACKLE).map((t) => t.itemId));
const angler = (level = 30000) => ({
  skills: { level: () => level }, player: {}, fishingTackle: 'grub',
  inventory: { count: (id) => CARRIED.has(id) ? 1 : 0 },
});

test('the gallery includes locked fish and preserves species XP independently of equipped tackle', () => {
  const game = angler(1);
  game.skills.xpAtLevel = (id, xp) => xp * 2;
  game.inventory.count = () => 0;
  game.fishingTackle = 'egi';
  const species = fishCatalogue(), html = fishGallery(game);
  assert.equal(html.match(/class="sg-gallery-card"/g).length, species.length);
  assert.match(html, /data-item="raw_abyssal_stargazer"/);
  const pond = fishGallery(game, { filter: 'level', text: 'Kampong Glam', order: 'xp' });
  const starters = species.filter(f => ['raw_tilapia', 'raw_gourami'].includes(f.id)).sort((a, b) => b.catch.xp - a.catch.xp);
  assert.equal(pond.match(/class="sg-gallery-card"/g).length, 2);
  assert.ok(pond.indexOf(starters[0].id) < pond.indexOf(starters[1].id));
  for (const f of starters) assert.ok(pond.includes((f.catch.xp * 2).toLocaleString('en-GB') + ' XP'));
  assert.match(pond, /width="160"/);
  game.lifePlay = { album: { raw_tilapia: { count: 3, cm: 22, grams: 155 } } };
  assert.doesNotMatch(fishGallery(game, { filter: 'missing' }), /data-item="raw_tilapia"/);
  assert.match(fishGallery(game, { filter: 'caught' }), /data-item="raw_tilapia"/);
  const detail = fishPortrait(species.find(f => f.id === 'raw_tilapia'), game);
  assert.match(detail, /width="240"/);
  assert.match(detail, /3 caught · Heaviest 155 g/);
});

test('the pond preview weights only species unlocked by the selected lure and Fishing level', () => {
  const game = angler(1);
  const { rows, reason } = fishingPreview(game, OBJECTS.kampong_pond, 'grub');
  assert.equal(reason, '');
  assert.deepEqual(rows.filter(f => f.chance).map(f => [f.id, f.chance]), [
    ['raw_tilapia', 4 / 7], ['raw_gourami', 3 / 7],
  ]);
  assert.ok(rows.some(f => f.level > 1 && !f.chance && f.choices.length));
  const egi = fishingPreview(game, OBJECTS.kampong_pond, 'egi');
  assert.match(egi.reason, /Sentosa/);
  assert.ok(egi.rows.every(f => !f.chance));
  assert.equal(game.fishingTackle, 'grub');
});

// Keep the cast and picker separate. Even a background bait change between
// choosing and pressing Apply must not start an impossible action.
function picker(game) {
  const calls = [], fields = new Map();
  const field = selector => {
    if (!fields.has(selector)) fields.set(selector, { addEventListener(name, fn) { this[name] = fn; } });
    return fields.get(selector);
  };
  const select = field('#fish-tackle');
  select.options = Object.keys(TACKLE).map(value => ({ value }));
  const ui = {
    game,
    openModal(title, render, opts) {
      this.modal = { title, ...opts };
      render({ querySelector: field });
    },
    closeModal() { calls.push('close'); this.modal = null; },
  };
  game.setFishingTackle = id => { calls.push(id); game.fishingTackle = id; };
  game.defaultObjectAction = obj => calls.push(obj);
  return { ui, calls, field, choose(id) { select.value = id; select.change(); } };
}

test('a spot selection only casts on Apply, with the original object and the chosen tackle', () => {
  const game = angler(), spot = { def: OBJECTS.sentosa_coast };
  const { ui, calls, field, choose } = picker(game);
  openFishingTackle(ui, spot);
  choose('egi');
  assert.deepEqual(calls, []);
  assert.equal(game.fishingTackle, 'grub');
  assert.match(field('[data-fish-list]').innerHTML, /100%/);
  field('[data-fish-apply]').click();
  assert.deepEqual(calls, ['egi', 'close', spot]);
});

test('the menu can preview other waters, refresh depleted bait and return without starting a cast', () => {
  const game = angler();
  let worms = 2;
  game.inventory.count = id => id === TACKLE.worm.itemId ? worms : CARRIED.has(id) ? 1 : 0;
  const { ui, calls, field, choose } = picker(game);
  openFishingTackle(ui, null, { back: () => calls.push('back') });
  field('[data-water]').change({ target: { value: 'sentosa_coast' } });
  choose('worm');
  const apply = field('[data-fish-apply]');
  assert.equal(apply.disabled, false);
  worms = 0;
  ui.modal.syncLifeAuto();
  assert.equal(apply.disabled, true);
  assert.match(field('#fish-detail').innerHTML, /Out of/i);
  apply.click();
  assert.deepEqual(calls, []);
  worms = 1;
  ui.modal.syncLifeAuto();
  apply.click();
  assert.deepEqual(calls, ['worm', 'back']);
  assert.equal(currentTackleLabel(game), TACKLE.worm.name + ' ×1 · 1 per cast');
});

test('changing tackle while fishing leaves the current action in place', () => {
  const game = angler();
  const action = game.player.action = { type: 'fish', obj: { def: OBJECTS.hantu_lagoon } };
  const { ui, calls, field, choose } = picker(game);
  openFishingTackle(ui);
  choose('egi');
  field('[data-fish-apply]').click();
  assert.deepEqual(calls, ['egi', 'close']);
  assert.equal(game.player.action, action);
});

test('the picker preserves catch and release when the player needs to switch lure first', () => {
  const game = angler(), spot = { def: OBJECTS.kampong_pond };
  game.fishingTackle = 'egi';
  const { ui, calls, field, choose } = picker(game);
  game.catchAndRelease = obj => calls.push('release', obj);
  openFishingTackle(ui, spot, { release: true });
  assert.equal(field('[data-fish-apply]').disabled, true);
  choose('grub');
  field('[data-fish-apply]').click();
  assert.deepEqual(calls, ['grub', 'close', 'release', spot]);
});

test('previewing an incompatible rig for another water warns before stopping the current cast', () => {
  const game = angler();
  game.player.action = { type: 'fish', obj: { def: OBJECTS.kampong_pond } };
  const { ui, calls, field, choose } = picker(game);
  openFishingTackle(ui);
  field('[data-water]').change({ target: { value: 'sentosa_coast' } });
  choose('egi');
  assert.match(field('#fish-detail').innerHTML, /stop fishing at Kampong Glam/);
  assert.equal(field('[data-fish-apply]').textContent, 'Stop & switch');
  assert.deepEqual(calls, []);
});
