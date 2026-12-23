// One upgrade rule (src/game/bestpick.js): Equip best's own test, moved out
// of game.js, and every signal that calls a piece an upgrade (the green arrow,
// the bar's count, the "Wear it" note, the hold card, the chat, bulk salvage)
// asking it. A plain Starmetal sword against a ★9 jade sword with three lines
// read "▼ Downgrade" though Equip best wears it (the ★ and lines carry over).
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { AWORTHY_WEAR_LEVEL } from '../src/data/aworthyEquipment.js';
import { GLYPH_TIERS, glyphId } from '../src/data/enchanting.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { compareGear, deltaText, gearBonusText, statDeltas } from '../src/game/gear.js';
import { packUpgrades } from '../src/game/whatnext.js';
import { GEAR_PURPOSES, pickGain, wouldWear, upgradeSlots, wornSnapshot, wornChanges } from '../src/game/bestpick.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { currentDps, fullyUpgradedScore } from '../src/game/gearscore.js';
import { equipBestNoteHTML } from '../src/ui/whatnextui.js';
import { bulkPicks, dismantleAll, salvageWarning } from '../src/game/salvage.js';

function newGame(cls) {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = skillXpForLevel(g.skills, s, 200);
  return g;
}

// The late-game Swordsman: jade gear, a ★9 jade sword with three lines, and a
// plain Starmetal sword in the pack with plenty of stones, wards, scrolls and coins.
function lateGame() {
  const g = newGame('swordsman');
  for (const s of EQUIP_SLOTS) g.equipment.clearSlot(s);
  g.inventory.clear();
  for (const [s, id] of [['weapon', 'jade_sword'], ['head', 'jade_full_helm'], ['body', 'jade_platebody'], ['legs', 'jade_platelegs'], ['shield', 'jade_kiteshield'], ['ring', 'jade_ring']]) g.equipment.set(s, id);
  g.equipment.refines.jade_sword = 9;
  g.equipment.enchants.jade_sword = [{ stat: 'crit', value: 5 }, { stat: 'critDmg', value: 15 }, { stat: 'atkPct', value: 10 }];
  g.inventory.add('starmetal_sword', 1);
  g.inventory.add('upgrade_stone', 600); g.inventory.add('upgrade_ward', 12); g.inventory.add('refine_scroll', 300); g.inventory.add('coins', 2e7);
  return g;
}
const chatOf = (g) => { const out = []; g.bus.on('chat', (m) => out.push(m.text)); return out; };

test('a Fisher upgrades the combat rod and keeps its tackle box, stars and enchantments', () => {
  const g = newGame('fisher'), eq = g.equipment;
  for (const slot of EQUIP_SLOTS) eq.clearSlot(slot);
  g.inventory.clear();
  g.skills.xp.ranged = skillXpForLevel(g.skills, 'ranged', AWORTHY_WEAR_LEVEL);
  eq.set('weapon', 'bronze_casting_rod');
  eq.set('shield', 'bronze_tackle_box');
  const lines = [{ stat: 'pierce', value: 1 }];
  eq.refines.bronze_casting_rod = 8;
  eq.enchants.bronze_casting_rod = lines;
  g.inventory.add('aworthy_casting_rod', 1, 'epic');
  g.inventory.add('aworthy_longbow', 1, 'mythic');

  assert.deepEqual([...upgradeSlots(g, 'general')], ['weapon']);
  assert.equal(eq.get('weapon'), 'bronze_casting_rod', 'a preview never changes the live outfit');
  assert.equal(g.equipBest(), 1);
  assert.equal(eq.get('weapon'), 'aworthy_casting_rod');
  assert.equal(eq.qualityIn('weapon'), 'epic');
  assert.equal(eq.get('shield'), 'bronze_tackle_box');
  // Equip best in slot carries the ★ and lines onto the new weapon (the owner's ask).
  assert.equal(eq.refineLevel('aworthy_casting_rod'), 8);
  assert.deepEqual(eq.enchantLines('aworthy_casting_rod'), lines);
  assert.equal(eq.refineLevel('bronze_casting_rod'), 0);
  assert.equal(g.inventory.count('bronze_casting_rod'), 1);
  assert.equal(g.equipBest('general'), 0);
});

