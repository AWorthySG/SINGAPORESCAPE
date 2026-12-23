// Enchanting: the tables (src/game/enchanting.js has the rules, src/ui/enchantui.js
// the windows). The owner's brief: "allow players to create something special
// that would enhance their equipment and aid them in combat."
//
//   Rune essence  mined (Mining 1) from deposits across the island.
//                 An essence crystal never runs dry.
//   Runes         essence worked at an enchanting table into the runes Magic
//                 casts with (until now Magic users could only buy them).
//   Glyphs        essence, runes of the glyph's element and, from tier II, a
//                 crystal from Mining. A glyph is BOUND onto a piece of gear at
//                 the table and stays on it: every copy of that item carries it
//                 (as refine stars and enchant lines do). The Empyrean tier
//                 also takes nacre and dawn-silk paper.
//   Charms        a one-use glyph for ten minutes, for when your gear has no
//                 room or you want to try a kind out. Old finds from
//                 Archaeology hold the spell.
//   Arcane shards dropped by bosses and champions (and now and then a strong
//                 monster). They pay to empower a bound glyph, to lift it out
//                 whole, or to transmute it into another kind.
//
// Every make trains Enchanting through the shared recipe action (Game.startRecipe,
// skilling.js resolveRecipe), in one shape: { result, qty, inputs: [[id, n]],
// level, xp, group }. XP is as listed times Enchanting's making multiple
// (PRODUCTION_XP_MULT in skilling.js), fitted so an hour of it pays what
// Smithing, Crafting and Fletching do (tools/balance/productionxp.mjs).
// Kept free of items.js: items.js reads enchantItems() from here.

import { aOrAn } from '../core/utils.js';
import { TICK_MS } from '../config.js';
import { EMPYREAN_LEVEL } from './tooltiers.js';
import { alignResourceXp, resourceLevel, spaceResources } from './resourcelevels.js';

export const ESSENCE = 'rune_essence';
export const SHARD = 'arcane_shard';

// Authored positions are translated onto either layout. Keep the starter
// deposit on the MacRitchie side of the path out of Kampong Glam.
export const ESSENCE_DEPOSITS = [
  { id: 'macritchie_essence', name: 'MacRitchie Essence Outcrop', stop: 'macritchie', sites: [[43, 56], [40, 57]] },
  { id: 'buloh_essence', name: 'Sungei Buloh Essence Bank', stop: 'sungei_buloh', sites: [[51, 151], [53, 154]] },
  { id: 'ubin_essence', name: 'Ubin Essence Outcrop', stop: 'pulau_ubin', sites: [[190, 47]] },
  { id: 'marina_essence', name: 'Marina Bay Essence Beds', stop: 'marina_bay', sites: [[195, 129], [201, 130]] },
  { id: 'punggol_essence', name: 'Punggol Essence Bank', stop: 'punggol', sites: [[435, 39], [440, 41]] },
  { id: 'kranji_essence', name: 'Kranji Essence Outcrop', stop: 'kranji', sites: [[444, 120], [450, 121]] },
  { id: 'temasek_essence', name: 'Temasek Essence Beds', stop: 'temasek', sites: [[262, 307], [266, 307]] },
];

