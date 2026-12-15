import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { maxXpFor, xpForLevel } from '../src/data/xp.js';
import { TRADE_RECIPES } from '../src/data/islandTrades.js';
import { MONSOON_RECIPES } from '../src/data/monsoonTrades.js';
import { OBJECTS } from '../src/data/objects.js';
import { FLETCH } from '../src/data/trades.js';
import { AUTO_ANSWERS } from '../src/data/songbirds.js';
import { Skills } from '../src/game/skillset.js';
import { Inventory } from '../src/game/inventory.js';
import { OrchidHouse } from '../src/game/orchids.js';
import { Songbirds } from '../src/game/songbirds.js';
import { FIRE_XP, resolveRecipe } from '../src/game/skilling.js';
import { recipeActionXp, recipesFor } from '../src/game/skillguide.js';
import { skillListHTML } from '../src/ui/skillguideui.js';
import { recipeDetails } from '../src/ui/stationui.js';

function player(jobClass) {
  const bus = new EventBus();
  return { bus, jobClass, skills: new Skills(bus), inventory: new Inventory(bus) };
}

const badge = (xp, unit) => `+${Math.round(xp).toLocaleString('en-GB')} xp ${unit}`;
const near = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-6, `${value} vs ${expected}`);

test('the guide and station quote one batch of arrows, including the Archer bonus', () => {
  const g = player('archer');
  g.skills.xp.fletching = xpForLevel(99);
  const recipe = FLETCH.find((r) => r.result === 'bronze_arrow');
  const row = recipesFor('fletching').find((r) => r.output.id === recipe.result);
  for (const [id, qty] of recipe.inputs) g.inventory.add(id, qty);
  const expected = recipeActionXp(g, row);
  assert.equal(recipeDetails(g, 'fletching', 'recipe', recipe).xp, Math.round(expected));
  const { html } = skillListHTML(g, 'fletching', { search: 'bronze arrow' });
  assert.ok(html.includes(badge(expected, 'per batch')));
  const before = g.skills.xp.fletching;
  resolveRecipe(g, { skill: 'fletching', recipe, tally: {} });
  assert.equal(g.inventory.count(recipe.result), recipe.qty);
  near(g.skills.xp.fletching - before, expected);
});

test('an orchid cycle and a cross follow current skill and Florist rates on the same cached rows', () => {
  const g = player('florist'), house = new OrchidHouse(g);
  const rows = recipesFor('orchids');
  const cycle = rows.find((r) => r.label === 'Pigeon orchid');
  const cross = rows.find((r) => r.label === 'Kampong Sunrise (cross)');
  for (const level of [10, 99, 300]) {
    g.skills.xp.orchids = xpForLevel(level);
    const full = house.cycleXp('pigeon_orchid');
    const crossed = g.skills.xpAtLevel('orchids', house.cutXp('kampong_sunrise'), 'resource');
    near(recipeActionXp(g, cycle), full);
    near(recipeActionXp(g, cross), crossed);
    const { html } = skillListHTML(g, 'orchids', {});
    assert.ok(html.includes(badge(full, 'per pot cycle')));
    assert.ok(html.includes(badge(crossed, 'per cross')));
  }
});

test('songbird rows use the automatic answers and session rate without spending temporary boosts', () => {
  const g = player('florist'), birds = new Songbirds(g);
  g.skills.timeMult = () => assert.fail('preview spent rested time');
  const row = recipesFor('songbirds').find((r) => r.label.startsWith('Zebra dove'));
  for (const level of [1, 150]) {
    g.skills.xp.songbirds = xpForLevel(level);
    const expected = g.skills.xpAtLevel('songbirds', birds.sessionXp('zebra_dove', AUTO_ANSWERS));
    near(recipeActionXp(g, row), expected);
    assert.ok(skillListHTML(g, 'songbirds', {}).html.includes(badge(expected, 'per auto session')));
  }
});

