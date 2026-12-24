import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { XP_TABLE, levelForXp, xpForLevel, legacyXpForLevel, levelProgress, xpToNext, skillXpForLevel } from '../src/data/xp.js';
import { Inventory } from '../src/game/inventory.js';
import { Skills } from '../src/game/skillset.js';
import { Equipment } from '../src/game/equipment.js';
import { Bank } from '../src/game/bank.js';
import { EventBus } from '../src/core/events.js';
import { findPath } from '../src/engine/pathfinding.js';
import { hitChance, maxHit, attackRoll, combatXp } from '../src/game/combat.js';
import { gatherChance } from '../src/game/skilling.js';
import { XP_RATE } from '../src/config.js';
import { NPCS, MONSTER_IDS, ALL_MONSTER_IDS, BOSS_IDS, getNpc, monsterHpScale, ENCOUNTER_LIFE, BOSS_LIFE } from '../src/data/npcs.js';
import { itemArtSrc, itemIconSVG, hasIcon, skillIconSVG, playIconHTML } from '../src/render/icons.js';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ITEMS } from '../src/data/items.js';
import { KOPITIAM_ITEMS } from '../src/data/islandTrades.js';
import { SKILLS } from '../src/data/skills.js';
import { SPELLS } from '../src/data/magic.js';
import { PRAYERS, blessingCost } from '../src/data/prayers.js';
import { ACHIEVEMENTS } from '../src/data/achievements.js';
import { GLYPH_KIND_IDS, charmId, glyphId } from '../src/data/enchanting.js';

test('skill XP keeps early thresholds and raises each later level cost within the existing caps', () => {
  assert.equal(xpForLevel(1), 0);
  assert.equal(xpForLevel(2), 83);
  assert.equal(xpForLevel(10), 1154);
  assert.equal(legacyXpForLevel(99), 13034431);
  const cost = (level, threshold) => threshold(level) - threshold(level - 1);
  for (let level = 2; level <= 10; level++) assert.equal(xpForLevel(level), legacyXpForLevel(level));
  assert.equal(cost(35, xpForLevel), Math.round(cost(35, legacyXpForLevel) * 1.075));
  for (const level of [60, 99, 100, 9999, 30000, 99999]) {
    assert.equal(cost(level, xpForLevel), Math.round(cost(level, legacyXpForLevel) * 1.15), `cost to reach level ${level}`);
  }
  assert.equal(XP_TABLE.length, 100000, 'levels run to 99999 (Melee, Ranged and Magic)');
  for (let l = 2; l <= 99999; l++) assert.ok(XP_TABLE[l] > XP_TABLE[l - 1], `level ${l} costs more xp`);
  assert.ok(Number.isSafeInteger(XP_TABLE[99999]), 'the top of the table stays an exact number');
});

test('Melee, Ranged and Magic go to 99999; life skills to 30,000; other skills stop at 9999; combat level is shown as it is (the squashed figure stays for balance)', async () => {
  const { Skills } = await import('../src/game/skillset.js');
  const sk = new Skills(new EventBus());
  for (const id of ['attack', 'ranged', 'magic', 'defence', 'woodcutting']) sk.addXp(id, 1e15);
  assert.equal(sk.level('attack'), 99999); assert.equal(sk.level('strength'), 99999, 'Strength mirrors Melee');
  assert.equal(sk.level('ranged'), 99999); assert.equal(sk.level('magic'), 99999);
  assert.equal(sk.level('defence'), 9999, 'Defence keeps the 9999 cap');
  assert.equal(sk.level('woodcutting'), 30000, 'life skills go to 30,000');
  // Combat level: unchanged up to 100, then 100 + 6 x sqrt(the rest).
  const s2 = new Skills(new EventBus());
  assert.ok(s2.combatLevel() <= 100 && s2.combatLevel() === s2.rawCombatLevel(), 'a new player is unchanged');
  const raw = sk.rawCombatLevel();
  assert.equal(sk.combatLevel(), raw, 'combat level is no longer squashed');
  assert.equal(sk.squashedCombatLevel(), Math.floor(100 + 6 * Math.sqrt(raw - 100)));
  assert.ok(sk.squashedCombatLevel() < raw / 20, `the old squashed figure (${sk.squashedCombatLevel()}) rises far slower than raw ${raw}`);
});

test('levelForXp inverts the table', () => {
  assert.equal(levelForXp(0), 1);
  assert.equal(levelForXp(82), 1);
  assert.equal(levelForXp(83), 2);
  assert.equal(levelForXp(xpForLevel(99)), 99);
  assert.equal(levelForXp(xpForLevel(99) - 1), 98);
  assert.equal(levelForXp(xpForLevel(500)), 500);
  assert.equal(levelForXp(xpForLevel(999)), 999);
  assert.equal(levelForXp(1e15), 9999, 'capped at 9999');
});

test('level progress and xp-to-next are sane', () => {
  assert.ok(levelProgress(0) === 0);
  assert.equal(xpToNext(0), 83);
  assert.ok(xpToNext(xpForLevel(99)) > 0, 'level 99 is no longer the cap');
  assert.equal(xpToNext(xpForLevel(9999)), 0);
  assert.ok(xpToNext(xpForLevel(999)) > 0, 'level 999 is no longer the cap');
  assert.ok(Number.isSafeInteger(XP_TABLE[9999]), 'the top of the table stays an exact number');
});

test('every item stacks without limit in one slot (it was 999 a slot); old saves\' split stacks join up', () => {
  const inv = new Inventory(new EventBus());
  assert.equal(inv.add('coins', 5000), 5000);
  assert.equal(inv.count('coins'), 5000);
  assert.equal(inv.slots.filter(Boolean).length, 1);
  // 250,000 logs: one slot (it took 251).
  assert.equal(inv.add('logs', 250000), 250000);
  assert.equal(inv.count('logs'), 250000);
  assert.equal(inv.slots.filter(Boolean).length, 2);
  assert.equal(inv.slots.find((x) => x?.id === 'logs').qty, 250000);
  assert.equal(inv.remove('logs', 1200), 1200);
  assert.equal(inv.count('logs'), 248800);
  // A save from the days of 999 a slot: its split stacks join the first slot,
  // copies of each quality apart.
  const old = new Inventory(new EventBus());
  old.load([{ id: 'logs', qty: 999 }, { id: 'coins', qty: 7 }, { id: 'logs', qty: 999 }, null, { id: 'logs', qty: 502 },
    { id: 'bronze_sword', qty: 1, q: 'fine' }, { id: 'bronze_sword', qty: 2 }, { id: 'bronze_sword', qty: 1, q: 'fine' }]);
  assert.deepEqual(old.slots.filter(Boolean), [{ id: 'logs', qty: 2500 }, { id: 'coins', qty: 7 },
    { id: 'bronze_sword', qty: 2, q: 'fine' }, { id: 'bronze_sword', qty: 2 }]);
  assert.equal(old.slots[0].qty, 2500, 'in the first slot it held');
  assert.equal(old.slots[2], null, "the slots the joins empty go, the player's own gap stays");
  assert.deepEqual(old.slots[3], { id: 'bronze_sword', qty: 2, q: 'fine' });
  // A long old bag (3,000 slots of split stacks, a sword saved last) loads
  // short: not 3,000 cells of mostly holes with the sword at the bottom.
  const long = [];
  for (let i = 0; i < 999; i++) long.push({ id: 'logs', qty: 999 }, { id: 'iron_ore', qty: 999 }, { id: 'bones', qty: 999 });
  long.push({ id: 'bronze_sword', qty: 1 });
  const big = new Inventory(new EventBus());
  big.load(long);
  assert.equal(big.count('logs'), 999 * 999);
  assert.equal(big.count('bones'), 999 * 999);
  assert.equal(big.size, 28, 'one slot a kind: back to the 28 slots of a fresh bag');
  assert.deepEqual(big.slots.filter(Boolean).map((x) => x.id), ['logs', 'iron_ore', 'bones', 'bronze_sword']);
  // Counting the copies of one quality goes by slot, however big the stack.
  big.add('bronze_sword', 3, 'fine');
  assert.equal(big.countQ('bronze_sword', null), 1);
  assert.equal(big.countQ('bronze_sword', 'fine'), 3);
  assert.equal(big.countQ('logs', null), 999 * 999);
});