test('purpose gear reserves the exact quality and number of paired weapons', () => {
  const g = newGame('ninja'), eq = g.equipment;
  for (const slot of EQUIP_SLOTS) eq.clearSlot(slot);
  g.inventory.clear();
  eq.set('weapon', 'bronze_shuriken');
  eq.set('shield', 'bronze_shuriken');
  g.inventory.add('starmetal_shuriken', 1, 'mythic');
  g.inventory.add('starmetal_shuriken', 1, 'fine');

  g.equipBest('bosses');
  assert.equal(eq.get('weapon'), 'starmetal_shuriken');
  assert.equal(eq.get('shield'), 'starmetal_shuriken');
  assert.deepEqual([eq.qualityIn('weapon'), eq.qualityIn('shield')].sort(), ['fine', 'mythic']);
  assert.equal(g.inventory.count('starmetal_shuriken'), 0);
  assert.equal(g.inventory.count('bronze_shuriken'), 2);

  g.inventory.add('starmetal_shuriken', 1, 'mythic');
  assert.equal(g.equipBest('bosses'), 1);
  assert.equal(eq.qualityIn('weapon'), 'mythic');
  assert.equal(eq.qualityIn('shield'), 'mythic');
  assert.equal(g.inventory.countQ('starmetal_shuriken', 'fine'), 1);
});

test('purpose gear avoids weapons without their ammo or runes', () => {
  const archer = newGame('archer');
  archer.inventory.clear();
  archer.equipment.setAmmo(null, 0);   // no arrows loaded either
  archer.equipment.set('weapon', 'shortbow');
  archer.inventory.add('starmetal_bow', 1);
  archer.inventory.add('rune_shuriken', 1);
  assert.ok(!upgradeSlots(archer, 'packs').has('weapon'));
  archer.equipBest('packs');
  assert.equal(archer.equipment.get('weapon'), 'shortbow', 'an ammo-free weapon from a different class is ineligible');
  archer.inventory.add('bronze_arrow', 10);
  assert.ok(upgradeSlots(archer, 'packs').has('weapon'));
  archer.equipBest('packs');
  assert.equal(archer.equipment.get('weapon'), 'starmetal_bow');
  assert.equal(archer.equipment.ammo.id, 'bronze_arrow');

  const wizard = newGame('wizard');
  wizard.skills.xp.magic = skillXpForLevel(wizard.skills, 'magic', 300);
  wizard.inventory.clear();
  wizard.equipment.set('weapon', 'eternal_staff');
  wizard.player.spell = 'wind_strike';
  wizard.inventory.add('air_staff', 1);
  assert.ok(!upgradeSlots(wizard, 'bosses').has('weapon'));
  wizard.inventory.add('mind_rune', 1);
  assert.ok(upgradeSlots(wizard, 'bosses').has('weapon'), 'the preview notices a now-usable staff');
  wizard.equipBest('bosses');
  assert.equal(wizard.equipment.get('weapon'), 'air_staff');
  assert.equal(wizard.inventory.count('mind_rune'), 1);
});

test('out of runes, the jewellery is still weighed by the damage it adds, not by its Defence', () => {
  // Every hit counted as 0 without runes, so the sturdiest amulet and ring
  // (a melee one among them) replaced the Wizard's magic ones until it restocked.
  const g = newGame('wizard');
  g.inventory.clear();
  g.equipment.set('amulet', 'occult_necklace');
  g.equipment.set('ring', 'diamond_ring');
  for (const id of ['ironwood_amulet', 'worthy_sigil', 'ironwood_ring']) g.inventory.add(id, 1);
  assert.equal(currentDps(g, 'general'), 0, 'no runes: no spell to cast');
  for (const purpose of GEAR_PURPOSES) assert.equal(upgradeSlots(g, purpose).size, 0, purpose);
  assert.equal(g.equipBest(), 0);
  assert.equal(g.equipment.get('amulet'), 'occult_necklace');
  assert.equal(g.equipment.get('ring'), 'diamond_ring');
  // An empty slot takes the magic amulet too.
  g.equipment.clearSlot('amulet');
  g.inventory.add('occult_necklace', 1);
  g.equipBest('bosses');
  assert.equal(g.equipment.get('amulet'), 'occult_necklace');
});

