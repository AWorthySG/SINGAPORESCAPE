// The Codex explains gun rounds: each kind's own description (its shot power,
// how fast it's used, where it comes from) and the "Gun rounds" article.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/data/items.js';
import { ARTICLE_BY_ID, articleBlocks } from '../src/data/compendium.js';

const ROUNDS = Object.entries(ITEMS).filter(([, it]) => typeof it.roundStr === 'number');

test('every kind of rounds says what it adds, how fast it goes and where it comes from', () => {
  // Pistols and rifles each have their own sixteen kinds.
  assert.ok(ROUNDS.length >= 32);
  for (const [id, it] of ROUNDS) {
    assert.ok(it.examine.includes(`+${it.roundStr} shot power`), `${id}: its shot power`);
    if (it.roundKind === 'pistol') assert.ok(/pistols only/i.test(it.examine) && !/rifle/i.test(it.examine), `${id}: who fires it`);
    else assert.ok(it.roundKind === 'rifle' && /sniper rifle/i.test(it.examine) && /service carbine/i.test(it.examine) && !/pistol/i.test(it.examine), `${id}: who fires it`);
    assert.ok(/Archery Emporium|Smith \d+ from/.test(it.examine), `${id}: where to get it`);
    assert.ok(it.examine.length > 120, `${id}: more than a line`);
    assert.ok(!/\ba [aeiou]/i.test(it.examine), `${id}: "an adamant bar", not "a adamant bar"`);
  }
  assert.match(ITEMS.adamant_pistol_rounds.examine, /Pistols spend about one round every 20 shots/);
  assert.match(ITEMS.adamant_rounds.examine, /Sniper rifles spend about one round every 5 shots and service carbines every 8/);
  assert.match(ITEMS.frost_rounds.examine, /chills the foe/);
  assert.match(ITEMS.frost_pistol_rounds.examine, /chills the foe/);
});

test('the Gun rounds article lists every kind with its shot power, smithing level and source', () => {
  const art = ARTICLE_BY_ID['gun-rounds'];
  assert.ok(art, 'the article exists');
  const blocks = articleBlocks(art);
  const tables = blocks.filter((b) => b && b.table);
  assert.equal(tables.length, 2, 'the metal rounds and the special rounds');
  // One row per metal: pistol and rifle rounds share levels and shot power.
  const metal = tables[0].table.rows;
  const metals = (kind) => ROUNDS.filter(([, it]) => !it.special && it.roundKind === kind).length;
  assert.equal(metals('pistol'), metals('rifle'));
  assert.equal(metal.length, metals('rifle'));
  for (let i = 1; i < metal.length; i++) assert.ok(+metal[i][1].slice(1) > +metal[i - 1][1].slice(1), 'weakest first');
  assert.ok(metal.every((r) => /^level \d{1,3}(,\d{3})*$/.test(r[2])), 'each shows a formatted Smithing level');
  assert.equal(tables[1].table.rows.length, 3);
  assert.ok(blocks.some((b) => typeof b === 'string' && /plain shot/.test(b)), 'what happens without rounds');
  assert.ok(blocks.some((b) => typeof b === 'string' && /pistol rounds/.test(b) && /rifle rounds/.test(b)), 'which classes use which rounds');
});