test('the inventory is unlimited: it grows past 28 slots and always keeps a spare row', () => {
  const inv = new Inventory(new EventBus());
  assert.equal(inv.size, 28);
  // Fifty kinds of item need fifty slots (each stacks without limit in its own): everything fits.
  const kinds = Object.keys(ITEMS).filter((id) => id !== 'coins').slice(0, 50);
  for (const id of kinds) { assert.equal(inv.canAdd(id, 50000), 50000); assert.equal(inv.add(id, 50000), 50000); }
  assert.equal(inv.count(kinds[0]), 50000);
  assert.ok(!inv.isFull());
  assert.ok(inv.size >= 54, `grew to hold them with a spare row (size ${inv.size})`);
  assert.equal(inv.slots.slice(-4).filter((x) => x === null).length, 4, 'four empty slots stay open');
  assert.equal(inv.add('coins', 7), 7, 'a brand-new item still fits');
  // Clearing out shrinks back down to the normal 28.
  for (const id of kinds) inv.remove(id, 50000);
  inv.remove('coins', 7);
  assert.equal(inv.size, 28);
});

test('an unlimited inventory survives save/load', () => {
  const inv = new Inventory(new EventBus());
  inv.add('bones', 4000);
  const inv2 = new Inventory(new EventBus());
  inv2.load(inv.serialize());
  assert.equal(inv2.count('bones'), 4000);
});

test('skills start at the buffed baseline and level up via xp', () => {
  const skills = new Skills(new EventBus());
  assert.equal(skills.hitpoints, 25);
  assert.equal(skills.attack, 15);
  assert.equal(skills.strength, 15);
  assert.equal(skills.defence, 12);
  assert.equal(skills.combatLevel(), 19);

  // Combat skills climb their own, slower curve (#1134).
  const baseline = skillXpForLevel(skills, 'attack', 15);
  skills.addXp('attack', 100);
  assert.equal(skills.xp.attack, baseline + 100 * XP_RATE); // XP rate is applied
  skills.addXp('attack', 5000);
  assert.ok(skills.attack > 15); // and levels up with enough xp
  // Strength is part of Melee now: it always reads the Melee (attack) level.
  assert.equal(skills.strength, skills.attack);
  skills.addXp('strength', 100);
  assert.equal(skills.xp.strength, skills.xp.attack, 'Strength XP goes to Melee');
  // An old save with Strength ahead of Attack keeps the higher of the two.
  const old = new Skills(new EventBus());
  old.load({ attack: skillXpForLevel(old, 'attack', 30), strength: skillXpForLevel(old, 'strength', 40) });
  assert.equal(old.attack, 40);
  assert.equal(old.strength, 40);
});

test('loading a weak save floors stats to the baseline', () => {
  const skills = new Skills(new EventBus());
  skills.load({ attack: 0, strength: 0, defence: 0, hitpoints: 0, woodcutting: 5000 });
  assert.equal(skills.attack, 15);
  assert.equal(skills.strength, 15);
  assert.equal(skills.hitpoints, 25);
  assert.ok(skills.level('woodcutting') > 1); // existing progress preserved
});

test('monsters drop level-appropriate combat equipment (weapons & armour)', () => {
  // Sample a low/mid/high regular monster; each should drop several equippable items.
  for (const id of ['goblin', 'wild_boar', 'skeleton']) {
    const n = getNpc(id);
    if (!n || n.boss) continue;
    const equip = n.dropTable.filter((d) => d.id && ITEMS[d.id] && ITEMS[d.id].equip);
    const weapons = equip.filter((d) => ITEMS[d.id].equip.slot === 'weapon');
    const armour = equip.filter((d) => ITEMS[d.id].equip.slot !== 'weapon');
    assert.ok(weapons.length >= 2, `${id} drops multiple weapons`);
    assert.ok(armour.length >= 2, `${id} drops armour`);
  }
});

test('bestiary has 452 monsters and 48 bosses, all well-formed', () => {
  assert.equal(MONSTER_IDS.length, 452); // 300 + 48 endgame + 72 far-region species forms + 32 Celestial / Divine
  assert.equal(BOSS_IDS.length, 48); // 31 + the two alignment-arc bosses + 5 open-world/endgame + 10 far-region bosses
  const ids = new Set([...MONSTER_IDS, ...BOSS_IDS]);
  assert.equal(ids.size, 500); // all ids unique
  for (const id of MONSTER_IDS) {
    const n = getNpc(id);
    assert.ok(n.attackable && n.sprite && n.color && n.level >= 1, `mob ${id} well-formed`);
    assert.ok(Array.isArray(n.dropTable), `mob ${id} has drops`);
  }
  for (const id of BOSS_IDS) {
    const b = getNpc(id);
    assert.ok(b.boss && b.scale > 1 && b.maxHp > 100, `boss ${id} well-formed`);
    assert.ok(b.mechanic, `boss ${id} has a mechanic`);
  }
  assert.ok(NPCS.chicken && NPCS.chicken.level === 1); // iconic ids preserved
});

test('new skills (Prayer, Thieving, Agility) exist with icons; gems have icons', () => {
  const ids = SKILLS.map((s) => s.id);
  for (const s of ['prayer', 'thieving', 'agility']) {
    assert.ok(ids.includes(s), `skill ${s} present`);
    assert.ok(/<svg|assets\/icons\/skill-/.test(skillIconSVG(s, 20)), `skill ${s} has an icon (vector or mascot art)`);
  }
  for (const g of ['sapphire', 'emerald', 'ruby', 'diamond']) {
    assert.ok(hasIcon(g), `gem ${g} has icon`);
  }
});

test('Ranged & Magic skills + the spellbook exist', () => {
  const ids = SKILLS.map((s) => s.id);
  assert.ok(ids.includes('ranged') && ids.includes('magic'));
  assert.ok(skillIconSVG('ranged', 20).includes('assets/icons/skill-ranged.webp') && skillIconSVG('magic', 20).includes('assets/icons/skill-magic.webp'));
  assert.equal(SPELLS.filter((s) => !s.cls).length, 7, "one spell per element: Wind, Water, Earth, Fire, Chaos, Dark and Blood");
  // Four each for the Priest, Zealot and Tuition Teacher, and for the job
  // classes that came later with spellbooks of their own.
  const books = {};
  for (const s of SPELLS) if (s.cls) books[s.cls] = (books[s.cls] || 0) + 1;
  assert.deepEqual(books, { priest: 4, zealot: 4, tuition_teacher: 4, staff_nurse: 4, florist: 4, financial_advisor: 4, middle_manager: 4,
    kopitiam_barista: 4, wedding_emcee: 4, bubble_tea_barista: 4, karaoke_host: 4 }, 'four spells per dedicated spellbook');
  for (const sp of SPELLS) assert.ok(sp.maxHit > 0 && sp.runes && sp.level >= 1, `spell ${sp.id} well-formed`);
  // Every rune referenced by a spell must be a real item.
  for (const sp of SPELLS) for (const r of Object.keys(sp.runes)) assert.ok(ITEMS[r], `spell ${sp.id} uses real rune ${r}`);
  for (const w of ['shortbow', 'yew_shortbow', 'staff', 'mystic_staff']) assert.ok(hasIcon(w), `weapon ${w} icon`);
});

