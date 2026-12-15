import { STEEL_PATHS } from './awakeningSteel.js';
import { SKY_PATHS } from './awakeningSky.js';
import { CITY_PATHS } from './awakeningCity.js';
import { TOWN_PATHS } from './awakeningTown.js';
import { CLASS_TECHNIQUE_LEVEL, CLASS_TECHNIQUE_SHORTCUT, CLASS_TECHNIQUES, abilitiesFor } from './abilities.js';
import { CLASS_BY_ID } from './classes.js';

export const AWAKEN_LEVEL = CLASS_TECHNIQUE_LEVEL;
export const COMBO_TICKS = 10;
export const FINISHER_TICKS = 10;
export const ULTIMATE_FACTOR = 1.5;
export const awakeningArt = (cls, path) => `assets/awakenings/${cls}-${path}.webp`;

// Values use the units of Game.buffMod. Haste, armour pierce and critical
// damage are percentage points. The other modifiers are fractions.
const damage = { key: 'dmg', label: 'damage', passive: .04, active: .14 };
const pierce = { key: 'pierce', label: 'armour pierce', passive: 4, active: 15 };
const critical = { key: 'crit', label: 'critical chance', passive: .03, active: .12 };
const impact = { key: 'critDmg', label: 'critical damage', passive: 8, active: 30 };
const speed = { key: 'haste', label: 'attack speed', passive: 5, active: 18 };
const dodge = { key: 'dodge', label: 'dodge chance', passive: .025, active: .10 };
const drain = { key: 'lifesteal', label: 'lifesteal', passive: .015, active: .05 };
const armour = { key: 'reduce', label: 'damage reduction', passive: .03, active: .12 };
const reflect = { key: 'thorns', label: 'damage reflected', passive: .07, active: .25 };

// A path has an always-on talent and two timed effects. The first argument
// is the talent, the second is the companion effect of the named finisher.
const force = (talent, extra) => [talent, damage, extra];
const breach = (talent, extra) => [talent, pierce, extra];
const flurry = (talent, extra) => [talent, speed, extra];
const focus = (talent, extra) => [talent, critical, extra];
const shelter = (talent, extra) => [talent, armour, extra];
const evade = (talent, extra) => [talent, dodge, extra];

