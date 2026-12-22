import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { maxLevelFor } from '../src/data/xp.js';
import { classPassivesGuideHTML } from '../src/ui/classpassivesguide.js';

function game(jobClass, weapon, levels) {
  return {
    jobClass,
    weaponType: () => weapon,
    skills: { level: (skill) => levels[skill] ?? 1 },
  };
}

const text = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const nextBonus = (html) => text(html.match(/<div class="class-passives-next">([\s\S]*?)<\/div>/)?.[1] ?? '');
const upcoming = /<details\b[^>]*\bdata-passive-disclosure="upcoming"/;
const returnToMyClass = /\bdata-passive-my-class\b/;

test('class passives preview the first unlock at level 99 in the class skill', () => {
  const html = classPassivesGuideHTML(game('rogue', 'dagger', { attack: 99, ranged: 500, magic: 600 }));
  const copy = text(html);
  assert.match(html, /\bclass-passives-overview\b/);
  assert.match(copy, /Your class\b/);
  assert.match(copy, /Melee level 99\b/);
  assert.match(nextBonus(html), /Next unlock.*?Shadow Strike.*?Melee (?:level )?100\b.*?\+4% damage/);
  assert.match(html, upcoming);
  assert.doesNotMatch(html, returnToMyClass);
  assert.doesNotMatch(copy, /\bRank 0\b/);
});

test('the next class rank shows the new increment while earned rows reflect all ranks', () => {
  const html = classPassivesGuideHTML(game('rogue', 'dagger', { attack: 400 }));
  const copy = text(html);
  assert.match(copy, /Melee level 400\b/);
  assert.match(nextBonus(html), /Next rank.*?Venom Edge.*?Rank 2.*?Melee (?:level )?500\b.*?\+6% damage/);
  assert.match(copy, /Shadow Strike\s*·\s*Rank 2.*?\+8% damage/);
  assert.match(copy, /Venom Edge\s*·\s*Rank 1/);
  assert.match(copy, /Killer Instinct\s*·\s*Rank 1/);
  assert.doesNotMatch(html, upcoming);
});

test('a maxed Dancer has no next unlock beyond the Agility cap', () => {
  const cap = maxLevelFor('agility');
  const html = classPassivesGuideHTML(game('dancer', 'whip', { attack: 100, agility: cap }));
  const copy = text(html);
  assert.ok(copy.includes(`Agility level ${cap.toLocaleString('en-SG')}`));
  assert.equal(nextBonus(html), 'All class ranks earned');
  assert.doesNotMatch(copy, /\bNext (?:unlock|rank)\b/);
  assert.doesNotMatch(html, upcoming);
});

test('only the two classes with extra weapons show a second weapon group', () => {
  const weapons = (id, main) => [...classPassivesGuideHTML(game(id, main, {}))
    .matchAll(/data-passive-disclosure="weapon-([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(weapons('dancer', 'fan'), ['fan', 'whip']);
  assert.deepEqual(weapons('monk', 'knuckles'), ['knuckles', 'monk_gloves']);
  assert.deepEqual(weapons('priest', 'orb'), ['orb']);
  assert.deepEqual(weapons('hawker', 'wok'), ['wok']);
});

test('browsing another class shows rank-one effects without the player’s progress', () => {
  const html = classPassivesGuideHTML(game('rogue', 'dagger', { attack: 400, magic: 800 }), 'wizard');
  const copy = text(html);
  assert.match(copy, /Class preview/);
  assert.match(copy, /Class unlocks/);
  assert.match(copy, /Rank 1 effects/);
  assert.match(copy, /Arcane Mind/);
  assert.match(html, returnToMyClass);
  assert.doesNotMatch(copy, /Your class\b|Magic level 800\b|\bEquipped\b/);
  assert.doesNotMatch(html, upcoming);
});
