import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { professionKillQuip } from '../src/game/professionQuips.js';

// The job classes' kill lines ("SOLD! (commission applies)", "+1 user (monthly
// active)"...) used to rise from the hero's head straight into the XP counter
// that docks under the minimap on phones, which hid most of the joke. They now
// sit under the hero's feet.
const JOBS = ['social_influencer', 'financial_advisor', 'property_agent', 'middle_manager', 'startup_founder', 'personal_trainer'];

function stubGame(jobClass, totalKills) {
  const splats = [];
  const player = {};
  return {
    jobClass, totalKills, player, splats, tickCount: 0,
    addHitsplat(entity, dmg, opts) { splats.push({ entity, dmg, ...opts }); },
    msg() {},
  };
}

test('every job class says its kill line under the hero, for plain kills and bosses alike', () => {
  for (const id of JOBS) {
    for (const npc of [{ def: {} }, { def: { boss: true } }]) {
      const g = stubGame(id, 3);
      professionKillQuip(g, npc);
      assert.equal(g.splats.length, 1, `${id}: one kill line`);
      const [s] = g.splats;
      assert.equal(s.entity, g.player, `${id}: on the hero`);
      assert.ok(s.text, `${id}: a line of text`);
      assert.equal(s.below, true, `${id}: under the hero's feet`);
    }
  }
});

test('the renderer draws a below line under the feet, not up into the XP counter', () => {
  const game = readFileSync(new URL('../src/game/game.js', import.meta.url), 'utf8');
  // The hitsplat is built by the shared impact labels (combatfx.js) and keeps the flag...
  const combatfx = readFileSync(new URL('../src/render/combatfx.js', import.meta.url), 'utf8');
  assert.match(combatfx, /fx\.below = !secondary && !!opts\.below;/, 'the hitsplat keeps the flag');
  // ...and stays up twice as long as a hit number, long enough to read the joke.
  assert.match(game, /opts\.critX \? 1000 : opts\.below \? 1600 : 800/);
  const renderer = readFileSync(new URL('../src/render/renderer.js', import.meta.url), 'utf8');
  // Under the tile centre (a positive offset), drifting lower rather than rising.
  assert.match(renderer, /if \(e\.below\) \{ px = c\.x - ox; py = c\.y - oy \+ \d+ - m\.dy \* [\d.]+; \}/);
});