const disciplines = {
  rogue: [breach(critical, drain), flurry(dodge, critical), evade(drain, speed)],
  swordsman: [force(damage, critical), flurry(speed, dodge), shelter(armour, reflect)],
  corsair: [force(pierce, drain), flurry(critical, pierce), shelter(reflect, damage)],
  paladin: [breach(damage, critical), focus(speed, drain), shelter(drain, reflect)],
  knight: [force(impact, pierce), flurry(pierce, damage), shelter(armour, pierce)],
  berserker: [force(drain, impact), focus(impact, speed), shelter(damage, drain)],
  juggernaut: [breach(pierce, damage), flurry(damage, impact), shelter(reflect, reflect)],
  gladiator: [force(critical, impact), focus(damage, speed), evade(armour, reflect)],
  lancer: [breach(impact, damage), focus(pierce, impact), shelter(dodge, pierce)],
  brawler: [force(speed, impact), flurry(impact, critical), evade(reflect, drain)],
  samurai: [breach(critical, impact), focus(dodge, impact), shelter(impact, reflect)],
  halberdier: [force(armour, pierce), flurry(drain, damage), shelter(pierce, reflect)],
  monk: [force(critical, drain), flurry(speed, critical), evade(dodge, drain)],
  dancer: [force(dodge, critical), focus(speed, dodge), evade(critical, armour)],

  merchant: [force(pierce, critical), flurry(damage, pierce), shelter(armour, drain)],
  archer: [force(speed, critical), flurry(critical, damage), evade(speed, armour)],
  ranger: [breach(critical, damage), focus(impact, pierce), shelter(pierce, dodge)],
  pistoler: [force(speed, pierce), focus(critical, impact), evade(dodge, speed)],
  sniper: [breach(damage, impact), focus(impact, damage), shelter(critical, pierce)],
  ninja: [breach(dodge, critical), flurry(dodge, impact), evade(speed, drain)],
  wizard: [force(damage, pierce), flurry(pierce, critical), shelter(armour, damage)],
  sorcerer: [breach(drain, damage), focus(dodge, speed), evade(drain, armour)],
  priest: [force(armour, critical), flurry(drain, dodge), shelter(drain, dodge)],
  zealot: [force(drain, pierce), flurry(impact, drain), shelter(damage, reflect)],
  hawker: [force(damage, speed), focus(speed, damage), shelter(drain, speed)],
  fisher: [breach(speed, damage), flurry(pierce, dodge), evade(armour, drain)],
  tailor: [breach(impact, critical), focus(critical, dodge), shelter(dodge, reflect)],
  delivery_rider: [force(speed, speed), flurry(speed, pierce), evade(armour, speed)],

  tuition_teacher: [force(impact, critical), flurry(critical, impact), shelter(critical, drain)],
  civil_servant: [breach(armour, damage), flurry(armour, pierce), shelter(reflect, pierce)],
  policeman: [force(reflect, pierce), focus(pierce, speed), shelter(speed, reflect)],
  ns_regular: [breach(pierce, critical), focus(speed, pierce), shelter(speed, drain)],
  unemployed: [force(dodge, speed), flurry(dodge, drain), evade(reflect, armour)],
  firefighter: [breach(armour, speed), flurry(speed, armour), shelter(armour, dodge)],
  staff_nurse: [force(drain, critical), focus(drain, speed), shelter(drain, drain)],
  estate_technician: [breach(damage, speed), flurry(pierce, impact), shelter(pierce, damage)],
  bus_captain: [force(armour, speed), flurry(speed, damage), evade(speed, reflect)],
  barber: [breach(speed, impact), focus(critical, pierce), evade(drain, critical)],
  florist: [force(reflect, critical), focus(dodge, drain), shelter(dodge, drain)],
  wildlife_rescuer: [breach(dodge, damage), focus(speed, armour), evade(armour, pierce)],
  social_influencer: [force(critical, speed), flurry(critical, dodge), evade(critical, reflect)],
  financial_advisor: [breach(impact, speed), focus(pierce, damage), shelter(impact, drain)],

  property_agent: [force(pierce, impact), flurry(damage, critical), shelter(pierce, drain)],
  middle_manager: [force(reflect, speed), flurry(armour, damage), shelter(critical, reflect)],
  startup_founder: [breach(speed, critical), focus(damage, impact), evade(pierce, speed)],
  personal_trainer: [force(drain, speed), flurry(speed, drain), shelter(speed, damage)],
  kopitiam_barista: [force(damage, drain), flurry(drain, critical), shelter(critical, speed)],
  mrt_controller: [breach(speed, speed), flurry(pierce, armour), shelter(speed, pierce)],
  queue_marshal: [force(armour, reflect), focus(armour, speed), shelter(dodge, damage)],
  durian_seller: [breach(reflect, damage), focus(pierce, drain), shelter(reflect, drain)],
  wedding_emcee: [force(critical, pierce), flurry(critical, drain), evade(critical, drain)],
  carpark_attendant: [breach(pierce, impact), focus(damage, pierce), shelter(armour, speed)],
  karung_guni: [force(armour, drain), flurry(armour, critical), shelter(drain, damage)],
  event_photographer: [breach(critical, speed), focus(critical, speed), evade(impact, armour)],
  bubble_tea_barista: [force(impact, speed), flurry(drain, impact), shelter(drain, pierce)],
  karaoke_host: [force(critical, reflect), focus(damage, drain), evade(dodge, armour)],
};

const names = { ...STEEL_PATHS, ...SKY_PATHS, ...CITY_PATHS, ...TOWN_PATHS };
const routes = [
  { role: 'Power', opener: 'Z', closer: 'X' },
  { role: 'Finesse', opener: 'X', closer: 'Z' },
  { role: 'Protection', opener: 'C', closer: 'Z' },
];

export function effectText(stat, amount) {
  const percent = ['haste', 'pierce', 'critDmg'].includes(stat.key) ? amount : amount * 100;
  return `+${Number(percent.toFixed(2))}% ${stat.label}`;
}

export const AWAKENINGS = Object.fromEntries(Object.entries(names).map(([cls, entries]) => {
  const style = CLASS_BY_ID[cls].style;
  const skills = Object.fromEntries(abilitiesFor(style, cls).map(a => [a.key, a]));
  skills[CLASS_TECHNIQUE_SHORTCUT] = CLASS_TECHNIQUES[cls];
  return [cls, entries.map(([name, finisher, colour], path) => {
    const [talent, first, second] = disciplines[cls][path];
    const effects = [first, second];
    const bonus = factor => Object.fromEntries(effects.map(s => [s.key, s.active * factor]));
    const describe = factor => effects.map(s => effectText(s, s.active * factor)).join(' · ');
    return { cls, path, style, name, finisher, colour, skills, ...routes[path], art: awakeningArt(cls, path),
      passive: { [talent.key]: talent.passive }, talent: effectText(talent, talent.passive),
      buff: bonus(1), enhanced: bonus(ULTIMATE_FACTOR), effect: describe(1), enhancedEffect: describe(ULTIMATE_FACTOR) };
  })];
}));