test('every skill is labelled: it has a group and a short description', async () => {
  const { SKILL_GROUPS } = await import('../src/data/skills.js');
  const groups = new Set(SKILL_GROUPS.map((g) => g.id));
  for (const sk of SKILLS) {
    assert.ok(groups.has(sk.group), `${sk.id} sits in a known group`);
    // Life skills from December name what their goods feed: two short sentences at most.
    assert.ok(typeof sk.desc === 'string' && sk.desc.length > 10 && sk.desc.length < 150, `${sk.id} has a short description`);
  }
});

test('every mascot icon the game references exists on disk', async () => {
  const { ABILITIES } = await import('../src/data/abilities.js');
  const { abilityIconHTML, tabIconSVG } = await import('../src/render/icons.js');
  const dir = fileURLToPath(new URL('../assets/icons/', import.meta.url));
  const onDisk = new Set(readdirSync(dir));
  const refs = [
    ...ABILITIES.map((a) => abilityIconHTML(a.id)),
    ...['inventory', 'equipment', 'skills', 'combat', 'prayer', 'quests', 'achievements', 'settings'].map((t) => tabIconSVG(t)),
    ...SKILLS.map((sk) => skillIconSVG(sk.id)),
    ...Object.keys(ITEMS).map((id) => itemIconSVG(id)),
  ];
  for (const html of refs) {
    const m = html.match(/assets\/icons\/([\w-]+\.webp)/);
    if (m) assert.ok(onDisk.has(m[1]), `${m[1]} exists`);
  }
});

test('achievements are defined, unique and well-formed', () => {
  assert.ok(ACHIEVEMENTS.length >= 18);
  const ids = new Set();
  for (const a of ACHIEVEMENTS) {
    assert.ok(a.id && a.name && a.desc && a.cat, `achievement ${a.id} has fields`);
    assert.equal(typeof a.test, 'function', `achievement ${a.id} has a test`);
    assert.ok(!ids.has(a.id), `achievement id ${a.id} is unique`);
    ids.add(a.id);
  }
});

test('prayers are defined and well-formed', () => {
  assert.ok(PRAYERS.length >= 12);
  for (const p of PRAYERS) {
    assert.ok(p.level >= 1 && blessingCost(p) >= 1 && p.drain === undefined, `blessing ${p.id} well-formed (slots, no drain)`);
    assert.ok(p.protect || p.crit || p.str || p.def || p.ranged || p.magic, `prayer ${p.id} has an effect`);
  }
});

test('every equippable item has its own custom icon', () => {
  const missing = Object.keys(ITEMS).filter((id) => ITEMS[id].equip && !hasIcon(id));
  assert.deepEqual(missing, [], `items missing icons: ${missing.join(', ')}`);
  // Gear now uses sticker artwork, with the vector kept as a fallback.
  assert.ok(itemIconSVG('rune_2h_sword', 24).includes('assets/icons/item-rune_2h_sword.webp'));
  assert.ok(itemIconSVG('merlion_blade', 24).includes('assets/icons/item-merlion_blade.webp'));
});

test('every item has dedicated inventory art, including fieldwork variants and neighbourhood snacks', () => {
  const paintedVariants = Object.keys(ITEMS).filter((id) => ITEMS[id].sidegrade);
  const empyrean = [...GLYPH_KIND_IDS.flatMap((kind) => [glyphId(kind, 7), charmId(kind, 'empyrean')]),
    'empyrean_plank', 'empyrean_nails', 'empyrean_lantern_stand'];
  const snacks = ['crispy_chicken_burger', 'golden_fries', 'crunchy_drumstick',
    'potato_curry_puff', 'fresh_soya_milk', 'red_bean_pancake'];
  const drawings = new Set();
  for (const id of snacks) {
    assert.ok(ITEMS[id] && hasIcon(id), id);
    assert.equal(itemArtSrc(id), null, `${id} needs no external sticker`);
    const icon = itemIconSVG(id);
    assert.match(icon, /^<svg .*viewBox="0 0 24 24"/);
    assert.match(icon, /<path /);
    drawings.add(icon);
  }
  assert.equal(drawings.size, snacks.length);
  // Newer items still waiting for their own paintings: the lures are drawn as
  // vectors, the rest borrow a tinted sticker (artFrom). Each must show a real
  // picture now, and a new item can't join this list by accident.
  const lures = ['soft_grub_lure', 'diving_minnow_lure', 'surface_popper_lure', 'metal_micro_jig', 'sinking_stickbait', 'egi_jig'];
  const borrowing = ['raw_bigfin_reef_squid', 'grilled_bigfin_reef_squid', 'prawn_bait', 'squid_bait', 'tamban_bait',
    'sugarcane_snack_set', 'mint_chilli_burger_set', 'pandan_soya_set', 'soya_kopi', 'kopi_halia', 'sweet_potato_ang_ku',
    'pulut_durian', 'rambutan_roselle_tea', 'mangosteen_pea_tea', 'marina_nacre_pendant', 'fieldwork_marina_nacre_pendant_kit'];
  const dir = fileURLToPath(new URL('../assets/icons/', import.meta.url));
  for (const id of lures) {
    assert.ok(ITEMS[id], id);
    assert.equal(itemArtSrc(id), null, `${id} is drawn until its painting arrives`);
    assert.match(itemIconSVG(id), /<path /, `${id} has a drawing`);
  }
  for (const id of borrowing) {
    assert.ok(ITEMS[id]?.artFrom, `${id} borrows a sticker`);
    const src = itemArtSrc(id).split('?')[0];
    assert.equal(src, `assets/icons/item-${ITEMS[id].artFrom[0]}.webp`, `${id} shows the sticker it borrows`);
    assert.ok(existsSync(new URL(`../${src}`, import.meta.url)), `${id}'s borrowed sticker exists`);
  }
  const painted = Object.keys(ITEMS).filter((id) => !snacks.includes(id) && !lures.includes(id) && !borrowing.includes(id));
  const files = readdirSync(dir).filter((file) => /^item-.+\.webp$/.test(file)).sort();
  const expected = painted.map((id) => `item-${id}.webp`).sort();
  assert.deepEqual(files, expected);
  for (const id of painted) {
    // Repainted stickers load with a ?v= revision; the file is still their own.
    const src = itemArtSrc(id).split('?')[0];
    assert.equal(src, `assets/icons/item-${id}.webp`, `${id} uses its own sticker`);
    const art = readFileSync(new URL(`../${src}`, import.meta.url));
    assert.equal(art.toString('ascii', 8, 12), 'WEBP', id);
    const format = art.toString('ascii', 12, 16);
    // Lossless WebP packs width, height and alpha into one word. Extended WebP stores them separately.
    if (format === 'VP8L') {
      const header = art.readUInt32LE(21);
      assert.equal(header & 0x3fff, 159, `${id} width`);
      assert.equal((header >>> 14) & 0x3fff, 159, `${id} height`);
      assert.ok(header & (1 << 28), `${id} has transparency`);
    } else {
      assert.equal(format, 'VP8X', id);
      assert.ok(art[20] & 0x10, `${id} has transparency`);
      assert.equal(art.readUIntLE(24, 3), 159, `${id} width`);
      assert.equal(art.readUIntLE(27, 3), 159, `${id} height`);
    }
  }
  for (const id of [...empyrean, ...paintedVariants.filter((id) => !borrowing.includes(id)), 'rhu_surf_rod']) {
    assert.ok(ITEMS[id] && hasIcon(id), `${id} keeps a vector fallback`);
    assert.ok(itemIconSVG(id).includes(`assets/icons/item-${id}.webp`) && !itemIconSVG(id).includes('filter:'), `${id} shows its own painting`);
  }
  for (const [id, item] of Object.entries(ITEMS)) {
    if (!item.highTier && !Object.hasOwn(KOPITIAM_ITEMS, id) || borrowing.includes(id)) continue;
    const icon = itemIconSVG(id);
    assert.ok(hasIcon(id), `${id} keeps a vector fallback`);
    assert.ok(icon.includes(itemArtSrc(id)) && !icon.includes('filter:'), `${id} uses its own painting without a tint`);
    if (item.fieldBase) assert.notEqual(itemArtSrc(id), itemArtSrc(item.fieldBase));
  }
  // Painted items still retain a vector fallback.
  assert.ok(hasIcon('logs') && hasIcon('raw_barramundi'));
});