// (Recorded on main before the move. One pick changed since, on purpose: the
// Legendary Champion's helm no longer replaces the jade full helm. Its Attack
// and boss damage scored higher on the old hand-weighted sum, but tried on
// (gearscore.js) it costs about 5% damage: the jade helm's 6% armour pierce
// is worth more than the Attack's sliver of Melee power and 4% boss damage.)
test('Equip best puts on the same gear as before the move (recorded on main before the change)', () => {
  const g = lateGame();
  for (const [id, n, q] of [['rune_sword', 2], ['dragon_sword', 1], ['rune_platebody', 1], ['dragon_platebody', 1], ['rune_sq_shield', 2],
    ['dragon_sq_shield', 1, 'epic'], ['champions_helm', 1, 'legendary'], ['orichalcum_buckler', 1], ['occult_necklace', 1], ['eternal_staff', 1]]) g.inventory.add(id, n, q || null);
  // Every copy Equip best's test wants on, before the call: its slot must change.
  const wanted = new Set();
  for (const s of g.inventory.slots) { const p = pickGain(g, s); if (p && p.rank > 0) wanted.add(p.slot); }
  const before = wornSnapshot(g.equipment);
  const n = g.equipBest();
  const eq = g.equipment;
  assert.equal(n, 2);
  assert.deepEqual(eq.slots, { head: 'jade_full_helm', cape: null, amulet: null, weapon: 'starmetal_sword', body: 'jade_platebody', shield: 'orichalcum_buckler', legs: 'jade_platelegs', hands: null, feet: null, ring: 'jade_ring' });
  assert.deepEqual(Object.fromEntries(EQUIP_SLOTS.map((s) => [s, eq.qualityIn(s)])), { head: null, cape: null, amulet: null, weapon: null, body: null, shield: null, legs: null, hands: null, feet: null, ring: null });
  assert.deepEqual(eq.refines, { starmetal_sword: 9 });
  assert.deepEqual(eq.offRefines, {});
  assert.deepEqual(Object.fromEntries(Object.entries(eq.enchants).map(([k, v]) => [k, v.map((l) => `${l.stat}:${l.value}`)])), { starmetal_sword: ['crit:5', 'critDmg:15', 'atkPct:10'] });
  assert.deepEqual([...wanted].sort(), ['shield', 'weapon']);
  for (const slot of wanted) assert.notEqual(before.slots[slot], eq.get(slot), `${slot} changed`);
  assert.equal(g.equipBest(), 0, 'and a second press changes nothing');
});

test('Starmetal sword compares base stats while Equip best accounts for carried upgrades', () => {
  const g = lateGame();
  const mode = g.combatMode();
  assert.equal(compareGear('starmetal_sword', g.equipment, null, null, mode).verdict, 'downgrade', 'the bare piece is weaker');
  const s = g.inventory.slots.find((x) => x?.id === 'starmetal_sword');
  assert.ok(wouldWear(g, s), 'Equip best would put it on');
  assert.ok(packUpgrades(g).some((x) => x.id === 'starmetal_sword'), 'the "Wear it" note and the tracker count it');
  assert.ok(upgradeSlots(g).has('weapon'), 'the bar counts its slot');
  const pv = gearComparison(g, 'starmetal_sword');
  assert.equal(pv.verdict, 'upgrade');
  assert.ok(pv.stats.find((d) => d.key === 'attack').delta > 0, 'more base Attack');
  assert.equal(pv.carry.refine.carried, 9, 'the real refine transfer is disclosed separately');
});

test('the bar counts slots, not pieces: three better square shields are one upgrade', () => {
  const g = lateGame();
  g.equipment.set('shield', 'bronze_kiteshield');
  g.inventory.remove('starmetal_sword', 1);
  for (const id of ['rune_sq_shield', 'dragon_sq_shield', 'obsidian_sq_shield']) g.inventory.add(id, 1);
  const ups = g.inventory.slots.filter((s) => s && wouldWear(g, s)).map((s) => s.id);
  assert.deepEqual(ups.sort(), ['dragon_sq_shield', 'obsidian_sq_shield', 'rune_sq_shield'], 'each beats the kiteshield');
  assert.deepEqual([...upgradeSlots(g)], ['shield']);
  assert.equal(upgradeSlots(g).size, 1, 'the same answer again (from its memo)');
});

