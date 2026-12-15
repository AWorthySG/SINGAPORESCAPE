// The boss signature deal is frozen (bossWeapons.js): players own these weapons,
// so adding a class must never move a boss's own weapon, or an ascended one, to
// another class or weapon type. Below is the deal as it stood before the Monk
// joined (21 classes over 77 bosses); classes added since only add extra drops
// of their own (LATE_SIGS).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ITEMS } from '../src/data/items.js';
import { getNpc } from '../src/data/npcs.js';
import { minimumDropLevel } from '../src/data/dropEquipment.js';
import { WILDLIFE_BOSSES } from '../src/data/wildlife.js';
import { MONSOON_BOSSES } from '../src/data/monsoonHunts.js';
import { PARADE_BOSSES } from '../src/data/paradeHunts.js';
import { ASCENDED, ASCENDED_LEVEL, EXPANDED_SIGS, LATE_CLASSES, LATE_SIGS, SIG_BOSSES, SIG_CLASSES, SIGNATURE_CLASS, authoredSigDropsFor, sigDropsFor, sigIdFor } from '../src/data/bossWeapons.js';

const DEAL = {
  wizard: ['jade_dragon', 'bukit_brown_revenant', 'kranji_buffalo_king', 'duyung_queen'],
  dancer: ['celestial_garuda', 'the_garuda', 'reservoir_serpent', 'krait_matriarch'],
  lancer: ['spirit_of_badang', 'pulau_hantu_djinn', 'kelong_king_crab', 'jembalang_lord'],
  archer: ['singa_of_temasek', 'demon_lord', 'lion_of_light', 'atlas_moth_empress'],
  sorcerer: ['eternal_wyrm', 'changi_phantom', 'hantu_tinggi', 'toyol_kingpin'],
  juggernaut: ['jenglot_sovereign', 'coral_leviathan', 'chilli_crab', 'arowana_emperor'],
  sniper: ['drowned_admiral', 'wilderness_warlord', 'bedok_bandit_lord', 'slag_titan'],
  pistoler: ['tuas_crane_colossus', 'shadow_sovereign', 'sand_scorpion_king', 'sea_eagle_sovereign'],
  merchant: ['rift_tyrant', 'sentosa_kraken', 'durian_behemoth', 'kranji_bullfrog_emperor'],
  samurai: ['bunian_queen', 'punggol_lantern_spirit', 'buaya_putih', 'strangler_fig_mother'],
  rogue: ['harimau_jadian', 'tualang_treant', 'boar_king', 'bakau_mud_lobster'],
  swordsman: ['abyssal_oarfish', 'molten_golem', 'nian_beast', 'kopitiam_roach_queen'],
  brawler: ['kusu_tortoise', 'timah_drake', 'ubin_stone_frog', 'ubin_quarry_python'],
  berserker: ['orang_minyak', 'mangrove_hydra', 'macaque_alpha', 'toman_tyrant'],
  halberdier: ['coney_behemoth', 'bone_colossus', 'goblin_warchief'],
  ninja: ['shadow_panther', 'night_safari_tiger', 'fenghuang'],
  knight: ['dragon_kiln_wyrm', 'merlion', 'jade_moon_hare'],
  paladin: ['sentosa_megalodon', 'hungry_ghost_king', 'todak_king'],
  ranger: ['supertree_guardian', 'ancient_tembusu', 'void_eel_leviathan'],
  gladiator: ['rune_golem', 'bandit_kingpin', 'typhoon_mother'],
  corsair: ['langsuir_matriarch', 'spider_queen', 'great_argus_monarch'],
};
// The 21 dealt classes' weapon types.
const WEAPON = {
  rogue: 'dagger', swordsman: 'sword', corsair: 'scimitar', paladin: 'mace', knight: 'longsword', berserker: 'battleaxe',
  juggernaut: 'warhammer', gladiator: '2h_sword', lancer: 'spear', brawler: 'claws', samurai: 'katana', halberdier: 'halberd',
  merchant: 'cane', archer: 'shortbow', ranger: 'longbow', pistoler: 'pistol', sniper: 'rifle', ninja: 'shuriken',
  wizard: 'staff', sorcerer: 'wand', dancer: 'whip',
};
const ASC = ['sig_jade_dragon_sniper', 'sig_fenghuang_pistoler', 'sig_celestial_garuda_merchant', 'sig_jade_moon_hare_samurai',
  'sig_spirit_of_badang_rogue', 'sig_singa_of_temasek_swordsman', 'sig_todak_king_brawler', 'sig_eternal_wyrm_berserker',
  'sig_jenglot_sovereign_halberdier', 'sig_jade_dragon_ranger', 'sig_fenghuang_gladiator', 'sig_celestial_garuda_corsair'];