// ---------------- Glyph kinds ----------------
// `side`: offence glyphs go on weapons and jewellery (the blow), defence glyphs
// on armour (the guard). `rune`: the element's rune that goes into each glyph.
// No real-world religious symbols anywhere: the marks are stars, flames,
// snowflakes, sparks, leaves, shields, drops, waves and feathers.
export const GLYPH_KINDS = {
  ember: { name: 'Ember', side: 'offence', rune: 'fire_rune', color: '#ff8a3d', hi: '#ffd08a',
    what: 'Your blows now and then set the foe alight: later hits trigger its burn for 3 seconds.' },
  frost: { name: 'Frost', side: 'offence', rune: 'water_rune', color: '#7fd4ff', hi: '#dff6ff',
    what: 'Your blows now and then chill the foe: it moves and strikes slower and softer, and takes extra damage while chilled.' },
  storm: { name: 'Storm', side: 'offence', rune: 'air_rune', color: '#f5d34a', hi: '#fff6c0',
    what: 'Your blows now and then call a spark that strikes the foe again and arcs to one more nearby.' },
  ward: { name: 'Ward', side: 'defence', rune: 'earth_rune', color: '#8fb0ff', hi: '#e0e8ff',
    what: 'Every blow you take is softened.' },
  thorns: { name: 'Thorns', side: 'defence', rune: 'chaos_rune', color: '#c07ae0', hi: '#f0d4ff',
    what: 'Attackers take back a share of each blow they land on you.' },
  renewal: { name: 'Renewal', side: 'defence', rune: 'nature_rune', color: '#6fd08a', hi: '#d4ffd8',
    what: 'While you fight, your life slowly mends on its own.' },
  // The second circle of kinds (the owner: "increase the number of special rune
  // enchantment glyphs"). Each leans on something the fight already has: crit
  // chance, armour pierce, attack speed, lifesteal, Faith and Agility's pace.
  // Mind, death and blood runes were free, so those kinds take one rune; the
  // rest are woven from two (`rune2`, half the runes of each), so no two kinds
  // share a recipe.
  leech: { name: 'Leech', side: 'offence', rune: 'blood_rune', color: '#e2485e', hi: '#ffd3da',
    what: 'Your blows drink a little of the life they take and mend yours with it.' },
  precision: { name: 'Precision', side: 'offence', rune: 'mind_rune', color: '#e05cb4', hi: '#ffd6ef',
    what: 'Your blows find the weak spot more often: a higher chance of a critical hit.' },
  sunder: { name: 'Sunder', side: 'offence', rune: 'death_rune', color: '#c08a62', hi: '#f4e0cf',
    what: 'Your blows slip past a share of the foe\'s armour, and hit harder still when it has none to spare.' },
  gale: { name: 'Gale', side: 'offence', rune: 'air_rune', rune2: 'water_rune', color: '#7fb4d8', hi: '#e2f1fa',
    what: 'A following wind: you attack and cast a little faster.' },
  bulwark: { name: 'Bulwark', side: 'defence', rune: 'earth_rune', rune2: 'fire_rune', color: '#6f68dc', hi: '#dddaff',
    what: 'Blows from bosses and champions are softened a good deal (it does nothing against ordinary monsters).' },
  tide: { name: 'Tide', side: 'defence', rune: 'water_rune', rune2: 'nature_rune', color: '#34bfae', hi: '#cff7f0',
    what: 'While you fight, your Faith slowly fills on its own, so your Faith Burst comes round sooner.' },
  swiftfoot: { name: 'Swiftfoot', side: 'defence', rune: 'air_rune', rune2: 'earth_rune', color: '#8bcf3e', hi: '#e6ffc8',
    what: 'You walk and run faster everywhere, as Agility makes you.' },
  // ...and four more that go off by chance, as Ember, Frost and Storm do (the
  // owner: "more chance to proc type of effects"), each with its own mark on the foe.
  venom: { name: 'Venom', side: 'offence', rune: 'nature_rune', rune2: 'death_rune', color: '#a8b82a', hi: '#f0f5c0', proc: true,
    what: 'Your blows now and then poison the foe: later hits trigger the poison for 6 seconds.' },
  echo: { name: 'Echo', side: 'offence', rune: 'air_rune', rune2: 'mind_rune', color: '#9d8ee0', hi: '#e8e2ff', proc: true,
    what: 'Your blows now and then ring out again: a free second strike for part of the blow.' },
  riposte: { name: 'Riposte', side: 'defence', rune: 'chaos_rune', rune2: 'mind_rune', color: '#e09a2a', hi: '#ffe6bf', proc: true,
    what: 'Now and then, as a foe strikes you, you strike straight back for a share of its blow.' },
  quake: { name: 'Quake', side: 'defence', rune: 'earth_rune', rune2: 'chaos_rune', color: '#a8904a', hi: '#efe4c4', proc: true,
    what: 'Now and then, as a foe strikes you, the ground shakes: foes beside you are jolted and stunned (bosses are only jolted).' },
};
export const GLYPH_KIND_IDS = Object.keys(GLYPH_KINDS);
/** The runes `n` runes' worth of a kind takes: [[rune, n]], or half of each of its two. */
export const kindRunes = (kind, n) => {
  const K = GLYPH_KINDS[kind];
  return K.rune2 ? [[K.rune, Math.ceil(n / 2)], [K.rune2, Math.ceil(n / 2)]] : [[K.rune, n]];
};
/** A side's kinds by name, for messages: "Ember, Frost, Storm, ... or Gale". */
export function sideNames(side, last = 'or') {
  const n = GLYPH_KIND_IDS.filter((k) => GLYPH_KINDS[k].side === side).map((k) => GLYPH_KINDS[k].name);
  return `${n.slice(0, -1).join(', ')} ${last} ${n.at(-1)}`;
}