test('repainted items use the same revised sticker for drops, inventory and interface symbols', () => {
  for (const id of ['attack_potion', 'laksa', 'gold_ore', 'ruby', 'arcane_shard']) {
    const src = itemArtSrc(id);
    assert.equal(src, `assets/icons/item-${id}.webp?v=dec-island-stickers`);
    assert.ok(itemIconSVG(id, 32).includes(`src="${src}"`), id);
    assert.ok(playIconHTML(`item-${id}`, 20).includes(`src="${src}"`), id);
  }
});

test('the old PNG item sprites are gone', () => {
  // assets/items/*.png were superseded by assets/icons/item-*.webp (checked
  // above) and never loaded any more, so they were removed.
  assert.equal(existsSync(fileURLToPath(new URL('../assets/items/', import.meta.url))), false);
});

test('new content: capes, granite maul and cooking herbs are wired up & sourced', async () => {
  const [{ SHOPS }, { CRAFT }, { DISHES }] = await Promise.all([
    import('../src/data/shops.js'), import('../src/data/crafting.js'), import('../src/data/cooking.js'),
  ]);
  // Cultural capes — equippable back-slot gear, bought at the general store.
  for (const id of ['batik_cape', 'songket_cape']) {
    assert.equal(ITEMS[id].equip.slot, 'cape', `${id} is a cape`);
    assert.ok(hasIcon(id), `${id} has an icon`);
    assert.ok(SHOPS.general.stock.some((s) => s.id === id), `${id} is sold somewhere`);
  }
  // Granite maul — a crushing 2H weapon with a spec, crafted from granite.
  assert.equal(ITEMS.granite_maul.equip.slot, 'weapon');
  assert.ok(ITEMS.granite_maul.spec, 'granite maul has a special attack');
  assert.ok(CRAFT.some((r) => r.result === 'granite_maul' && r.inputs.some((i) => i.id === 'granite')));
  // Herbs — stackable ingredients, buyable at the hawker, feeding new dishes.
  const herbs = ['chilli', 'galangal', 'lemongrass', 'pandan_leaves', 'turmeric'];
  for (const h of herbs) {
    assert.ok(ITEMS[h]?.stackable, `${h} is a stackable ingredient`);
    assert.ok(SHOPS.hawker.stock.some((s) => s.id === h), `${h} is sold at the hawker`);
  }
  const herbDishes = DISHES.filter((d) => d.inputs.some((i) => herbs.includes(i.id)));
  assert.ok(herbDishes.length >= 3, `herbs unlock new dishes: ${herbDishes.length}`);
});

test('the tiered equipment generator produced a large gear set', () => {
  const weapons = Object.keys(ITEMS).filter((id) => ITEMS[id].equip?.slot === 'weapon');
  const armour = Object.keys(ITEMS).filter((id) => ITEMS[id].equip && ITEMS[id].equip.slot !== 'weapon');
  assert.ok(weapons.length >= 45, `weapons: ${weapons.length}`);
  assert.ok(armour.length >= 50, `armour pieces: ${armour.length}`);
  assert.ok(ITEMS.rune_2h_sword && ITEMS.bronze_gauntlets && ITEMS.mithril_boots);
});

test('the Dragon tier and new boss uniques exist with icons', () => {
  for (const id of ['dragon_scimitar', 'dragon_2h_sword', 'dragon_platebody', 'dragon_kiteshield', 'dragon_full_helm']) {
    assert.ok(ITEMS[id] && ITEMS[id].equip, `${id} is equippable`);
    assert.ok(hasIcon(id), `${id} has an icon`);
    assert.equal(ITEMS[id].equip.req.attack || ITEMS[id].equip.req.defence, 60, `${id} is end-game tier`);
  }
  for (const id of ['megalodon_jaw', 'phantom_robe', 'djinn_lamp', 'revenant_cape', 'adamant_arrow', 'rune_arrow']) {
    assert.ok(ITEMS[id], `${id} exists`);
    assert.ok(hasIcon(id), `${id} has an icon`);
  }
});

test('combat is beginner-friendly: weak town mobs and a punchy starter hit', () => {
  // Town starter monsters die fast now.
  // (Every encounter has ENCOUNTER_LIFE times its old life since #1114.)
  assert.ok(getNpc('chicken').maxHp <= Math.ceil(6 * ENCOUNTER_LIFE), `chicken hp ${getNpc('chicken').maxHp}`);
  assert.ok(getNpc('rat').maxHp <= Math.ceil(10 * ENCOUNTER_LIFE), `rat hp ${getNpc('rat').maxHp}`);
  assert.ok(getNpc('goblin').maxHp <= Math.ceil(14 * ENCOUNTER_LIFE) && getNpc('goblin').defence <= 4, 'goblin is squishy');
  // A fresh adventurer (Strength 15) with a bronze scimitar (+6 str) hits for 5+.
  assert.ok(maxHit(15, 3, 6) >= 5, `starter max hit ${maxHit(15, 3, 6)}`);
});

test('monster levels stretch out above 15; stats follow; the old level stays for loot and placement', async () => {
  const { stretchLevel } = await import('../src/data/npcs.js');
  assert.equal(stretchLevel(5), 5); assert.equal(stretchLevel(15), 15);
  assert.equal(stretchLevel(30), 59); assert.equal(stretchLevel(100), 518);
  assert.ok(stretchLevel(450) > 4500, 'the top reaches the thousands');
  const all = Object.values(NPCS).filter((d) => d.attackable && d.level);
  assert.ok(all.every((d) => d.level === (d.boss ? d.ladderLevel : stretchLevel(d.tierLevel))), 'every monster uses its stretched level, every boss its ladder level');
  assert.ok(all.filter((d) => d.boss).every((d) => d.level >= stretchLevel(d.tierLevel)), 'the boss ladder only raises levels');
  const lizard = getNpc('monitor_lizard'), chief = getNpc('goblin_warchief');
  assert.ok(chief.level > chief.tierLevel && chief.maxHit > 1, 'bosses stretch too');
  assert.equal(getNpc('goblin').level, 5, 'town monsters keep their levels');
  assert.ok(lizard.level <= 15);
});

