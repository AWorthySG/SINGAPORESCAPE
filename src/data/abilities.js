import { NEIGHBOURHOOD_PROFESSIONS, neighbourhoodTechniqueId } from './neighbourhoodProfessions.js';
import { CLASSIC_TECHNIQUES } from './classicTechniques.js';
import { PROFESSION_TECHNIQUES } from './professionTechniques.js';
import { NEIGHBOURHOOD_TECHNIQUES } from './neighbourhoodTechniques.js';
import { ACTIVE_SKILL_DAMAGE_MULT } from '../config.js';
// Active combat abilities, each with a cooldown in game ticks. (Adrenaline,
// which once paid for them, was taken out in December 2026: skills are free
// apart from a Merchant's coins and a Zealot's life. `cost` is kept as the
// skill's tier weight, which sets a Merchant's coin price.)
//
// kind:
//   'attack' — armed like a special; the modifiers apply to your next hit
//              (dmgMul scales damage, hits>1 strikes repeatedly, guaranteed rolls high,
//               never in the low half of the damage roll).
//   'guard'  — applied immediately; halves incoming damage for guardTicks (the
//              counter to a monster's telegraphed heavy blow).
//   'heal'   — applied immediately; restores healFrac of max life.
//   'buff'   — applied immediately; `buff` boosts you for `ticks` ticks:
//              dmg (+share of damage), haste (+% attack speed), crit (+chance),
//              lifesteal (share healed), reduce (share of damage taken off), dodge.
// `unlock` is the combat level the ability becomes usable (abilities ramp in as
// the player grows; the ultimate is gated behind a high level).
// `mode` ties an attack ability to the equipped weapon's combat style
// ('melee' | 'ranged' | 'magic' | 'dance'); the action bar shows only the set for the
// weapon in hand, so each hotkey slot (Z / X / B) swaps with your weapon.
// `instant` fires straight away at your current target instead of waiting for
// the next swing (never on a free basic skill, which would be a free extra attack).
// ---- Adrenaline (gone since December 2026; kept for the tier weights) ----
// Abilities come in three tiers. Basic skills (Z, plus the class's C) cost
// nothing and BUILD adrenaline (`build`); threshold skills (X) spend 50; the
// ultimate (B) spends 100. Landing any hit gives ADREN_PER_HIT and taking one
// ADREN_PER_HURT, and each class builds extra its own way (CLASS_ADRENALINE).
export const ADREN_PER_HIT = 5;
export const ADREN_PER_HURT = 3;
export const THRESHOLD_COST = 50;
export const ULTIMATE_COST = 100;
// How each class builds adrenaline on top of the basics:
//   hit   extra per hit landed       crit  extra per critical hit
//   hurt  extra per hit taken        kill  extra per monster killed
//   lowHp extra per hit landed while below half life (the Berserker's rage)
export const CLASS_ADRENALINE = {
  rogue: { crit: 6 }, swordsman: { hit: 1, hurt: 4 }, corsair: { hit: 2 }, paladin: { hurt: 5 },
  knight: { hurt: 6 }, berserker: { lowHp: 6, kill: 10 }, juggernaut: { hurt: 6 }, gladiator: { hit: 1, kill: 15 },
  lancer: { hit: 1, hurt: 3 }, brawler: { crit: 5 }, samurai: { crit: 6 }, halberdier: { hit: 1, hurt: 4 },
  merchant: { hit: 2 }, archer: { hit: 2 }, ranger: { hit: 1, crit: 5 }, pistoler: { hit: 2 }, sniper: { hit: 8 },
  ninja: { hit: 1, crit: 4 }, wizard: { hit: 3 }, sorcerer: { hit: 2, kill: 8 }, dancer: { hit: 2 },
  monk: { hit: 2 }, priest: { hit: 2, hurt: 3 }, zealot: { hurt: 4, lowHp: 5 },
  hawker: { hit: 2 }, fisher: { hit: 2 }, tailor: { hit: 2 },
  delivery_rider: { hit: 2 }, tuition_teacher: { hit: 2 }, civil_servant: { hit: 1, hurt: 4 },
  policeman: { hit: 1, hurt: 3 }, ns_regular: { hit: 2 }, unemployed: { hit: 2 },
  firefighter: { hit: 2 }, staff_nurse: { hit: 2 }, estate_technician: { hit: 1, hurt: 3 },
  bus_captain: { hit: 1, hurt: 3 }, barber: { hit: 2 }, florist: { hit: 2 }, wildlife_rescuer: { hit: 2 },
  social_influencer: { hit: 2 }, financial_advisor: { hit: 2 },
  property_agent: { hit: 2 }, middle_manager: { hit: 2 },
  startup_founder: { hit: 2 }, personal_trainer: { hit: 1, hurt: 3 },
};

// Active combat abilities (see above). Each has a cooldown in game ticks.
//
// kind:
//   'attack' — armed like a special; the modifiers apply to your next hit
//              (dmgMul scales damage, hits>1 strikes repeatedly, guaranteed rolls high,
//               never in the low half of the damage roll).
//   'guard'  — applied immediately; halves incoming damage for guardTicks (the
//              counter to a monster's telegraphed heavy blow).
//   'heal'   — applied immediately; restores healFrac of max life.
//   'buff'   — applied immediately; `buff` boosts you for `ticks` ticks:
//              dmg (+share of damage), haste (+% attack speed), crit (+chance),
//              lifesteal (share healed), reduce (share of damage taken off), dodge.
// `build` was the adrenaline a basic skill gave (no longer used).
// `execute` adds that share of damage against a foe under EXECUTE_BELOW life.
// `unlock` is the combat level the ability becomes usable (abilities ramp in as
// the player grows; the ultimate is gated behind a high level).
// `mode` ties an attack ability to the equipped weapon's combat style
// ('melee' | 'ranged' | 'magic' | 'dance'); the action bar shows only the set for the
// weapon in hand, so each hotkey slot (Z / X / C / B) swaps with your weapon.
// `instant` fires straight away at your current target instead of waiting for
// the next swing (never on a free basic skill, which would be a free extra attack).
export const EXECUTE_BELOW = 0.35;
// Offensive riders (the skills rework): every skill now carries some damage.
//   strike  on a buff, guard or heal: a blow with these attack modifiers. A
//           threshold skill (X) lands it at once on the foe you're fighting; a
//           free skill (C) rides on your next hit instead (never a free extra attack).
//   bleed   the first blow that lands opens a wound that bleeds this share of
//           that blow on later hits for 4s (WOUNDS.bleed in game.js).
//   sunder  breaks the foe's armour: it takes `sunder` more damage from you for
//           SUNDER_TICKS ticks.
//   thorns  (in a buff) and counter (on a guard): that share of each blow struck
//           at you, before your guard softens it, is dealt straight back.
export const SUNDER_TICKS = 10;
// More fields for the classes that came later (Game.activateAbility and friends):
//   groundAim: an area ultimate aimed at a spot on the ground, not a foe
//     (Game.aimSkillAt); its area is centred on that spot.
//   chi       a Monk's Chi gained when the skill is used (monk.js; 10 makes it overflow)
//   faith     that share of the Faith bar at once (a full bar fires the Faith Burst by itself)
//   bless     (in a buff) every blessing's bonus counts that share more: Strength, Magic,
//             crit, Protect... (Game.prayerMult, prayerCrit, protectFactor)
//   unholy    that much more damage against undead, spirits and demons
//   holyfire  a rider like bleed: the blow sets a holy fire burning that share of it
//             every second for 5s (WOUNDS.holyfire in game.js; it pays Magic XP)
//   healFrac  on a guard or a buff too: restores that share of your life when used
//   lifeCost  paid for the skill: that share of your life as it is now (you
//             always keep 1), and never at or under LIFE_COST_FLOOR of your life (auto
//             battle included, since it only uses what you can pay for)
// The owner asked for the floor to be just 1% (it was 20%): a Zealot can spend
// itself almost to nothing, so Blood and the life-paid skills stay strong deep
// into a fight. Auto battle still never pays at or under it.
export const LIFE_COST_FLOOR = 0.01;
// The Ranger's skills are all damage buffs (see the Ranger's entries below):
// Focused Draw's and Steady Aim's +damage, Camouflage's armour pierce (in %)
// and Deadeye's +damage on top of sure crits.
export const RANGER_BUFF = { draw: 0.17, aim: 0.46, pierce: 21, deadeye: 0.52 };
export const ACTIVE_STRIKE_NOTE = `Hits gain ${Math.round((ACTIVE_SKILL_DAMAGE_MULT - 1) * 100)}% damage after the roll.`;
// Tiers: Z basic attack, X threshold skill, C basic utility, B ultimate.
// The listed modifier is per hit. The combat damage floor applies after it,
// so the full skill beats the best basic roll before crits and passive procs.
// Cooldowns were cut by a quarter to a third in the skills rework (Z 3 -> 2,
// X 20 -> 15, C 25 -> 19, B 30 -> 24 ticks); the ultimate stays gated by a full bar.
const Z = { key: 'Z', cost: 0, build: 12, cd: 2, kind: 'attack', unlock: 1, tier: 'basic' };
const BF = { key: 'X', cost: THRESHOLD_COST, cd: 15, kind: 'buff', unlock: 1, ticks: 15, tier: 'threshold' };
const C = { key: 'C', cost: 0, cd: 19, unlock: 1, tier: 'basic' };
const B = { key: 'B', cost: ULTIMATE_COST, cd: 24, kind: 'attack', unlock: 45, tier: 'ultimate' };
export const ABILITIES = [
  // ---- Melee (swords, scimitars, maces, axes…) ----
  { ...Z, id: 'power_strike', name: 'Power Strike', icon: '💥', mode: 'melee', dmgMul: 1.8, guaranteed: true, desc: 'A heavy blow (~1.8x damage).' },
  { ...BF, id: 'battle_cry', name: 'Battle Cry', icon: '📣', mode: 'melee', buff: { dmg: 0.4 }, strike: { dmgMul: 1.73, guaranteed: true }, desc: 'A rousing cry and a heavy blow (~1.73x) at once: +40% damage for 9s.' },
  // ---- Ranged (bows) ----
  { ...Z, id: 'snapshot', name: 'Snapshot', icon: '🏹', mode: 'ranged', hits: 2, dmgMul: 0.9, desc: 'Your next shot looses two arrows at once (~0.9x each).' },
  { ...BF, id: 'focus', name: 'Focus', icon: '🧘', mode: 'ranged', buff: { haste: 60 }, strike: { dmgMul: 1.73, guaranteed: true }, desc: 'Steady breathing and a heavy shot (~1.73x) at once: +60% attack speed for 9s.' },
  // ---- Magic (staves) ----
  { ...Z, id: 'arcane_surge', name: 'Arcane Surge', icon: '✨', mode: 'magic', dmgMul: 1.8, guaranteed: true, desc: 'Your next spell surges: heavy, ~1.8x damage.' },
  { ...BF, id: 'mana_flow', name: 'Mana Flow', icon: '💠', mode: 'magic', buff: { dmg: 0.4 }, strike: { dmgMul: 1.73, guaranteed: true }, desc: 'Mana surges through you and out in a heavy blast (~1.73x) at once: +40% spell damage for 9s.' },
  // ---- Dance (whips) ----
  { ...Z, id: 'crack', name: 'Chain Crack', icon: '💫', mode: 'dance', cd: 3, dmgMul: 1.56, guaranteed: true, stun: 1, chain: 3, desc: 'A crack (~1.56x) that ricochets through up to 3 more monsters, stunning every one.' },
  { ...BF, id: 'tempo', name: 'Tempo', icon: '🎶', mode: 'dance', buff: { haste: 60, dmg: 0.23 }, rhythm: 5, strike: { dmgMul: 1.61, guaranteed: true }, desc: 'Find the beat with a heavy lash (~1.61x) at once: full Rhythm, +60% attack speed and +23% damage for 9s.' },
  // ---- Shared ----
  { ...C, id: 'brace', name: 'Brace', icon: '🛡️', cd: 6, kind: 'guard', guardTicks: 4, reduce: 0.5, counter: 0.52, desc: 'Halve incoming damage for 4 ticks and strike back 52% of every blow — counter heavy blows.' },
  { id: 'second_wind', name: 'Second Wind', key: 'V', icon: '💚', cost: 0, cd: 60, kind: 'heal', tier: 'basic',
    unlock: 1, healFrac: 0.3, desc: 'Recover 30% of your life in an instant.' },
  // ---- Ultimates ----
  { ...B, id: 'onslaught', name: 'Onslaught', icon: '⚡', mode: 'melee', hits: 4, dmgMul: 1.13, guaranteed: true, bleed: 0.1,
    desc: 'Ultimate: four heavy strikes (~1.13x each) that leave the foe bleeding.' },
  { ...B, id: 'arrow_storm', name: 'Arrow Storm', icon: '🌧️', mode: 'ranged', hits: 5, dmgMul: 1.06, guaranteed: true, instant: true,
    desc: 'Ultimate: rain five heavy arrows (~1.06x each) down on your target at once.' },
  { ...B, id: 'meteor', name: 'Meteor', icon: '☄️', mode: 'magic', dmgMul: 4.25, guaranteed: true, instant: true, stun: 2,
    desc: 'Ultimate: call down a heavy meteor (~4.25x damage) that leaves the foe reeling.' },
  { ...B, id: 'grand_finale', name: 'Grand Finale', icon: '🎭', mode: 'dance', hits: 5, dmgMul: 1.19, guaranteed: true, sweep: true, rhythm: 5,
    desc: 'Ultimate: a five-beat dance (~1.19x each) that lashes everything in reach and leaves you at full Rhythm.' },
];