test('Equip best puts the strongest copy in the main hand and previews both changed slots', () => {
  const g = newGame('rogue');
  g.inventory.clear();
  g.equipment.set('weapon', 'bronze_dagger');
  g.equipment.clearSlot('shield');
  g.inventory.add('rune_dagger', 1, 'mythic');
  const pocket = g.inventory.serialize();
  const worn = g.equipment.serialize();
  assert.deepEqual([...upgradeSlots(g)], ['weapon', 'shield']);
  assert.deepEqual(g.equipment.serialize(), worn, 'preview never equips the items');
  assert.deepEqual(g.inventory.serialize(), pocket, 'preview leaves the pack alone');
  assert.equal(g.equipBest(), 2);
  assert.equal(g.equipment.get('weapon'), 'rune_dagger');
  assert.equal(g.equipment.qualityIn('weapon'), 'mythic');
  assert.equal(g.equipment.get('shield'), 'bronze_dagger');
  assert.equal(upgradeSlots(g).size, 0);
  assert.equal(g.equipBest(), 0);
});

test('Equip best can reorder two dual weapons already worn without swapping their upgrades', () => {
  const g = newGame('corsair');
  g.inventory.clear();
  g.equipment.set('weapon', 'bronze_scimitar', 'fine');
  g.equipment.set('shield', 'rune_scimitar', 'superior');
  g.equipment.refines.bronze_scimitar = 7;
  g.equipment.refines.rune_scimitar = 12;
  const before = g.equipment.serialize();

  assert.deepEqual([...upgradeSlots(g)], ['weapon', 'shield']);
  assert.deepEqual(g.equipment.serialize(), before, 'viewing the pair leaves equipment in place');
  assert.equal(g.equipBest(), 2);
  assert.equal(g.equipment.get('weapon'), 'rune_scimitar');
  assert.equal(g.equipment.qualityIn('weapon'), 'superior');
  assert.equal(g.equipment.get('shield'), 'bronze_scimitar');
  assert.equal(g.equipment.qualityIn('shield'), 'fine');
  assert.equal(g.equipment.refineLevel('rune_scimitar'), 12);
  assert.equal(g.equipment.refineLevel('bronze_scimitar'), 7);
  assert.equal(g.inventory.count('rune_scimitar') + g.inventory.count('bronze_scimitar'), 0);
  assert.equal(g.equipBest(), 0);
});

test('the Gear panel’s General outfit carries upgrades when upgrading a scimitar pair', () => {
  const g = newGame('corsair'), eq = g.equipment;
  g.inventory.clear();
  eq.set('weapon', 'rune_scimitar');
  eq.set('shield', 'rune_scimitar');
  eq.refines.rune_scimitar = 15;
  eq.enchants.rune_scimitar = [{ stat: 'atkPct', value: 6 }];
  eq.offRefines.rune_scimitar = 8;
  eq.offEnchants.rune_scimitar = [{ stat: 'haste', value: 3 }];
  g.inventory.add('dragon_scimitar', 2);

  const before = eq.serialize();
  assert.deepEqual([...upgradeSlots(g, 'general')], ['weapon', 'shield']);
  assert.deepEqual(eq.serialize(), before, 'preview leaves the upgrades on the worn pair');
  assert.equal(g.equipBest('general'), 2);
  assert.ok(eq.twinWorn('dragon_scimitar'));
  assert.equal(eq.refineLevel('dragon_scimitar'), 15);
  assert.equal(eq.refineLevel('dragon_scimitar', 'off'), 8);
  assert.deepEqual(eq.enchantLines('dragon_scimitar'), [{ stat: 'atkPct', value: 6 }]);
  assert.deepEqual(eq.enchantLines('dragon_scimitar', 'off'), [{ stat: 'haste', value: 3 }]);
  assert.equal(eq.refineLevel('rune_scimitar'), 0);
  assert.equal(eq.refineLevel('rune_scimitar', 'off'), 0);
});

test('the Gear panel carries upgrades when replacing a single katana', () => {
  const g = newGame('samurai'), eq = g.equipment;
  g.inventory.clear();
  eq.set('weapon', 'rune_katana');
  eq.refines.rune_katana = 15;
  eq.enchants.rune_katana = [{ stat: 'atkPct', value: 6 }];
  g.inventory.add('dragon_katana', 1);

  assert.equal(g.equipBest('general'), 1);
  assert.equal(eq.get('weapon'), 'dragon_katana');
  assert.equal(eq.refineLevel('dragon_katana'), 15);
  assert.deepEqual(eq.enchantLines('dragon_katana'), [{ stat: 'atkPct', value: 6 }]);
  assert.equal(eq.refineLevel('rune_katana'), 0);
});