test('monsters and bosses are tougher, but the first town monsters stay easy', async () => {
  assert.equal(ENCOUNTER_LIFE, 1.5 * 1.20);
  assert.equal(BOSS_LIFE, 1.35 * 1.20);
  // Full toughness from level 15: 22.4x the base health.
  const lizard = getNpc('monitor_lizard');   // level 14: nearly full
  assert.ok(lizard.maxHp >= Math.round((14 * 1.7 + 2) * 20), `monitor lizard hp ${lizard.maxHp}`);
  // (Stats are worked out from the monster's original level, then scaled up with its stretched level.)
  const high = Object.values(NPCS).find((d) => d.attackable && !d.boss && d.tierLevel >= 60);
  const stretched = Math.round(Math.round((high.tierLevel * 1.7 + 2) * 22.4) * high.level / high.tierLevel);
  const shown = Math.max(1, Math.round(Math.round(stretched * monsterHpScale(high.level)) / high.hpScale));
  assert.equal(high.maxHp, Math.ceil(shown * ENCOUNTER_LIFE), 'a level 60+ monster has 22.4x the base health, scaled up with its level (then shown smaller above level 100), times the encounter life');
  // High-level monster HP keeps pace with player damage: x1 up to level 40, x4 from 350.
  assert.equal(monsterHpScale(40), 1); assert.equal(monsterHpScale(350), 4); assert.equal(monsterHpScale(5000), 4);
  assert.ok(monsterHpScale(200) > 2 && monsterHpScale(200) < 3);
  // Bosses: 5940x the base health and a sturdier defence.
  const chief = getNpc('goblin_warchief');
  // (Level 81: below the number scale; then its fight-length factor, npcs.js bossSiegeScale.)
  assert.equal(chief.maxHp, Math.ceil(Math.round(Math.round(Math.round((35 * 4.5 + 30) * 5940) * chief.level / 35) * chief.siege) * BOSS_LIFE));
  assert.ok(chief.defence > Math.round(35 * 0.95), 'boss defence raised');
  // Bosses hit 1.8x harder (1.3x to match the reworked skills, raised again by the owner).
  const { BOSS_DAMAGE_MULT } = await import('../src/data/npcs.js');
  assert.equal(BOSS_DAMAGE_MULT, 1.8);
  assert.ok(Object.values(NPCS).filter((d) => d.boss && d.attackable && d.maxHit).every((d) => d.bossDamageScaled), 'every boss is scaled once');
  // The level-5 species entry stays at its base; NPC instances apply the live boost.
  assert.equal(getNpc('goblin').maxHp, Math.ceil(Math.round(5 * 1.7 + 2) * ENCOUNTER_LIFE));
});

test('armour set bonuses apply only when the full set is worn', () => {
  const eq = new Equipment(new EventBus());
  eq.set('head', 'dragon_full_helm');
  eq.set('body', 'dragon_platebody');
  assert.deepEqual(eq.activeSets(), [], 'partial set gives no bonus');
  const partial = eq.bonuses().strength;
  eq.set('legs', 'dragon_platelegs');
  assert.deepEqual(eq.activeSets(), ['Dragon'], 'full set detected');
  assert.ok(eq.bonuses().strength > partial, 'set bonus added on completion');
});

test('combat is fast-paced: quick weapons swing every tick', () => {
  const eq = new Equipment(new EventBus());
  eq.set('weapon', 'bronze_scimitar');
  // Melee swings twice as fast as before; scimitars and claws are quicker still.
  assert.equal(+(eq.weaponSpeed() / eq.hasteMult()).toFixed(6), 0.35, 'scimitars are quick weapons: about 3 swings a beat');
  eq.set('weapon', 'bronze_dagger');
  assert.equal(+(eq.weaponSpeed() / eq.hasteMult()).toFixed(6), 0.5, 'daggers swing twice a beat');
  eq.set('weapon', 'bronze_axe');
  assert.equal(+(eq.weaponSpeed() / eq.hasteMult()).toFixed(6), 1, 'slower weapons swing every beat');
  eq.clearSlot('weapon');
  assert.equal(+(eq.weaponSpeed() / eq.hasteMult()).toFixed(6), 1, 'unarmed sped up too');
  eq.set('weapon', 'shortbow');
  assert.equal(+(eq.weaponSpeed() / eq.hasteMult()).toFixed(6), 0.5, 'shortbows loose twice a beat');
  eq.set('weapon', 'longbow');
  assert.equal(+(eq.weaponSpeed() / eq.hasteMult()).toFixed(6), 1, 'longbows keep their beat, and hit harder instead');
});

test('select weapons carry special attacks', () => {
  for (const id of ['dragon_scimitar', 'dragon_dagger', 'merlion_blade', 'cursed_cutlass']) {
    const sp = ITEMS[id].spec;
    assert.ok(sp && sp.name && sp.cost >= 1 && sp.cost <= 100, `${id} has a valid spec`);
  }
});

test('combat formulas produce valid ranges', () => {
  assert.ok(maxHit(1, 0, 0) >= 1);
  assert.ok(maxHit(99, 3, 14) > maxHit(1, 0, 0));
  const hc = hitChance(attackRoll(50, 3, 20), attackRoll(20, 0, 0));
  assert.ok(hc > 0 && hc <= 1);
  // No stances: every melee hit trains Melee, plus a share of Defence and Hitpoints.
  const xp = combatXp('balanced', 10);
  assert.equal(xp.find((x) => x.skill === 'attack').xp, 10, 'a quarter of the old 4 XP per damage (the rest comes on the kill)');
  assert.ok(xp.find((x) => x.skill === 'defence').xp > 0, 'Defence trains from every hit');
  assert.ok(!xp.some((x) => x.skill === 'strength'));
  assert.deepEqual(combatXp('aggressive', 10), xp, 'old style ids make no difference');
});

test('gather chance stays within bounds and scales with level', () => {
  const lo = gatherChance(0.4, 0.95, 1);
  const hi = gatherChance(0.4, 0.95, 99);
  assert.ok(lo >= 0.05 && lo <= 0.99);
  assert.ok(hi > lo);
});

test('every shop stocks only real items; the archery shop exists', async () => {
  const { SHOPS } = await import('../src/data/shops.js');
  assert.ok(SHOPS.archery, 'archery shop exists');
  assert.ok(SHOPS.archery.stock.some((s) => s.id === 'magic_shortbow' || s.id === 'rune_arrow'));
  for (const [shopId, shop] of Object.entries(SHOPS)) {
    for (const entry of shop.stock) {
      assert.doesNotThrow(() => ITEMS[entry.id] || (() => { throw 0; })(), `${shopId} stocks unknown ${entry.id}`);
      assert.ok(ITEMS[entry.id], `${shopId} stocks unknown item ${entry.id}`);
    }
  }
});

test('slayer tasks/rewards are well-formed and a Slayer skill exists', async () => {
  const { SLAYER_TASKS, SLAYER_REWARDS, eligibleTasks } = await import('../src/data/slayer.js');
  assert.ok(SLAYER_TASKS.length >= 10);
  for (const t of SLAYER_TASKS) {
    assert.ok(t.family && t.name && t.req >= 1 && t.min >= 1 && t.max >= t.min, `task ${t.family} well-formed`);
    assert.ok(NPCS[ALL_MONSTER_IDS.find((id) => NPCS[id].family === t.family)], `task ${t.family} maps to a real monster`);
  }
  assert.ok(eligibleTasks(1).length >= 1 && eligibleTasks(99).length >= eligibleTasks(1).length);
  for (const r of SLAYER_REWARDS) { assert.ok(ITEMS[r.id], `reward ${r.id} is a real item`); assert.ok(r.cost >= 1); }
  assert.ok(SKILLS.map((s) => s.id).includes('slayer'));
  assert.ok(hasIcon('slayer_helmet') && hasIcon('slayer_ring'));
});