// ---- Class abilities ----
// Each job class has its own four skills, built from its weapon's character:
// a basic attack (Z), a threshold buff
// (X), a basic utility or defence move (C) and its ultimate (B, an area
// attack). Second Wind (V) stays shared.
// Extra effects on top of the ones above:
//   crit     the hit is always a critical (x2, or x4 on a mega crit)
//   lifesteal share of the damage dealt healed back
//   cleave   multiplies the weapon's cleave share for this hit (melee)
//   stun     ticks the foe reels and can't strike back
//   guard    ticks of halved incoming damage after the hit (like Brace)
//   summon   A-Worthlings called up (Merchant)
// and the offensive riders (strike, bleed, sunder, thorns, counter) above.
// Every ability has its own icon, assets/icons/ability-<id>.webp (an `art` field
// would borrow another ability's icon instead).
const CLASS_ABILITIES = [
  // Rogue: daggers. Finishes off the wounded.
  { ...Z, id: 'backstab', cls: 'rogue', mode: 'melee', name: 'Backstab', icon: '🗡️', dmgMul: 1.56, execute: 1, desc: 'Stab at a weak spot (~1.56x), double damage on a foe under 35% life.' },
  { ...BF, id: 'shadow_step', cls: 'rogue', mode: 'melee', name: 'Shadow Step', icon: '🌑', buff: { crit: 0.3, haste: 50 }, strike: { dmgMul: 1.5, crit: true, execute: 1 }, desc: 'Step out of the shadows with a critical stab (~1.5x, doubled under 35% life), then +30% crit chance and +50% attack speed for 9s.' },
  { ...C, id: 'vanish', cls: 'rogue', mode: 'melee', name: 'Vanish', icon: '💨', kind: 'buff', ticks: 5, buff: { dodge: 0.6 }, strike: { dmgMul: 1.38, crit: true }, desc: 'Vanish from sight: dodge 60% of attacks for 3s, and your next stab is a critical (~1.38x).' },
  { ...B, id: 'assassinate', cls: 'rogue', mode: 'melee', name: 'Assassinate', icon: '☠️', hits: 3, dmgMul: 1.31, guaranteed: true, crit: true, execute: 1, bleed: 0.06, desc: 'Ultimate: three critical stabs (~1.31x each), doubled on a foe under 35% life, that leave it bleeding.' },
  // Swordsman: swords. The all-rounder: builds when struck, counters, parries.
  { ...Z, id: 'riposte', cls: 'swordsman', mode: 'melee', name: 'Riposte', icon: '⚔️', dmgMul: 1.68, guaranteed: true, guard: 2, desc: 'A counter-cut (~1.68x) that leaves you braced for 2 ticks.' },
  { ...BF, id: 'battle_focus', cls: 'swordsman', mode: 'melee', name: 'Battle Focus', icon: '🎯', buff: { dmg: 0.4, reduce: 0.2 }, strike: { dmgMul: 1.73, guaranteed: true }, desc: 'Steady your blade and cut (~1.73x) at once: +40% damage and 20% less damage taken for 9s.' },
  { ...C, id: 'parry', cls: 'swordsman', mode: 'melee', name: 'Parry', icon: '🤺', cd: 9, kind: 'guard', guardTicks: 4, build: 10, counter: 0.69, desc: 'Turn blows aside: halve damage for 4 ticks and cut back 69% of every blow.' },
  { ...B, id: 'heroic_strike', cls: 'swordsman', mode: 'melee', name: 'Heroic Strike', icon: '🦸', dmgMul: 4, guaranteed: true, cleave: 2, desc: 'Ultimate: a heavy hero\'s blow (~4x) that cleaves twice as wide.' },
  // Corsair: dual scimitars. Many quick hits, each building a little.
  { ...Z, id: 'cutlass_flurry', cls: 'corsair', mode: 'melee', name: 'Cutlass Flurry', icon: '🏴‍☠️', build: 8, hits: 3, dmgMul: 0.72, desc: 'Three lightning slashes from both blades (~0.72x each).' },
  { ...BF, id: 'sea_legs', cls: 'corsair', mode: 'melee', name: 'Sea Legs', icon: '🌊', buff: { haste: 80, dodge: 0.15 }, strike: { hits: 2, dmgMul: 0.92, guaranteed: true }, desc: 'Roll in on the waves with a boarding slash (two ~0.92x cuts) at once: +80% attack speed and +15% dodge for 9s.' },
  { ...C, id: 'grog', cls: 'corsair', mode: 'melee', name: 'Swig of Grog', icon: '🍺', cd: 22, kind: 'heal', healFrac: 0.15, strike: { dmgMul: 1.61, guaranteed: true }, desc: 'A swig of grog: restore 15% of your life, and Dutch courage makes your next slash heavy (~1.61x).' },
  { ...B, id: 'broadside', cls: 'corsair', mode: 'melee', name: 'Broadside', icon: '💣', hits: 6, dmgMul: 0.81, guaranteed: true, stun: 1, desc: 'Ultimate: six heavy slashes (~0.81x each), a full broadside that leaves the foe reeling.' },
  // Paladin: maces. Holy sustain: builds when struck, heals as it smites.
  { ...Z, id: 'smite', cls: 'paladin', mode: 'melee', name: 'Smite', icon: '✝️', dmgMul: 1.68, guaranteed: true, lifesteal: 0.2, desc: 'A holy blow (~1.68x) that heals a fifth of the damage.' },
  { ...BF, id: 'holy_aura', cls: 'paladin', mode: 'melee', name: 'Holy Aura', icon: '😇', buff: { lifesteal: 0.15, reduce: 0.25, thorns: 0.44, dmg: 0.12 }, strike: { dmgMul: 1.73, guaranteed: true, lifesteal: 0.2 }, desc: 'A radiant smite (~1.73x) and a holy glow: +12% damage, heal 15% of the damage you deal, take 25% less and burn back 44% of every blow for 9s.' },
  { ...C, id: 'lay_on_hands', cls: 'paladin', mode: 'melee', name: 'Lay on Hands', icon: '🙌', cd: 30, kind: 'heal', healFrac: 0.3, strike: { dmgMul: 1.61, guaranteed: true }, desc: 'Heal yourself for 30% of your life; your next blow is blessed (~1.61x).' },
  { ...B, id: 'divine_hammer', cls: 'paladin', mode: 'melee', name: 'Divine Hammer', icon: '🔨', dmgMul: 4, guaranteed: true, lifesteal: 0.5, stun: 2, desc: 'Ultimate: a heavy heavenly strike (~4x) that stuns and heals half of it.' },
  // Knight: longswords. The wall: builds most when struck.
  { ...Z, id: 'lance_thrust', cls: 'knight', mode: 'melee', name: 'Lance Thrust', icon: '🛡️', dmgMul: 1.68, guaranteed: true, desc: 'A heavy thrust (~1.68x) through a gap in their guard.' },
  { ...BF, id: 'shield_wall', cls: 'knight', mode: 'melee', name: 'Shield Wall', icon: '🛡️', buff: { reduce: 0.4, dmg: 0.23, thorns: 0.58 }, strike: { dmgMul: 1.5, guaranteed: true, stun: 2 }, desc: 'Shield-bash (~1.5x, stuns) and raise your guard: take 40% less damage, deal 23% more and strike back 58% of every blow for 9s.' },
  { ...C, id: 'hold_fast', cls: 'knight', mode: 'melee', name: 'Hold Fast', icon: '🏰', cd: 11, kind: 'guard', guardTicks: 6, build: 5, counter: 0.52, desc: 'Plant your feet: halve damage for 6 ticks and strike back 52% of every blow.' },
  { ...B, id: 'dragonbane', cls: 'knight', mode: 'melee', name: 'Dragonbane', icon: '🐉', dmgMul: 4.38, guaranteed: true, sunder: 0.15, desc: 'Ultimate: a heavy knightly blow (~4.38x) fit to fell a dragon, cracking its armour (+15% damage taken for 6s).' },
  // Berserker: battleaxes. Rage: builds faster when hurt and on every kill.
  { ...Z, id: 'axe_cleave', cls: 'berserker', mode: 'melee', name: 'Great Cleave', icon: '🪓', dmgMul: 1.56, cleave: 2, bleed: 0.05, desc: 'A huge chop (~1.56x) that cleaves twice as hard into the pack and leaves the foe bleeding.' },
  { ...BF, id: 'berserk_rage', cls: 'berserker', mode: 'melee', name: 'Berserk Rage', icon: '😡', buff: { dmg: 0.52, haste: 40 }, strike: { hits: 2, dmgMul: 0.81, cleave: 2 }, desc: 'Lose yourself in rage with a frenzied double chop (~0.81x each, cleaving) at once: +52% damage and +40% attack speed for 9s.' },
  { ...C, id: 'blood_frenzy', cls: 'berserker', mode: 'melee', name: 'Blood Frenzy', icon: '🩸', kind: 'buff', ticks: 8, buff: { lifesteal: 0.25, dmg: 0.35 }, desc: 'Drink deep: heal 25% of the damage you deal and +35% damage for 5s.' },
  { ...B, id: 'rampage', cls: 'berserker', mode: 'melee', name: 'Rampage', icon: '😡', hits: 4, dmgMul: 1.19, guaranteed: true, cleave: 2, bleed: 0.06, desc: 'Ultimate: four heavy chops (~1.19x each), each cleaving twice as hard, that leave the foe bleeding.' },
  // Juggernaut: warhammers. Stuns and soaks: builds when struck.
  { ...Z, id: 'earthshaker', cls: 'juggernaut', mode: 'melee', name: 'Earthshaker', icon: '🌋', cd: 3, dmgMul: 1.56, stun: 1, cleave: 1.5, desc: 'Slam the ground (~1.56x): stuns the foe and cleaves wider.' },
  { ...BF, id: 'iron_skin', cls: 'juggernaut', mode: 'melee', name: 'Iron Skin', icon: '🪨', buff: { reduce: 0.35, dmg: 0.29, thorns: 0.51 }, strike: { dmgMul: 1.73, guaranteed: true, stun: 2, cleave: 1.5 }, desc: 'An iron-fisted slam (~1.73x, stuns, cleaves) and skin like iron: take 35% less damage, deal 29% more and strike back 51% of every blow for 9s.' },
  { ...C, id: 'unbreakable', cls: 'juggernaut', mode: 'melee', name: 'Unbreakable', icon: '🗿', cd: 11, kind: 'guard', guardTicks: 6, build: 5, counter: 0.52, desc: 'Nothing moves you: halve damage for 6 ticks and strike back 52% of every blow.' },
  { ...B, id: 'cataclysm', cls: 'juggernaut', mode: 'melee', name: 'Cataclysm', icon: '💥', dmgMul: 4.63, guaranteed: true, stun: 3, cleave: 2, desc: 'Ultimate: a heavy quake (~4.63x) that stuns and cleaves twice as hard.' },
  // Gladiator: two-handed swords. Plays to the crowd: every kill builds big.
  { ...Z, id: 'arena_sweep', cls: 'gladiator', mode: 'melee', name: 'Arena Sweep', icon: '🏟️', dmgMul: 1.5, cleave: 2, desc: 'A wide sweep (~1.5x) that cleaves twice as hard.' },
  { ...BF, id: 'crowd_roar', cls: 'gladiator', mode: 'melee', name: 'Crowd\'s Roar', icon: '🏟️', buff: { dmg: 0.4, crit: 0.15 }, strike: { dmgMul: 1.5, guaranteed: true, cleave: 2 }, desc: 'A showman\'s sweep (~1.5x, cleaving) and the crowd roars: +40% damage and +15% crit chance for 9s.' },
  { ...C, id: 'victory_rush', cls: 'gladiator', mode: 'melee', name: 'Victory Rush', icon: '🏅', cd: 22, kind: 'heal', healFrac: 0.2, build: 10, strike: { dmgMul: 1.61, guaranteed: true }, desc: 'Feed on the cheers: restore 20% of your life and make your next blow heavy (~1.61x).' },
  { ...B, id: 'champions_wrath', cls: 'gladiator', mode: 'melee', name: 'Champion\'s Wrath', icon: '🏆', hits: 3, dmgMul: 1.56, guaranteed: true, cleave: 2, sunder: 0.05, desc: 'Ultimate: three heavy great-sword blows (~1.56x each), cleaving twice as hard and cracking armour (+5% damage taken for 6s).' },
  // Lancer: spears. Reach and a set spear against charges.
  { ...Z, id: 'impale', cls: 'lancer', mode: 'melee', name: 'Impale', icon: '🔱', dmgMul: 1.68, guaranteed: true, bleed: 0.03, desc: 'A heavy thrust (~1.68x) that skewers them and leaves them bleeding.' },
  { ...BF, id: 'phalanx_stance', cls: 'lancer', mode: 'melee', name: 'Phalanx Stance', icon: '🔱', buff: { dmg: 0.35, reduce: 0.25, thorns: 0.44 }, strike: { dmgMul: 1.61, guaranteed: true, stun: 1 }, desc: 'Drive your spear home (~1.61x, stuns) and plant it: +35% damage, 25% less damage taken and 44% of every blow struck back for 9s.' },
  { ...C, id: 'set_spear', cls: 'lancer', mode: 'melee', name: 'Set Spear', icon: '📍', cd: 8, kind: 'attack', dmgMul: 1.25, stun: 2, build: 8, desc: 'Brace your spear against the charge (~1.25x): the foe is stunned for 2 ticks.' },
  { ...B, id: 'phalanx', cls: 'lancer', mode: 'melee', name: 'Phalanx', icon: '🛡️', hits: 4, dmgMul: 1.19, guaranteed: true, sunder: 0.1, desc: 'Ultimate: four heavy spear thrusts (~1.19x each) in a wall of steel that cracks armour (+10% damage taken for 6s).' },
  // Brawler: claws. Crit-hungry and fast.
  { ...Z, id: 'rend', cls: 'brawler', mode: 'melee', name: 'Rend', icon: '🐾', build: 8, hits: 2, dmgMul: 0.73, crit: true, desc: 'Two raking slashes, each a critical hit. Base damage is ~0.73x per hit.' },
  { ...BF, id: 'adrenaline_rush', cls: 'brawler', mode: 'melee', name: 'Adrenaline Rush', icon: '💢', cd: 16, buff: { haste: 100 }, strike: { hits: 2, dmgMul: 0.75 }, desc: 'Fists of fury: a quick one-two (~0.75x each) at once, then attack twice as often for 9s.' },
  { ...C, id: 'feral_instinct', cls: 'brawler', mode: 'melee', name: 'Feral Instinct', icon: '🐈', kind: 'buff', ticks: 8, buff: { dodge: 0.3, lifesteal: 0.1 }, strike: { dmgMul: 1.25, crit: true }, desc: 'Cat-quick: +30% dodge and heal 10% of the damage you deal for 5s, and your next swipe is a critical (~1.25x).' },
  { ...B, id: 'feral_frenzy', cls: 'brawler', mode: 'melee', name: 'Feral Frenzy', icon: '😼', hits: 8, dmgMul: 0.56, guaranteed: true, desc: 'Ultimate: eight heavy claw strikes (~0.56x each) in a blur.' },
  // Samurai: katanas. Precision: crits build, the draw-cut finishes.
  { ...Z, id: 'iaijutsu', cls: 'samurai', mode: 'melee', name: 'Iaijutsu', icon: '🎌', dmgMul: 1.45, crit: true, desc: 'Draw and cut in one motion for a critical hit (~1.45x, then x2 or x4). After a Scabbard Check block, the cut gains 20% damage and 12 armour pierce against that attacker for 6 ticks.' },
  { ...BF, id: 'bushido', cls: 'samurai', mode: 'melee', name: 'Bushido', icon: '🎌', buff: { crit: 0.3, dmg: 0.23 }, strike: { dmgMul: 1.5, crit: true }, desc: 'The warrior\'s way: a critical drawing cut (~1.5x) at once, then +30% crit chance and +23% damage for 9s.' },
  { ...C, id: 'meditate', cls: 'samurai', mode: 'melee', name: 'Meditate', icon: '🧘', cd: 22, kind: 'heal', healFrac: 0.2, build: 15, strike: { dmgMul: 1.25, crit: true }, desc: 'A breath of stillness: restore 20% of your life and make your next cut a critical (~1.25x).' },
  { ...B, id: 'thousand_cuts', cls: 'samurai', mode: 'melee', name: 'Thousand Cuts', icon: '🌸', hits: 6, dmgMul: 0.78, guaranteed: true, execute: 0.5, bleed: 0.06, desc: 'Ultimate: six heavy katana cuts (~0.78x each), +50% on a foe under 35% life, that leave it bleeding.' },
  // Halberdier: halberds. Holds the line against a crowd.
  { ...Z, id: 'reaping_arc', cls: 'halberdier', mode: 'melee', name: 'Reaping Arc', icon: '🌙', dmgMul: 1.56, cleave: 2, desc: 'A long reaping swing (~1.56x) that cleaves twice as hard.' },
  { ...BF, id: 'hold_the_line', cls: 'halberdier', mode: 'melee', name: 'Hold the Line', icon: '🚩', buff: { reduce: 0.3, dmg: 0.29, thorns: 0.44 }, strike: { dmgMul: 1.61, guaranteed: true, cleave: 2, stun: 1 }, desc: 'Sweep the front rank back (~1.61x, cleaving, stuns) and stand firm: take 30% less damage, deal 29% more and strike back 44% of every blow for 9s.' },
  { ...C, id: 'stand_firm', cls: 'halberdier', mode: 'melee', name: 'Stand Firm', icon: '⚓', cd: 11, kind: 'guard', guardTicks: 5, build: 5, counter: 0.52, desc: 'Brace the halberd: halve damage for 5 ticks and strike back 52% of every blow.' },
  { ...B, id: 'iron_tempest', cls: 'halberdier', mode: 'melee', name: 'Iron Tempest', icon: '🌪️', hits: 3, dmgMul: 1.44, guaranteed: true, cleave: 2, stun: 1, desc: 'Ultimate: three heavy sweeps (~1.44x each), cleaving twice as hard, that leave the foe reeling.' },
  // Monk: monk knuckles and gloves. Every blow builds Chi (monk.js); these stir it too.
  { ...Z, id: 'twin_fists', cls: 'monk', mode: 'melee', name: 'Twin Fists', icon: '👊', build: 10, hits: 2, dmgMul: 0.84, chi: 1, desc: 'A quick one-two (~0.84x each) that stirs your Chi.' },
  { ...BF, id: 'inner_focus', cls: 'monk', mode: 'melee', name: 'Inner Focus', icon: '🧘', chi: 10, buff: { haste: 50, dmg: 0.23 }, strike: { dmgMul: 1.73, guaranteed: true }, desc: 'Drive a palm home (~1.73x) and let your Chi overflow (a small heal) at once, then +50% attack speed and +23% damage for 9s.' },
  { ...C, id: 'deflecting_palms', cls: 'monk', mode: 'melee', name: 'Deflecting Palms', icon: '🖐️', cd: 9, kind: 'guard', guardTicks: 4, build: 8, counter: 0.69, chi: 2, desc: 'Turn blows aside with open palms: halve damage for 4 ticks, strike back 69% of every blow and gain 2 Chi.' },
  { ...B, id: 'hundred_fists', cls: 'monk', mode: 'melee', name: 'Hundred Fists', icon: '🤜', hits: 7, dmgMul: 0.65, guaranteed: true, stun: 2, chi: 10, desc: 'Ultimate: a blur of fists, seven heavy blows (~0.65x each) that leave the foe reeling, and your Chi overflows.' },
  // Merchant: canes and A-Worthlings. Pays for skills in coins.
  // (December rework, the owner's ask: every skill a little stronger, and Pay
  // Them Off an attack buff. The Merchant's active buffs reach its A-Worthlings
  // and mercenaries too, see mercenary.js merchantMax.)
  { ...Z, id: 'golden_cane', cls: 'merchant', mode: 'ranged', name: 'Gold Rush', icon: '🪙', hits: 2, dmgMul: 1.05, lifesteal: 0.12, desc: 'Fling two fistfuls of gold at once (~1.05x each), healing 12% of the damage.' },
  { ...BF, id: 'hire_bodyguards', cls: 'merchant', mode: 'ranged', name: 'Hire Bodyguards', icon: '🤝', summon: 3, buff: { dmg: 0.35 }, strike: { hits: 2, dmgMul: 1.05 }, desc: 'A signing bonus of coins in their face (two ~1.05x throws) at once, three A-Worthlings called in and +35% damage for 9s, for you and your whole crew.' },
  { ...C, id: 'pay_off', cls: 'merchant', mode: 'ranged', name: 'Pay Them Off', icon: '💰', kind: 'buff', ticks: 10, buff: { dmg: 0.4, critDmg: 35, haste: 30 }, strike: { dmgMul: 1.4, stun: 2 }, desc: 'Pay the whole crew a bonus: you, your A-Worthlings and your mercenaries deal +40% damage with +35% crit damage and +30% attack speed for 6s, and your next throw (~1.4x) leaves the foe counting coins (stunned).' },
  // (The id stays hostile_takeover, its old name, so saves and bars keep it.)
  { ...B, id: 'hostile_takeover', cls: 'merchant', mode: 'ranged', name: 'More Money More Money', icon: '📈', dmgMul: 4.6, guaranteed: true, instant: true, summon: 4, groundAim: true, desc: 'Ultimate: make it rain where you choose (drag the button to aim, or point with the mouse and press the key): a heavy shower of coins (~4.6x) on the foe nearest that spot, and four A-Worthlings join the fight.' },
  // Archer: shortbows. Builds a little with every arrow.
  { ...Z, id: 'quick_volley', cls: 'archer', mode: 'ranged', name: 'Quick Volley', icon: '🏹', build: 10, hits: 2, dmgMul: 0.9, desc: 'Loose two arrows at once (~0.9x each).' },
  { ...BF, id: 'eagle_eye', cls: 'archer', mode: 'ranged', name: 'Eagle Eye', icon: '🦅', buff: { haste: 60, crit: 0.1 }, strike: { hits: 2, dmgMul: 0.92, guaranteed: true }, desc: 'Sharp eyes: a heavy pair of arrows (~0.92x each) at once, then +60% attack speed and +10% crit chance for 9s.' },
  { ...C, id: 'disengage', cls: 'archer', mode: 'ranged', name: 'Disengage', icon: '🍃', kind: 'buff', ticks: 6, buff: { dodge: 0.4, haste: 30 }, strike: { dmgMul: 1.5, guaranteed: true }, desc: 'Light on your feet: +40% dodge and +30% attack speed for 4s, and your next arrow lands heavy (~1.5x).' },
  { ...B, id: 'arrow_rain', cls: 'archer', mode: 'ranged', name: 'Arrow Rain', icon: '🌧️', hits: 6, dmgMul: 1, guaranteed: true, instant: true, desc: 'Ultimate: six heavy arrows (~1x each) rain down at once.' },
  // Ranger: longbows. Patient shots; crits build. Every Ranger skill is a timed
  // damage buff, not a strike (the owner's call): each runs alongside the others
  // (`stack`, see Game.activateAbility), so the Ranger keeps them all up and
  // lets the longbow do the hitting.
  { ...Z, id: 'aimed_shot', cls: 'ranger', mode: 'ranged', name: 'Focused Draw', icon: '🎯', kind: 'buff', stack: true, ticks: 4, buff: { dmg: RANGER_BUFF.draw }, desc: `Draw slow and steady: +${Math.round(RANGER_BUFF.draw * 100)}% damage for 2.4s. Free.` },
  { ...BF, id: 'steady_aim', cls: 'ranger', mode: 'ranged', name: 'Steady Aim', icon: '🎯', stack: true, buff: { dmg: RANGER_BUFF.aim }, desc: `Breathe and settle: +${Math.round(RANGER_BUFF.aim * 100)}% damage for 9s.` },
  { ...C, id: 'camouflage', cls: 'ranger', mode: 'ranged', name: 'Camouflage', icon: '🌿', kind: 'buff', stack: true, ticks: 10, buff: { dodge: 0.5, pierce: RANGER_BUFF.pierce }, desc: `Fade into the brush: dodge half of all attacks, and shots from cover find the gaps (+${RANGER_BUFF.pierce}% armour pierce), for 6s.` },
  { ...B, id: 'deadeye', cls: 'ranger', mode: 'ranged', name: 'Deadeye', icon: '👁️', kind: 'buff', stack: true, ticks: 8, buff: { dmg: RANGER_BUFF.deadeye, crit: 1 }, desc: `Ultimate: total focus. Every shot is a critical and deals +${Math.round(RANGER_BUFF.deadeye * 100)}% damage for 4.8s.` },
  // Pistoler: dual pistols. Bullets fly; every one builds.
  { ...Z, id: 'quickdraw', cls: 'pistoler', mode: 'ranged', name: 'Quickdraw', icon: '🔫', build: 10, hits: 2, dmgMul: 0.78, desc: 'Fan the hammer: your next shot is two (~0.78x each).' },
  { ...BF, id: 'fan_the_hammer', cls: 'pistoler', mode: 'ranged', name: 'Fan the Hammer', icon: '🔫', buff: { haste: 100 }, strike: { hits: 3, dmgMul: 0.57 }, desc: 'Fan the hammer: three quick shots (~0.57x each) at once, then shoot twice as often for 9s.' },
  { ...C, id: 'dive_roll', cls: 'pistoler', mode: 'ranged', name: 'Dive Roll', icon: '🤸', cd: 15, kind: 'buff', ticks: 4, buff: { dodge: 0.6 }, strike: { hits: 2, dmgMul: 0.75 }, desc: 'Hit the dirt: dodge 60% of attacks for 2s, and come up firing (your next shot is two, ~0.75x each).' },
  { ...B, id: 'bullet_hell', cls: 'pistoler', mode: 'ranged', name: 'Bullet Hell', icon: '💥', hits: 8, dmgMul: 0.65, guaranteed: true, instant: true, desc: 'Ultimate: empty both pistols, eight heavy shots (~0.65x each) at once.' },
  // Sniper: rifles. Slow, huge rounds: each one builds a lot.
  { ...Z, id: 'deadshot', cls: 'sniper', mode: 'ranged', name: 'Deadshot', icon: '🎯', build: 15, dmgMul: 1.56, guaranteed: true, desc: 'A heavy round (~1.56x) that lands with crushing force.' },
  { ...BF, id: 'hold_breath', cls: 'sniper', mode: 'ranged', name: 'Hold Your Breath', icon: '🫁', buff: { crit: 0.3, dmg: 0.35 }, strike: { dmgMul: 1.5, crit: true }, desc: 'Steady the scope: a critical round (~1.5x) at once, then +30% crit chance and +35% damage for 9s.' },
  { ...C, id: 'ghillie', cls: 'sniper', mode: 'ranged', name: 'Ghillie Suit', icon: '🌾', kind: 'buff', ticks: 8, buff: { dodge: 0.4, reduce: 0.2 }, strike: { dmgMul: 1.5, guaranteed: true }, desc: 'Go to ground: +40% dodge and 20% less damage taken for 5s, and your next round from hiding lands heavy (~1.5x).' },
  { ...B, id: 'collateral', cls: 'sniper', mode: 'ranged', name: 'Collateral', icon: '💥', dmgMul: 4.5, guaranteed: true, instant: true, desc: 'Ultimate: one round (~4.5x) that punches through everything in its path.' },
  // Ninja: shurikens. Out of the shadows: crits build.
  { ...Z, id: 'shadow_stars', cls: 'ninja', mode: 'ranged', name: 'Shadow Stars', icon: '✴️', build: 10, hits: 2, dmgMul: 0.84, bleed: 0.08, desc: 'Two shurikens flung at once (~0.84x each), out of the shadows; they leave the foe bleeding.' },
  { ...BF, id: 'shadow_clone', cls: 'ninja', mode: 'ranged', name: 'Shadow Clone', icon: '💨', buff: { dodge: 0.3, haste: 40 }, strike: { hits: 3, dmgMul: 0.69 }, desc: 'Shadow clones: they fling three shurikens (~0.69x each) at once, then +30% dodge and +40% attack speed for 9s.' },
  { ...C, id: 'smoke_bomb', cls: 'ninja', mode: 'ranged', name: 'Smoke Bomb', icon: '💣', kind: 'buff', ticks: 5, buff: { dodge: 0.6 }, strike: { dmgMul: 1.25, crit: true }, desc: 'A cloud of smoke: dodge 60% of attacks for 3s, and your next star from the smoke is a critical (~1.25x).' },
  { ...B, id: 'thousand_blades', cls: 'ninja', mode: 'ranged', name: 'Thousand Blades', icon: '🌀', hits: 7, dmgMul: 0.73, guaranteed: true, instant: true, desc: 'Ultimate: seven heavy shurikens (~0.73x each) in a storm of steel.' },
  // Wizard: staves and delayed rune bursts.
  { ...Z, id: 'elemental_bolt', cls: 'wizard', mode: 'magic', name: 'Elemental Bolt', icon: '✨', dmgMul: 1.8, guaranteed: true, desc: 'Your next spell surges: heavy, ~1.8x damage.' },
  { ...BF, id: 'arcane_power', cls: 'wizard', mode: 'magic', name: 'Arcane Power', icon: '🔮', buff: { dmg: 0.46 }, strike: { dmgMul: 1.84, guaranteed: true }, desc: 'A heavy bolt (~1.84x) plants a rune under the foe. After 1.8s it bursts when foes are within 2 tiles, dealing 60% of the bolt’s damage to up to four. Gain +46% spell damage for 9s.' },
  { ...C, id: 'mana_shield', cls: 'wizard', mode: 'magic', name: 'Mana Shield', icon: '🔵', kind: 'buff', ticks: 10, buff: { reduce: 0.4, thorns: 0.52 }, desc: 'A crackling shield: take 40% less damage and shock back 52% of every blow for 6s.' },
  { ...B, id: 'wizard_meteor', cls: 'wizard', mode: 'magic', name: 'Meteor', icon: '☄️', dmgMul: 4.25, guaranteed: true, instant: true, stun: 2, desc: 'Call down a heavy meteor (~4.25x) and stun the foe. If it hits inside your rune, the rune bursts immediately. An early burst deals 30% of Arcane Power’s bolt damage.' },
  // Sorcerer: wands. Curses and life-drain; kills feed the dark.
  { ...Z, id: 'hex', cls: 'sorcerer', mode: 'magic', name: 'Hex', icon: '🧿', cd: 3, dmgMul: 1.5, stun: 1, desc: 'Strike (~1.5x), stun and curse a foe for 6s. Chaos Storm or a kill spreads the remaining curse once to up to three nearby foes.' },
  { ...BF, id: 'dark_pact', cls: 'sorcerer', mode: 'magic', name: 'Dark Pact', icon: '👻', buff: { haste: 60, lifesteal: 0.1 }, strike: { dmgMul: 1.73, guaranteed: true, lifesteal: 0.3 }, desc: 'A dark pact sealed with a soul bolt (~1.73x, heals 30% of it) at once: +60% cast speed and heal 10% of the damage you deal for 9s.' },
  { ...C, id: 'soul_siphon', cls: 'sorcerer', mode: 'magic', name: 'Soul Siphon', icon: '🌀', cd: 11, kind: 'attack', instant: true, dmgMul: 1.26, lifesteal: 0.5, build: 8, desc: 'Drain a foe (~1.26x) and heal for half of the hit. Against a cursed foe you deal 25% extra damage and heal for 75% of the hit.' },
  { ...B, id: 'chaos_storm', cls: 'sorcerer', mode: 'magic', name: 'Chaos Storm', icon: '🌩️', dmgMul: 3.88, guaranteed: true, instant: true, crit: true, desc: 'Strike with an instant critical storm (~3.88x, then x2 or x4). A hit on a foe you Hexed spreads its remaining curse to up to three foes within 3 tiles.' },
  // Priest: holy orbs. Every spell heals a little (priest.js); these heal more, shield and lift its blessings.
  { ...Z, id: 'holy_light', cls: 'priest', mode: 'magic', name: 'Holy Light', icon: '🌟', dmgMul: 1.68, guaranteed: true, lifesteal: 0.25, desc: 'A bolt of holy light (~1.68x) that heals you a quarter of its damage.' },
  { ...BF, id: 'uplift', cls: 'priest', mode: 'magic', name: 'Uplift', icon: '✨', faith: 0.25, buff: { bless: 0.5, dmg: 0.35 }, strike: { dmgMul: 1.73, guaranteed: true, lifesteal: 0.3 }, desc: 'A radiant blast (~1.73x, heals 30% of it) and a quarter of your Faith at once, then every blessing counts 50% more and spells deal +35% damage for 9s.' },
  { ...C, id: 'sanctuary', cls: 'priest', mode: 'magic', name: 'Sanctuary', icon: '🔆', cd: 11, kind: 'guard', guardTicks: 5, build: 5, counter: 0.35, healFrac: 0.12, desc: 'A dome of light: halve damage for 5 ticks, restore 12% of your life and burn back 35% of every blow.' },
  { ...B, id: 'judgement', cls: 'priest', mode: 'magic', name: 'Judgement', icon: '☀️', dmgMul: 4, guaranteed: true, instant: true, lifesteal: 0.4, unholy: 0.5, desc: 'Ultimate: a pillar of light (~4x, +50% on undead, spirits and demons) that heals you 40% of it.' },
  // Zealot: a burning censer. Holy fire on every spell (zealot.js); these burn hotter, and two are paid for in life.
  { ...Z, id: 'searing_swing', cls: 'zealot', mode: 'magic', name: 'Searing Swing', icon: '⛓️', dmgMul: 1.56, guaranteed: true, holyfire: 0.05, desc: 'Swing the censer hard (~1.56x): the blow sets a fierce holy fire burning (5% of it on later hits for 5s).' },
  { ...BF, id: 'burning_oath', cls: 'zealot', mode: 'magic', name: 'Burning Oath', icon: '❤️‍🔥', lifeCost: 0.15, buff: { dmg: 0.52, haste: 30 }, strike: { dmgMul: 1.84, guaranteed: true }, desc: 'Trade 15% of your life for a blazing swing (~1.84x) at once, then +52% spell damage and +30% cast speed for 9s.' },
  { ...C, id: 'rekindle', cls: 'zealot', mode: 'magic', name: 'Rekindle', icon: '🕯️', cd: 22, kind: 'heal', healFrac: 0.2, build: 10, strike: { dmgMul: 1.5, guaranteed: true, holyfire: 0.05 }, desc: 'Breathe in the censer\'s smoke: restore 20% of your life, and your next swing sears (~1.5x, a fresh holy fire).' },
  { ...B, id: 'pillar_of_flame', cls: 'zealot', mode: 'magic', name: 'Pillar of Flame', icon: '🔥', lifeCost: 0.2, dmgMul: 4.75, guaranteed: true, instant: true, holyfire: 0.06, desc: 'Ultimate: trade a fifth of your life for a pillar of holy fire (~4.75x) that leaves the foe burning.' },
];
ABILITIES.push(...CLASS_ABILITIES);

