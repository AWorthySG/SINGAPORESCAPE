// Enchanting: the tables (src/game/enchanting.js has the rules, src/ui/enchantui.js
// the windows). The owner's brief: "allow players to create something special
// that would enhance their equipment and aid them in combat."
//
//   Rune essence  mined (Mining 1) from the essence crystals beside each
//                 enchanting circle. It never runs dry, like a dig site.
//   Runes         essence worked at an enchanting table into the runes Magic
//                 casts with (until now Magic users could only buy them).
//   Glyphs        essence, runes of the glyph's element and, from tier II, a
//                 crystal from Mining. A glyph is BOUND onto a piece of gear at
//                 the table and stays on it: every copy of that item carries it
//                 (as refine stars and enchant lines do). Six kinds, six tiers.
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

export const ESSENCE = 'rune_essence';
export const SHARD = 'arcane_shard';

// ---------------- Glyph kinds ----------------
// `side`: offence glyphs go on weapons and jewellery (the blow), defence glyphs
// on armour (the guard). `rune`: the element's rune that goes into each glyph.
// No real-world religious symbols anywhere: the marks are stars, flames,
// snowflakes, sparks, leaves and shields.
export const GLYPH_KINDS = {
  ember: { name: 'Ember', side: 'offence', rune: 'fire_rune', color: '#ff8a3d', hi: '#ffd08a',
    what: 'Your blows now and then set the foe alight: a burn for a share of the blow over 3 seconds.' },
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
};
export const GLYPH_KIND_IDS = Object.keys(GLYPH_KINDS);

// ---------------- Glyph tiers ----------------
// Each tier a step up in `power` (what one glyph adds to its kind, see GLYPH_FX)
// and in what it takes: more essence and runes, and from tier II a crystal from
// Mining at about the same level (quartz, a sapphire, obsidian, jade, a
// celestial crystal).
export const GLYPH_TIERS = [
  { t: 1, n: 'I', level: 10, essence: 4, runes: 4, crystal: null, xp: 120, power: 1 },
  { t: 2, n: 'II', level: 36, essence: 6, runes: 8, crystal: ['quartz', 2], xp: 276, power: 1.7 },
  { t: 3, n: 'III', level: 55, essence: 8, runes: 12, crystal: ['sapphire', 1], xp: 510, power: 2.5 },
  { t: 4, n: 'IV', level: 100, essence: 10, runes: 16, crystal: ['obsidian_shard', 1], xp: 990, power: 3.4 },
  { t: 5, n: 'V', level: 160, essence: 12, runes: 20, crystal: ['raw_jade', 1], xp: 1680, power: 4.4 },
  { t: 6, n: 'VI', level: 250, essence: 15, runes: 25, crystal: ['celestial_crystal', 1], xp: 2700, power: 5.5 },
];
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
// and a weapon a second from Enchanting 60. A dual wielder's off-hand weapon is
// a weapon (offence); a shield, quiver or tome is armour (defence).
export const OFFENCE_SLOTS = new Set(['weapon', 'ring', 'amulet', 'hands']);
export const DEFENCE_SLOTS = new Set(['head', 'body', 'legs', 'shield', 'feet', 'cape']);
export const SECOND_SOCKET_LEVEL = 60;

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
  // spread over `secs` seconds (at most `stacks` burns at once).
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
};

// ---------------- Charms ----------------
// One-use: snapping one gives a glyph's power (of the grade's tier) to its kind
// for `ms`. One charm at a time; a new one takes the old one's place.
export const CHARM_MS = 10 * 60000;
export const CHARM_GRADES = [
  { id: 'lesser', name: 'Lesser', level: 25, tier: 2, essence: 2, runes: 3, relic: 'pottery_shard', xp: 72 },
  { id: 'greater', name: 'Greater', level: 100, tier: 4, essence: 4, runes: 6, relic: 'bronze_fragment', xp: 360 },
  { id: 'grand', name: 'Grand', level: 200, tier: 6, essence: 6, runes: 10, relic: 'star_glass', xp: 990 },
];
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
export const RUNES = [
  { result: 'air_rune', qty: 4, inputs: [[ESSENCE, 1]], level: 1, xp: 15 },
  { result: 'mind_rune', qty: 4, inputs: [[ESSENCE, 1]], level: 2, xp: 16.5 },
  { result: 'water_rune', qty: 4, inputs: [[ESSENCE, 1]], level: 5, xp: 18 },
  { result: 'earth_rune', qty: 4, inputs: [[ESSENCE, 1]], level: 9, xp: 19.5 },
  { result: 'fire_rune', qty: 4, inputs: [[ESSENCE, 1]], level: 14, xp: 21 },
  { result: 'chaos_rune', qty: 2, inputs: [[ESSENCE, 2], ['limestone', 1]], level: 20, xp: 48 },
  { result: 'nature_rune', qty: 2, inputs: [[ESSENCE, 2], ['laterite', 1]], level: 27, xp: 60 },
  { result: 'death_rune', qty: 2, inputs: [[ESSENCE, 2], ['quartz', 1]], level: 40, xp: 78 },
  { result: 'blood_rune', qty: 2, inputs: [[ESSENCE, 2], ['silver_ore', 1]], level: 50, xp: 96 },
];

/** Every Enchanting recipe in the shared shape, runes first, then glyphs, then charms.
 *  Glyphs and charms are only made by choice (`choice`): "Enchant all here" turns
 *  your essence into runes, and never spends your runes or relics on a kind you
 *  didn't pick. */
export function enchantRecipes() {
  const out = RUNES.map((r) => ({ ...r, group: 'runes' }));
  for (const T of GLYPH_TIERS) for (const kind of GLYPH_KIND_IDS) {
    const inputs = [[ESSENCE, T.essence], [GLYPH_KINDS[kind].rune, T.runes]];
    if (T.crystal) inputs.push(T.crystal);
    out.push({ result: glyphId(kind, T.t), qty: 1, inputs, level: T.level, xp: T.xp, group: 'glyphs', choice: true });
  }
  for (const G of CHARM_GRADES) for (const kind of GLYPH_KIND_IDS) {
    out.push({ result: charmId(kind, G.id), qty: 1, inputs: [[ESSENCE, G.essence], [GLYPH_KINDS[kind].rune, G.runes], [G.relic, 1]],
      level: G.level, xp: G.xp, group: 'charms', choice: true });
  }
  return out;
}
export const ENCHANT_RECIPES = enchantRecipes();

/** Plain words for what `power` of a kind does, e.g. "20% of blows burn for 18% of the blow". */
export function fxText(kind, power) {
  const P = Math.min(POWER_CAP, power), F = GLYPH_FX[kind], pc = (v) => `${Math.round(v * 1000) / 10}%`;
  switch (kind) {
    case 'ember': return `${pc(F.chance)} of blows burn for ${pc(F.share * P)} of the blow`;
    case 'frost': return `${pc(Math.min(F.chanceMax, F.chance + F.chancePer * P))} of blows chill; +${pc(F.brittle * P)} damage to chilled foes`;
    case 'storm': return `${pc(F.chance)} of blows spark for ${pc(F.share * P)} of the blow, and arc to another foe`;
    case 'ward': return `${pc(F.per * P)} less damage taken`;
    case 'thorns': return `${pc(F.per * P)} of each blow struck back`;
    case 'renewal': return `${pc(F.per * P * 1000 / 600)} of your life a second in a fight`;
    default: return '';
  }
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