test('bank deposits and withdraws', () => {
  const bank = new Bank(new EventBus());
  bank.deposit('iron_ore', 10);
  bank.deposit('iron_ore', 5);
  assert.equal(bank.count('iron_ore'), 15);
  assert.equal(bank.withdraw('iron_ore', 20), 15);
  assert.equal(bank.count('iron_ore'), 0);
});

test('pathfinding finds a diagonal path on open ground', () => {
  const cfg = { width: 5, height: 5, isBlocked: () => false };
  const path = findPath(cfg, { x: 0, y: 0 }, { x: 4, y: 4 });
  assert.equal(path.length, 4);
  assert.deepEqual(path[path.length - 1], { x: 4, y: 4 });
});

test('pathfinding returns empty when unreachable', () => {
  const cfg = { width: 5, height: 5, isBlocked: (x) => x === 2 };
  const path = findPath(cfg, { x: 0, y: 0 }, { x: 4, y: 4 });
  assert.equal(path.length, 0);
});

test('pathfinding reachAdjacent stops next to a blocked target', () => {
  const cfg = { width: 5, height: 5, isBlocked: (x, y) => x === 2 && y === 2 };
  const path = findPath(cfg, { x: 0, y: 0 }, { x: 2, y: 2 }, { reachAdjacent: true });
  assert.ok(path.length > 0);
  const last = path[path.length - 1];
  assert.ok(Math.max(Math.abs(last.x - 2), Math.abs(last.y - 2)) <= 1);
  assert.ok(!(last.x === 2 && last.y === 2));
});

test('pathfinding does not cut blocked corners', () => {
  // From (0,0) to (1,1) with both orthogonal neighbours blocked => no path.
  const cfg = { width: 2, height: 2, isBlocked: (x, y) => (x === 1 && y === 0) || (x === 0 && y === 1) };
  const path = findPath(cfg, { x: 0, y: 0 }, { x: 1, y: 1 });
  assert.equal(path.length, 0);
});

test('gear guide: ranks gear per slot and says whether a piece is an upgrade', async () => {
  const { gearRating, compareGear, gearBySlot, tierOf, meetsReq } = await import('../src/game/gear.js');
  const eq = new Equipment(new EventBus());
  // Better metal, better score.
  assert.ok(gearRating('steel_scimitar') > gearRating('iron_scimitar'));
  assert.ok(gearRating('iron_platebody') > gearRating('bronze_platebody'));
  // An empty slot is always filled; then a stronger piece is an upgrade and a weaker one isn't.
  assert.equal(compareGear('bronze_platebody', eq).verdict, 'empty');
  eq.set('body', 'bronze_platebody');
  const up = compareGear('iron_platebody', eq);
  assert.equal(up.verdict, 'upgrade');
  assert.ok(up.deltas.some((d) => d.key === 'defence' && d.delta > 0));
  assert.equal(compareGear('leather_body', eq).verdict, 'downgrade');
  assert.equal(compareGear('bronze_platebody', eq).verdict, 'worn');
  // A bow next to a sword is a change of style, not a straight upgrade.
  eq.set('weapon', 'bronze_sword');
  assert.equal(compareGear('shortbow', eq).verdict, 'style');
  // Every slot list is sorted best first and covers every equippable item.
  const by = gearBySlot();
  let total = 0;
  for (const [slot, ids] of Object.entries(by)) {
    total += ids.length;
    for (let i = 1; i < ids.length; i++) assert.ok(gearRating(ids[i - 1]) >= gearRating(ids[i]), `${slot} sorted`);
  }
  assert.equal(total, Object.values(ITEMS).filter((it) => it.equip && by[it.equip.slot]).length);
  assert.equal(tierOf(by.body[0]).rank, 1);
  // Requirements are reported, not just enforced.
  const skills = new Skills(new EventBus());
  assert.equal(meetsReq('bronze_sword', skills).ok, true);
  const hi = by.weapon.find((id) => (ITEMS[id].equip.req?.attack || 0) >= 40);
  assert.equal(meetsReq(hi, skills).ok, false);
});

test('inventory sort merges split stacks and groups by type; categories drive the tabs', async () => {
  const { itemCategory } = await import('../src/game/inventory.js');
  assert.equal(itemCategory('coins'), 'coins');
  assert.equal(itemCategory('bronze_sword'), 'gear');
  assert.equal(itemCategory('chicken_rice'), 'food');
  assert.equal(itemCategory('iron_ore'), 'materials');
  assert.equal(itemCategory('logs'), 'materials');
  const inv = new Inventory(new EventBus());
  inv.add('logs', 5); inv.add('bronze_sword', 1); inv.add('coins', 10); inv.add('chicken_rice', 2);
  // Split the logs into two partial stacks by hand.
  inv.slots[inv.slots.findIndex((x) => x === null)] = { id: 'logs', qty: 3 };
  inv.sort();
  const ids = inv.slots.filter(Boolean).map((x) => x.id);
  assert.deepEqual(ids, ['coins', 'bronze_sword', 'chicken_rice', 'logs'], 'coins, gear, food, materials');
  assert.equal(inv.count('logs'), 8, 'nothing lost');
  assert.equal(inv.slots.filter((x) => x && x.id === 'logs').length, 1, 'split stacks merged');
  assert.ok(inv.size >= 28, 'keeps the normal pack size');
});

test('monsters and bosses drop archery loot: bows, arrows and ranged armour', () => {
  const ids = (d) => new Set((d.dropTable || []).map((x) => x.id));
  const low = ids(getNpc('goblin'));
  // Monster gear runs a tier later since #1101: oak bows low down, crystal bows high up.
  assert.ok([...low].some((x) => /shortbow$/.test(x)) && low.has('bronze_arrow') && low.has('coif'), 'a low monster drops a shortbow, arrows and a coif');
  const high = MONSTER_IDS.map(getNpc).find((d) => d.tierLevel >= 75);
  assert.ok([...ids(high)].some((x) => /bow$/.test(x)) && ids(high).has('dragonhide_body'), 'a high monster drops a top bow and dragonhide');
  for (const id of BOSS_IDS) {
    const t = ids(getNpc(id));
    assert.ok([...t].some((x) => /bow$/.test(x)), `${id} drops a bow`);
    assert.ok([...t].some((x) => /_arrow$/.test(x)), `${id} drops arrows`);
    for (const x of t) if (x) assert.ok(ITEMS[x], `${id} drop ${x} is a real item`);
  }
});

test('monsters and bosses drop magic loot: staves, robes and runes', () => {
  const ids = (d) => new Set((d.dropTable || []).map((x) => x.id));
  const low = ids(getNpc('goblin'));
  assert.ok(low.has('staff') && low.has('mind_rune') && low.has('wizard_hat'), 'a low monster drops a staff, runes and wizard robes');
  const high = MONSTER_IDS.map(getNpc).find((d) => d.tierLevel >= 70);
  const h = ids(high);
  assert.ok((h.has('death_staff') || h.has('blood_staff')) && h.has('blood_rune') && h.has('mystic_top'), 'a high monster drops top staves, blood runes and mystic robes');
  for (const id of BOSS_IDS) {
    const t = ids(getNpc(id));
    assert.ok([...t].some((x) => /staff$/.test(x)), `${id} drops a staff`);
    assert.ok([...t].some((x) => /_rune$/.test(x)), `${id} drops runes`);
    for (const x of t) if (x) assert.ok(ITEMS[x], `${id} drop ${x} is a real item`);
  }
});

