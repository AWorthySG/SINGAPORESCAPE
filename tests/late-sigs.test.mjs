// The late classes (Monk, Priest, Zealot) came after the signature deal, so their
// signature weapons are extra boss drops of their own (LATE_SIGS in bossWeapons.js).
// The weapons keep their original identity when their drop sources change.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ITEMS } from '../src/data/items.js';
import { PROFESSION_BY_ID } from '../src/data/professions.js';
import { LATE_SIGS, SIG_BOSSES, SIG_CLASSES, authoredSigDropsFor, sigDropsFor, ASCENDED_LEVEL } from '../src/data/bossWeapons.js';
import { itemArtSrc } from '../src/render/icons.js';
import { WILDLIFE_BOSSES } from '../src/data/wildlife.js';
import { MONSOON_BOSSES } from '../src/data/monsoonHunts.js';
import { PARADE_BOSSES } from '../src/data/paradeHunts.js';

// Hunts added after the signature deal (#1143 on): each keeps its own design
// without borrowing a slot from an older boss (bossWeapons.js newHunts).
const LATER_HUNTS = new Set([...WILDLIFE_BOSSES.filter((b) => b.expansion), ...MONSOON_BOSSES, ...PARADE_BOSSES].map((b) => b.id));

test('the first nine late weapons keep their identities and artwork', () => {
  assert.deepEqual(LATE_SIGS.slice(0, 9).map((a) => a.id), [
    'sig_spirit_of_badang_monk', 'sig_harimau_jadian_monk', 'sig_macaque_alpha_monk',
    'sig_jade_moon_hare_priest', 'sig_punggol_lantern_spirit_priest', 'sig_lion_of_light_priest',
    'sig_eternal_wyrm_zealot', 'sig_dragon_kiln_wyrm_zealot', 'sig_nian_beast_zealot',
  ]);
  // Their stickers are still their own, not borrowed.
  for (const a of LATE_SIGS.slice(0, 9)) assert.equal(itemArtSrc(a.id), `assets/icons/item-${a.id}.webp`);
});

test('every class has eight signature sources across all bands with a starter sharing exception', () => {
  const tiers = [[0, 70], [70, 150], [150, ASCENDED_LEVEL], [ASCENDED_LEVEL, Infinity]];
  for (const [classId] of SIG_CLASSES) {
    const bosses = SIG_BOSSES.filter(([id]) => !LATER_HUNTS.has(id) && sigDropsFor(id).some((drop) => drop.classId === classId));
    const count = new Set(bosses.map(([id]) => id)).size;
    assert.ok(count >= 8 && count <= 9, classId + ' has ' + count + ' sources');
    if (count > 8) assert.ok(bosses.filter(([, level]) => level <= 30).length >= 2, classId);
    for (const [lo, hi] of tiers) {
      assert.ok(bosses.some(([, level]) => level >= lo && level < hi), `${classId} has a source in ${lo}–${hi}`);
    }
  }
});

test('each new late weapon keeps its class, origin and own sticker file', () => {
  for (const a of LATE_SIGS.slice(9)) {
    const it = ITEMS[a.id], type = SIG_CLASSES.find((c) => c[0] === a.classId)[2];
    assert.ok(it, `${a.id} exists`);
    assert.equal(it.signature.classId, a.classId);
    assert.equal(it.signature.boss, a.boss);
    assert.equal(it.equip.weaponType, type);
    assert.match(it.name, /'s /);
    if (!PROFESSION_BY_ID[a.classId]) assert.ok(!it.signature.ascended, `${a.id} is not from the eternal tier`);
    assert.ok(authoredSigDropsFor(a.boss).some((s) => s.id === a.id), `${a.boss} remains the origin of ${a.id}`);
    // Its own sticker file (a recoloured copy of an earlier one for its class until IC-60 is painted).
    // Repainted ones load with a ?v= revision, which is still the same file.
    assert.equal(itemArtSrc(a.id).split('?')[0], `assets/icons/item-${a.id}.webp`, `${a.id} has its own sticker`);
  }
});

test('every boss offers four to six distinct class signatures at the right progression tier', () => {
  const levels = new Map(SIG_BOSSES.map(([boss, level]) => [boss, level]));
  for (const [boss, level] of SIG_BOSSES) {
    const drops = sigDropsFor(boss);
    assert.ok(drops.length >= 4 && drops.length <= 6, boss);
    assert.equal(new Set(drops.map((drop) => drop.id)).size, drops.length, boss);
    assert.equal(new Set(drops.map((drop) => drop.classId)).size, drops.length, boss);
    for (const { id } of drops) {
      assert.equal(level >= ASCENDED_LEVEL, levels.get(ITEMS[id].signature.boss) >= ASCENDED_LEVEL, `${boss} drops ${id}`);
    }
  }
});