test('promoting a worn scimitar leaves its upgrades in place when equipping a better off-hand', () => {
  const g = newGame('corsair'), eq = g.equipment;
  g.inventory.clear();
  eq.set('weapon', 'bronze_scimitar');
  eq.set('shield', 'dragon_scimitar');
  eq.refines.bronze_scimitar = 15;
  eq.enchants.bronze_scimitar = [{ stat: 'atkPct', value: 6 }];
  eq.refines.dragon_scimitar = 8;
  g.inventory.add('rune_scimitar', 1);

  assert.equal(g.equipBest('general'), 2);
  assert.equal(eq.get('weapon'), 'dragon_scimitar');
  assert.equal(eq.get('shield'), 'rune_scimitar');
  assert.equal(eq.refineLevel('dragon_scimitar'), 8);
  assert.equal(eq.refineLevel('rune_scimitar'), 15);
  assert.deepEqual(eq.enchantLines('rune_scimitar'), [{ stat: 'atkPct', value: 6 }]);
  assert.equal(eq.refineLevel('bronze_scimitar'), 0);
});

test('Equip best carries both retired weapons into a twin pair using the off-hand copy record', () => {
  const g = newGame('corsair');
  g.inventory.clear();
  g.equipment.set('weapon', 'adamant_scimitar');
  g.equipment.set('shield', 'rune_scimitar');
  g.equipment.refines.adamant_scimitar = 10;
  g.equipment.refines.rune_scimitar = 15;
  g.equipment.enchants.rune_scimitar = [{ stat: 'atkPct', value: 6 }];
  const glyph = glyphId('gale', 1);
  g.inventory.add(glyph, 1);
  assert.ok(g.enchanting.bind('rune_scimitar', glyph));
  g.inventory.add('dragon_scimitar', 2);

  assert.equal(g.equipBest(), 2);
  assert.ok(g.equipment.twinWorn('dragon_scimitar'));
  assert.equal(g.equipment.refineLevel('dragon_scimitar'), 10);
  assert.equal(g.equipment.refineLevel('dragon_scimitar', 'off'), 15);
  assert.deepEqual(g.equipment.enchantLines('dragon_scimitar', 'off'), [{ stat: 'atkPct', value: 6 }]);
  assert.deepEqual(g.enchanting.on('dragon_scimitar'), [{ k: 'gale', t: 1, e: 0 }]);
  assert.deepEqual(g.enchanting.on('rune_scimitar'), []);
});

test('a better off-hand carrying stars and lines is shown and protected from bulk salvage', () => {
  const g = newGame('corsair');
  // Combat 300 to hold the Eternal scimitar (#1079).
  g.skills.xp.attack = g.skills.xp.defence = g.skills.xp.hitpoints = skillXpForLevel(g.skills, 'attack', 300);
  g.inventory.clear();
  g.equipment.set('weapon', 'eternal_scimitar');
  g.equipment.set('shield', 'rune_scimitar');
  g.equipment.refines.rune_scimitar = 10;
  g.equipment.enchants.rune_scimitar = [{ stat: 'atkPct', value: 6 }];
  g.inventory.add('dragon_scimitar', 1);
  assert.deepEqual([...upgradeSlots(g)], ['shield']);
  assert.ok(!bulkPicks(g, { offClass: false, belowTier: false, below: 'any' }).some((p) => p.id === 'dragon_scimitar'));
  assert.equal(g.equipment.refineLevel('rune_scimitar'), 10, 'preview leaves stars on the equipped piece');
  assert.equal(g.equipBest(), 1);
  assert.equal(g.equipment.get('shield'), 'dragon_scimitar');
  assert.equal(g.equipment.refineLevel('dragon_scimitar'), 10);
  assert.deepEqual(g.equipment.enchantLines('dragon_scimitar'), [{ stat: 'atkPct', value: 6 }]);
  assert.equal(g.equipBest(), 0);
});