// ---------------- Glyph tiers ----------------
// Each tier a step up in `power` (what one glyph adds to its kind, see GLYPH_FX)
// and in what it takes: more essence and runes, and from tier II a crystal from
// Mining at about the same level (quartz, a sapphire, obsidian, jade, a
// celestial crystal).
export const GLYPH_TIERS = spaceResources([
  { t: 1, n: 'I', level: 10, essence: 4, runes: 4, crystal: null, xp: 120, power: 1 },
  { t: 2, n: 'II', level: 36, essence: 6, runes: 8, crystal: ['quartz', 2], xp: 276, power: 1.7 },
  { t: 3, n: 'III', level: 55, essence: 8, runes: 12, crystal: ['sapphire', 1], xp: 510, power: 2.5 },
  { t: 4, n: 'IV', level: 100, essence: 10, runes: 16, crystal: ['obsidian_shard', 1], xp: 990, power: 3.4 },
  { t: 5, n: 'V', level: 160, essence: 12, runes: 20, crystal: ['raw_jade', 1], xp: 1680, power: 4.4 },
  { t: 6, n: 'VI', level: 250, essence: 15, runes: 25, crystal: ['celestial_crystal', 1], xp: 2700, power: 5.5 },
  { t: 7, n: 'VII', level: EMPYREAN_LEVEL, essence: 20, runes: 32, crystal: ['empyrean_ore', 1],
    materials: [['empyrean_nacre', 2], ['dawn_silk_paper', 1]], xp: 4350, power: 6.8 },
]);
export const MAX_TIER = GLYPH_TIERS.length;
export const glyphId = (kind, t) => `${kind}_glyph_${t}`;
/** { kind, t } for a glyph item id, or null. */
export function parseGlyph(id) {
  const m = /^([a-z]+)_glyph_(\d)$/.exec(id || '');
  return m && GLYPH_KINDS[m[1]] && GLYPH_TIERS[m[2] - 1] ? { kind: m[1], t: +m[2] } : null;
}

// ---------------- Empowering, lifting out, transmuting ----------------
// A bound glyph can be empowered three times with arcane shards, each step 12%
// more of its power. Lifting a glyph out whole costs shards (its tier); shattering
// it is free but the glyph is lost. Transmuting turns it into another kind on the
// same side, keeping its tier and empowerment, for shards and essence.
export const MAX_EMPOWER = 3;
export const EMPOWER_STEP = 0.12;
export const empowerCost = (t, e) => (e + 1) * t;             // shards for the next step (+1, +2, +3)
export const liftCost = (t) => t;                               // shards to lift a glyph out whole
export const transmuteCost = (t) => ({ shards: t, essence: 5 * t });
export const glyphPower = (t, e = 0) => (GLYPH_TIERS[t - 1]?.power || 0) * (1 + EMPOWER_STEP * e);

// ---------------- Sockets ----------------
// Which gear takes which side's glyphs, and how many: every piece one socket,
// and weapons unlock a second as Enchanting rises. A dual wielder's off-hand weapon is
// a weapon (offence); a shield, quiver or tome is armour (defence).
export const OFFENCE_SLOTS = new Set(['weapon', 'ring', 'amulet', 'hands']);
export const DEFENCE_SLOTS = new Set(['head', 'body', 'legs', 'shield', 'feet', 'cape']);
export const SECOND_SOCKET_LEVEL = resourceLevel(60);