test('every class has its perks explained, matching the combat rules', async () => {
  const { CLASSES } = await import('../src/data/classes.js');
  const { classPerks, classPerkSummary } = await import('../src/game/classperks.js');
  for (const c of CLASSES) {
    const p = classPerks(c.id);
    assert.equal(p[0].label, 'Signature', `${c.id} has a signature line`);
    assert.ok(p.some((x) => x.label === 'Speed') && p.some((x) => x.label === 'Reach'), `${c.id} lists speed and reach`);
    assert.ok(classPerkSummary(c.id).length > 0);
  }
  const labels = (id) => classPerks(id).map((x) => x.label);
  assert.ok(labels('corsair').includes('Dual wield') && labels('corsair').includes('Cleave'));
  assert.ok(labels('rogue').includes('Dual wield') && labels('rogue').includes('Cleave'));
  assert.ok(labels('brawler').includes('Critical') && labels('brawler').includes('Cleave'));
  assert.ok(!labels('archer').includes('Cleave'), 'only melee cleaves');
  assert.match(classPerks('gladiator').find((x) => x.label === 'Cleave').text, /^70%/);
});

test('each class wears its own kind of armour, and armour families carry offensive stats', async () => {
  const { ITEMS } = await import('../src/data/items.js');
  const { CLASSES, ARMOUR_FAMILY, canWear, equivalentArmour } = await import('../src/data/classes.js');
  for (const c of CLASSES) assert.ok(ARMOUR_FAMILY[c.id], `${c.id} has an armour family`);
  // Every family has a helm, body and legs to wear from level 1.
  for (const fam of new Set(Object.values(ARMOUR_FAMILY))) {
    for (const slot of ['head', 'body', 'legs']) {
      assert.ok(Object.values(ITEMS).some((it) => it.equip?.family === fam && it.equip.slot === slot
        && Math.max(1, ...Object.values(it.equip.req || {})) <= 1), `${fam} has a level-1 ${slot}`);
    }
  }
  assert.ok(canWear('juggernaut', 'rune_platebody') && !canWear('rogue', 'rune_platebody'));
  assert.ok(canWear('rogue', 'rune_scout_jerkin') && !canWear('wizard', 'rune_scout_jerkin'));
  assert.ok(canWear('wizard', 'mystic_top') && !canWear('archer', 'mystic_top'));
  // Gloves and boots belong to a family too, and every family has its own at each metal tier.
  assert.ok(canWear('juggernaut', 'rune_boots') && !canWear('rogue', 'rune_boots'), 'metal boots are plate');
  for (const [cls, boots, gloves] of [['rogue', 'rune_scout_boots', 'rune_scout_gloves'], ['archer', 'rune_hide_boots', 'rune_hide_vambraces'], ['wizard', 'rune_mage_boots', 'rune_mage_gloves'], ['juggernaut', 'rune_boots', 'rune_gauntlets']]) {
    assert.ok(canWear(cls, boots) && canWear(cls, gloves), `${cls} has boots and gloves`);
  }
  for (const fam of ['plate', 'leather', 'hide', 'robes']) for (const slot of ['hands', 'feet']) {
    const n = Object.values(ITEMS).filter((it) => it.equip?.family === fam && it.equip.slot === slot).length;
    assert.ok(n >= 13, `${fam} has ${slot} at every tier (${n})`);
  }
  assert.ok(canWear('rogue', 'wooden_shield') || !ITEMS.wooden_shield, 'shields and jewellery stay open');
  assert.ok(canWear('rogue', 'slayer_helmet'), 'special helms are for everyone');
  assert.equal(equivalentArmour('rune_platebody', 'leather'), 'rune_scout_jerkin', 'loot converts to your kind at the same tier');
  // Family stats.
  assert.ok(ITEMS.rune_platebody.equip.bonuses.pierce > 0);
  assert.ok(ITEMS.rune_scout_jerkin.equip.bonuses.critDmg > 0);
  assert.ok(ITEMS.dragonhide_body.equip.bonuses.pierce > 0 && ITEMS.dragonhide_body.equip.bonuses.haste > 0, 'hide: armour pierce and attack speed');
  assert.ok(ITEMS.mystic_top.equip.bonuses.magPct > 0, 'robes: Magic bonus %');
  assert.ok(ITEMS.golden_dancer_top.equip.bonuses.lifesteal > 0);
});