test('Equip best transfers a glyph when upgrading the off-hand', () => {
  const g = newGame('rogue');
  g.skills.xp.attack = g.skills.xp.defence = g.skills.xp.hitpoints = skillXpForLevel(g.skills, 'attack', 300);
  g.inventory.clear();
  g.equipment.set('weapon', 'eternal_dagger');
  g.equipment.set('shield', 'bronze_dagger');
  g.inventory.add('rune_dagger', 1);
  assert.deepEqual([...upgradeSlots(g)], ['shield']);
  const glyph = glyphId('gale', 1);
  g.inventory.add(glyph, 1);
  assert.ok(g.enchanting.bind('bronze_dagger', glyph));
  assert.deepEqual([...upgradeSlots(g)], ['shield']);
  assert.ok(packUpgrades(g).some(({ id }) => id === 'rune_dagger'));
  assert.equal(g.equipBest(), 1);
  assert.equal(g.equipment.get('shield'), 'rune_dagger');
  assert.deepEqual(g.enchanting.on('bronze_dagger'), []);
  assert.deepEqual(g.enchanting.on('rune_dagger'), [{ k: 'gale', t: 1, e: 0 }]);
  assert.equal(g.equipBest(), 0);
});

test('Equip best scores the upgrade with its transferred glyphs and previews without changing gear', () => {
  const g = newGame('swordsman');
  for (const slot of EQUIP_SLOTS) g.equipment.clearSlot(slot);
  g.inventory.clear();
  g.equipment.set('weapon', 'bronze_sword');
  g.inventory.add('iron_sword', 1);
  const candidate = g.inventory.slots.find((s) => s?.id === 'iron_sword');
  assert.ok(wouldWear(g, candidate));

  const glyph = glyphId('gale', 5);
  g.skills.xp.enchanting = skillXpForLevel(g.skills, 'enchanting', GLYPH_TIERS[4].level);   // (resource levels are spaced out)
  g.inventory.add(glyph, 2);
  assert.ok(g.enchanting.bind('bronze_sword', glyph));
  assert.ok(g.enchanting.bind('bronze_sword', glyph));
  const en = g.enchanting, before = en.serialize(), power = en.power();
  assert.ok(fullyUpgradedScore(g, 'weapon', 'iron_sword') < fullyUpgradedScore(g, 'weapon', 'bronze_sword'), 'the old bindings would veto the swap if they did not move');
  assert.ok(pickGain(g, candidate).gain > 0);
  assert.deepEqual([...upgradeSlots(g)], ['weapon']);
  assert.deepEqual(en.serialize(), before);
  assert.equal(en.power(), power, 'preview restores the worn effects cache');

  let receipt;
  g.bus.on('equipBest', (changes) => { receipt = equipBestNoteHTML(changes, g); });
  assert.equal(g.equipBest(), 1);
  assert.equal(g.equipment.get('weapon'), 'iron_sword');
  assert.deepEqual(en.on('bronze_sword'), []);
  assert.deepEqual(en.on('iron_sword'), before.glyphs.bronze_sword);
  assert.match(receipt, /Iron sword.*upgrades carried over/);
  assert.equal(g.equipBest(), 0);
});

test('Equip best can replace a skilling tool with the class weapon', () => {
  const g = newGame('wizard');
  g.inventory.clear();
  g.equipment.set('weapon', 'rune_axe');
  g.inventory.add('obsidian_staff', 1);
  // Equip best plans for 'general', which only takes up a staff you can cast with.
  g.inventory.add('air_rune', 100); g.inventory.add('mind_rune', 100);
  assert.deepEqual([...upgradeSlots(g)], ['weapon']);
  assert.equal(g.equipBest(), 1);
  assert.equal(g.equipment.get('weapon'), 'obsidian_staff');
  assert.ok(g.inventory.has('rune_axe'));
});

test('the preview and action agree when Bushido changes which ring scores higher', () => {
  const g = newGame('samurai');
  for (const s of Object.keys(g.skills.xp)) g.skills.xp[s] = skillXpForLevel(g.skills, s, 250);
  g.inventory.clear();
  g.equipment.set('weapon', 'rune_katana');
  g.equipment.set('ring', 'gold_ring');
  g.inventory.add('batik_bloom_ring', 1);
  assert.deepEqual([...upgradeSlots(g)], ['ring']);
  g.activateAbility('bushido');   // (skills are free: no adrenaline any more)
  assert.ok(g.buffMod('crit') > 0);
  assert.equal(upgradeSlots(g).size, 0, 'the preview refreshes within the same tick');
  assert.equal(g.equipBest(), 0);
  g.tickCount = g.stackBuffs.bushido.until;   // every skill's buff runs on its own clock
  assert.deepEqual([...upgradeSlots(g)], ['ring']);
  assert.equal(g.equipBest(), 1);
});