// ---------------- What a kind's power does ----------------
// A kind's power is the sum of its glyphs' (and an active charm's), up to
// POWER_CAP: about three tier VI glyphs. Past it more glyphs of the kind add
// nothing, so the best mix is a mix. Measured with and without at levels 30, 99,
// 200 and 500 by tools/balance/enchanting.mjs (and guarded by tests/enchanting.test.mjs):
// a full set of tier-appropriate glyphs is a clear, bounded gain beside the other
// upgrades, and bosses still take a real fight.
export const POWER_CAP = 16;
export const GLYPH_FX = {
  // A blow sets a burn `chance` of the time, worth `share` x power of the blow,
  // divided by `secs` per later hit (at most `stacks` burns at once).
  ember: { chance: 0.2, share: 0.05, secs: 3, stacks: 4 },
  // A blow chills `chance` (+ `chancePer` x power) of the time for `ticks`
  // (+ power / 3) ticks; a blow on a chilled foe deals `brittle` x power more.
  frost: { chance: 0.12, chancePer: 0.01, chanceMax: 0.3, ticks: 2, brittle: 0.008 },
  // A blow calls a spark `chance` of the time: `share` x power of the blow on
  // the foe, and the same on one other foe within `tiles`.
  storm: { chance: 0.12, share: 0.08, tiles: 3 },
  // Every blow you take is cut by `per` x power (so at most 24%).
  ward: { per: 0.015 },
  // An attacker takes back `per` x power of each blow it lands (at most 48%).
  thorns: { per: 0.03 },
  // In a fight, `per` x power of your life mends every tick (0.6 s).
  renewal: { per: 0.0004 },
  // The second circle, each `per` x power added to a stat the fight already has
  // (enchanting.js glyphMod). At the cap each is worth about what Ember, Frost
  // or Storm is in a long fight (tools/balance/enchanting.mjs, guarded by the tests).
  // Lifesteal: heals `per` x power of the damage your blows deal (at most 5.6%,
  // the fraction carried so quick weapons don't round every sliver up).
  leech: { per: 0.0035 },
  // Crit chance: + `per` x power (at most +9.6%), for every style and both hands.
  precision: { per: 0.006 },
  // Armour pierce: + `per` x power points (at most 9.6), as gear's Armour pierce.
  sunder: { per: 0.6 },
  // Attack and cast speed: + `per` x power % (at most 12.8%), as a class buff's haste.
  gale: { per: 0.8 },
  // Blows from a boss or champion are cut by `per` x power (at most 32%).
  bulwark: { per: 0.02 },
  // In a fight, `per` x power of the Faith bar fills every tick (as Renewal mends life).
  tide: { per: 0.0004 },
  // Movement speed: + `per` x power % (at most 24%), added to Agility's.
  swiftfoot: { per: 1.5 },
  // The chance kinds (procChance): `chance` + `chancePer` x power, at most `chanceMax`.
  // A blow poisons: `share` x power of the blow divided by `secs` per later hit (at most `stacks` doses).
  venom: { chance: 0.12, chancePer: 0.008, chanceMax: 0.25, share: 0.035, secs: 6, stacks: 6 },
  // A blow strikes again for `share` of itself.
  echo: { chance: 0.05, chancePer: 0.007, chanceMax: 0.17, share: 0.6 },
  // A blow on you is struck back for `share` + `sharePer` x power of it.
  riposte: { chance: 0.08, chancePer: 0.01, chanceMax: 0.24, share: 0.3, sharePer: 0.05 },
  // A blow on you shakes the ground: every foe within `tiles` takes `share` x power
  // of the blow and (not a boss) is stunned for `ticks` + power / 5 ticks.
  quake: { chance: 0.04, chancePer: 0.004, chanceMax: 0.11, share: 0.04, tiles: 1, ticks: 1 },
};
/** A chance kind's chance to go off at `power` (Ember and Storm's never change with it). */
export const procChance = (kind, power) => {
  const F = GLYPH_FX[kind];
  return Math.min(F.chanceMax ?? 1, F.chance + (F.chancePer || 0) * Math.min(POWER_CAP, power));
};
// The chance kinds on a side share a budget: if their chances add up past it,
// each is scaled down to fit, so a full set of them still can't go off every
// blow (enchanting.js Enchanting.power). Ember, Frost and Storm at their best
// come to 0.62, under it, so they are as they were.
export const PROC_KINDS = { offence: ['ember', 'frost', 'storm', 'venom', 'echo'], defence: ['riposte', 'quake'] };
export const PROC_BUDGET = { offence: 0.75, defence: 0.3 };

