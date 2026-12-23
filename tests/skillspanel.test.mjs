// The Combat panel lists the standard skills and class technique in full, and the skill
// buttons use the game's own hover card (the browser's title tip never showed).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ABILITY_BY_ID, CLASS_TECHNIQUES, abilitiesFor } from '../src/data/abilities.js';
import { CLASSES } from '../src/data/classes.js';
import { UI } from '../src/ui/ui.js';
import { abilityTiming } from '../src/game/skillTiming.js';

const src = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');

test('every class has five skills to list and only active skills have cooldowns', () => {
  for (const c of CLASSES) {
    const set = abilitiesFor(c.style, c.id);
    assert.equal(set.length, 5, c.id);
    for (const ab of set) assert.ok(ab.key && ab.desc && (ab.kind === 'passive' ? ab.cd === 0 : ab.cd > 0), `${c.id} ${ab.id}`);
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
    abilityTiming: (ab) => abilityTiming(ab), skillHaste: () => 0, skillPoints: 100,
  };
  const list = UI.prototype._skillsSection.call({ game }, cls);
  // Since #1205 the cost line also names the cast time ("Instant" here).
  assert.match(list, /Second Wind<\/b>[^<]*<i[^>]*>free · Instant · 21\.6s cooldown/);
  assert.match(list, /<kbd>C<\/kbd> Parry/);
  assert.match(list, /<kbd>Shift\+Z<\/kbd> High Guard/);
  assert.doesNotMatch(list, /data-technique=|equip between fights/i);
  const tip = UI.prototype._skillTipHTML.call({ game }, ABILITY_BY_ID.second_wind);
  assert.match(tip, /21\.6s cooldown/);
  assert.match(tip, /Ready in 21\.6s/);
});

test('vehicles appear once as always-on passives without a hotkey or cooldown', () => {
  for (const cls of CLASSES.filter(c => ['bus_captain', 'delivery_rider', 'grab_driver'].includes(c.id))) {
    const game = {
      jobClass: cls.id, currentAbilities: () => [...abilitiesFor(cls.style, cls.id), CLASS_TECHNIQUES[cls.id]],
      weaponType: () => cls.weapon, abilityUnlocked: () => true, abilityCostText: () => 'free',
      abilityTiming: (ab) => abilityTiming(ab), skillHaste: () => 0, skillHaste: () => 0,
    };
    const ride = game.currentAbilities().find(a => a.kind === 'passive');
    const list = UI.prototype._skillsSection.call({ game }, cls);
    assert.match(list, /<b>Class vehicle<\/b>/);
    assert.equal(list.split(`data-preview-skill="${ride.id}"`).length, 2);
    assert.match(list, /Passive · Always on/);
    assert.doesNotMatch(list, /<kbd>B<\/kbd>/);
    const tip = UI.prototype._skillTipHTML.call({ game }, ride);
    assert.match(tip, /Passive · Always on/);
    assert.doesNotMatch(tip, /cooldown|Ready in|<kbd>/);
  }
});
