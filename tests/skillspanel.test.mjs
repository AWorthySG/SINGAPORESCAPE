// The Combat panel lists the standard skills and class technique in full, and the skill
// buttons use the game's own hover card (the browser's title tip never showed).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ABILITY_BY_ID, CLASS_TECHNIQUES, abilitiesFor } from '../src/data/abilities.js';
import { CLASSES } from '../src/data/classes.js';
import { UI } from '../src/ui/ui.js';

const src = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');

test('every class has five skills with a key, a cooldown and a description to list', () => {
  for (const c of CLASSES) {
    const set = abilitiesFor(c.style, c.id);
    assert.equal(set.length, 5, c.id);
    for (const ab of set) assert.ok(ab.key && ab.desc && ab.cd > 0, `${c.id} ${ab.id}`);
  }
});

test('the window has a Skills section and the bar no longer relies on title tips', () => {
  assert.match(src, /_skillsSection\(cls\)/);
  assert.match(src, /<b>Skills<\/b>/);
  assert.match(src, /if \(view === 'passives'\) this\._renderClassPassives\(\);/);
  assert.doesNotMatch(src, /btn\.title = `\$\{ab\.name\}/);
  assert.match(src, /btn\._tipGet = \(\) => this\._skillTipHTML\(ab\)/);
});

test('the skill list shows both class skills, and the tooltip shows the shorter shared cooldown', () => {
  const cls = CLASSES.find((c) => c.id === 'swordsman');
  const game = {
    jobClass: cls.id, currentAbilities: () => [...abilitiesFor(cls.style, cls.id), CLASS_TECHNIQUES[cls.id]],
    weaponType: () => cls.weapon,
    abilityCd: { second_wind: 36 }, abilityUnlocked: () => true, abilityCostText: () => 'free', abilityActive: () => false,
  };
  const list = UI.prototype._skillsSection.call({ game }, cls);
  assert.match(list, /Second Wind<\/b>[^<]*<i[^>]*>free · 21\.6s cooldown/);
  assert.match(list, /<kbd>C<\/kbd> Parry/);
  assert.match(list, /<kbd>Shift\+Z<\/kbd> High Guard/);
  assert.doesNotMatch(list, /data-technique=|equip between fights/i);
  const tip = UI.prototype._skillTipHTML.call({ game }, ABILITY_BY_ID.second_wind);
  assert.match(tip, /21\.6s cooldown/);
  assert.match(tip, /Ready in 21\.6s/);
});