// ---------------- Charms ----------------
// One-use: snapping one gives a glyph's power (of the grade's tier) to its kind
// for `ms`. One charm at a time; a new one takes the old one's place.
export const CHARM_MS = 10 * 60000;
export const CHARM_GRADES = spaceResources([
  { id: 'lesser', name: 'Lesser', level: 25, tier: 2, essence: 2, runes: 3, relic: 'pottery_shard', xp: 72 },
  { id: 'greater', name: 'Greater', level: 100, tier: 4, essence: 4, runes: 6, relic: 'bronze_fragment', xp: 360 },
  { id: 'grand', name: 'Grand', level: 200, tier: 6, essence: 6, runes: 10, relic: 'star_glass', xp: 990 },
  { id: 'empyrean', name: 'Empyrean', level: EMPYREAN_LEVEL, tier: 7, essence: 8, runes: 14, relic: 'prism_glass',
    materials: [['simurgh_pinions', 1]], xp: 1720 },
]);
export const charmId = (kind, grade) => `${kind}_charm_${grade}`;
/** { kind, grade } for a charm item id, or null. */
export function parseCharm(id) {
  const m = /^([a-z]+)_charm_([a-z]+)$/.exec(id || '');
  const g = m && CHARM_GRADES.find((x) => x.id === m[2]);
  return m && GLYPH_KINDS[m[1]] && g ? { kind: m[1], grade: g } : null;
}

// ---------------- Runes ----------------
// The runes Magic casts with: the plain four and mind runes four to an
// essence, the rarer ones two from two essence and a little something mined.
export const RUNES = spaceResources([
  { result: 'air_rune', qty: 4, inputs: [[ESSENCE, 1]], level: 1, xp: 15 },
  { result: 'mind_rune', qty: 4, inputs: [[ESSENCE, 1]], level: 2, xp: 16.5 },
  { result: 'water_rune', qty: 4, inputs: [[ESSENCE, 1]], level: 5, xp: 18 },
  { result: 'earth_rune', qty: 4, inputs: [[ESSENCE, 1]], level: 9, xp: 19.5 },
  { result: 'fire_rune', qty: 4, inputs: [[ESSENCE, 1]], level: 14, xp: 21 },
  { result: 'chaos_rune', qty: 2, inputs: [[ESSENCE, 2], ['limestone', 1]], level: 20, xp: 48 },
  { result: 'nature_rune', qty: 2, inputs: [[ESSENCE, 2], ['laterite', 1]], level: 27, xp: 60 },
  { result: 'death_rune', qty: 2, inputs: [[ESSENCE, 2], ['quartz', 1]], level: 40, xp: 78 },
  { result: 'blood_rune', qty: 2, inputs: [[ESSENCE, 2], ['silver_ore', 1]], level: 50, xp: 96 },
]);

/** Every Enchanting recipe in the shared shape, runes first, then glyphs, then charms.
 *  Glyphs and charms are only made by choice (`choice`): "Enchant all here" turns
 *  your essence into runes, and never spends your runes or relics on a kind you
 *  didn't pick. */
export function enchantRecipes() {
  const out = RUNES.map((r) => ({ ...r, group: 'runes' }));
  for (const T of GLYPH_TIERS) for (const kind of GLYPH_KIND_IDS) {
    const inputs = [[ESSENCE, T.essence], ...kindRunes(kind, T.runes)];
    if (T.crystal) inputs.push(T.crystal);
    if (T.materials) inputs.push(...T.materials);
    out.push({ result: glyphId(kind, T.t), qty: 1, inputs, level: T.level, xp: T.xp, group: 'glyphs', choice: true });
  }
  for (const G of CHARM_GRADES) for (const kind of GLYPH_KIND_IDS) {
    out.push({ result: charmId(kind, G.id), qty: 1, inputs: [[ESSENCE, G.essence], ...kindRunes(kind, G.runes), [G.relic, 1], ...(G.materials || [])],
      level: G.level, xp: G.xp, group: 'charms', choice: true });
  }
  return alignResourceXp(out);
}
export const ENCHANT_RECIPES = enchantRecipes();

