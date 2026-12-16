import { NEIGHBOURHOOD_PROFESSIONS, neighbourhoodTechniqueId } from './neighbourhoodProfessions.js';
import { CLASSIC_TECHNIQUES } from './classicTechniques.js';
import { PROFESSION_TECHNIQUES } from './professionTechniques.js';
import { NEIGHBOURHOOD_TECHNIQUES } from './neighbourhoodTechniques.js';
import { AWORTHY_RESOLVE_SHORTCUT, CLASS_TECHNIQUE_SHORTCUT } from './keyboard.js';
import { ACTIVE_SKILL_DAMAGE_MULT, TICK_MS } from '../config.js';

export { CLASS_TECHNIQUE_SHORTCUT };
// Active combat abilities, each with a cooldown in game ticks. (Adrenaline,
// which once paid for them, was taken out in December 2026: skills are free
// apart from a Merchant's coins and a Zealot's life. `cost` is kept as the
// skill's tier weight, which sets a Merchant's coin price.)
//
// kind:
//   'attack' — immediate against a target in reach, otherwise readied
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
// All offensive skills, including basics and strikes attached to support
// skills, fire immediately once a valid target is in range.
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
//   'attack' — strike immediately or ready the hit until a target is in range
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
// `instant` marks all active strikes, including those with no resource cost.
export const EXECUTE_BELOW = 0.35;
// Offensive riders (the skills rework): every skill now carries some damage.
//   strike  on a buff, guard or heal: an immediate blow with these modifiers.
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
export const ACTIVE_STRIKE_NOTE = `Skill hits gain ${Math.round((ACTIVE_SKILL_DAMAGE_MULT - 1) * 100)}% damage after the damage roll.`;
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
  { ...Z, id: 'power_strike', name: 'Power Strike', icon: '💥', mode: 'melee', dmgMul: 1.8, guaranteed: true, desc: 'Put your weight behind your next melee blow.' },
  { ...BF, id: 'battle_cry', name: 'Battle Cry', icon: '📣', mode: 'melee', buff: { dmg: 0.4 }, strike: { dmgMul: 1.73, guaranteed: true }, desc: 'Strike your target and deal 40% more damage for 9 seconds.' },
  // ---- Ranged (bows) ----
  { ...Z, id: 'snapshot', name: 'Snapshot', icon: '🏹', mode: 'ranged', hits: 2, dmgMul: 0.9, desc: 'Fire a quick double shot at your target.' },
  { ...BF, id: 'focus', name: 'Focus', icon: '🧘', mode: 'ranged', buff: { haste: 60 }, strike: { dmgMul: 1.73, guaranteed: true }, desc: 'Take a steady shot and attack 60% faster for 9 seconds.' },
  // ---- Magic (staves) ----
  { ...Z, id: 'arcane_surge', name: 'Arcane Surge', icon: '✨', mode: 'magic', dmgMul: 1.8, guaranteed: true, desc: 'Channel extra power into your next spell.' },
  { ...BF, id: 'mana_flow', name: 'Mana Flow', icon: '💠', mode: 'magic', buff: { dmg: 0.4 }, strike: { dmgMul: 1.73, guaranteed: true }, desc: 'Unleash a spell and deal 40% more damage for 9 seconds.' },
  // ---- Dance (whips) ----
  { ...Z, id: 'crack', name: 'Chain Crack', icon: '💫', mode: 'dance', cd: 3, dmgMul: 1.56, guaranteed: true, stun: 1, chain: 3, desc: 'Stun your target for 1.2 seconds and bounce the lash to up to three more foes. Each bounce reaches up to 3 tiles, deals 60% of the opening hit and stuns for 1.2 seconds.' },
  { ...BF, id: 'tempo', name: 'Tempo', icon: '🎶', mode: 'dance', buff: { haste: 60, dmg: 0.23 }, rhythm: 5, strike: { dmgMul: 1.61, guaranteed: true }, desc: 'Lash your target and fill Rhythm. Attack 60% faster and deal 23% more damage for 9 seconds.' },
  // ---- Shared ----
  { ...C, id: 'brace', name: 'Brace', icon: '🛡️', cd: 6, kind: 'guard', guardTicks: 4, reduce: 0.5, counter: 0.52, desc: 'Halve incoming damage for 2.4 seconds and return 52% of each blow\'s damage before your guard reduces it.' },
  { id: 'second_wind', name: 'Second Wind', key: 'V', icon: '💚', cost: 0, cd: 60, kind: 'heal', tier: 'basic',
    unlock: 1, healFrac: 0.3, desc: 'Immediately recover 30% of your maximum life.' },
  // ---- Ultimates ----
  { ...B, id: 'onslaught', name: 'Onslaught', icon: '⚡', mode: 'melee', hits: 4, dmgMul: 1.13, guaranteed: true, bleed: 0.1,
    desc: 'Unleash a flurry of strikes. For 4 seconds, follow-up hits on the main target deal extra bleed damage equal to 10% of the opening hit.' },
  { ...B, id: 'arrow_storm', name: 'Arrow Storm', icon: '🌧️', mode: 'ranged', hits: 5, dmgMul: 1.06, guaranteed: true, instant: true,
    desc: 'Rain a volley down on your target.' },
  { ...B, id: 'meteor', name: 'Meteor', icon: '☄️', mode: 'magic', dmgMul: 4.25, guaranteed: true, instant: true, stun: 2,
    desc: 'Call down a meteor and stun your main target for 2.4 seconds.' },
  { ...B, id: 'grand_finale', name: 'Grand Finale', icon: '🎭', mode: 'dance', hits: 5, dmgMul: 1.19, guaranteed: true, sweep: true, rhythm: 5,
    desc: 'Sweep every foe within attack range and finish at full Rhythm.' },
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
  { ...Z, id: 'backstab', cls: 'rogue', mode: 'melee', name: 'Backstab', icon: '🗡️', dmgMul: 1.56, execute: 1, desc: 'Aim for a weak spot. Double the damage if your target starts below 35% life.' },
  { ...BF, id: 'shadow_step', cls: 'rogue', mode: 'melee', name: 'Shadow Step', icon: '🌑', buff: { crit: 0.3, haste: 50 }, strike: { dmgMul: 1.5, crit: true, execute: 1 }, desc: 'Open with a guaranteed critical hit that deals double damage if your target starts below 35% life. Gain 30 percentage points of critical chance and 50% attack speed for 9 seconds.' },
  { ...C, id: 'vanish', cls: 'rogue', mode: 'melee', name: 'Vanish', icon: '💨', kind: 'buff', ticks: 5, buff: { dodge: 0.6 }, strike: { dmgMul: 1.38, crit: true }, desc: 'Gain 60 percentage points of dodge chance for 3 seconds, with half that bonus against heavy blows. This strike is a guaranteed critical hit.' },
  { ...B, id: 'assassinate', cls: 'rogue', mode: 'melee', name: 'Assassinate', icon: '☠️', hits: 3, dmgMul: 1.31, guaranteed: true, crit: true, execute: 1, bleed: 0.06, desc: 'Every strike is a critical hit. Deal double damage if your main target starts below 35% life, and for 4 seconds follow-up hits on that target deal extra bleed damage equal to 6% of the opening hit.' },
  // Swordsman: swords. The all-rounder: builds when struck, counters, parries.
  // (Battle Focus went from +40% to +90% damage. Since basic attacks slowed and each hit
  // grew to match (#1105), the Swordsman had fallen from 0.91 to 0.57 of the median class
  // in real boss fights at level 300 (tests/boss-types.test.mjs; 0.44 against a plated
  // boss); now about 0.78, and 1.06 of the median class on one-target dummies there. Some
  // threshold buffs are worth as much: Shadow Clone repeats every hit, Fan the Hammer and
  // Adrenaline Rush double the attack speed.)
  { ...Z, id: 'riposte', cls: 'swordsman', mode: 'melee', name: 'Riposte', icon: '⚔️', dmgMul: 1.68, guaranteed: true, guard: 2, desc: 'Cut and bring your guard up, halving incoming damage for 1.2 seconds.' },
  { ...BF, id: 'battle_focus', cls: 'swordsman', mode: 'melee', name: 'Battle Focus', icon: '🎯', buff: { dmg: 0.9, reduce: 0.2 }, strike: { dmgMul: 1.73, guaranteed: true }, desc: 'Strike your target. For 9 seconds, deal 90% more damage and take 20% less.' },
  { ...C, id: 'parry', cls: 'swordsman', mode: 'melee', name: 'Parry', icon: '🤺', cd: 9, kind: 'guard', guardTicks: 4, build: 10, counter: 0.69, desc: 'Halve incoming damage for 2.4 seconds and return 69% of each blow\'s damage before your guard reduces it.' },
  { ...B, id: 'heroic_strike', cls: 'swordsman', mode: 'melee', name: 'Heroic Strike', icon: '🦸', dmgMul: 4, guaranteed: true, cleave: 2, desc: 'Deliver a heavy blow with up to double the usual cleave damage.' },
  // Corsair: dual scimitars. Many quick hits, each building a little.
  { ...Z, id: 'cutlass_flurry', cls: 'corsair', mode: 'melee', name: 'Cutlass Flurry', icon: '🏴‍☠️', build: 8, hits: 3, dmgMul: 0.72, desc: 'Carve into your target with a burst of rapid strikes.' },
  { ...BF, id: 'sea_legs', cls: 'corsair', mode: 'melee', name: 'Sea Legs', icon: '🌊', buff: { haste: 80, dodge: 0.15 }, strike: { hits: 2, dmgMul: 0.92, guaranteed: true }, desc: 'Open with rapid cuts. For 9 seconds, attack 80% faster and gain 15 percentage points of dodge chance, with half the dodge bonus against heavy blows.' },
  { ...C, id: 'grog', cls: 'corsair', mode: 'melee', name: 'Swig of Grog', icon: '🍺', cd: 22, kind: 'heal', healFrac: 0.15, strike: { dmgMul: 1.61, guaranteed: true }, desc: 'Recover 15% of your maximum life and deliver a powered-up strike.' },
  { ...B, id: 'broadside', cls: 'corsair', mode: 'melee', name: 'Broadside', icon: '💣', hits: 6, dmgMul: 0.81, guaranteed: true, stun: 1, desc: 'Unleash a burst of cuts and stun your main target for 1.2 seconds.' },
  // Paladin: maces. Holy sustain: builds when struck, heals as it smites.
  { ...Z, id: 'smite', cls: 'paladin', mode: 'melee', name: 'Smite', icon: '✝️', dmgMul: 1.68, guaranteed: true, lifesteal: 0.2, desc: 'Heal for 20% of the damage your blow deals.' },
  { ...BF, id: 'holy_aura', cls: 'paladin', mode: 'melee', name: 'Holy Aura', icon: '😇', buff: { lifesteal: 0.15, reduce: 0.25, thorns: 0.44, dmg: 0.12 }, strike: { dmgMul: 1.73, guaranteed: true, lifesteal: 0.2 }, desc: 'Smite your target and heal for an extra 20% of that blow\'s damage. For 9 seconds, deal 12% more damage, take 25% less, heal for 15% of the damage you deal and return 44% of incoming blows before the aura reduces them.' },
  { ...C, id: 'lay_on_hands', cls: 'paladin', mode: 'melee', name: 'Lay on Hands', icon: '🙌', cd: 30, kind: 'heal', healFrac: 0.3, strike: { dmgMul: 1.61, guaranteed: true }, desc: 'Recover 30% of your maximum life and deliver a powered-up strike.' },
  { ...B, id: 'divine_hammer', cls: 'paladin', mode: 'melee', name: 'Divine Hammer', icon: '🔨', dmgMul: 4, guaranteed: true, lifesteal: 0.5, stun: 2, desc: 'Stun your main target for 2.4 seconds and heal for half the damage dealt by the strike.' },
  // Knight: longswords. The wall: builds most when struck.
  { ...Z, id: 'lance_thrust', cls: 'knight', mode: 'melee', name: 'Lance Thrust', icon: '🛡️', dmgMul: 1.68, guaranteed: true, desc: 'Drive a heavy thrust into your target.' },
  { ...BF, id: 'shield_wall', cls: 'knight', mode: 'melee', name: 'Shield Wall', icon: '🛡️', buff: { reduce: 0.4, dmg: 0.23, thorns: 0.58 }, strike: { dmgMul: 1.5, guaranteed: true, stun: 2 }, desc: 'Bash your target, stunning it for 2.4 seconds. For 9 seconds, take 40% less damage, deal 23% more and return 58% of incoming blows before the shield reduces them.' },
  { ...C, id: 'hold_fast', cls: 'knight', mode: 'melee', name: 'Hold Fast', icon: '🏰', cd: 11, kind: 'guard', guardTicks: 6, build: 5, counter: 0.52, desc: 'Halve incoming damage for 3.6 seconds and return 52% of each blow\'s damage before your guard reduces it.' },
  { ...B, id: 'dragonbane', cls: 'knight', mode: 'melee', name: 'Dragonbane', icon: '🐉', dmgMul: 4.38, guaranteed: true, sunder: 0.15, desc: 'Crack your main target\'s armour for 6 seconds. Your attacks against it deal 15% more damage while the break lasts, or 22.5% more against Thick-hided bosses.' },
  // Berserker: battleaxes. Rage: builds faster when hurt and on every kill.
  { ...Z, id: 'axe_cleave', cls: 'berserker', mode: 'melee', name: 'Great Cleave', icon: '🪓', dmgMul: 1.56, cleave: 2, bleed: 0.05, desc: 'Deal up to double your usual cleave damage. For 4 seconds, follow-up hits on the main target deal extra bleed damage equal to 5% of the opening hit.' },
  { ...BF, id: 'berserk_rage', cls: 'berserker', mode: 'melee', name: 'Berserk Rage', icon: '😡', buff: { dmg: 0.52, haste: 40 }, strike: { hits: 2, dmgMul: 0.81, cleave: 2 }, desc: 'Open with frenzied chops that deal up to double your usual cleave damage. Deal 52% more damage and attack 40% faster for 9 seconds.' },
  { ...C, id: 'blood_frenzy', cls: 'berserker', mode: 'melee', name: 'Blood Frenzy', icon: '🩸', kind: 'buff', ticks: 8, buff: { lifesteal: 0.25, dmg: 0.35 }, desc: 'For 4.8 seconds, deal 35% more damage and heal for 25% of the damage you deal.' },
  { ...B, id: 'rampage', cls: 'berserker', mode: 'melee', name: 'Rampage', icon: '😡', hits: 4, dmgMul: 1.19, guaranteed: true, cleave: 2, bleed: 0.06, desc: 'Chop through the pack with up to double the usual cleave damage. For 4 seconds, follow-up hits on the main target deal extra bleed damage equal to 6% of the opening hit.' },
  // Juggernaut: warhammers. Stuns and soaks: builds when struck.
  { ...Z, id: 'earthshaker', cls: 'juggernaut', mode: 'melee', name: 'Earthshaker', icon: '🌋', cd: 3, dmgMul: 1.56, stun: 1, cleave: 1.5, desc: 'Stun your target for 1.2 seconds and deal 50% more cleave damage.' },
  { ...BF, id: 'iron_skin', cls: 'juggernaut', mode: 'melee', name: 'Iron Skin', icon: '🪨', buff: { reduce: 0.35, dmg: 0.29, thorns: 0.51 }, strike: { dmgMul: 1.73, guaranteed: true, stun: 2, cleave: 1.5 }, desc: 'Slam your target, stunning it for 2.4 seconds and dealing 50% more cleave damage. For 9 seconds, take 35% less damage, deal 29% more and return 51% of incoming blows before the buff reduces them.' },
  { ...C, id: 'unbreakable', cls: 'juggernaut', mode: 'melee', name: 'Unbreakable', icon: '🗿', cd: 11, kind: 'guard', guardTicks: 6, build: 5, counter: 0.52, desc: 'Halve incoming damage for 3.6 seconds and return 52% of each blow\'s damage before your guard reduces it.' },
  { ...B, id: 'cataclysm', cls: 'juggernaut', mode: 'melee', name: 'Cataclysm', icon: '💥', dmgMul: 4.63, guaranteed: true, stun: 3, cleave: 2, desc: 'Quake the ground under your main target, stunning it for 3.6 seconds and dealing up to double the usual cleave damage.' },
  // Gladiator: two-handed swords. Plays to the crowd: every kill builds big.
  { ...Z, id: 'arena_sweep', cls: 'gladiator', mode: 'melee', name: 'Arena Sweep', icon: '🏟️', dmgMul: 1.5, cleave: 2, desc: 'Sweep through the pack with up to double the usual cleave damage.' },
  { ...BF, id: 'crowd_roar', cls: 'gladiator', mode: 'melee', name: 'Crowd\'s Roar', icon: '🏟️', buff: { dmg: 0.4, crit: 0.15 }, strike: { dmgMul: 1.5, guaranteed: true, cleave: 2 }, desc: 'Open with a sweep that deals up to double your usual cleave damage. For 9 seconds, deal 40% more damage and gain 15 percentage points of critical chance.' },
  { ...C, id: 'victory_rush', cls: 'gladiator', mode: 'melee', name: 'Victory Rush', icon: '🏅', cd: 22, kind: 'heal', healFrac: 0.2, build: 10, strike: { dmgMul: 1.61, guaranteed: true }, desc: 'Recover 20% of your maximum life and deliver a powered-up strike.' },
  { ...B, id: 'champions_wrath', cls: 'gladiator', mode: 'melee', name: 'Champion\'s Wrath', icon: '🏆', hits: 3, dmgMul: 1.56, guaranteed: true, cleave: 2, sunder: 0.05, desc: 'Strike with up to double the usual cleave damage and crack your main target\'s armour for 6 seconds. Your attacks against it deal 5% more damage, or 7.5% more against Thick-hided bosses.' },
  // Lancer: spears. Reach and a set spear against charges.
  { ...Z, id: 'impale', cls: 'lancer', mode: 'melee', name: 'Impale', icon: '🔱', dmgMul: 1.68, guaranteed: true, bleed: 0.03, desc: 'Pierce your target. For 4 seconds, follow-up hits deal extra bleed damage equal to 3% of the opening hit.' },
  { ...BF, id: 'phalanx_stance', cls: 'lancer', mode: 'melee', name: 'Phalanx Stance', icon: '🔱', buff: { dmg: 0.35, reduce: 0.25, thorns: 0.44 }, strike: { dmgMul: 1.61, guaranteed: true, stun: 1 }, desc: 'Thrust into your target, stunning it for 1.2 seconds. For 9 seconds, deal 35% more damage, take 25% less and return 44% of incoming blows before the stance reduces them.' },
  { ...C, id: 'set_spear', cls: 'lancer', mode: 'melee', name: 'Set Spear', icon: '📍', cd: 8, kind: 'attack', dmgMul: 1.25, stun: 2, build: 8, desc: 'Ready a braced thrust that stuns your target for 2.4 seconds.' },
  { ...B, id: 'phalanx', cls: 'lancer', mode: 'melee', name: 'Phalanx', icon: '🛡️', hits: 4, dmgMul: 1.19, guaranteed: true, sunder: 0.1, desc: 'Drive into your main target and crack its armour for 6 seconds. Your attacks against it deal 10% more damage while the break lasts, or 15% more against Thick-hided bosses.' },
  // Brawler: claws. Crit-hungry and fast.
  { ...Z, id: 'rend', cls: 'brawler', mode: 'melee', name: 'Rend', icon: '🐾', build: 8, hits: 2, dmgMul: 0.73, crit: true, desc: 'Every slash is a guaranteed critical hit.' },
  { ...BF, id: 'adrenaline_rush', cls: 'brawler', mode: 'melee', name: 'Adrenaline Rush', icon: '💢', cd: 16, buff: { haste: 100 }, strike: { hits: 2, dmgMul: 0.75 }, desc: 'Open with a quick one-two and gain 100% attack speed for 9 seconds.' },
  { ...C, id: 'feral_instinct', cls: 'brawler', mode: 'melee', name: 'Feral Instinct', icon: '🐈', kind: 'buff', ticks: 8, buff: { dodge: 0.3, lifesteal: 0.1 }, strike: { dmgMul: 1.25, crit: true }, desc: 'For 4.8 seconds, gain 30 percentage points of dodge chance and heal for 10% of the damage you deal. The dodge bonus is halved against heavy blows. This strike is a guaranteed critical hit.' },
  { ...B, id: 'feral_frenzy', cls: 'brawler', mode: 'melee', name: 'Feral Frenzy', icon: '😼', hits: 8, dmgMul: 0.56, guaranteed: true, desc: 'Overwhelm your target in a flurry of strikes.' },
  // Samurai: katanas. Precision: crits build, the draw-cut finishes.
  { ...Z, id: 'iaijutsu', cls: 'samurai', mode: 'melee', name: 'Iaijutsu', icon: '🎌', dmgMul: 1.45, crit: true, desc: 'Draw and cut for a guaranteed critical hit. Within 3.6 seconds of blocking with Scabbard Check, use Iaijutsu on that attacker to deal 20% more damage with 12 extra armour pierce.' },
  { ...BF, id: 'bushido', cls: 'samurai', mode: 'melee', name: 'Bushido', icon: '🎌', buff: { crit: 0.3, dmg: 0.23 }, strike: { dmgMul: 1.5, crit: true }, desc: 'Open with a guaranteed critical hit. For 9 seconds, gain 30 percentage points of critical chance and deal 23% more damage.' },
  { ...C, id: 'meditate', cls: 'samurai', mode: 'melee', name: 'Meditate', icon: '🧘', cd: 22, kind: 'heal', healFrac: 0.2, build: 15, strike: { dmgMul: 1.25, crit: true }, desc: 'Recover 20% of your maximum life. This strike is a guaranteed critical hit.' },
  { ...B, id: 'thousand_cuts', cls: 'samurai', mode: 'melee', name: 'Thousand Cuts', icon: '🌸', hits: 6, dmgMul: 0.78, guaranteed: true, execute: 0.5, bleed: 0.06, desc: 'Deal 50% more damage if your main target starts below 35% life. For 4 seconds, follow-up hits on that target deal extra bleed damage equal to 6% of the opening hit.' },
  // Halberdier: halberds. Holds the line against a crowd.
  { ...Z, id: 'reaping_arc', cls: 'halberdier', mode: 'melee', name: 'Reaping Arc', icon: '🌙', dmgMul: 1.56, cleave: 2, desc: 'Swing through the pack with up to double the usual cleave damage.' },
  { ...BF, id: 'hold_the_line', cls: 'halberdier', mode: 'melee', name: 'Hold the Line', icon: '🚩', buff: { reduce: 0.3, dmg: 0.29, thorns: 0.44 }, strike: { dmgMul: 1.61, guaranteed: true, cleave: 2, stun: 1 }, desc: 'Sweep with up to double the usual cleave damage and stun your target for 1.2 seconds. For 9 seconds, take 30% less damage, deal 29% more and return 44% of incoming blows before the stance reduces them.' },
  { ...C, id: 'stand_firm', cls: 'halberdier', mode: 'melee', name: 'Stand Firm', icon: '⚓', cd: 11, kind: 'guard', guardTicks: 5, build: 5, counter: 0.52, desc: 'Halve incoming damage for 3 seconds and return 52% of each blow\'s damage before your guard reduces it.' },
  { ...B, id: 'iron_tempest', cls: 'halberdier', mode: 'melee', name: 'Iron Tempest', icon: '🌪️', hits: 3, dmgMul: 1.44, guaranteed: true, cleave: 2, stun: 1, desc: 'Sweep through the pack with up to double the usual cleave damage and stun your main target for 1.2 seconds.' },
  // Monk: monk knuckles and gloves. Every blow builds Chi (monk.js); these stir it too.
  { ...Z, id: 'twin_fists', cls: 'monk', mode: 'melee', name: 'Twin Fists', icon: '👊', build: 10, hits: 2, dmgMul: 0.84, chi: 1, desc: 'Land a quick one-two and gain 1 extra Chi.' },
  { ...BF, id: 'inner_focus', cls: 'monk', mode: 'melee', name: 'Inner Focus', icon: '🧘', chi: 10, buff: { haste: 50, dmg: 0.23 }, strike: { dmgMul: 1.73, guaranteed: true }, desc: 'Strike with a palm and overflow Chi, restoring 5% of your maximum life and leaving 5 Chi. Attack 50% faster and deal 23% more damage for 9 seconds.' },
  { ...C, id: 'deflecting_palms', cls: 'monk', mode: 'melee', name: 'Deflecting Palms', icon: '🖐️', cd: 9, kind: 'guard', guardTicks: 4, build: 8, counter: 0.69, chi: 2, desc: 'Gain 2 Chi. For 2.4 seconds, halve incoming damage and return 69% of each blow\'s damage before your guard reduces it.' },
  { ...B, id: 'hundred_fists', cls: 'monk', mode: 'melee', name: 'Hundred Fists', icon: '🤜', hits: 7, dmgMul: 0.65, guaranteed: true, stun: 2, chi: 10, desc: 'Unleash a flurry that stuns your main target for 2.4 seconds. Overflow Chi, restoring 5% of your maximum life and leaving 5 Chi before your blows build it again.' },
  // Merchant: canes and A-Worthlings. Pays for skills in coins.
  // (December rework, the owner's ask: every skill a little stronger, and Pay
  // Them Off an attack buff. The Merchant's active buffs reach its A-Worthlings
  // and mercenaries too, see mercenary.js merchantMax.)
  { ...Z, id: 'golden_cane', cls: 'merchant', mode: 'ranged', name: 'Gold Rush', icon: '🪙', hits: 2, dmgMul: 1.05, lifesteal: 0.12, desc: 'Fling coins at your target and heal for 12% of the damage they deal.' },
  { ...BF, id: 'hire_bodyguards', cls: 'merchant', mode: 'ranged', name: 'Hire Bodyguards', icon: '🤝', summon: 3, buff: { dmg: 0.35 }, strike: { hits: 2, dmgMul: 1.05 }, desc: 'Throw a signing bonus at your target and summon up to three A-Worthlings. You and your crew deal 35% more damage for 9 seconds.' },
  { ...C, id: 'pay_off', cls: 'merchant', mode: 'ranged', name: 'Pay Them Off', icon: '💰', kind: 'buff', ticks: 10, buff: { dmg: 0.4, critDmg: 35, haste: 30 }, strike: { dmgMul: 1.4, stun: 2 }, desc: 'For 6 seconds, you and your crew deal 40% more damage, gain 35 percentage points of critical damage and attack 30% faster. Your next throw stuns for 2.4 seconds.' },
  // (The id stays hostile_takeover, its old name, so saves and bars keep it.)
  { ...B, id: 'hostile_takeover', cls: 'merchant', mode: 'ranged', name: 'More Money More Money', icon: '📈', dmgMul: 4.6, guaranteed: true, instant: true, summon: 4, groundAim: true, desc: 'Rain coins on the foe nearest your aim point and summon up to four A-Worthlings. Drag the skill button to aim, or point at the ground and press its key.' },
  // Archer: shortbows. Builds a little with every arrow.
  { ...Z, id: 'quick_volley', cls: 'archer', mode: 'ranged', name: 'Quick Volley', icon: '🏹', build: 10, hits: 2, dmgMul: 0.9, desc: 'Loose a quick pair of shots at your target.' },
  { ...BF, id: 'eagle_eye', cls: 'archer', mode: 'ranged', name: 'Eagle Eye', icon: '🦅', buff: { haste: 60, crit: 0.1 }, strike: { hits: 2, dmgMul: 0.92, guaranteed: true }, desc: 'Open with a pair of shots. For 9 seconds, attack 60% faster and gain 10 percentage points of critical chance.' },
  { ...C, id: 'disengage', cls: 'archer', mode: 'ranged', name: 'Disengage', icon: '🍃', kind: 'buff', ticks: 6, buff: { dodge: 0.4, haste: 30 }, strike: { dmgMul: 1.5, guaranteed: true }, desc: 'For 3.6 seconds, gain 40 percentage points of dodge chance and attack 30% faster. The dodge bonus is halved against heavy blows. Your next shot hits harder.' },
  { ...B, id: 'arrow_rain', cls: 'archer', mode: 'ranged', name: 'Arrow Rain', icon: '🌧️', hits: 6, dmgMul: 1, guaranteed: true, instant: true, desc: 'Rain a tight volley down on your target.' },
  // Ranger: longbows. Patient shots; crits build. Every Ranger skill is a timed
  // damage buff, not a strike (the owner's call): each runs alongside the others
  // (`stack`, see Game.activateAbility), so the Ranger keeps them all up and
  // lets the longbow do the hitting.
  { ...Z, id: 'aimed_shot', cls: 'ranger', mode: 'ranged', name: 'Focused Draw', icon: '🎯', kind: 'buff', stack: true, ticks: 4, buff: { dmg: RANGER_BUFF.draw }, desc: `Deal ${Math.round(RANGER_BUFF.draw * 100)}% more damage for 2.4 seconds.` },
  { ...BF, id: 'steady_aim', cls: 'ranger', mode: 'ranged', name: 'Steady Aim', icon: '🎯', stack: true, buff: { dmg: RANGER_BUFF.aim }, desc: `Deal ${Math.round(RANGER_BUFF.aim * 100)}% more damage for 9 seconds.` },
  { ...C, id: 'camouflage', cls: 'ranger', mode: 'ranged', name: 'Camouflage', icon: '🌿', kind: 'buff', stack: true, ticks: 10, buff: { dodge: 0.5, pierce: RANGER_BUFF.pierce }, desc: `For 6 seconds, gain 50 percentage points of dodge chance and ${RANGER_BUFF.pierce} armour pierce. The dodge bonus is halved against heavy blows.` },
  { ...B, id: 'deadeye', cls: 'ranger', mode: 'ranged', name: 'Deadeye', icon: '👁️', kind: 'buff', stack: true, ticks: 8, buff: { dmg: RANGER_BUFF.deadeye, crit: 1 }, desc: `For 4.8 seconds, every shot is a critical hit and you deal ${Math.round(RANGER_BUFF.deadeye * 100)}% more damage.` },
  // Pistoler: dual pistols. Bullets fly; every one builds.
  { ...Z, id: 'quickdraw', cls: 'pistoler', mode: 'ranged', name: 'Quickdraw', icon: '🔫', build: 10, hits: 2, dmgMul: 0.78, desc: 'Fire a quick double shot at your target.' },
  { ...BF, id: 'fan_the_hammer', cls: 'pistoler', mode: 'ranged', name: 'Fan the Hammer', icon: '🔫', buff: { haste: 100 }, strike: { hits: 3, dmgMul: 0.57 }, desc: 'Open with a burst of shots and gain 100% attack speed for 9 seconds.' },
  { ...C, id: 'dive_roll', cls: 'pistoler', mode: 'ranged', name: 'Dive Roll', icon: '🤸', cd: 15, kind: 'buff', ticks: 4, buff: { dodge: 0.6 }, strike: { hits: 2, dmgMul: 0.75 }, desc: 'Gain 60 percentage points of dodge chance for 2.4 seconds, with half that bonus against heavy blows. Immediately fire two shots.' },
  { ...B, id: 'bullet_hell', cls: 'pistoler', mode: 'ranged', name: 'Bullet Hell', icon: '💥', hits: 8, dmgMul: 0.65, guaranteed: true, instant: true, desc: 'Unleash a rapid barrage on your target.' },
  // Sniper: rifles. Slow, huge rounds: each one builds a lot.
  { ...Z, id: 'deadshot', cls: 'sniper', mode: 'ranged', name: 'Deadshot', icon: '🎯', build: 15, dmgMul: 1.56, guaranteed: true, desc: 'Take a deliberate shot at your target.' },
  { ...BF, id: 'hold_breath', cls: 'sniper', mode: 'ranged', name: 'Hold Your Breath', icon: '🫁', buff: { crit: 0.3, dmg: 0.35 }, strike: { dmgMul: 1.5, crit: true }, desc: 'Open with a guaranteed critical hit. For 9 seconds, gain 30 percentage points of critical chance and deal 35% more damage.' },
  { ...C, id: 'ghillie', cls: 'sniper', mode: 'ranged', name: 'Ghillie Suit', icon: '🌾', kind: 'buff', ticks: 8, buff: { dodge: 0.4, reduce: 0.2 }, strike: { dmgMul: 1.5, guaranteed: true }, desc: 'For 4.8 seconds, gain 40 percentage points of dodge chance and take 20% less damage. The dodge bonus is halved against heavy blows. Your next shot hits harder.' },
  { ...B, id: 'collateral', cls: 'sniper', mode: 'ranged', name: 'Collateral', icon: '💥', dmgMul: 4.5, guaranteed: true, instant: true, desc: 'Fire a heavy shot into the middle of a group. With a rifle, the shot also travels up to 10 tiles past your target.' },
  // Ninja: shurikens. Out of the shadows: crits build.
  { ...Z, id: 'shadow_stars', cls: 'ninja', mode: 'ranged', name: 'Shadow Stars', icon: '✴️', build: 10, hits: 2, dmgMul: 0.84, bleed: 0.08, desc: 'Throw a pair of spinning blades. For 4 seconds, follow-up hits deal extra bleed damage equal to 8% of the opening hit.' },
  { ...BF, id: 'shadow_clone', cls: 'ninja', mode: 'ranged', name: 'Shadow Clone', icon: '💨', buff: { mirror: 1 }, desc: 'A shadow follows you for 9 seconds. It repeats every attack and damaging skill hit at full damage, including both hands and ricochets. It costs no extra resources and does not copy status effects.' },
  { ...C, id: 'smoke_bomb', cls: 'ninja', mode: 'ranged', name: 'Smoke Bomb', icon: '💣', kind: 'buff', ticks: 5, buff: { dodge: 0.6 }, strike: { dmgMul: 1.55, crit: true, aoe: 3, smoke: true }, desc: 'Critically strike your target and blast enemies within 3 tiles of you. Smoke stays where you cast it for 3 seconds. Inside, you are concealed and gain 60 percentage points of dodge chance, or 30 against heavy blows.' },
  { ...B, id: 'thousand_blades', cls: 'ninja', mode: 'ranged', name: 'Thousand Blades', icon: '🌀', hits: 7, dmgMul: 0.73, guaranteed: true, instant: true, desc: 'Send a storm of blades at your target.' },
  // Wizard: staves and rune bursts.
  { ...Z, id: 'elemental_bolt', cls: 'wizard', mode: 'magic', name: 'Elemental Bolt', icon: '✨', dmgMul: 1.8, guaranteed: true, desc: 'Focus the elements into your next spell.' },
  { ...BF, id: 'arcane_power', cls: 'wizard', mode: 'magic', name: 'Arcane Power', icon: '🔮', buff: { dmg: 0.46 }, strike: { dmgMul: 1.84, guaranteed: true }, desc: 'Deal 46% more damage for 9 seconds. The opening bolt instantly bursts for 60% extra damage, hitting up to four foes within 2 tiles of the target.' },
  { ...C, id: 'mana_shield', cls: 'wizard', mode: 'magic', name: 'Mana Shield', icon: '🔵', kind: 'buff', ticks: 10, buff: { reduce: 0.4, thorns: 0.52 }, desc: 'For 6 seconds, take 40% less damage and return 52% of incoming blows before the shield reduces them.' },
  { ...B, id: 'wizard_meteor', cls: 'wizard', mode: 'magic', name: 'Meteor', icon: '☄️', dmgMul: 4.25, guaranteed: true, instant: true, stun: 2, desc: 'Stun your main target for 2.4 seconds.' },
  // Sorcerer: wands. Curses and life-drain; kills feed the dark.
  { ...Z, id: 'hex', cls: 'sorcerer', mode: 'magic', name: 'Hex', icon: '🧿', cd: 3, dmgMul: 1.5, stun: 1, desc: 'Stun your target for 1.2 seconds and curse it for 6 seconds. Chaos Storm or killing a cursed target can spread the remaining curse once to up to three foes within 3 tiles.' },
  { ...BF, id: 'dark_pact', cls: 'sorcerer', mode: 'magic', name: 'Dark Pact', icon: '👻', buff: { haste: 60, lifesteal: 0.1 }, strike: { dmgMul: 1.73, guaranteed: true, lifesteal: 0.3 }, desc: 'Open with a soul bolt that heals for 30% of its damage. For 9 seconds, cast 60% faster and heal for 10% of the damage you deal.' },
  { ...C, id: 'soul_siphon', cls: 'sorcerer', mode: 'magic', name: 'Soul Siphon', icon: '🌀', cd: 11, kind: 'attack', instant: true, dmgMul: 1.26, lifesteal: 0.5, build: 8, desc: 'Heal for half the damage dealt. Against a cursed foe, deal 25% more damage and heal for 75% of the hit.' },
  { ...B, id: 'chaos_storm', cls: 'sorcerer', mode: 'magic', name: 'Chaos Storm', icon: '🌩️', dmgMul: 3.88, guaranteed: true, instant: true, crit: true, desc: 'Strike with a guaranteed critical hit. Hitting a foe marked by Hex can spread the remaining curse once to up to three foes within 3 tiles.' },
  // Priest: holy orbs. Every spell heals a little (priest.js); these heal more, shield and lift its blessings.
  { ...Z, id: 'holy_light', cls: 'priest', mode: 'magic', name: 'Holy Light', icon: '🌟', dmgMul: 1.68, guaranteed: true, lifesteal: 0.25, desc: 'Heal for 25% of the damage your bolt deals.' },
  { ...BF, id: 'uplift', cls: 'priest', mode: 'magic', name: 'Uplift', icon: '✨', faith: 0.25, buff: { bless: 0.5, dmg: 0.35 }, strike: { dmgMul: 1.73, guaranteed: true, lifesteal: 0.3 }, desc: 'Heal for 30% of the opening blast\'s damage and gain a quarter bar of Faith, plus extra from Prayer gear. For 9 seconds, your blessings are 50% stronger and your spells deal 35% more damage.' },
  { ...C, id: 'sanctuary', cls: 'priest', mode: 'magic', name: 'Sanctuary', icon: '🔆', cd: 11, kind: 'guard', guardTicks: 5, build: 5, counter: 0.35, healFrac: 0.12, desc: 'Recover 12% of your maximum life. For 3 seconds, halve incoming damage and return 35% of each blow\'s damage before your guard reduces it.' },
  { ...B, id: 'judgement', cls: 'priest', mode: 'magic', name: 'Judgement', icon: '☀️', dmgMul: 4, guaranteed: true, instant: true, lifesteal: 0.4, unholy: 0.5, desc: 'Deal 50% more damage to undead, spirits and demons. Heal for 40% of the damage dealt by the strike.' },
  // Zealot: a burning censer. Holy fire on every spell (zealot.js); these burn hotter, and two are paid for in life.
  { ...Z, id: 'searing_swing', cls: 'zealot', mode: 'magic', name: 'Searing Swing', icon: '⛓️', dmgMul: 1.56, guaranteed: true, holyfire: 0.05, desc: 'Set your target alight for 5 seconds. Follow-up hits deal extra holy fire damage equal to 5% of the opening hit.' },
  { ...BF, id: 'burning_oath', cls: 'zealot', mode: 'magic', name: 'Burning Oath', icon: '❤️‍🔥', lifeCost: 0.15, buff: { dmg: 0.52, haste: 30 }, strike: { dmgMul: 1.84, guaranteed: true }, desc: 'Spend 15% of your current life to unleash a blazing strike. For 9 seconds, deal 52% more spell damage and cast 30% faster.' },
  { ...C, id: 'rekindle', cls: 'zealot', mode: 'magic', name: 'Rekindle', icon: '🕯️', cd: 22, kind: 'heal', healFrac: 0.2, build: 10, strike: { dmgMul: 1.5, guaranteed: true, holyfire: 0.05 }, desc: 'Recover 20% of your maximum life. This strike lights a holy fire for 5 seconds, adding 5% of the opening hit\'s damage to each follow-up hit.' },
  { ...B, id: 'pillar_of_flame', cls: 'zealot', mode: 'magic', name: 'Pillar of Flame', icon: '🔥', lifeCost: 0.2, dmgMul: 4.75, guaranteed: true, instant: true, holyfire: 0.06, desc: 'Spend 20% of your current life to set your main target alight for 5 seconds. Follow-up hits deal extra holy fire damage equal to 6% of the opening hit.' },
];
ABILITIES.push(...CLASS_ABILITIES);

