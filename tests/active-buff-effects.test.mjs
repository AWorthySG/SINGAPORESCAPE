import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TICK_MS } from '../src/config.js';
import { activeBuffs, enrichBuffs } from '../src/ui/activeBuffEffects.js';
import { activeEffects } from '../src/game/statsheet.js';

function game(extra) {
  return {
    tickCount: 10, tickAcc: 120, player: {}, activePrayers: new Set(),
    potions: {}, stackBuffs: {}, combatMode: () => 'melee', ...extra,
  };
}

test('combat captions distinguish percentages from fractions and omit internal fields', () => {
  const g = game({
    buff: { name: 'Pay Them Off', id: 'pay_off', until: 14, critDmg: 35, haste: 30, dmg: 0.4, enhanced: true },
    stackBuffs: { old: { name: 'Expired', until: 10, dmg: 1 } },
    braceTicks: 2, braceCounter: .69, braceAbility: 'parry',
  });
  const [skill, guard] = activeBuffs(g);
  assert.equal(skill.detail, '+40% damage · +30% attack speed · +35% crit damage');
  assert.equal(skill.left, 4 * TICK_MS - g.tickAcc);
  assert.equal(guard.name, 'Parry');
  assert.match(guard.detail, /50% less damage taken.*69%/);
  assert.equal(g.buff.until, 14);
});

test('gathering boosts, elixir revival and exclusions use the live potion data', () => {
  const g = game({ potions: { ranging_potion: 500, anglers_brew: 1200, super_might_potion: 9999, phoenix_elixir: 2000 } });
  const rows = activeBuffs(g);
  assert.deepEqual(rows.map(r => r.name), ["Angler's brew", 'Phoenix elixir']);
  assert.equal(rows[0].detail, '+15% chance of a double catch when fishing');
  assert.equal(rows[0].left, 1200);
  assert.match(rows[1].detail, /Revive once at 50% HP/);
  const sheet = enrichBuffs(g, activeEffects(g));
  assert.equal(sheet.filter(r => r.off).length, 2);
  assert.equal(sheet.find(r => r.name === "Angler's brew").detail, rows[0].detail);
});

test('weaker blessings show their actual stacked and amplified contributions', () => {
  const g = game({ activePrayers: new Set(['burst_strength', 'superhuman']), buffMod: k => k === 'bless' ? .5 : 0 });
  const [weak, strong] = activeBuffs(g);
  assert.equal(weak.detail, '+11.25% melee damage (stacked)');
  assert.equal(strong.detail, '+37.5% melee damage');
  assert.equal(weak.left, null);
  g.activePrayers = new Set(['worthy_spirit', 'deadeye']);
  assert.equal(activeBuffs(g)[1].detail, '+60% ranged damage (stacked)');
});

test('Grace and Chi show the remaining shield and stack strength and expire on the right tick', () => {
  const g = game({ player: { ward: 32, wardUntil: 11 }, jobClass: 'monk', chi: 4, chiAt: 5 });
  const rows = activeBuffs(g);
  assert.equal(rows[0].detail, 'Absorbs up to 32 damage');
  assert.equal(rows[1].detail, '+12% damage');
  assert.ok(rows.every(row => row.left === TICK_MS - g.tickAcc));
  g.tickCount++;
  assert.deepEqual(activeBuffs(g), []);
});
