import { STEEL_PATHS, STEEL_KITS } from './awakeningSteel.js';
import { SKY_PATHS, SKY_KITS } from './awakeningSky.js';
import { CITY_PATHS, CITY_KITS } from './awakeningCity.js';
import { TOWN_PATHS, TOWN_KITS } from './awakeningTown.js';
import { CLASS_TECHNIQUE_LEVEL, CLASS_TECHNIQUE_SHORTCUT, CLASS_TECHNIQUES, abilitiesFor } from './abilities.js';
import { CLASS_BY_ID } from './classRoster.js';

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


const stats = Object.fromEntries([damage, pierce, critical, impact, speed, dodge, drain, armour, reflect].map(s => [s.key, s]));
const names = { ...STEEL_PATHS, ...SKY_PATHS, ...CITY_PATHS, ...TOWN_PATHS };
const kits = { ...STEEL_KITS, ...SKY_KITS, ...CITY_KITS, ...TOWN_KITS };
export const skillKey = k => k === 'T' ? CLASS_TECHNIQUE_SHORTCUT : k;

export function effectText(stat, amount) {
  const percent = ['haste', 'pierce', 'critDmg'].includes(stat.key) ? amount : amount * 100;
  return `+${Number(percent.toFixed(2))}% ${stat.label}`;
}

// A path's index identifies its artwork and save record only. The class kit
// specifies ordered skills, persistent talent, timed bonuses and a signature.
export const AWAKENINGS = Object.fromEntries(Object.entries(names).map(([cls, entries]) => {
  const style = CLASS_BY_ID[cls].style;
  const skills = Object.fromEntries(abilitiesFor(style, cls).map(a => [a.key, a]));
  skills[CLASS_TECHNIQUE_SHORTCUT] = CLASS_TECHNIQUES[cls];
  return [cls, entries.map(([name, finisher, colour], path) => {
    const [pair, innate, first, second, trigger, ...rewards] = kits[cls][path];
    const talent = stats[innate], effects = [stats[first], stats[second]];
    const bonus = factor => Object.fromEntries(effects.map(s => [s.key, s.active * factor]));
    const describe = factor => effects.map(s => effectText(s, s.active * factor)).join(' · ');
    return { cls, path, style, name, finisher, colour, skills, art: awakeningArt(cls, path),
      opener: skillKey(pair[0]), closer: skillKey(pair[1]), trigger, rewards,
      passive: { [talent.key]: talent.passive }, talent: effectText(talent, talent.passive),
      buff: bonus(1), enhanced: bonus(ULTIMATE_FACTOR), effect: describe(1), enhancedEffect: describe(ULTIMATE_FACTOR) };
  })];
}));