// The resource multiplies the finishing strike by its per-point value.
// Finishers still deal their base damage on an empty meter.
const FINISH = { ...BF, kind: 'attack', instant: true, guaranteed: true };
const professionSkills = [
  { ...Z, cls: 'hawker', mode: 'melee', id: 'spatula_tap', name: 'Spatula Tap', icon: '🍳', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Heat on hit.' },
  { ...FINISH, cls: 'hawker', mode: 'melee', id: 'wok_sweep', name: 'Wok Sweep', icon: '🍳', dmgMul: 1.5, aoe: 1, professionSpend: 0.10, professionRadius: 2, desc: 'Deal 10% more damage per Heat spent. Hit foes within 1 tile of the target, or 2 tiles if you spend 3 or more Heat.' },
  { ...C, cls: 'hawker', mode: 'melee', id: 'wok_lid', name: 'Wok Lid', icon: '🛡️', kind: 'guard', cd: 9, guardTicks: 4, counter: 0.22, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming damage for 2.4s and return 22% of each blow. This hit builds 1 extra Heat.' },
  { ...B, cls: 'hawker', mode: 'melee', id: 'dinner_rush', name: 'Dinner Rush', icon: '🔥', instant: true, hits: 3, dmgMul: 1.06, guaranteed: true, professionSpend: 0.08, desc: 'Each swing gains 8% damage per Heat spent.' },
  { ...Z, cls: 'fisher', mode: 'ranged', id: 'flick_cast', name: 'Flick Cast', icon: '🎣', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Tension on hit. Switching targets clears your Tension.' },
  { ...FINISH, cls: 'fisher', mode: 'ranged', id: 'reel_in', name: 'Reel In', icon: '🎣', dmgMul: 1.67, professionSpend: 0.12, professionPull: true, desc: 'Deal 12% more damage per Tension spent. With at least 2 Tension, pull a regular foe 1 tile closer. Step back 1–2 tiles first to tighten the line for another 12% damage and a 4s bleed worth 3% of this hit on later hits.' },
  { ...C, cls: 'fisher', mode: 'ranged', id: 'steady_footing', name: 'Steady Footing', icon: '🌊', kind: 'guard', cd: 11, guardTicks: 4, counter: 0.17, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming damage for 2.4s and return 17% of each blow. This hit builds 1 extra Tension.' },
  { ...B, cls: 'fisher', mode: 'ranged', id: 'prize_catch', name: 'Prize Catch', icon: '🐟', instant: true, dmgMul: 3.25, guaranteed: true, professionSpend: 0.08, professionPull: true, desc: 'Deal 8% more damage per Tension spent. With at least 2 Tension, pull a regular foe 1 tile closer. Step back 1–2 tiles first to tighten the line for another 12% damage and a 4s bleed worth 3% of this hit on later hits.' },
  { ...Z, cls: 'tailor', mode: 'magic', id: 'running_stitch', name: 'Running Stitch', icon: '🧵', dmgMul: 1.45, professionGain: 1, desc: 'Add 1 extra Stitch on hit. Switching targets clears your Stitches.' },
  { ...FINISH, cls: 'tailor', mode: 'magic', id: 'unpick_seam', name: 'Unpick Seam', icon: '🧵', dmgMul: 1.61, sunder: 0.04, professionSpend: 0.06, professionSunder: 0.024, desc: 'Deal 6% more damage per Stitch spent. The target takes 4% more damage from you for 6s, plus 2.4 percentage points per Stitch spent.' },
  { ...C, cls: 'tailor', mode: 'magic', id: 'double_lining', name: 'Double Lining', icon: '🪡', cd: 11, kind: 'buff', ticks: 7, buff: { reduce: 0.3 }, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Take 30% less damage for 4.2s. This hit adds 1 extra Stitch.' },
  { ...B, cls: 'tailor', mode: 'magic', id: 'seam_ripper', name: 'Seam Ripper', icon: '✂️', instant: true, dmgMul: 3.13, guaranteed: true, sunder: 0.06, professionSpend: 0.07, professionSunder: 0.02, desc: 'Deal 7% more damage per Stitch spent. The target takes 6% more damage from you for 6s, plus 2 percentage points per Stitch spent.' },
  { ...Z, cls: 'delivery_rider', mode: 'melee', id: 'quick_drop', name: 'Quick Drop', icon: '📦', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Momentum on hit. Moving 1–4 tiles between hits on the same foe builds another Momentum.' },
  { ...FINISH, cls: 'delivery_rider', mode: 'melee', id: 'express_delivery', name: 'Express Delivery', icon: '📦', dmgMul: 1.84, professionSpend: 0.12, desc: 'Deal 12% more damage per Momentum spent.' },
  { ...C, cls: 'delivery_rider', mode: 'melee', id: 'wet_weather_gear', name: 'Wet Weather Gear', icon: '🧥', kind: 'buff', cd: 11, ticks: 6, buff: { dodge: 0.35 }, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Gain 35 percentage points of dodge chance for 3.6s. This hit builds 1 extra Momentum.' },
  { ...B, cls: 'delivery_rider', mode: 'melee', id: 'last_delivery', name: 'Last Delivery', icon: '📦', instant: true, hits: 2, dmgMul: 1.56, guaranteed: true, professionSpend: 0.09, desc: 'Each swing gains 9% damage per Momentum spent.' },
  { ...Z, cls: 'tuition_teacher', mode: 'magic', id: 'worked_example', name: 'Worked Example', icon: '📗', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Revision on hit.' },
  { ...FINISH, cls: 'tuition_teacher', mode: 'magic', id: 'pop_quiz', name: 'Pop Quiz', icon: '📝', dmgMul: 1.55, professionSpend: 0.10, professionRadius: 2, desc: 'Deal 10% more damage per Revision spent. Spend 3 or more to hit foes within 2 tiles of the target.' },
  { ...C, cls: 'tuition_teacher', mode: 'magic', id: 'study_break', name: 'Study Break', icon: '📚', kind: 'heal', healFrac: 0.13, cd: 19, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Restore 13% of maximum life. This hit builds 1 extra Revision.' },
  { ...B, cls: 'tuition_teacher', mode: 'magic', id: 'full_marks', name: 'Full Marks', icon: '⭐', instant: true, dmgMul: 3.06, guaranteed: true, professionSpend: 0.10, desc: 'Deal 10% more damage per Revision spent.' },
  { ...Z, cls: 'civil_servant', mode: 'melee', id: 'log_case', name: 'Log Case', icon: '💼', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 Resolve on hit.' },
  { ...FINISH, cls: 'civil_servant', mode: 'melee', id: 'case_closed', name: 'Case Closed', icon: '💼', dmgMul: 1.67, guard: 2, professionSpend: 0.12, desc: 'Deal 12% more damage per Resolve spent and halve incoming damage for 1.2s.' },
  { ...C, cls: 'civil_servant', mode: 'melee', id: 'service_counter', name: 'Service Counter', icon: '🛡️', kind: 'guard', cd: 9, guardTicks: 5, counter: 0.41, desc: 'Halve incoming damage for 3s and return 41% of each blow. Gain 1 Resolve per block, or 2 for a heavy blow, at most once every 0.6s.' },
  { ...B, cls: 'civil_servant', mode: 'melee', id: 'final_approval', name: 'Final Approval', icon: '✔️', instant: true, dmgMul: 3.25, guaranteed: true, guard: 3, professionSpend: 0.08, desc: 'Deal 8% more damage per Resolve spent and halve incoming damage for 1.8s.' },
  { ...Z, cls: 'policeman', mode: 'melee', id: 'baton_check', name: 'Baton Check', icon: '🛡️', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Composure on hit.' },
  { ...FINISH, cls: 'policeman', mode: 'melee', id: 'apprehend', name: 'Apprehend', icon: '🔗', dmgMul: 1.55, stun: 2, professionSpend: 0.10, desc: 'Stun the target for 2.4s. Deal 10% more damage per Composure spent.' },
  { ...C, cls: 'policeman', mode: 'melee', id: 'patrol_guard', name: 'Patrol Guard', icon: '🛡️', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.29, professionGain: 1 }, desc: 'Halve incoming damage for 2.4s and gain 1 Composure per block, or 2 for a heavy blow, at most once every 0.6s. This hit builds 1 extra Composure.' },
  { ...B, cls: 'policeman', mode: 'melee', id: 'clear_the_square', name: 'Clear the Square', icon: '⭐', instant: true, dmgMul: 2.85, aoe: 1, guaranteed: true, professionSpend: 0.09, professionRadius: 2, desc: 'Deal 9% more damage per Composure spent.' },
  { ...Z, cls: 'ns_regular', mode: 'ranged', id: 'sighting_shot', name: 'Sighting Shot', icon: '🎯', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Focus on hit. Switching targets clears your Focus.' },
  { ...FINISH, cls: 'ns_regular', mode: 'ranged', id: 'precision_fire', name: 'Precision Fire', icon: '🔭', dmgMul: 1.61, pierce: 12, professionSpend: 0.11, desc: 'Gain 12% armour pierce and deal 11% more damage per Focus spent.' },
  { ...C, cls: 'ns_regular', mode: 'ranged', id: 'field_dressing', name: 'Field Dressing', icon: '🩹', kind: 'heal', healFrac: 0.14, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Restore 14% of maximum life. This hit builds 1 extra Focus.' },
  { ...B, cls: 'ns_regular', mode: 'ranged', id: 'section_burst', name: 'Section Burst', icon: '💥', instant: true, hits: 3, dmgMul: 1.04, guaranteed: true, professionSpend: 0.10, desc: 'Each shot gains 10% damage per Focus spent.' },
  { ...Z, cls: 'unemployed', mode: 'melee', id: 'umbrella_jab', name: 'Umbrella Jab', icon: '🌂', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Ingenuity on hit.' },
  { ...FINISH, cls: 'unemployed', mode: 'melee', id: 'make_it_work', name: 'Make It Work', icon: '🪙', dmgMul: 1.55, sunder: 0.06, professionSpend: 0.10, professionSunder: 0.025, desc: 'Deal 10% more damage per Ingenuity spent. The target takes 6% more damage from you for 6s, plus 2.5 percentage points per Ingenuity spent.' },
  { ...C, cls: 'unemployed', mode: 'melee', id: 'take_shelter', name: 'Take Shelter', icon: '☂️', kind: 'guard', cd: 12, guardTicks: 3, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming damage for 1.8s. This hit builds 1 extra Ingenuity.' },
  { ...B, cls: 'unemployed', mode: 'melee', id: 'weather_the_storm', name: 'Weather the Storm', icon: '🌦️', instant: true, aoe: 1, dmgMul: 2.85, guaranteed: true, professionSpend: 0.10, professionRadius: 2, desc: 'Deal 10% more damage per Ingenuity spent.' },
  { ...Z, cls: 'firefighter', mode: 'ranged', id: 'nozzle_pulse', name: 'Nozzle Pulse', icon: '💦', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Pressure on hit.' },
  { ...FINISH, cls: 'firefighter', mode: 'ranged', id: 'sweep_the_line', name: 'Sweep the Line', icon: '🌊', dmgMul: 1.5, aoe: 1, professionSpend: 0.10, professionRadius: 2, desc: 'Deal 10% more damage per Pressure spent. Hit foes within 1 tile of the target, or 2 tiles if you spend 3 or more Pressure.' },
  { ...C, cls: 'firefighter', mode: 'ranged', id: 'protective_gear', name: 'Protective Gear', icon: '🛡️', kind: 'guard', cd: 11, guardTicks: 4, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming damage for 2.4s. This hit builds 1 extra Pressure.' },
  { ...B, cls: 'firefighter', mode: 'ranged', id: 'deluge', name: 'Deluge', icon: '🌊', instant: true, dmgMul: 3.06, guaranteed: true, professionSpend: 0.09, desc: 'Deal 9% more damage per Pressure spent.' },
  { ...Z, cls: 'staff_nurse', mode: 'magic', id: 'dressing_toss', name: 'Dressing Toss', icon: '🩹', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Readiness on hit.' },
  { ...FINISH, cls: 'staff_nurse', mode: 'magic', id: 'stabilise', name: 'Stabilise', icon: '💚', dmgMul: 1.55, lifesteal: 0.16, professionSpend: 0.10, desc: 'Deal 10% more damage per Readiness spent and heal for 16% of the main hit’s damage.' },
  { ...C, cls: 'staff_nurse', mode: 'magic', id: 'nurse_first_aid', name: 'First Aid', icon: '🧰', kind: 'heal', healFrac: 0.18, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Restore 18% of maximum life. This hit builds 1 extra Readiness.' },
  { ...B, cls: 'staff_nurse', mode: 'magic', id: 'rapid_response', name: 'Rapid Response', icon: '💗', instant: true, dmgMul: 2.97, guaranteed: true, lifesteal: 0.2, professionSpend: 0.09, desc: 'Deal 9% more damage per Readiness spent and heal for 20% of the main hit’s damage.' },
  { ...Z, cls: 'estate_technician', mode: 'melee', id: 'spanner_tap', name: 'Spanner Tap', icon: '🔧', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Torque on hit.' },
  { ...FINISH, cls: 'estate_technician', mode: 'melee', id: 'loosen_fittings', name: 'Loosen Fittings', icon: '🔩', dmgMul: 1.52, sunder: 0.06, professionSpend: 0.10, professionSunder: 0.025, desc: 'Deal 10% more damage per Torque spent. The target takes 6% more damage from you for 6s, plus 2.5 percentage points per Torque spent.' },
  { ...C, cls: 'estate_technician', mode: 'melee', id: 'safety_check', name: 'Safety Check', icon: '⛑️', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming damage for 2.4s. This hit builds 1 extra Torque.' },
  { ...B, cls: 'estate_technician', mode: 'melee', id: 'overtime', name: 'Overtime', icon: '🛠️', instant: true, hits: 2, dmgMul: 1.48, guaranteed: true, guard: 2, professionSpend: 0.10, desc: 'Each hit gains 10% damage per Torque spent. Halve incoming damage for 1.2s.' },
  { ...Z, cls: 'bus_captain', mode: 'melee', id: 'smooth_turn', name: 'Smooth Turn', icon: '🚌', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Control on hit.' },
  { ...FINISH, cls: 'bus_captain', mode: 'melee', id: 'u_turn', name: 'U-turn', icon: '↪️', dmgMul: 1.52, aoe: 1, professionSpend: 0.10, professionRadius: 2, desc: 'Deal 10% more damage per Control spent. Hit foes within 1 tile of the target, or 2 tiles if you spend 3 or more Control.' },
  { ...C, cls: 'bus_captain', mode: 'melee', id: 'brake_check', name: 'Brake Check', icon: '🛡️', kind: 'guard', cd: 10, guardTicks: 4, counter: 0.22, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming damage for 2.4s and return 22% of each blow. This hit builds 1 extra Control.' },
  { ...B, cls: 'bus_captain', mode: 'melee', id: 'last_bus', name: 'Last Bus', icon: '🚍', instant: true, dmgMul: 3, guaranteed: true, guard: 2, professionSpend: 0.09, desc: 'Deal 9% more damage per Control spent and halve incoming damage for 1.2s.' },
  { ...Z, cls: 'barber', mode: 'melee', id: 'quick_snip', name: 'Quick Snip', icon: '✂️', dmgMul: 1.46, professionGain: 1, desc: 'Build 1 extra Precision on hit.' },
  { ...FINISH, cls: 'barber', mode: 'melee', id: 'close_shave', name: 'Close Shave', icon: '✂️', dmgMul: 1.5, bleed: 0.08, professionSpend: 0.11, desc: 'Deal 11% more damage per Precision spent. For 4s, later hits on the target add 8% of the initial cut’s damage.' },
  { ...C, cls: 'barber', mode: 'melee', id: 'cape_flick', name: 'Cape Flick', icon: '🧣', kind: 'buff', cd: 11, ticks: 5, buff: { dodge: 0.3 }, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Gain 30 percentage points of dodge chance for 3s. This hit builds 1 extra Precision.' },
  { ...B, cls: 'barber', mode: 'melee', id: 'finishing_cut', name: 'Finishing Cut', icon: '✂️', instant: true, hits: 3, dmgMul: 1.02, guaranteed: true, professionSpend: 0.10, desc: 'Each cut gains 10% damage per Precision spent.' },
  { ...Z, cls: 'florist', mode: 'magic', id: 'petal_toss', name: 'Petal Toss', icon: '🌸', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Arrangement on hit.' },
  { ...FINISH, cls: 'florist', mode: 'magic', id: 'bouquet_burst', name: 'Bouquet Burst', icon: '💐', dmgMul: 1.55, professionSpend: 0.10, professionRadius: 3, desc: 'Deal 10% more damage per Arrangement spent. Spend 3 or more to hit foes within 3 tiles of the target.' },
  { ...C, cls: 'florist', mode: 'magic', id: 'fresh_arrangement', name: 'Fresh Arrangement', icon: '🌷', kind: 'heal', healFrac: 0.14, strike: { dmgMul: 1.29, professionGain: 1 }, desc: 'Restore 14% of maximum life. This hit builds 1 extra Arrangement.' },
  { ...B, cls: 'florist', mode: 'magic', id: 'full_display', name: 'Full Display', icon: '🌺', instant: true, dmgMul: 3.06, guaranteed: true, professionSpend: 0.09, desc: 'Deal 9% more damage per Arrangement spent.' },
  { ...Z, cls: 'wildlife_rescuer', mode: 'ranged', id: 'net_cast', name: 'Net Cast', icon: '🥅', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Patience on hit. Switching targets clears your Patience.' },
  { ...FINISH, cls: 'wildlife_rescuer', mode: 'ranged', id: 'soft_capture', name: 'Soft Capture', icon: '🥅', dmgMul: 1.56, stun: 2, professionSpend: 0.10, desc: 'Stun the target for 2.4s. Deal 10% more damage per Patience spent.' },
  { ...C, cls: 'wildlife_rescuer', mode: 'ranged', id: 'field_gloves', name: 'Field Gloves', icon: '🧤', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming damage for 2.4s. This hit builds 1 extra Patience.' },
  { ...B, cls: 'wildlife_rescuer', mode: 'ranged', id: 'rescue_sweep', name: 'Rescue Sweep', icon: '🐾', instant: true, dmgMul: 3.15, guaranteed: true, professionSpend: 0.09, desc: 'Deal 9% more damage per Patience spent.' },
  // The Social Influencer: Hype from ring-light flashes, spent going viral.
  { ...Z, cls: 'social_influencer', mode: 'ranged', id: 'ring_light_flash', name: 'Ring Light Flash', icon: '💡', dmgMul: 1.45, professionGain: 1, slowTicks: 2, desc: 'Build 1 extra Hype on hit and slow the target for 1.2s.' },
  { ...FINISH, cls: 'social_influencer', mode: 'ranged', id: 'going_viral', name: 'Going Viral', icon: '📈', dmgMul: 1.52, sunder: 0.05, viral: 0.05, professionSpend: 0.10, professionRadius: 2, desc: 'Deal 10% more damage per Hype spent. The target takes 5% more damage from you for 6s. Spend 3 or more Hype to hit foes within 2 tiles and spread the armour break to them.' },
  { ...C, cls: 'social_influencer', mode: 'ranged', id: 'sponsored_content', name: 'Sponsored Content', icon: '📦', kind: 'buff', cd: 11, ticks: 7, buff: { reduce: 0.3 }, overhead: '#ad', strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Take 30% less damage for 4.2s. This hit builds 1 extra Hype.' },
  { ...B, cls: 'social_influencer', mode: 'ranged', id: 'like_comment_subscribe', name: 'Like, Comment, Subscribe', icon: '🔔', instant: true, dmgMul: 3.1, guaranteed: true, professionSpend: 0.09, desc: 'Deal 9% more damage per Hype spent.' },
  // The Financial Advisor: Interest from steady casts at one foe, compounding slowly.
  { ...Z, cls: 'financial_advisor', mode: 'magic', id: 'dollar_cost_averaging', name: 'Dollar-Cost Averaging', icon: '🧮', dmgMul: 1.45, guaranteed: true, professionGain: 1, desc: 'Always roll in the upper half of your damage range. Build 1 extra Interest on hit.' },
  { ...FINISH, cls: 'financial_advisor', mode: 'magic', id: 'compound_interest', name: 'Compound Interest', icon: '📈', dmgMul: 1.55, compound: true, professionSpend: 0.10, desc: 'Deal 10% more damage per Interest spent. Staying on the same foe adds another 0.5% every 0.6s, up to 15%.' },
  { ...C, cls: 'financial_advisor', mode: 'magic', id: 'diversify', name: 'Diversify', icon: '🥧', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.26, professionGain: 1, aoe: 1 }, desc: 'Halve incoming damage for 2.4s. This hit builds 1 extra Interest and hits foes within 1 tile of the target.' },
  { ...B, cls: 'financial_advisor', mode: 'magic', id: 'past_performance', name: 'Past Performance', icon: '📊', instant: true, dmgMul: 3.06, guaranteed: true, professionSpend: 0.09, desc: 'Deal 9% more damage per Interest spent.' },
  // The Property Agent: Urgency from every swing ("won't last!"), spent closing the deal.
  { ...Z, cls: 'property_agent', mode: 'melee', id: 'rare_unit', name: 'Rare Unit, Won’t Last', icon: '🪧', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Urgency on hit.' },
  { ...FINISH, cls: 'property_agent', mode: 'melee', id: 'many_interested_parties', name: 'Many Interested Parties', icon: '👥', dmgMul: 1.52, professionSpend: 0.10, professionFull: 2, desc: 'Deal 10% more damage per Urgency spent. Spend all 5 to hit foes within 2 tiles of the target.' },
  { ...C, cls: 'property_agent', mode: 'melee', id: 'viewing_by_appointment', name: 'Viewing by Appointment', icon: '📅', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Halve incoming damage for 2.4s while you’re ten minutes late. This hit builds 1 extra Urgency.' },
  { ...B, cls: 'property_agent', mode: 'melee', id: 'close_the_deal', name: 'Close the Deal', icon: '🤝', instant: true, dmgMul: 3.1, guaranteed: true, professionSpend: 0.09, desc: 'Deal 9% more damage per Urgency spent.' },
  // The Middle Manager: an Agenda built from action items, spent on Synergy.
  { ...Z, cls: 'middle_manager', mode: 'magic', id: 'low_hanging_fruit', name: 'Low-Hanging Fruit', icon: '🍒', dmgMul: 1.45, professionGain: 1, execute: 0.5, desc: 'Build 1 extra Agenda on hit. Deal 50% more damage to foes below 35% life.' },
  { ...FINISH, cls: 'middle_manager', mode: 'magic', id: 'synergy', name: 'Synergy', icon: '🔄', dmgMul: 1.55, professionSpend: 0.11, desc: 'Deal 11% more damage per Agenda spent.' },
  { ...C, cls: 'middle_manager', mode: 'magic', id: 'out_of_office', name: 'Out of Office', icon: '🏖️', kind: 'buff', cd: 11, ticks: 7, buff: { reduce: 0.3 }, overhead: 'Out of office', strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Take 30% less damage for 4.2s. This hit builds 1 extra Agenda.' },
  { ...B, cls: 'middle_manager', mode: 'magic', id: 'reply_all', name: 'Reply All', icon: '📧', instant: true, dmgMul: 3.06, guaranteed: true, professionSpend: 0.09, desc: 'Deal 9% more damage per Agenda spent.' },
  // The Startup Founder: Runway from pitch-deck slides, spent on growth that
  // stays flat for ages and then shoots up (Hockey-Stick Growth squares it).
  { ...Z, cls: 'startup_founder', mode: 'ranged', id: 'disrupt', name: 'Disrupt', icon: '💥', dmgMul: 1.45, professionGain: 1, desc: 'Build 1 extra Runway on hit.' },
  { ...FINISH, cls: 'startup_founder', mode: 'ranged', id: 'hockey_stick_growth', name: 'Hockey-Stick Growth', icon: '📈', dmgMul: 1.62, hockey: true, professionSpend: 0.02, desc: 'Spending 1, 2, 3, 4 or 5 Runway adds 2%, 8%, 18%, 32% or 50% damage, respectively.' },
  { ...C, cls: 'startup_founder', mode: 'ranged', id: 'pivot', name: 'Pivot', icon: '🔄', kind: 'buff', cd: 11, ticks: 6, buff: { dodge: 0.35 }, overhead: 'Totally planned', strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Gain 35 percentage points of dodge chance for 3.6s. This hit builds 1 extra Runway. You always meant to do this.' },
  { ...B, cls: 'startup_founder', mode: 'ranged', id: 'series_a', name: 'Series A', icon: '🦄', instant: true, dmgMul: 3.1, guaranteed: true, professionSpend: 0.09, desc: 'Deal 9% more damage per Runway spent.' },
  // The Personal Trainer: Reps from heavy kettlebell swings, spent on a burn
  // that keeps going after the set (professionCombat.js tickProfession).
  { ...Z, cls: 'personal_trainer', mode: 'melee', id: 'one_more_rep', name: 'One More Rep', icon: '🏋️', dmgMul: 1.46, professionGain: 1, desc: 'Build 1 extra Rep on hit. It’s never actually just one more.' },
  { ...FINISH, cls: 'personal_trainer', mode: 'melee', id: 'feel_the_burn', name: 'Feel the Burn', icon: '🔥', dmgMul: 1.52, burn: 0.06, professionSpend: 0.10, desc: 'Deal 10% more damage per Rep spent. Add four 6% shares of the hit as one instant burst.' },
  { ...C, cls: 'personal_trainer', mode: 'melee', id: 'protein_shake', name: 'Protein Shake', icon: '🥤', kind: 'buff', cd: 11, ticks: 6, healFrac: 0.04, buff: { mend: 0.03 }, overhead: 'Gains!', strike: { dmgMul: 1.26, professionGain: 1 }, desc: 'Restore 4% of maximum life, then 3% more every 0.6s for 3s. This hit builds 1 extra Rep.' },
  { ...B, cls: 'personal_trainer', mode: 'melee', id: 'never_skip_leg_day', name: 'Never Skip Leg Day', icon: '🦵', instant: true, dmgMul: 3.05, guaranteed: true, stun: 2, professionSpend: 0.09, desc: 'Deal 9% more damage per Rep spent and stun the target for 2.4s.' },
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
  'Heal for 15% of the main hit’s damage.',
  'Stun the target for 1.2s.',
  'Stun the target for 1.2s. It takes 2.5% more damage from you for 6s per Order spent. Deal another 15% damage if you’re within 2 tiles of your stanchion line.',
  'The target takes 3% more damage from you for 6s per Ripeness spent. For 4s, later hits add 8% of the initial hit’s damage.',
  'Heal for 9% of the main hit’s damage.',
  'Gain 12% armour pierce for this hit. The target takes 3% more damage from you for 6s per Coupon spent.',
  'Heal for 24% of the main hit’s damage. The target takes 2% more damage from you for 6s per Bundle spent.',
  'Land a critical hit. After Test Flash, move sideways to spend the frame for 10% more damage, or 20% from within 4 tiles of the target.',
  'Slow the target for 2.4s.',
  'Stun the target for 1.2s.',
];

ABILITIES.push(...professionSkills, ...NEIGHBOURHOOD_PROFESSIONS.flatMap(({ id, style, techniques, resource }, index) => {
  const [basic, finish, utility, ultimate] = techniques;
  const data = (key, name) => ({ id: neighbourhoodTechniqueId(id, key), cls: id, mode: style, name });
  const marshal = id === 'queue_marshal';
  const frameNote = id === 'event_photographer' ? ' Frame the foe for 7.2s. Move 1–3 tiles sideways while keeping it in range to set up Hold That Pose.' : '';
  const orderNote = marshal ? ' Build 1 more Order within 2 tiles of your stanchion line.' : '';
  const finisher = neighbourhoodFinishers[index];
  const splash = finisher.aoe
    ? ` Hit foes within 1 tile of the target, or ${finisher.professionRadius} tiles if you spend 3 or more ${resource}.` : '';
  const guard = style === 'melee'
    ? { kind: 'guard', guardTicks: 5, counter: 0.25, desc: 'Halve incoming damage for 3s and return 25% of each blow.'
      + (marshal ? ' Set a stanchion line for 4.8s. Regular foes take 60% longer to cross it.' : '') }
    : style === 'ranged'
      ? { kind: 'buff', ticks: 9, buff: { haste: 35 }, strike: { dmgMul: 1.25, professionGain: 1 }, desc: `Gain 35% attack speed for 5.4s. This hit builds 1 extra point of ${resource}.` }
      : { kind: 'heal', healFrac: 0.14, strike: { dmgMul: 1.25, professionGain: 1 }, desc: `Restore 14% of maximum life. This hit builds 1 extra point of ${resource}.` };
  const hits = style === 'ranged' ? 4 : style === 'melee' ? 2 : 1;
  const power = style === 'ranged' ? 0.84 : style === 'melee' ? 1.62 : 3.4;
  return [
    { ...Z, ...data('Z', basic), dmgMul: 1.48, guaranteed: true, professionGain: 1, desc: `Build 1 extra point of ${resource} on hit.${frameNote}${orderNote}` },
    { ...FINISH, ...data('X', finish), dmgMul: 1.58, professionSpend: 0.10, ...finisher,
      desc: `Deal 10% more damage per point of ${resource} spent. ${finisherEffects[index]}${splash}` },
    { ...C, ...data('C', utility), build: 5, ...guard },
    { ...B, ...data('B', ultimate), hits, dmgMul: power, instant: true, guaranteed: true, professionSpend: 0.08,
      desc: `Deal 8% more damage per point of ${resource} spent.` },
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
  if (a.key === 'B' && a.kind === 'attack' && !a.sweep) a.aoe = AOE_TILES;
}

export const CLASS_TECHNIQUE_LEVEL = 25;
const baseUtility = new Map(ABILITIES.filter(({ key, cls }) => key === 'C' && cls).map((skill) => [skill.cls, skill]));
const techniqueData = { ...CLASSIC_TECHNIQUES, ...PROFESSION_TECHNIQUES, ...NEIGHBOURHOOD_TECHNIQUES };
export const CLASS_TECHNIQUES = Object.fromEntries(Object.entries(techniqueData).map(([cls, data]) => {
  const base = baseUtility.get(cls);
  const technique = {
    cost: 0, cd: 12, ...data, id: `${cls}_technique`, cls, key: CLASS_TECHNIQUE_SHORTCUT, tier: 'basic',
    mode: base?.mode ?? (cls === 'dancer' ? 'dance' : null), art: data.art ?? base?.id ?? 'brace',
    unlock: data.unlock ?? CLASS_TECHNIQUE_LEVEL, alternate: true,
  };
  return [cls, technique];
}));
export const AWORTHY_RESOLVE = {
  id: 'aworthy_resolve', name: 'A-Worthy Resolve', key: AWORTHY_RESOLVE_SHORTCUT, kind: 'buff', setSkill: true,
  artFile: 'item-aworthy_crest', cost: 0, cd: 60_000 / TICK_MS, ticks: 12_000 / TICK_MS,
  buff: { dmg: .20, reduce: .15 },
  desc: 'For 12 seconds, deal 20% more damage and take 15% less from enemy hits. The effect ends if you break the set.',
};
export const ABILITY_BY_ID = Object.fromEntries([...ABILITIES, ...Object.values(CLASS_TECHNIQUES), AWORTHY_RESOLVE].map((a) => [a.id, a]));
for (const skill of Object.values(ABILITY_BY_ID)) {
  if (skill.kind === 'attack' || skill.strike) skill.instant = true;
}

const SLOT_ORDER = ['Z', 'X', 'C', 'V', 'B'];
/** The five abilities on the bar, in hotkey order: your class's own where it
 *  has one for that key, else the style's general one (players without a
 *  class, and the Dancer, use the general set). */
export function abilitiesFor(mode, cls = null) {
  return SLOT_ORDER.map((k) => (cls && ABILITIES.find((a) => a.key === k && a.cls === cls && a.mode === mode))
    || ABILITIES.find((a) => a.key === k && !a.cls && (!a.mode || a.mode === mode))).filter(Boolean);
}
