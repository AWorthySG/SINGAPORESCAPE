// Mastery ranks and quality tiers are spelt out (ranksui.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ranksCardHTML, masteryLine, masteryProgressText, qualityLine, masteryFacts, wornIndicators, wornKeyHTML } from '../src/ui/ranksui.js';
import { MASTERY_RANKS } from '../src/game/mastery.js';
import { QUALITY } from '../src/game/loot.js';
import { Equipment } from '../src/game/equipment.js';

test('worn indicators distinguish shared mastery from each hand’s actual upgrades', () => {
  const equipment = new Equipment(), id = 'bronze_dagger';
  const game = { equipment, enchanting: { on: () => [{ k: 'ember', t: 1, e: 0 }] } };
  equipment.set('weapon', id, 'legendary');
  equipment.set('shield', id, 'fine');
  equipment.setMastery(id, MASTERY_RANKS[7].xp);
  equipment.refines[id] = 15;
  equipment.offRefines[id] = 2;
  equipment.enchants[id] = [{ stat: 'crit', value: 1 }, { stat: 'haste', value: 2 }];
  equipment.offEnchants[id] = [{ stat: 'crit', value: 1 }];
  const main = wornIndicators(game, 'weapon'), off = wornIndicators(game, 'shield');
  for (const [key, value] of [['quality', 'Legendary'], ['mastery', 7], ['refine', 15], ['enchant', 2]]) {
    assert.ok(wornKeyHTML.includes('eq-mark-' + key));
    // (The icons' SVG markup spans several lines.)
    assert.match(main.tile, new RegExp(`eq-mark-${key}"[^>]*>(?:(?!</span>)[\\s\\S])*?</svg>${value}</span>`));
  }
  assert.match(main.summary, /Mastery 7\/8 · Exalted/);
  assert.match(main.summary, /Refine 15\/15/);
  assert.match(main.summary, /Enchants 2\/3/);
  assert.match(main.summary, /Glyphs 1/);
  assert.match(off.description, /Fine quality.*Exalted mastery, rank 7 of 8.*Refinement 2 of 15.*Enchantment lines 1 of 3/);
  assert.match(off.summary, /Refine 2\/15/);
  assert.match(off.summary, /Enchants 1\/3/);
});

test('starting gear keeps zeroes in details and leaves the tile clear', () => {
  const equipment = new Equipment();
  equipment.set('weapon', 'bronze_dagger');
  const info = wornIndicators({ equipment }, 'weapon');
  assert.match(info.description, /Plain quality.*Novice mastery, rank 0 of 8.*Refinement 0 of 15.*Enchantment lines 0 of 3/);
  assert.doesNotMatch(info.tile, /eq-levels/);
  assert.match(info.summary, /Refine 0\/15/);
  assert.match(info.tile, /Plain/);
  assert.equal(wornIndicators({ equipment }, 'ring'), null);
  equipment.setAmmo('bronze_arrow', 12);
  assert.equal(wornIndicators({ equipment }, 'ammo'), null);
});

test('mastery and quality never share a name', () => {
  const m = new Set(MASTERY_RANKS.map((r) => r.name));
  for (const q of Object.values(QUALITY)) assert.ok(!m.has(q.label), `${q.label} is only a quality`);
});

test('the ladders list every rank and tier with its bonus', () => {
  const html = ranksCardHTML({ rank: 3 });
  for (const r of MASTERY_RANKS) assert.match(html, new RegExp(`<b>${r.name}</b>`));
  // Each tier wears its painted badge (assets/icons/quality-<tier>.webp) before its name.
  for (const [k, q] of Object.entries(QUALITY)) assert.match(html, new RegExp(`<b><img[^>]*quality-${k}\\.webp[^>]*> ${q.label}</b><span>\\+${Math.round(q.gain * 100)}%`));
  assert.equal((html.match(/rk-step got/g) || []).length, 4, 'ranks up to the one you have are marked');
  // The two world-boss ranks say so.
  assert.equal((html.match(/rk-boss/g) || []).length, 2);
  assert.match(html, /<b>Exalted<\/b><span>\+180%<\/span><small>720,000 XP · world bosses<\/small>/);
  assert.match(html, /Unlocked by defeating world bosses/i);
});

test('tooltip lines say the rank, its place, the bonus and what is next', () => {
  assert.deepEqual(masteryFacts(3), { name: 'Expert', of: 8, bonus: 45, xp: 30000 });
  assert.match(masteryLine('Sword', 42000), /Sword mastery: <b[^>]*>Expert<\/b> \(rank 3 of 8, \+45%\) · 12,000 \/ 50,000 XP to Master/);
  // Past Ascended the next rank says how it is earned.
  assert.match(masteryLine('Sword', 600000), /Ascended<\/b> \(rank 6 of 8, \+140%\) · 120,000 \/ 240,000 XP to Exalted \(unlocked by defeating world bosses\)/);
  assert.match(masteryLine('Sword', 2e6), /Transcendent.*fully mastered/);
  assert.equal(masteryProgressText(1000), '1,000 / 2,500 XP to Adept');
  assert.equal(masteryProgressText(MASTERY_RANKS[7].xp), '0 / 480,000 XP to Transcendent (unlocked by defeating world bosses)');
  assert.match(qualityLine('epic'), /Epic<\/span> quality \(3rd of 5\): \+25% to this copy's stats/);
  assert.equal(qualityLine(null), '');
});