test('bulk salvage never takes a copy Equip best would wear, even with every filter off', () => {
  const g = lateGame();
  g.inventory.add('rune_sword', 3);
  const all = { offClass: false, belowTier: false, below: 'any' };
  assert.ok(!bulkPicks(g, all).some((p) => p.id === 'starmetal_sword'));
  assert.ok(bulkPicks(g, all).some((p) => p.id === 'rune_sword'), 'spare swords still go');
  assert.match(salvageWarning(g, 'starmetal_sword'), /better than what you wear/);
  assert.equal(salvageWarning(g, 'starmetal_sword').match(/better than what you wear/g).length, 1, 'said once');
  dismantleAll(g, all, { rand: () => 0.5 });
  assert.equal(g.inventory.count('starmetal_sword'), 1, 'still in the pack');
  assert.equal(g.inventory.count('rune_sword'), 0);
});

test('Equip best tells the UI what went on, and whether the ★ and lines came across', () => {
  const g = lateGame();
  const seen = [];
  g.bus.on('equipBest', (c) => seen.push(c));
  g.equipBest();
  assert.equal(seen.length, 1);
  const w = seen[0].find((c) => c.slot === 'weapon');
  assert.deepEqual({ slot: w.slot, to: w.to, carried: w.carried }, { slot: 'weapon', to: 'starmetal_sword', carried: true });
  assert.equal(w.from, 'jade_sword');
  g.equipBest();
  assert.deepEqual(seen[1], [], 'nothing changed the second time');
  // wornChanges on its own: a swap that carries nothing.
  const a = wornSnapshot(g.equipment);
  g.equipment.set('cape', 'batik_cape');
  assert.deepEqual(wornChanges(a, wornSnapshot(g.equipment)), [{ slot: 'cape', from: null, to: 'batik_cape', q: null, carried: false }]);
});

test('the chat: no "Downgrade:" for a swap the carry makes better, and the verdict follows your style otherwise', () => {
  const g = lateGame();
  const chat = chatOf(g);
  g.equipItem(g.inventory.slots.findIndex((s) => s?.id === 'starmetal_sword'));
  assert.equal(g.equipment.get('weapon'), 'starmetal_sword');
  assert.ok(!chat.some((t) => t.startsWith('Downgrade:')), chat.join(' | '));
  assert.ok(chat.some((t) => /carry over to your starmetal sword/.test(t)), 'the carry lines say what came across');
  // A swap that carries nothing: the head agrees with compareGear by Equip best's rule.
  g.inventory.add('orichalcum_buckler', 1);
  const cmp = compareGear('orichalcum_buckler', g.equipment, null, null, g.combatMode());
  chat.length = 0;
  g.equipItem(g.inventory.slots.findIndex((s) => s?.id === 'orichalcum_buckler'));
  const head = { upgrade: 'Upgrade!', downgrade: 'Downgrade:', style: 'New style:' }[cmp.verdict];
  assert.ok(chat.some((t) => t.startsWith(head)), `${head} in: ${chat.join(' | ')}`);
  assert.ok(!chat.some((t) => /\d\.\d{2,}/.test(t)), 'no float dust in the numbers');
});

test('stat changes are rounded to one decimal', () => {
  const d = statDeltas({ haste: 15.4 }, { haste: 17.8 }, 'jade_full_helm', 'jade_full_helm');
  assert.deepEqual(d, [{ key: 'haste', label: 'Attack speed', delta: -2.4 }]);
  assert.equal(deltaText(d), '−2.4% Attack speed');
  assert.equal(gearBonusText('pierce', 20), '+20% Armour pierce');
  for (const key of ['crit', 'critDmg', 'haste', 'lifesteal', 'mobDmg', 'bossDmg', 'magPct', 'atkPct', 'extra', 'aoe']) {
    assert.match(gearBonusText(key, 2.5), /^\+2\.5% [^%]+$/);
  }
  assert.equal(gearBonusText('hp', 20), '+20 Bonus HP');
  assert.equal(gearBonusText('magicStr', 20), '+20 Magic dmg');
  assert.equal(deltaText([{ key: 'speed', delta: -.125, label: 'Speed' }]), '−0.125s Speed');
  assert.deepEqual(statDeltas({ crit: 1.04 }, { crit: 1 }, 'jade_ring', 'jade_ring'), [], 'a change that rounds to nothing is left out');
});
