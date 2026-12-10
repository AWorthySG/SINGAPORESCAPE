// The late classes (Monk, Priest, Zealot) came after the signature deal, so their
// signature weapons are extra boss drops of their own (LATE_SIGS in bossWeapons.js).
// The owner asked for more of them: each class now has six, spread across the levels.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ITEMS } from '../src/data/items.js';
import { PROFESSION_BY_ID } from '../src/data/professions.js';
import { EXPANDED_SIGS, LATE_CLASSES, LATE_SIGS, SIG_BOSSES, SIG_CLASSES, sigDropsFor, sigIdFor, ASCENDED_LEVEL } from '../src/data/bossWeapons.js';
import { itemArtSrc } from '../src/render/icons.js';

const levelOf = (boss) => SIG_BOSSES.find((b) => b[0] === boss)[1];

test('the first nine late weapons are unchanged, in their places (players own them)', () => {
  assert.deepEqual(LATE_SIGS.slice(0, 9).map((a) => a.id), [
    'sig_spirit_of_badang_monk', 'sig_harimau_jadian_monk', 'sig_macaque_alpha_monk',
    'sig_jade_moon_hare_priest', 'sig_punggol_lantern_spirit_priest', 'sig_lion_of_light_priest',
    'sig_eternal_wyrm_zealot', 'sig_dragon_kiln_wyrm_zealot', 'sig_nian_beast_zealot',
  ]);
  // Their stickers are still their own, not borrowed.
  for (const a of LATE_SIGS.slice(0, 9)) assert.equal(itemArtSrc(a.id), `assets/icons/item-${a.id}.webp`);
});

test('every late class has at least six sources, spread across the level bands', () => {
  for (const cls of LATE_CLASSES) {
    const list = PROFESSION_BY_ID[cls] ? [...LATE_SIGS, ...EXPANDED_SIGS] : LATE_SIGS;
    const levels = list.filter((a) => a.classId === cls).map((a) => levelOf(a.boss)).sort((x, y) => x - y);
    assert.ok(levels.length >= 6, `${cls} has ${levels.length} sources`);
    // One in each band: early, mid, high and the eternal tier, with no gap wider than 120 levels.
    for (const [lo, hi] of [[1, 100], [100, 200], [200, ASCENDED_LEVEL], [ASCENDED_LEVEL, 999]]) {
      assert.ok(levels.some((l) => l >= lo && l < hi), `${cls} has a source between ${lo} and ${hi}: ${levels}`);
    }
    for (let i = 1; i < levels.length; i++) assert.ok(levels[i] - levels[i - 1] <= 120, `${cls}: gap ${levels[i - 1]} to ${levels[i]}`);
  }
});

test('each new late weapon exists for its class and weapon type, drops from its boss and has its own sticker file', () => {
  for (const a of LATE_SIGS.slice(9)) {
    const it = ITEMS[a.id], type = SIG_CLASSES.find((c) => c[0] === a.classId)[2];
    assert.ok(it, `${a.id} exists`);
    assert.equal(it.signature.classId, a.classId);
    assert.equal(it.signature.boss, a.boss);
    assert.equal(it.equip.weaponType, type);
    assert.match(it.name, /'s /);
    if (!PROFESSION_BY_ID[a.classId]) assert.ok(!it.signature.ascended, `${a.id} is not from the eternal tier`);
    assert.equal(sigDropsFor(a.boss)[0].id, sigIdFor(a.boss), `${a.boss} still drops its own weapon first`);
    assert.ok(sigDropsFor(a.boss).some((s) => s.id === a.id), `${a.boss} drops ${a.id}`);
    // Its own sticker file (a recoloured copy of an earlier one for its class until IC-60 is painted).
    // Repainted ones load with a ?v= revision, which is still the same file.
    assert.equal(itemArtSrc(a.id).split('?')[0], `assets/icons/item-${a.id}.webp`, `${a.id} has its own sticker`);
  }
});

test('no boss carries more than two extra signature drops', () => {
  for (const [boss] of SIG_BOSSES) {
    const drops = sigDropsFor(boss);
    assert.ok(drops.filter((drop) => !PROFESSION_BY_ID[drop.classId]).length <= 3, boss);
    for (const cls of Object.keys(PROFESSION_BY_ID)) assert.ok(drops.filter((drop) => drop.classId === cls).length <= 1, `${boss} ${cls}`);
  }
});
