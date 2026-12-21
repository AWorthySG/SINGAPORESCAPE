import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/data/items.js';
import { journeyStory, installMrtStories } from '../src/ui/mrtStories.js';

test('the five daytime encounters cycle every third manual fare and the last train adds a sixth', () => {
  const daytime = [1, 4, 7, 10, 13].map(n => journeyStory(n, 12));
  assert.equal(new Set(daytime.map(s => s.title)).size, 5);
  assert.equal(journeyStory(16, 12), daytime[0]);
  for (const ride of [0, 2, 3, 5, 6]) assert.equal(journeyStory(ride, 12), null);
  const haunting = journeyStory(1, 23);
  assert.equal(haunting, journeyStory(1, 1));
  assert.equal(journeyStory(1, 2), daytime[0]);
  assert.ok(!daytime.includes(haunting));
  for (const story of [...daytime, haunting]) {
    assert.ok(story.choices.length >= 2);
    for (const [, , id] of story.choices) assert.ok(id === 'bus' || ITEMS[id], id);
  }
});

test('muting keeps counting rides without opening an encounter, and background play is ignored', () => {
  const g = { bus: { on(_, fn) { g.arrive = fn; } }, player: { alive: true },
    neighbourhoods: { rides: 0, silent: true }, gameHour: () => 12 };
  installMrtStories({ game: g, openModal() { assert.fail('Unexpected story'); } });
  g.arrive({ name: 'Marina Bay' });
  assert.equal(g.neighbourhoods.rides, 1);
  g.backgroundProgress = true;
  g.arrive({ name: 'Mayflower' });
  assert.equal(g.neighbourhoods.rides, 1);
});