// The resource multiplies the finishing strike by its per-point value.
// Finishers still deal their base damage on an empty meter.
const FINISH = { ...BF, kind: 'attack', instant: true, guaranteed: true };
const professionSkills = [
  { ...Z, cls: 'hawker', mode: 'melee', id: 'spatula_tap', name: 'Spatula Tap', icon: '🍳', dmgMul: 1.45, professionGain: 1, desc: 'A quick spatula tap builds an extra Heat. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'hawker', mode: 'melee', id: 'wok_sweep', name: 'Wok Sweep', icon: '🍳', dmgMul: 1.5, aoe: 1, professionSpend: 0.10, professionRadius: 2, desc: 'Sweep nearby foes, spending Heat for 10% more damage per point. Reach increases from one to two tiles at three Heat. Base damage is ~1.5x.' },
  { ...C, cls: 'hawker', mode: 'melee', id: 'wok_lid', name: 'Wok Lid', icon: '🛡️', kind: 'guard', cd: 9, guardTicks: 4, counter: 0.22, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming blows for four ticks and strike back 22% of each blow. Your next tap builds an extra Heat. Base damage is ~1.26x.' },
  { ...B, cls: 'hawker', mode: 'melee', id: 'dinner_rush', name: 'Dinner Rush', icon: '🔥', instant: true, hits: 3, dmgMul: 1.06, guaranteed: true, professionSpend: 0.08, desc: 'Three fast swings gain 8% more damage per Heat spent. Base damage is ~1.06x per hit.' },
  { ...Z, cls: 'fisher', mode: 'ranged', id: 'flick_cast', name: 'Flick Cast', icon: '🎣', dmgMul: 1.45, professionGain: 1, desc: 'Cast at the target to build an extra Tension. Switching targets releases the line. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'fisher', mode: 'ranged', id: 'reel_in', name: 'Reel In', icon: '🎣', dmgMul: 1.67, professionSpend: 0.12, professionPull: true, desc: 'Spend Tension for 12% more damage per point. At two points you can pull a regular foe one step closer. With at least 2 Tension, step back 1–2 tiles from the same foe to tighten the line. A taut line adds 12% damage and a wound that deals 3% of this hit on later hits. Base damage is ~1.67x.' },
  { ...C, cls: 'fisher', mode: 'ranged', id: 'steady_footing', name: 'Steady Footing', icon: '🌊', kind: 'guard', cd: 11, guardTicks: 4, counter: 0.17, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming blows for four ticks and strike back 17% of each blow. Your next hit tightens the line. Base damage is ~1.26x.' },
  { ...B, cls: 'fisher', mode: 'ranged', id: 'prize_catch', name: 'Prize Catch', icon: '🐟', instant: true, dmgMul: 3.25, guaranteed: true, professionSpend: 0.08, professionPull: true, desc: 'A heavy cast, gaining 8% more damage per Tension spent. At two points you can reel a regular foe closer. A taut line from stepping back adds 12% damage and a wound that deals 3% of this hit on later hits. Base damage is ~3.25x.' },
  { ...Z, cls: 'tailor', mode: 'magic', id: 'running_stitch', name: 'Running Stitch', icon: '🧵', dmgMul: 1.45, professionGain: 1, desc: 'Sew an extra Stitch into the target. Stitches stay with that foe. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'tailor', mode: 'magic', id: 'unpick_seam', name: 'Unpick Seam', icon: '🧵', dmgMul: 1.61, sunder: 0.04, professionSpend: 0.06, professionSunder: 0.024, desc: 'Break the target’s armour for six seconds. Spend Stitches for 6% more strike damage and 2.4 percentage points of armour break per point. Base damage is ~1.61x.' },
  { ...C, cls: 'tailor', mode: 'magic', id: 'double_lining', name: 'Double Lining', icon: '🪡', cd: 11, kind: 'buff', ticks: 7, buff: { reduce: 0.3 }, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Take 30% less damage for four seconds. Your next cast adds an extra Stitch. Base damage is ~1.26x.' },
  { ...B, cls: 'tailor', mode: 'magic', id: 'seam_ripper', name: 'Seam Ripper', icon: '✂️', instant: true, dmgMul: 3.13, guaranteed: true, sunder: 0.06, professionSpend: 0.07, professionSunder: 0.02, desc: 'Spend your Stitches for 7% more damage and two percentage points of armour break per point. Base damage is ~3.13x.' },
  { ...Z, cls: 'delivery_rider', mode: 'melee', id: 'quick_drop', name: 'Quick Drop', icon: '📦', dmgMul: 1.45, professionGain: 1, desc: 'A quick bag swing builds an extra Momentum. Short moves between attacks build Momentum too. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'delivery_rider', mode: 'melee', id: 'express_delivery', name: 'Express Delivery', icon: '📦', dmgMul: 1.84, professionSpend: 0.12, desc: 'Swing the bag with 12% more damage per Momentum spent. Base damage is ~1.84x.' },
  { ...C, cls: 'delivery_rider', mode: 'melee', id: 'wet_weather_gear', name: 'Wet Weather Gear', icon: '🧥', kind: 'buff', cd: 11, ticks: 6, buff: { dodge: 0.35 }, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Gain 35 percentage points of dodge for four seconds. Your next swing builds an extra Momentum. Base damage is ~1.26x.' },
  { ...B, cls: 'delivery_rider', mode: 'melee', id: 'last_delivery', name: 'Last Delivery', icon: '📦', instant: true, hits: 2, dmgMul: 1.56, guaranteed: true, professionSpend: 0.09, desc: 'Two heavy turns of the bag gain 9% more damage per Momentum spent. Base damage is ~1.56x per hit.' },
  { ...Z, cls: 'tuition_teacher', mode: 'magic', id: 'worked_example', name: 'Worked Example', icon: '📗', dmgMul: 1.45, professionGain: 1, desc: 'Work through an example to gain an extra Revision. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'tuition_teacher', mode: 'magic', id: 'pop_quiz', name: 'Pop Quiz', icon: '📝', dmgMul: 1.55, professionSpend: 0.10, professionRadius: 2, desc: 'Test your target for 10% more damage per Revision spent. At three or more points, hit others within two tiles as well. Base damage is ~1.55x.' },
  { ...C, cls: 'tuition_teacher', mode: 'magic', id: 'study_break', name: 'Study Break', icon: '📚', kind: 'heal', healFrac: 0.13, cd: 19, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Recover 13% of maximum life. The next worked example grants extra Revision. Base damage is ~1.26x.' },
  { ...B, cls: 'tuition_teacher', mode: 'magic', id: 'full_marks', name: 'Full Marks', icon: '⭐', instant: true, dmgMul: 3.06, guaranteed: true, professionSpend: 0.10, desc: 'Hand back the final paper for 10% more damage per Revision spent. Base damage is ~3.06x.' },
  { ...Z, cls: 'civil_servant', mode: 'melee', id: 'log_case', name: 'Log Case', icon: '💼', dmgMul: 1.45, professionGain: 1, desc: 'Record the case with a briefcase strike that builds one Resolve. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'civil_servant', mode: 'melee', id: 'case_closed', name: 'Case Closed', icon: '💼', dmgMul: 1.67, guard: 2, professionSpend: 0.12, desc: 'Close the case for 12% more damage per Resolve spent, then halve incoming blows for two ticks. Base damage is ~1.67x.' },
  { ...C, cls: 'civil_servant', mode: 'melee', id: 'service_counter', name: 'Service Counter', icon: '🛡️', kind: 'guard', cd: 9, guardTicks: 5, counter: 0.41, desc: 'Halve incoming blows for five ticks and strike back 41% of each blow. A guarded blow builds one Resolve, or two for a heavy blow.' },
  { ...B, cls: 'civil_servant', mode: 'melee', id: 'final_approval', name: 'Final Approval', icon: '✔️', instant: true, dmgMul: 3.25, guaranteed: true, guard: 3, professionSpend: 0.08, desc: 'Stamp the final approval for 8% more damage per Resolve spent and halve incoming blows for three ticks. Base damage is ~3.25x.' },
  { ...Z, cls: 'policeman', mode: 'melee', id: 'baton_check', name: 'Baton Check', icon: '🛡️', dmgMul: 1.45, professionGain: 1, desc: 'A quick baton strike that builds extra Composure. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'policeman', mode: 'melee', id: 'apprehend', name: 'Apprehend', icon: '🔗', dmgMul: 1.55, stun: 2, professionSpend: 0.10, desc: 'Stun your target for two ticks and deal 10% more damage per Composure spent. Base damage is ~1.55x.' },
  { ...C, cls: 'policeman', mode: 'melee', id: 'patrol_guard', name: 'Patrol Guard', icon: '🛡️', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.29, professionGain: 1 }, desc: 'Halve incoming blows for four ticks. Blocking and your next baton strike build extra Composure. Base damage is ~1.29x.' },
  { ...B, cls: 'policeman', mode: 'melee', id: 'clear_the_square', name: 'Clear the Square', icon: '⭐', instant: true, dmgMul: 2.85, aoe: 1, guaranteed: true, professionSpend: 0.09, professionRadius: 2, desc: 'Swing at nearby foes for 9% more damage per Composure spent. At three stacks, the sweep reaches two tiles. Base damage is ~2.85x.' },
  { ...Z, cls: 'ns_regular', mode: 'ranged', id: 'sighting_shot', name: 'Sighting Shot', icon: '🎯', dmgMul: 1.45, professionGain: 1, desc: 'A carbine shot that builds extra Focus against the same target. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'ns_regular', mode: 'ranged', id: 'precision_fire', name: 'Precision Fire', icon: '🔭', dmgMul: 1.61, pierce: 12, professionSpend: 0.11, desc: 'Penetrate armour and deal 11% more damage per Focus spent. Base damage is ~1.61x.' },
  { ...C, cls: 'ns_regular', mode: 'ranged', id: 'field_dressing', name: 'Field Dressing', icon: '🩹', kind: 'heal', healFrac: 0.14, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Recover 14% of maximum life and build extra Focus with the next shot. Base damage is ~1.26x.' },
  { ...B, cls: 'ns_regular', mode: 'ranged', id: 'section_burst', name: 'Section Burst', icon: '💥', instant: true, hits: 3, dmgMul: 1.04, guaranteed: true, professionSpend: 0.10, desc: 'Fire three shots at your target. Each deals 10% more damage per Focus spent. Base damage is ~1.04x per hit.' },
  { ...Z, cls: 'unemployed', mode: 'melee', id: 'umbrella_jab', name: 'Umbrella Jab', icon: '🌂', dmgMul: 1.45, professionGain: 1, desc: 'A quick poke with the umbrella tip that builds extra Ingenuity. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'unemployed', mode: 'melee', id: 'make_it_work', name: 'Make It Work', icon: '🪙', dmgMul: 1.55, sunder: 0.06, professionSpend: 0.10, professionSunder: 0.025, desc: 'Catch a weak point, dealing 10% more damage and opening the target’s armour further for each Ingenuity spent. Base damage is ~1.55x.' },
  { ...C, cls: 'unemployed', mode: 'melee', id: 'take_shelter', name: 'Take Shelter', icon: '☂️', kind: 'guard', cd: 12, guardTicks: 3, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Take cover for three ticks, halving incoming blows. The next jab builds extra Ingenuity. Base damage is ~1.26x.' },
  { ...B, cls: 'unemployed', mode: 'melee', id: 'weather_the_storm', name: 'Weather the Storm', icon: '🌦️', instant: true, aoe: 1, dmgMul: 2.85, guaranteed: true, professionSpend: 0.10, professionRadius: 2, desc: 'Sweep nearby foes for 10% more damage per Ingenuity spent. At three stacks, the sweep reaches two tiles. Base damage is ~2.85x.' },
  { ...Z, cls: 'firefighter', mode: 'ranged', id: 'nozzle_pulse', name: 'Nozzle Pulse', icon: '💦', dmgMul: 1.45, professionGain: 1, desc: 'Fire a short jet to build extra Pressure. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'firefighter', mode: 'ranged', id: 'sweep_the_line', name: 'Sweep the Line', icon: '🌊', dmgMul: 1.5, aoe: 1, professionSpend: 0.10, professionRadius: 2, desc: 'Sweep nearby foes for 10% more damage per Pressure spent. At three points, the sweep reaches two tiles. Base damage is ~1.5x.' },
  { ...C, cls: 'firefighter', mode: 'ranged', id: 'protective_gear', name: 'Protective Gear', icon: '🛡️', kind: 'guard', cd: 11, guardTicks: 4, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming blows for four ticks. Your next jet builds extra Pressure. Base damage is ~1.26x.' },
  { ...B, cls: 'firefighter', mode: 'ranged', id: 'deluge', name: 'Deluge', icon: '🌊', instant: true, dmgMul: 3.06, guaranteed: true, professionSpend: 0.09, desc: 'Drench the target with 9% more damage per Pressure spent. Base damage is ~3.06x.' },
  { ...Z, cls: 'staff_nurse', mode: 'magic', id: 'dressing_toss', name: 'Dressing Toss', icon: '🩹', dmgMul: 1.45, professionGain: 1, desc: 'Throw a roll of dressing to build extra Readiness. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'staff_nurse', mode: 'magic', id: 'stabilise', name: 'Stabilise', icon: '💚', dmgMul: 1.55, lifesteal: 0.16, professionSpend: 0.10, desc: 'Strike for 10% more damage per Readiness spent and recover life equal to 16% of the hit. Base damage is ~1.55x.' },
  { ...C, cls: 'staff_nurse', mode: 'magic', id: 'nurse_first_aid', name: 'First Aid', icon: '🧰', kind: 'heal', healFrac: 0.18, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Recover 18% of maximum life. Your next treatment builds extra Readiness. Base damage is ~1.26x.' },
  { ...B, cls: 'staff_nurse', mode: 'magic', id: 'rapid_response', name: 'Rapid Response', icon: '💗', instant: true, dmgMul: 2.97, guaranteed: true, lifesteal: 0.2, professionSpend: 0.09, desc: 'Strike for 9% more damage per Readiness spent and recover life equal to 20% of the main hit. Base damage is ~2.97x.' },
  { ...Z, cls: 'estate_technician', mode: 'melee', id: 'spanner_tap', name: 'Spanner Tap', icon: '🔧', dmgMul: 1.45, professionGain: 1, desc: 'A quick spanner strike builds extra Torque. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'estate_technician', mode: 'melee', id: 'loosen_fittings', name: 'Loosen Fittings', icon: '🔩', dmgMul: 1.52, sunder: 0.06, professionSpend: 0.10, professionSunder: 0.025, desc: 'Break the target’s armour, increasing the damage it takes. Each Torque spent adds 10% strike damage and 2.5 percentage points of armour break. Base damage is ~1.52x.' },
  { ...C, cls: 'estate_technician', mode: 'melee', id: 'safety_check', name: 'Safety Check', icon: '⛑️', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming blows for four ticks. Your next strike builds extra Torque. Base damage is ~1.26x.' },
  { ...B, cls: 'estate_technician', mode: 'melee', id: 'overtime', name: 'Overtime', icon: '🛠️', instant: true, hits: 2, dmgMul: 1.48, guaranteed: true, guard: 2, professionSpend: 0.10, desc: 'Strike twice for 10% more damage per Torque spent. Halve incoming blows for two ticks. Base damage is ~1.48x per hit.' },
  { ...Z, cls: 'bus_captain', mode: 'melee', id: 'smooth_turn', name: 'Smooth Turn', icon: '🚌', dmgMul: 1.45, professionGain: 1, desc: 'Strike with the rim to build extra Control. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'bus_captain', mode: 'melee', id: 'u_turn', name: 'U-turn', icon: '↪️', dmgMul: 1.52, aoe: 1, professionSpend: 0.10, professionRadius: 2, desc: 'Sweep nearby foes for 10% more damage per Control spent. At three points, the sweep reaches two tiles. Base damage is ~1.52x.' },
  { ...C, cls: 'bus_captain', mode: 'melee', id: 'brake_check', name: 'Brake Check', icon: '🛡️', kind: 'guard', cd: 10, guardTicks: 4, counter: 0.22, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming blows for four ticks and counter for 22% of the hit. The next strike builds extra Control. Base damage is ~1.26x.' },
  { ...B, cls: 'bus_captain', mode: 'melee', id: 'last_bus', name: 'Last Bus', icon: '🚍', instant: true, dmgMul: 3, guaranteed: true, guard: 2, professionSpend: 0.09, desc: 'Drive the wheel through your target for 9% more damage per Control spent, then halve incoming blows for two ticks. Base damage is ~3x.' },
  { ...Z, cls: 'barber', mode: 'melee', id: 'quick_snip', name: 'Quick Snip', icon: '✂️', dmgMul: 1.46, professionGain: 1, desc: 'Close the shears to build extra Precision. Base damage is ~1.46x.' },
  { ...FINISH, cls: 'barber', mode: 'melee', id: 'close_shave', name: 'Close Shave', icon: '✂️', dmgMul: 1.5, bleed: 0.08, professionSpend: 0.11, desc: 'Open a wound. The initial strike gains 11% damage per Precision spent. Base damage is ~1.5x.' },
  { ...C, cls: 'barber', mode: 'melee', id: 'cape_flick', name: 'Cape Flick', icon: '🧣', kind: 'buff', cd: 11, ticks: 5, buff: { dodge: 0.3 }, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Gain 30 percentage points of dodge for five ticks. The next snip builds extra Precision. Base damage is ~1.26x.' },
  { ...B, cls: 'barber', mode: 'melee', id: 'finishing_cut', name: 'Finishing Cut', icon: '✂️', instant: true, hits: 3, dmgMul: 1.02, guaranteed: true, professionSpend: 0.10, desc: 'Land three quick cuts, each gaining 10% damage per Precision spent. Base damage is ~1.02x per hit.' },
  { ...Z, cls: 'florist', mode: 'magic', id: 'petal_toss', name: 'Petal Toss', icon: '🌸', dmgMul: 1.45, professionGain: 1, desc: 'Send a swirl of flowers to build an extra Arrangement. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'florist', mode: 'magic', id: 'bouquet_burst', name: 'Bouquet Burst', icon: '💐', dmgMul: 1.55, professionSpend: 0.10, professionRadius: 3, desc: 'Gain 10% damage per Arrangement spent. At three points, the burst also strikes foes within three tiles. Base damage is ~1.55x.' },
  { ...C, cls: 'florist', mode: 'magic', id: 'fresh_arrangement', name: 'Fresh Arrangement', icon: '🌷', kind: 'heal', healFrac: 0.14, strike: { dmgMul: 1.29, professionGain: 1 }, desc: 'Recover 14% of maximum life. Your next cast builds an extra Arrangement. Base damage is ~1.29x.' },
  { ...B, cls: 'florist', mode: 'magic', id: 'full_display', name: 'Full Display', icon: '🌺', instant: true, dmgMul: 3.06, guaranteed: true, professionSpend: 0.09, desc: 'Release a shower of flowers for 9% more damage per Arrangement spent. Base damage is ~3.06x.' },
  { ...Z, cls: 'wildlife_rescuer', mode: 'ranged', id: 'net_cast', name: 'Net Cast', icon: '🥅', dmgMul: 1.45, professionGain: 1, desc: 'Cast the net to build extra Patience. Switching targets resets it. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'wildlife_rescuer', mode: 'ranged', id: 'soft_capture', name: 'Soft Capture', icon: '🥅', dmgMul: 1.56, stun: 2, professionSpend: 0.10, desc: 'Gain 10% damage per Patience spent and hold your target for two ticks. Base damage is ~1.56x.' },
  { ...C, cls: 'wildlife_rescuer', mode: 'ranged', id: 'field_gloves', name: 'Field Gloves', icon: '🧤', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming blows for four ticks. Your next net cast builds extra Patience. Base damage is ~1.26x.' },
  { ...B, cls: 'wildlife_rescuer', mode: 'ranged', id: 'rescue_sweep', name: 'Rescue Sweep', icon: '🐾', instant: true, dmgMul: 3.15, guaranteed: true, professionSpend: 0.09, desc: 'Cast a wide net for 9% more damage per Patience spent. Base damage is ~3.15x.' },
  // The Social Influencer: Hype from ring-light flashes, spent going viral.
  { ...Z, cls: 'social_influencer', mode: 'ranged', id: 'ring_light_flash', name: 'Ring Light Flash', icon: '💡', dmgMul: 1.45, professionGain: 1, slowTicks: 2, desc: 'Point the ring light at the target to build extra Hype. The flash slows it for two ticks. It dazzles you a little too, but the lighting is incredible. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'social_influencer', mode: 'ranged', id: 'going_viral', name: 'Going Viral', icon: '📈', dmgMul: 1.52, sunder: 0.05, viral: 0.05, professionSpend: 0.10, professionRadius: 2, desc: 'Spend Hype for 10% more damage per point and break the target’s armour. At three Hype it goes viral: foes within two tiles are hit and catch the armour break too, for about two attention spans (six seconds). Base damage is ~1.52x.' },
  { ...C, cls: 'social_influencer', mode: 'ranged', id: 'sponsored_content', name: 'Sponsored Content', icon: '📦', kind: 'buff', cd: 11, ticks: 7, buff: { reduce: 0.3 }, overhead: '#ad', strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'A brand sent you a free cushion: take 30% less damage for four seconds while #ad hovers over your head. Your next flash builds extra Hype. Base damage is ~1.26x.' },
  { ...B, cls: 'social_influencer', mode: 'ranged', id: 'like_comment_subscribe', name: 'Like, Comment, Subscribe', icon: '🔔', instant: true, dmgMul: 3.1, guaranteed: true, professionSpend: 0.09, desc: 'Beg every monster nearby to engage: 9% more damage per Hype spent, landing on the foes around the target too. Don’t forget to smash that like button. Base damage is ~3.1x.' },
  // The Financial Advisor: Interest from steady casts at one foe, compounding slowly.
  { ...Z, cls: 'financial_advisor', mode: 'magic', id: 'dollar_cost_averaging', name: 'Dollar-Cost Averaging', icon: '🧮', dmgMul: 1.45, guaranteed: true, professionGain: 1, desc: 'Invest the same amount on every cast, whatever the market does: a steady hit that never rolls low and builds extra Interest. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'financial_advisor', mode: 'magic', id: 'compound_interest', name: 'Compound Interest', icon: '📈', dmgMul: 1.55, compound: true, professionSpend: 0.10, desc: 'Spend Interest for 10% more damage per point. The hit also grows by half a percent for every tick you’ve stayed invested in this foe, up to 15%. Very. Slowly. Base damage is ~1.55x.' },
  { ...C, cls: 'financial_advisor', mode: 'magic', id: 'diversify', name: 'Diversify', icon: '🥧', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.26, professionGain: 1, aoe: 1 }, desc: 'Spread your risk: halve incoming blows for four ticks. Your next cast splits off into every foe beside the target, including the ones you didn’t want to fight. Base damage is ~1.26x.' },
  { ...B, cls: 'financial_advisor', mode: 'magic', id: 'past_performance', name: 'Past Performance', icon: '📊', instant: true, dmgMul: 3.06, guaranteed: true, professionSpend: 0.09, desc: 'Present last year’s returns for 9% more damage per Interest spent. Past performance does not guarantee future results. Base damage is ~3.06x.' },
  // The Property Agent: Urgency from every swing ("won't last!"), spent closing the deal.
  { ...Z, cls: 'property_agent', mode: 'melee', id: 'rare_unit', name: 'Rare Unit, Won’t Last', icon: '🪧', dmgMul: 1.45, professionGain: 1, desc: 'Tell the target this unit won’t last: a quick swing that builds extra Urgency. (It has been on the market for two years.) Base damage is ~1.45x.' },
  { ...FINISH, cls: 'property_agent', mode: 'melee', id: 'many_interested_parties', name: 'Many Interested Parties', icon: '👥', dmgMul: 1.52, professionSpend: 0.10, professionFull: 2, desc: 'Spend Urgency for 10% more damage per point. At full Urgency the other buyers turn up: foes within two tiles are hit too. Base damage is ~1.52x.' },
  { ...C, cls: 'property_agent', mode: 'melee', id: 'viewing_by_appointment', name: 'Viewing by Appointment', icon: '📅', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Viewing strictly by appointment: halve incoming blows for four ticks while you’re running ten minutes late. Your next swing builds extra Urgency. Base damage is ~1.26x.' },
  { ...B, cls: 'property_agent', mode: 'melee', id: 'close_the_deal', name: 'Close the Deal', icon: '🤝', instant: true, dmgMul: 3.1, guaranteed: true, professionSpend: 0.09, desc: 'Get it signed before anyone changes their mind: 9% more damage per Urgency spent. SOLD! Base damage is ~3.1x.' },
  // The Middle Manager: an Agenda built from action items, spent on Synergy.
  { ...Z, cls: 'middle_manager', mode: 'magic', id: 'low_hanging_fruit', name: 'Low-Hanging Fruit', icon: '🍒', dmgMul: 1.45, professionGain: 1, execute: 0.5, desc: 'Go for the quick win: a cast that builds extra Agenda and deals 50% more to a foe under 35% life. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'middle_manager', mode: 'magic', id: 'synergy', name: 'Synergy', icon: '🔄', dmgMul: 1.55, professionSpend: 0.11, desc: 'Leverage the whole Agenda for 11% more damage per point spent. Nobody is sure what it means, but it hits hard. Base damage is ~1.55x.' },
  { ...C, cls: 'middle_manager', mode: 'magic', id: 'out_of_office', name: 'Out of Office', icon: '🏖️', kind: 'buff', cd: 11, ticks: 7, buff: { reduce: 0.3 }, overhead: 'Out of office', strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Set an auto-reply: take 30% less damage for four seconds while “Out of office” hovers over your head. Your next cast builds extra Agenda. Base damage is ~1.26x.' },
  { ...B, cls: 'middle_manager', mode: 'magic', id: 'reply_all', name: 'Reply All', icon: '📧', instant: true, dmgMul: 3.06, guaranteed: true, professionSpend: 0.09, desc: 'Copy in absolutely everyone: 9% more damage per Agenda spent, landing on every foe around the target too. Nobody asked to be cc’d. Base damage is ~3.06x.' },
  // The Startup Founder: Runway from pitch-deck slides, spent on growth that
  // stays flat for ages and then shoots up (Hockey-Stick Growth squares it).
  { ...Z, cls: 'startup_founder', mode: 'ranged', id: 'disrupt', name: 'Disrupt', icon: '💥', dmgMul: 1.45, professionGain: 1, desc: 'Fling a quick slide that builds extra Runway. Nobody asked for it, which is how you know it’s disruptive. Base damage is ~1.45x.' },
  { ...FINISH, cls: 'startup_founder', mode: 'ranged', id: 'hockey_stick_growth', name: 'Hockey-Stick Growth', icon: '📈', dmgMul: 1.62, hockey: true, professionSpend: 0.02, desc: 'Spend Runway on growth that is flat for ages, then straight up: 2% more damage per point squared (+2% at one point, +8% at two, +32% at four, +50% at five). The investor deck only shows the last bit. Base damage is ~1.62x.' },
  { ...C, cls: 'startup_founder', mode: 'ranged', id: 'pivot', name: 'Pivot', icon: '🔄', kind: 'buff', cd: 11, ticks: 6, buff: { dodge: 0.35 }, overhead: 'Totally planned', strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Change direction completely: gain 35 percentage points of dodge for four seconds. You always meant to do this. Your next slide builds extra Runway. Base damage is ~1.26x.' },
  { ...B, cls: 'startup_founder', mode: 'ranged', id: 'series_a', name: 'Series A', icon: '🦄', instant: true, dmgMul: 3.1, guaranteed: true, professionSpend: 0.09, desc: 'Close the round for 9% more damage per Runway spent, and every foe around the target gets diluted too. New runway: about 18 months. It is always about 18 months. Base damage is ~3.1x.' },
  // The Personal Trainer: Reps from heavy kettlebell swings, spent on a burn
  // that keeps going after the set (professionCombat.js tickProfession).
  { ...Z, cls: 'personal_trainer', mode: 'melee', id: 'one_more_rep', name: 'One More Rep', icon: '🏋️', dmgMul: 1.46, professionGain: 1, desc: 'Just one more rep: a quick swing that builds an extra Rep. It is never actually just one more. Base damage is ~1.46x.' },
  { ...FINISH, cls: 'personal_trainer', mode: 'melee', id: 'feel_the_burn', name: 'Feel the Burn', icon: '🔥', dmgMul: 1.52, burn: 0.06, professionSpend: 0.10, desc: 'Spend Reps for 10% more damage per point, and the target keeps feeling the burn: 6% of the blow again every tick for four ticks. That means it’s working. Base damage is ~1.52x.' },
  { ...C, cls: 'personal_trainer', mode: 'melee', id: 'protein_shake', name: 'Protein Shake', icon: '🥤', kind: 'buff', cd: 11, ticks: 6, healFrac: 0.04, buff: { mend: 0.03 }, overhead: 'Gains!', strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Chug a shake between sets: recover 4% of your life at once and 3% more every tick for five ticks. Tastes of chalk and vanilla. Your next swing builds an extra Rep. Base damage is ~1.26x.' },
  { ...B, cls: 'personal_trainer', mode: 'melee', id: 'never_skip_leg_day', name: 'Never Skip Leg Day', icon: '🦵', instant: true, dmgMul: 3.05, guaranteed: true, stun: 2, professionSpend: 0.09, desc: 'A full squat into a kettlebell swing: 9% more damage per Rep spent, and the target’s legs give way for two ticks. Base damage is ~3.05x.' },
];
const neighbourhoodFinishers = [
  { aoe: 1, professionRadius: 2, lifesteal: 0.15 },
  { aoe: 1, professionRadius: 2, stun: 1 },
  { professionSunder: 0.025, stun: 1 },
  { professionSunder: 0.03, bleed: 0.08 },
  { aoe: 1, professionRadius: 2, lifesteal: 0.09 },
  { professionSunder: 0.03, pierce: 12 },
  { professionSunder: 0.02, lifesteal: 0.24 },
  { aoe: 1, professionRadius: 2, crit: true },
  { aoe: 1, professionRadius: 2, slowTicks: 4 },
  { aoe: 1, professionRadius: 3, stun: 1 },
];
const finisherEffects = [
  'Recover 15% of damage dealt and splash nearby foes.',
  'Briefly stun the target and splash nearby foes.',
  'Briefly stun the target and expose its armour with each point. Deal 15% more damage within two tiles of your stanchion line.',
  'Make the target bleed and expose its armour with each point.',
  'Recover 9% of damage dealt and splash nearby foes.',
  'Pierce 12 armour and expose the target’s armour with each point.',
  'Recover 24% of damage dealt and expose the target’s armour with each point.',
  'Land a critical flash that splashes nearby foes. After Test Flash, move sideways to spend the frame for 10% more damage, or 20% more from within four tiles.',
  'Slow the target and splash nearby foes.',
  'Briefly stun the target and splash up to three tiles at three points.',
];

ABILITIES.push(...professionSkills, ...NEIGHBOURHOOD_PROFESSIONS.flatMap(({ id, style, techniques, resource }, index) => {
  const [basic, finish, utility, ultimate] = techniques;
  const data = (key, name) => ({ id: neighbourhoodTechniqueId(id, key), cls: id, mode: style, name });
  const marshal = id === 'queue_marshal';
  const frameNote = id === 'event_photographer' ? ' Frame the foe for twelve ticks. Moving sideways while keeping it in reach sets up your next shot.' : '';
  const orderNote = marshal ? ' Build one more Order within two tiles of your stanchion line.' : '';
  const guard = style === 'melee'
    ? { kind: 'guard', guardTicks: 5, counter: 0.25, desc: 'Halve damage for five ticks and return 25% of each blow.'
      + (marshal ? ' Set a stanchion line for eight ticks that slows ordinary foes crossing it.' : '') }
    : style === 'ranged'
      ? { kind: 'buff', ticks: 9, buff: { haste: 35 }, strike: { dmgMul: 1.25, professionGain: 1 }, desc: `Gain 35% attack speed for nine ticks. The next hit deals 1.25x damage and builds an extra ${resource}.` }
      : { kind: 'heal', healFrac: 0.14, strike: { dmgMul: 1.25, professionGain: 1 }, desc: `Restore 14% of life. The next hit deals 1.25x damage and builds an extra ${resource}.` };
  const hits = style === 'ranged' ? 4 : style === 'melee' ? 2 : 1;
  const power = style === 'ranged' ? 0.84 : style === 'melee' ? 1.62 : 3.4;
  return [
    { ...Z, ...data('Z', basic), dmgMul: 1.48, guaranteed: true, professionGain: 1, desc: `A 1.48x hit that builds an extra ${resource}.${frameNote}${orderNote}` },
    { ...FINISH, ...data('X', finish), dmgMul: 1.58, professionSpend: 0.10, ...neighbourhoodFinishers[index],
      desc: `A 1.58x hit with 10% more damage per ${resource} spent. ${finisherEffects[index]}` },
    { ...C, ...data('C', utility), build: 5, ...guard },
    { ...B, ...data('B', ultimate), hits, dmgMul: power, instant: true, guaranteed: true, professionSpend: 0.08,
      desc: `Hit every foe in the area ${hits} times at ${power}x damage per hit. Each ${resource} spent adds 8% damage.` },
  ];
}));

// Every ultimate (B) is the area skill: it also hits every monster within
// AOE_TILES of the target for the same damage (the Dancer's Grand Finale
// already lashes everything in reach).
export const AOE_TILES = 3;
for (const a of ABILITIES) {
  // Reduce the live cooldown by a further quarter. Round each balance pass
  // to whole ticks, with a minimum of one tick.
  const previous = Math.min(a.cd - 1, Math.round(a.cd * 0.8));
  a.cd = Math.max(1, Math.min(previous - 1, Math.round(previous * 0.75)));
  if (a.key === 'B' && a.kind === 'attack' && !a.sweep) { a.aoe = AOE_TILES; a.desc += ` Hits every monster within ${AOE_TILES} tiles of ${a.groundAim ? 'that spot' : 'the target'} too.`; }
  if (a.kind === 'attack' || a.strike) a.desc += ` ${ACTIVE_STRIKE_NOTE}`;
}

export const CLASS_TECHNIQUE_LEVEL = 25;
const baseUtility = new Map(ABILITIES.filter(({ key, cls }) => key === 'C' && cls).map((skill) => [skill.cls, skill]));
const techniqueData = { ...CLASSIC_TECHNIQUES, ...PROFESSION_TECHNIQUES, ...NEIGHBOURHOOD_TECHNIQUES };
export const CLASS_TECHNIQUES = Object.fromEntries(Object.entries(techniqueData).map(([cls, data]) => {
  const base = baseUtility.get(cls);
  const desc = data.kind === 'attack' || data.strike ? `${data.desc} ${ACTIVE_STRIKE_NOTE}` : data.desc;
  const technique = {
    cost: 0, cd: 12, ...data, desc, id: `${cls}_technique`, cls, key: 'C', tier: 'basic',
    mode: base?.mode ?? (cls === 'dancer' ? 'dance' : null), art: data.art ?? base?.id ?? 'brace',
    unlock: data.unlock ?? CLASS_TECHNIQUE_LEVEL, alternate: true,
  };
  return [cls, technique];
}));
export const ABILITY_BY_ID = Object.fromEntries([...ABILITIES, ...Object.values(CLASS_TECHNIQUES)].map((a) => [a.id, a]));

const SLOT_ORDER = ['Z', 'X', 'C', 'V', 'B'];
/** The five abilities on the bar, in hotkey order: your class's own where it
 *  has one for that key, else the style's general one (players without a
 *  class, and the Dancer, use the general set). */
export function abilitiesFor(mode, cls = null) {
  return SLOT_ORDER.map((k) => (cls && ABILITIES.find((a) => a.key === k && a.cls === cls && a.mode === mode))
    || ABILITIES.find((a) => a.key === k && !a.cls && (!a.mode || a.mode === mode))).filter(Boolean);
}
