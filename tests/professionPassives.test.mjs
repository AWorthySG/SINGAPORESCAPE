import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROFESSIONS } from '../src/data/professions.js';
import { classPassives, classPassiveMods, classPassiveText } from '../src/data/classPassives.js';

test('Singapore professions have different passive progressions even before comparing percentages', () => {
  const progressions = new Map(), totals = new Map();
  for (const { id } of PROFESSIONS) {
    const passives = classPassives(id, 300);
    assert.deepEqual(passives.map(p => p.unlockAt), [100, 200, 300], id);
    const keys = passives.map(p => Object.keys(p.mods).sort().join('+')).join('/');
    assert.ok(!progressions.has(keys), `${id} repeats the milestones of ${progressions.get(keys)}`);
    progressions.set(keys, id);

    // Changing only the unlock order would still leave two identical jobs at 300.
    const mods = classPassiveMods(id, 300);
    const sum = Object.keys(mods).sort().map(k => k + mods[k].toFixed(4)).join('/');
    assert.ok(!totals.has(sum), `${id} grants the same total bonuses as ${totals.get(sum)}`);
    totals.set(sum, id);
  }
});

test('neighbourhood bonuses retain rank scaling and describe the right combat style', () => {
  const [vocals] = classPassives('karaoke_host', 400);
  assert.equal(vocals.rank, 2);
  assert.match(classPassiveText(vocals, 'magic'), /10% chance of a spell echo/);
  const [, exposure] = classPassives('event_photographer', 500);
  assert.match(classPassiveText(exposure, 'ranged'), /4% chance of an extra hit/);
  assert.equal(classPassiveMods('event_photographer', 500).extra, 0.04);
});