test('every source module parses and loads headlessly (catches syntax slips in browser-only files)', async () => {
  const { readdir } = await import('node:fs/promises');
  const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true }))
    .map((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`])))).flat();
  const root = new URL('../src', import.meta.url).pathname;
  // main.js boots the page (it needs a document), so it is checked by the browser instead.
  const files = (await walk(root)).filter((f) => f.endsWith('.js') && !f.endsWith('/main.js'));
  for (const f of files) await import(f);
  assert.ok(files.length > 30);
});

test('existing weapons, jewellery and boss uniques carry the new offensive stats, within the caps', async () => {
  const { ITEMS } = await import('../src/data/items.js');
  const { OFFENCE_KEYS, OFFENCE_CAPS } = await import('../src/game/equipment.js');
  const { masteryBonuses } = await import('../src/game/mastery.js');
  const has = (id, k) => (ITEMS[id].equip.bonuses[k] || 0) > 0;
  assert.ok(has('bronze_dagger', 'critDmg') && has('rune_mace', 'pierce') && has('eternal_pistol', 'atkPct') && has('yew_longbow', 'pierce') && has('yew_shortbow', 'atkPct'));
  assert.ok(has('eternal_staff', 'magPct') && has('mystic_wand', 'magPct') && has('rune_sword', 'atkPct') && has('rune_scimitar', 'lifesteal'));
  assert.ok(ITEMS.eternal_dagger.equip.bonuses.critDmg > ITEMS.bronze_dagger.equip.bonuses.critDmg, 'grows with tier');
  assert.ok(has('diamond_ring', 'critDmg') && has('fire_cape', 'bossDmg') && has('tiger_kris', 'critDmg') && has('granite_maul', 'pierce'));
  for (const it of Object.values(ITEMS)) {
    for (const k of OFFENCE_KEYS) if (OFFENCE_CAPS[k] != null) assert.ok((it.equip?.bonuses?.[k] || 0) <= OFFENCE_CAPS[k] / 2, `${it.id} ${k} leaves room under the cap`);
  }
  const b = ITEMS.tiger_kris.equip.bonuses;
  const up = masteryBonuses(b, 6);
  assert.ok(up.attack > b.attack, 'mastery raises the flat stats');
  for (const k of OFFENCE_KEYS) assert.equal(up[k], b[k], `mastery leaves ${k} alone`);
});

test('standard amulets, rings and capes each suit one style, with equal ladders', async () => {
  const { ITEMS, ACCESSORY_SLOTS, ACCESSORY_STYLE, ENDGAME_JEWELLERY, accessoryStats, JEWELLERY_MULT, JEWELLERY_EXTRA_MULT } = await import('../src/data/items.js');
  // Diving's pearl jewellery is crafted only, never dropped: styled like the rest, but kept out of ACCESSORY_STYLE (the loot tables).
  const { PEARL_JEWELLERY } = await import('../src/data/diving.js');
  const CRAFTED = Object.fromEntries(PEARL_JEWELLERY.map(([id, , , P]) => [id, ['magic', P]]));
  const { CRAFTED_ACCESSORIES } = await import('../src/data/accessories.js');
  // Crafted endgame and specialised reward pieces have separate stat progressions.
  const separateLadders = new Set([...ENDGAME_JEWELLERY, ...CRAFTED_ACCESSORIES].map(([id]) => id));
  for (const [id, , , , , , , , , , style] of CRAFTED_ACCESSORIES) {
    assert.equal(ACCESSORY_STYLE[id], undefined, `${id} stays out of the drop ladder`);
    assert.equal(ITEMS[id].equip.style, style, `${id} has its intended style`);
  }
  for (const [id, it] of Object.entries(ITEMS)) {
    const eq = it.equip;
    if (!eq || !ACCESSORY_SLOTS.includes(eq.slot) || /_sash$/.test(id) || separateLadders.has(id)
      || it.bossReward || it.championGear || it.classEquipment || it.aworthy || it.highTier || it.fieldBase || it.sidegrade) continue;
    const b = eq.bonuses || {};
    if (!['attack', 'strength', 'ranged', 'magic', 'dance'].some((k) => b[k])) continue;
    assert.ok(ACCESSORY_STYLE[id] || CRAFTED[id], `${id} has a style`);
    const [style, P] = ACCESSORY_STYLE[id] || CRAFTED[id];
    const want = accessoryStats(style, P);
    // Rings and amulets are scaled up on top (items.js JEWELLERY_MULT).
    const jewel = eq.slot === 'ring' || eq.slot === 'amulet';
    const m = (k) => (!jewel ? 1 : k === 'magicStr' ? JEWELLERY_EXTRA_MULT : JEWELLERY_MULT);
    for (const k of ['attack', 'strength', 'ranged', 'magic', 'magicStr', 'dance']) {
      assert.equal(b[k] || 0, want[k] ? Math.max(1, Math.round(want[k] * m(k))) : 0, `${id} ${k}`);
    }
  }
  // Each style's best amulet, ring and cape are equally strong.
  for (const slot of ACCESSORY_SLOTS) {
    const best = (st) => Math.max(...Object.entries(ACCESSORY_STYLE).filter(([id, [s]]) => s === st && ITEMS[id].equip.slot === slot).map(([, [, P]]) => P));
    assert.equal(best('melee'), best('ranged'), `${slot}: melee and ranged peak alike`);
    assert.equal(best('melee'), best('magic'), `${slot}: melee and magic peak alike`);
  }
});

test('style accessories only lend their crit and offensive stats to their own style', async () => {
  const { Equipment } = await import('../src/game/equipment.js');
  const eq = new Equipment();
  eq.set('cape', 'fire_cape');                 // melee cape: crit, boss damage, crit damage
  eq.set('weapon', 'bronze_sword');
  const melee = eq.bonuses();
  assert.ok(melee.crit > 0 && melee.bossDmg > 0, 'a melee fighter gets the melee cape\'s extras');
  eq.set('weapon', 'shortbow');
  const ranged = eq.bonuses();
  assert.equal(ranged.crit, 0); assert.equal(ranged.bossDmg, 0); assert.equal(ranged.critDmg, ITEMS.shortbow.equip.bonuses.critDmg || 0, 'only the bow\'s own crit damage');
  assert.equal(ranged.defence, melee.defence - (ITEMS.bronze_sword.equip.bonuses.defence || 0) + (ITEMS.shortbow.equip.bonuses.defence || 0), 'Defence still counts');
});

test('the test suite runs on seeded randomness: the same rolls every run', async () => {
  const { seedRandom } = await import('./seed.mjs');
  seedRandom(42); const a = [Math.random(), Math.random(), Math.random()];
  seedRandom(42); const b = [Math.random(), Math.random(), Math.random()];
  assert.deepEqual(a, b, 'the same seed gives the same rolls');
  assert.ok(a.every((x) => x >= 0 && x < 1) && new Set(a).size === 3, 'rolls are spread over [0, 1)');
});

test('weapon balance: every weapon type has a damage scale, slow weapons hit harder per blow', async () => {
  const { WEAPON_DMG_MULT, weaponDmgMult } = await import('../src/game/combat.js');
  const { WEAPON_TYPES } = await import('../src/data/items.js');
  for (const t of WEAPON_TYPES) assert.ok(WEAPON_DMG_MULT[t] > 0, `${t} has a damage scale`);
  assert.ok(WEAPON_DMG_MULT['2h_sword'] > WEAPON_DMG_MULT.sword && WEAPON_DMG_MULT.sword > WEAPON_DMG_MULT.pistol, 'slower weapons, bigger blows');
  assert.equal(weaponDmgMult({ weaponType: () => null }), 1, 'unarmed is unscaled');
  assert.equal(weaponDmgMult({ bonuses: () => ({}) }), 1, 'and so is a bare test stub');
});

test('each weapon type belongs to exactly one class, including the two class-specific alternatives', async () => {
  const { ALL_WEAPON_TYPES, SECONDARY_WEAPON_TYPES } = await import('../src/data/items.js');
  const { WEAPON_DMG_MULT } = await import('../src/game/combat.js');
  const { WEAPON_VS_RACE } = await import('../src/data/races.js');
  const { CLASSES, SECONDARY_WEAPON, WEAPON_TYPE_NAMES, weaponsOfType, classesForType, classWeaponNames, classGearOptions, canWield, canWear, weaponTypeOf } = await import('../src/data/classes.js');
  const { weaponStyle } = await import('../src/game/gear.js');
  const { classPerks } = await import('../src/game/classperks.js');
  assert.deepEqual(SECONDARY_WEAPON, { dancer: 'fan', monk: 'monk_gloves' });
  assert.deepEqual(new Set(SECONDARY_WEAPON_TYPES), new Set(Object.values(SECONDARY_WEAPON)));
  for (const old of ['parang', 'kerambit', 'toya', 'crossbow', 'chakram']) {
    assert.deepEqual(classesForType(old), []);
    assert.deepEqual(weaponsOfType(old), []);
    assert.ok(CLASSES.every(c => !canWield(c.id, old)));
  }
  for (const t of ALL_WEAPON_TYPES) {
    assert.ok(WEAPON_DMG_MULT[t] > 0, `${t} has a damage scale`);
    assert.ok(WEAPON_TYPE_NAMES[t], `${t} has a name`);
    assert.ok(WEAPON_VS_RACE[t]?.strong.length >= 2, `${t} is strong against at least two races`);
    const owners = CLASSES.filter(c => canWield(c.id, t));
    assert.equal(owners.length, 1, t);
    assert.deepEqual(classesForType(t), owners);
    const starter = weaponsOfType(t)[0];
    assert.equal(weaponStyle(starter), owners[0].style);
    assert.deepEqual(CLASSES.filter(c => canWear(c.id, starter)), owners);
  }
  for (const cls of CLASSES) {
    const types = [cls.weapon, SECONDARY_WEAPON[cls.id]].filter(Boolean);
    assert.deepEqual(classGearOptions(cls.id, 99).map(weaponTypeOf).filter(Boolean), types);
    assert.doesNotMatch(classWeaponNames(cls.id), /undefined/);
    assert.equal(classPerks(cls.id).some(p => p.label === 'Second weapon'), cls.id === 'dancer');
  }
  assert.equal(classWeaponNames('monk'), 'monk knuckles and monk gloves');
  assert.equal(classWeaponNames('dancer'), 'whips or war fans');
});