test('every boss keeps the class and weapon type its signature weapon was dealt', () => {
  const pinned = Object.entries(DEAL).flatMap(([cls, bosses]) => bosses.map((boss) => [boss, cls]));
  assert.equal(pinned.length, 77);
  for (const [boss, cls] of pinned) {
    const it = ITEMS[sigIdFor(boss)];
    assert.equal(SIGNATURE_CLASS[boss], cls, `${boss}'s weapon is still for the ${cls}`);
    assert.equal(it.signature.classId, cls, `${it.id}'s class`);
    assert.equal(it.equip.weaponType, WEAPON[cls], `${it.id} is still a ${WEAPON[cls]}`);
  }
  assert.deepEqual(SIG_BOSSES.slice(0, pinned.length).map((b) => b[0]).sort(), pinned.map((p) => p[0]).sort(),
    'the original deal precedes the explicit assignments for later bosses');
});

test('the ascended weapons stay as they were, and late classes only add drops of their own', () => {
  assert.deepEqual(ASCENDED.map((a) => a.id), ASC);
  for (const id of ASC) assert.equal(ITEMS[id]?.signature?.ascended, true, `${id} is ascended`);
  for (const a of LATE_SIGS) {
    assert.ok(LATE_CLASSES.includes(a.classId), `${a.id} is for a late class`);
    assert.ok(!(a.classId in WEAPON), `${a.id} is not for a dealt class`);
    assert.equal(ITEMS[a.id]?.signature?.classId, a.classId, `${a.id} exists for its class`);
    assert.equal(authoredSigDropsFor(a.boss)[0].id, sigIdFor(a.boss), `${a.boss} keeps its original signature`);
    assert.ok(authoredSigDropsFor(a.boss).some((s) => s.id === a.id), `${a.boss} remains the origin of ${a.id}`);
  }
  assert.equal(new Set(LATE_SIGS.map((a) => a.id)).size, LATE_SIGS.length, 'each late weapon once');
});

test('every earlier signature keeps its authored tier and still drops from a boss', () => {
  const level = new Map(SIG_BOSSES.map(([boss, tier]) => [boss, tier]));
  const weapon = new Map(SIG_CLASSES.map(([id, , type]) => [id, type]));
  assert.deepEqual(EXPANDED_SIGS.map((s) => s.classId).sort(), [...weapon.keys()].sort());

  const oldExtras = [...ASCENDED, ...LATE_SIGS];
  const laterHunts = new Set([...WILDLIFE_BOSSES.filter((b) => b.expansion), ...MONSOON_BOSSES, ...PARADE_BOSSES].map((b) => b.id));
  const oldDrops = SIG_BOSSES.flatMap(([boss]) => [sigIdFor(boss), ...oldExtras.filter((s) => s.boss === boss).map((s) => s.id)]);
  const authored = new Set(SIG_BOSSES.flatMap(([boss]) => authoredSigDropsFor(boss).map((s) => s.id)));
  const live = new Set(SIG_BOSSES.flatMap(([boss]) => sigDropsFor(boss).map((s) => s.id)));
  assert.equal(authored.size, oldDrops.length + EXPANDED_SIGS.length);
  assert.deepEqual(live, authored, 'all saved item identities remain obtainable');

  for (const [boss] of SIG_BOSSES) {
    const before = [sigIdFor(boss), ...oldExtras.filter((s) => s.boss === boss).map((s) => s.id)];
    const after = authoredSigDropsFor(boss).map((s) => s.id);
    assert.deepEqual(after.slice(0, before.length), before, boss);
    const primary = sigIdFor(boss), drops = sigDropsFor(boss);
    if (minimumDropLevel(primary, true) <= getNpc(boss).level) {
      assert.equal(drops[0].id, primary, `${boss} keeps its eligible primary weapon first`);
    } else {
      assert.ok(!drops.some(s => s.id === primary), `${boss} cannot drop its over-level design`);
    }
  }
  for (const { boss, classId, id } of EXPANDED_SIGS) {
    const item = ITEMS[id];
    assert.ok(live.has(id), `${id} drops from an existing boss`);
    assert.ok(level.get(boss) < ASCENDED_LEVEL, `${id} fills an earlier stage of progression`);
    assert.equal(item.signature.boss, boss);
    assert.equal(item.signature.classId, classId);
    assert.equal(item.equip.weaponType, weapon.get(classId));
    // (Hunts added after these weapons, #1143 on, may share a tier with them.)
    assert.ok(!oldDrops.some((old) => !laterHunts.has(ITEMS[old].signature.boss) && ITEMS[old].signature.classId === classId && ITEMS[old].signature.base === item.signature.base),
      `${id} uses a tier this class's existing signatures did not cover`);
  }
});