/** What this power does. Active effects pass the proc chance after sharing the budget. */
export function fxText(kind, power, chance) {
  const P = Math.min(POWER_CAP, power), F = GLYPH_FX[kind];
  // Keep enough precision to distinguish small empowerment steps.
  const pc = v => `${Math.round(v * 10000) / 100}%`;
  const proc = F?.chance == null ? '' : `${Math.round((chance ?? procChance(kind, P)) * 1000) / 10}%`;
  const regen = () => pc(F.per * P * 1000 / TICK_MS);
  switch (kind) {
    case 'ember':
    case 'venom': return `${proc} chance to ${kind === 'ember' ? 'burn' : 'poison'} for ${F.secs}s. Each later hit adds ${pc(F.share * P / F.secs)} of the first hit`;
    case 'frost': return `${proc} chance to chill for ${(F.ticks + Math.round(P / 3)) * TICK_MS / 1000}s. Chilled foes slow down, hit softer and take +${pc(F.brittle * P)} damage`;
    case 'storm': return `${proc} chance to deal ${pc(F.share * P)} of the hit again and arc to a nearby foe`;
    case 'ward': return `${pc(F.per * P)} less damage taken`;
    case 'thorns': return `${pc(F.per * P)} of each blow struck back`;
    case 'renewal': return `Restore ${regen()} of max HP per second in combat`;
    case 'leech': return `${pc(F.per * P)} of the damage you deal heals you`;
    case 'precision': return `+${pc(F.per * P)} critical hit chance`;
    case 'sunder': return `+${Math.round(F.per * P * 100) / 100}% armour pierce`;
    case 'gale': return `${pc(F.per * P / 100)} faster attacks and casts`;
    case 'bulwark': return `${pc(F.per * P)} less damage from bosses and champions`;
    case 'tide': return `Restore ${regen()} of your Faith per second in combat`;
    case 'swiftfoot': return `${pc(F.per * P / 100)} faster walking and running`;
    case 'echo': return `${proc} chance to strike again for ${pc(F.share)} of the hit`;
    case 'riposte': return `${proc} chance to return ${pc(F.share + F.sharePer * P)} of an incoming hit`;
    case 'quake': return `${proc} chance when hit to deal ${pc(F.share * P)} of the hit to adjacent foes and stun non-bosses for ${(F.ticks + Math.floor(P / 5)) * 2 * TICK_MS / 1000}s`;
    default: return '';
  }
}

/** One item's own effect, before other sockets or a charm join it. Bound
 *  glyphs carry empowerment, while loose items and charms use their base tier. */
export function glyphDetails(id) {
  const bound = typeof id === 'object' && id?.k ? id : null;
  const glyph = bound || parseGlyph(id);
  const charm = glyph ? null : parseCharm(id);
  const kind = bound?.k ?? glyph?.kind ?? charm?.kind;
  const tier = glyph?.t ?? charm?.grade.tier;
  const T = GLYPH_TIERS[tier - 1], K = GLYPH_KINDS[kind];
  if (!K || !T) return null;
  return { kind, side: K.side, tier, level: charm ? charm.grade.level : T.level, charm: !!charm,
    effect: fxText(kind, glyphPower(tier, bound?.e)) };
}

/** The items Enchanting adds, as items.js wants them. Until their stickers
 *  arrive they draw as vectors (icons.js: a glyph stone, a charm, essence). */
export function enchantItems() {
  const out = {
    [ESSENCE]: { name: 'Rune essence', icon: '💠', value: 2, stackable: true, tags: ['essence'],
      examine: 'A pale violet crystal that hums when you hold it near a rune. (Mining 1)' },
    [SHARD]: { name: 'Arcane shard', icon: '✨', value: 400, stackable: true, tags: ['upgrade'],
      examine: 'A splinter of a great foe\'s power, still humming. Enchanters use it to empower, lift out or transmute glyphs.' },
  };
  for (const T of GLYPH_TIERS) for (const [kind, K] of Object.entries(GLYPH_KINDS)) {
    const crystal = T.crystal ? 600 * T.t * T.t : 0;
    out[glyphId(kind, T.t)] = { name: `${K.name} glyph ${T.n}`, icon: '🔷', value: 40 * T.t + crystal, stackable: true, tags: ['glyph'],
      glyph: { kind, t: T.t },
      examine: `A tier ${T.n} ${K.name.toLowerCase()} glyph. Bind it onto ${K.side === 'offence' ? 'a weapon, ring, amulet or gloves' : 'armour, a shield, boots or a cape'} at an enchanting table. ${fxText(kind, T.power)}. (Enchanting ${T.level})` };
  }
  for (const G of CHARM_GRADES) for (const [kind, K] of Object.entries(GLYPH_KINDS)) {
    const T = GLYPH_TIERS[G.tier - 1];
    out[charmId(kind, G.id)] = { name: `${G.name} ${K.name.toLowerCase()} charm`, icon: '💫', value: 60 * G.tier * G.tier, stackable: true, tags: ['charm'],
      charm: { kind, grade: G.id, tier: G.tier },
      examine: `Snap it for ${aOrAn(K.name.toLowerCase())} glyph's power (tier ${T.n}) for ${CHARM_MS / 60000} minutes: ${fxText(kind, T.power)}. One charm at a time. (Enchanting ${G.level})` };
  }
  return out;
}