test('Firemaking quotes a fresh fire and guaranteed recipes omit old failure conditions', () => {
  const g = player('berserker');
  const oak = recipesFor('firemaking').find((r) => r.inputs[0].id === 'oak_logs');
  const expected = g.skills.xpAtLevel('firemaking', Math.round(oak.xp * FIRE_XP) * 1.25, 'resource');
  near(recipeActionXp(g, oak), expected);
  assert.ok(skillListHTML(g, 'firemaking', {}).html.includes(badge(expected, 'to light')));
  g.jobClass = 'zealot';
  const plain = g.skills.xpAtLevel('firemaking', Math.round(oak.xp * FIRE_XP), 'resource');
  const html = skillListHTML(g, 'firemaking', { search: 'oak' }).html;
  assert.ok(html.includes(badge(plain, 'to light')));
  assert.ok(html.includes(badge(plain * 1.25, 'per added log')));
  assert.ok(recipesFor('smithing').every((r) => !r.note.includes('of smelts work')));
  assert.ok(recipesFor('cooking').every((r) => !r.note.includes('stops burning')));
});

test('island workshops pay once per batch, close to the ordinary XP of their main ingredients', () => {
  for (const [skill, objId, picks] of [
    ['pottery', 'clay_rock', 1],
    ['tea_blending', 'mint_verge', 2],
    ['papermaking', 'mint_verge', 2],
    ['tea_blending', 'dawnfern_hollow', 2],
    ['papermaking', 'dawnfern_hollow', 2],
  ]) {
    const g = player('corsair');
    const recipe = TRADE_RECIPES[skill].find(r => r.level === OBJECTS[objId].level);
    const row = recipesFor(skill).find((r) => r.output.id === recipe.result);
    g.skills.xp[skill] = xpForLevel(recipe.level);
    const reward = recipeActionXp(g, row);
    const materials = g.skills.xpAtLevel(skill, OBJECTS[objId].xp * picks, 'resource');
    assert.ok(Math.abs(reward / materials - 1) < 0.02, recipe.result);
    for (const [id, qty] of recipe.inputs) g.inventory.add(id, qty);
    const before = g.skills.xp[skill];
    resolveRecipe(g, { skill, recipe, tally: {} });
    near(g.skills.xp[skill], before + reward);
  }
});

test('Monsoon workshops consume the listed ingredients and pay the guide XP once for each of the 150 batches', () => {
  let count = 0;
  for (const [skill, recipes] of Object.entries(MONSOON_RECIPES)) {
    const rows = recipesFor(skill);
    for (const recipe of recipes) {
      const g = player('corsair');
      const row = rows.find(r => r.output.id === recipe.result);
      g.skills.xp[skill] = xpForLevel(recipe.level);
      const reward = recipeActionXp(g, row);
      const expected = Math.min(maxXpFor(skill, g.skills), g.skills.xp[skill] + reward);
      for (const [id, qty] of recipe.inputs) g.inventory.add(id, qty);
      resolveRecipe(g, { skill, recipe, tally: {} });
      for (const [id] of recipe.inputs) assert.equal(g.inventory.count(id), 0, id);
      assert.equal(g.inventory.count(recipe.result), row.output.qty, recipe.result);
      assert.equal(g.skills.xp[skill], expected, recipe.result);
      count++;
    }
  }
  assert.equal(count, 150);
});

test('at a common skill level each new wood improves XP per log for the same shaft recipe', () => {
  const g = player('corsair');
  g.skills.xp.fletching = xpForLevel(400);
  let previous = 0;
  for (const row of recipesFor('fletching').filter((r) => r.output.id === 'arrow_shaft')) {
    const current = recipeActionXp(g, row);
    assert.ok(current > previous, row.inputs[0].id);
    previous = current;
  }
});

test('island batches share XP within a tier, improve between tiers and retain their base award', () => {
  const g = player('corsair');
  for (const skill of Object.keys(TRADE_RECIPES)) {
    let previous = 0, lastLevel = 0;
    const rows = recipesFor(skill);
    for (const row of rows) {
      g.skills.xp[skill] = xpForLevel(row.level);
      const unlocked = recipeActionXp(g, row);
      g.skills.xp[skill] = xpForLevel(rows.at(-1).level);
      const current = recipeActionXp(g, row);
      assert.ok(current >= unlocked, row.output.id);
      if (row.level === lastLevel) assert.equal(current, previous, row.output.id);
      else assert.ok(row.level > lastLevel && current > previous, row.output.id);
      previous = current;
      lastLevel = row.level;
    }
  }
});
