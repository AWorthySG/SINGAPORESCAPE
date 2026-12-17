// What makes each job class different, in plain words for the class picker and
// the Combat tab: the class's signature trait, then its weapon's numbers (swing
// speed, reach, cleave, dual wielding, crit) and its strong and weak matchups.
// Built from the same data the combat code uses, so it stays true.
import { JOB_KITS } from '../data/jobs/index.js';
import { LIFE_SPECIALTIES } from './lifespecialties.js';
import { TICK_MS } from '../config.js';
import { CLASS_BY_ID, starterWeapon, WEAPON_TYPE_NAMES, CLEAVE_SHARE, ARMOUR_FAMILY, ARMOUR_FAMILIES, SECONDARY_WEAPON, classGatheringRate, classProductionXpRate } from '../data/classes.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { getItem } from '../data/items.js';
import { WEAPON_VS_RACE, RACES, weaponTypeName } from '../data/races.js';
import { OFFHAND_SHARE, OPEN_WOUNDS, RANGED_TYPE_DMG } from './combat.js';
import { baseAttackSeconds } from './gear.js';
import { canDualWield } from './equipment.js';
import * as Mercs from './mercenary.js';
import { CHI, MONK_DODGE } from './monk.js';
import { PRIEST } from './priest.js';
import { ZEALOT, HOLY_FIRE } from './zealot.js';
import * as Volley from './volleys.js';
import { FISHER_BLEED } from '../data/professions.js';
const pct = (f) => Math.round(f * 100);

// One signature line per class: the thing to remember it by.
const SIGNATURE = {
  rogue: `A dagger in each hand gives you a second hit. The off-hand dagger uses its own stats and deals ${pct(OFFHAND_SHARE)}% damage.`,
  swordsman: 'Use Parry to halve incoming damage and strike back. Sword hits also cleave nearby foes.',
  corsair: 'Pair two scimitars for quick strikes or two parangs for heavier blows.',
  paladin: 'Your mace hits undead, demons and aquatic foes harder.',
  knight: 'Longswords reach 3 tiles and hit dragons and reptiles harder.',
  berserker: 'A battleaxe swings slowly and cleaves nearby foes for a share of each hit.',
  juggernaut: 'Warhammers strike slowly, cleave nearby foes and hit constructs harder.',
  gladiator: `A two-handed sword reaches 3 tiles and cleaves for ${pct(CLEAVE_SHARE['2h_sword'])}% damage. It can catch foes within 3 tiles of you or your target.`,
  lancer: 'Long spears that strike from 4 tiles away.',
  brawler: `Both claws and kerambits build Open Wounds. Gain up to one stack per second, each adding ${pct(OPEN_WOUNDS.per)}% damage against that foe, up to ${OPEN_WOUNDS.max} stacks.`,
  samurai: 'Block a blow with Scabbard Check, then use Iaijutsu on the same foe for extra damage and armour pierce.',
  halberdier: 'A halberd strikes from 3 tiles away and sweeps through nearby foes.',
  archer: `Each shortbow shot uses one arrow and fires ${Volley.SHORTBOW_ARROWS} at the target. It also fires an extra arrow at up to ${Volley.SHORTBOW_FAN_FOES} other foes within ${Volley.SHORTBOW_FAN_TILES} tiles, for ${pct(Volley.SHORTBOW_FAN_SHARE)}% damage each.`,
  ranger: `A longbow shot hits ${pct(RANGED_TYPE_DMG.longbow - 1)}% harder and pierces through the target into foes in line behind it. Each takes ${pct(Volley.LONGBOW_PIERCE_SHARE)}% of the shot. Hit one extra foe at first, two at Ranged 40 and three at Ranged 70.`,
  wizard: 'Arcane Power instantly bursts a rune under up to four foes. Meteor stuns the main target. An elemental staff supplies runes of its own element.',
  sorcerer: 'Hex a foe to make Soul Siphon stronger. Chaos Storm or a kill can spread the curse to nearby foes.',
  priest: `A direct spell heals you ${pct(PRIEST.heal)}% of its hit. Your spells deal ${pct(PRIEST.smite)}% more damage to undead, spirits and demons. The Light spellbook also offers wards and healing.`,
  zealot: `Censer spells leave stacking holy fire that adds ${pct(HOLY_FIRE.share)}% of the original hit to later hits for ${HOLY_FIRE.secs}s. Fervour adds up to ${pct(ZEALOT.fervour)}% more censer damage as your life falls.`,
  dancer: `Whip hits build Rhythm for extra damage and bounce to up to ${Volley.DANCE_RICOCHET} more foes, or ${Volley.DANCE_RICOCHET + 1} at full Rhythm.`,
  sniper: `A rifle shot deals ${RANGED_TYPE_DMG.rifle}× damage and can pierce foes up to 10 tiles beyond the target. You can load rounds for extra damage or fire without ammunition.`,
  pistoler: 'Equip a pistol in each hand to fire twice. Loaded rounds add damage. You can still fire without them.',
  ninja: `Throw a shuriken from each hand without ammo. Each can bounce for ${pct(Volley.RICOCHET.shuriken.share)}% damage. Use Shadow Clone before Thousand Blades to double every hit. Drop Smoke Bomb at your feet for cover.`,
  monk: `Punch with monk knuckles and palm-strike with monk gloves. Hits build Chi, adding ${pct(CHI.per)}% damage per point. At ${CHI.max} Chi you recover ${pct(CHI.heal)}% of max life and return to ${CHI.keep} Chi. You also gain ${pct(MONK_DODGE)} percentage points of dodge chance, halved against heavy blows.`,
  merchant: `Throw coins with a cane to hit your target and up to ${Mercs.ALLY_SCATTER_FOES} nearby foes for ${pct(Mercs.ALLY_SCATTER)}% damage each. You can hire up to ${Mercs.MAX_MERCS} mercenaries for ${Mercs.MERC_TICKS * TICK_MS / 1000}s. Your attacks have a ${pct(Mercs.FOLLOWER_CHANCE)}% chance to summon an A-Worthling that fights alongside you.`,
};

// The dual-wield line for a class whose off-hand holds its second weapon, not a twin.
const DUAL_LINE = { monk: `Equip monk gloves on the other hand. Each punch is followed by a palm strike at ${pct(OFFHAND_SHARE)}% of the gloves’ damage.` };
// "Every pair of claws": the weapon types that come in pairs.
const PAIRED = new Set(['claws', 'knuckles']);

// The passive perk tracks each style levels up (a perk every 20 levels).
const TRACKS = { melee: 'Melee and Defence', ranged: 'Ranged and Defence', magic: 'Magic and Defence', dance: 'Agility and Defence' };

const raceList = (ids) => ids.map((r) => RACES[r]?.name.toLowerCase()).filter(Boolean).join(', ');

// A specialist's final rate already includes the shared class bonus.
const skillList = new Intl.ListFormat('en-GB');
function skillRateText(classId, skills, rate, format) {
  const groups = new Map();
  for (const skill of skills) {
    const bonus = pct(rate(classId, skill) - 1);
    if (bonus <= 0) continue;
    if (!groups.has(bonus)) groups.set(bonus, []);
    groups.get(bonus).push(SKILL_BY_ID[skill].name);
  }
  return [...groups].map(([bonus, names]) => format(bonus, skillList.format(names))).join(' · ');
}

/** The class's traits: [{ icon, label, text }], signature first. */
export function classPerks(classId) {
  const cls = CLASS_BY_ID[classId];
  if (!cls) return [];
  const type = cls.weapon;
  const w = starterWeapon(classId);
  const eq = getItem(w).equip || {};
  const out = [{ icon: '⭐', label: 'Signature', text: JOB_KITS[classId]?.summary || SIGNATURE[classId] || cls.desc }];
  if (classId === 'fisher') out.push({ icon: '🩸', label: 'Barbed Hook',
    text: `Each direct hit adds a bleed for ${pct(FISHER_BLEED.share)}% of its damage on later hits, up to ${FISHER_BLEED.stacks} stacks. Hitting again refreshes all stacks for ${FISHER_BLEED.secs}s.` });
  const gathering = skillRateText(classId, ['mining', 'woodcutting', 'fishing', 'foraging', 'hunter', 'diving'],
    classGatheringRate, (bonus, names) => `${bonus}% faster ${names}`);
  if (gathering) out.push({ icon: cls.style === 'melee' ? '⛏️' : '🌿', label: 'Gathering', text: `${gathering} (class totals)` });
  const production = skillRateText(classId, ['smithing', 'construction', 'fletching', 'crafting'],
    classProductionXpRate, (bonus, names) => `+${bonus}% XP for ${names}`);
  if (production) out.push({ icon: '🛠️', label: 'Production', text: production });
  const specialty = LIFE_SPECIALTIES[classId];
  if (specialty) out.push({ icon: '★', label: specialty.skill, text: specialty.text });
  out.push({ icon: '⚡', label: 'Speed', text: `Attacks every ${Number(baseAttackSeconds(w, classId).toFixed(3))}s` });
  const reach = cls.style === 'magic' ? 8 : eq.range || (cls.style === 'ranged' ? 12 : 2);
  out.push({ icon: '📏', label: 'Reach', text: `${reach} tiles` });
  if (cls.style === 'melee') {
    const share = CLEAVE_SHARE[type];
    out.push(share
      ? { icon: '🌀', label: 'Cleave', text: `${pct(share)}% of the hit goes to ${type === '2h_sword' ? 'foes within 3 tiles of you or your target' : 'up to 3 nearby foes'}` }
      : { icon: '🌀', label: 'No cleave', text: 'Basic attacks hit one foe.' });
  }
  if (canDualWield(w, classId)) out.push({ icon: '⚔️', label: 'Dual wield', text: DUAL_LINE[classId] || `Equip a second ${weaponTypeName(type)} for an off-hand strike.` });
  const sec = SECONDARY_WEAPON[classId];
  if (sec) out.push({ icon: '🔁', label: 'Second weapon', text: classId === 'brawler'
    ? `Claws strike as one pair and can cause bleeding. Two kerambits strike separately, with the second hit at ${pct(OFFHAND_SHARE)}% power.`
    : `Can also wield ${WEAPON_TYPE_NAMES[sec]}` });
  if (eq.bonuses?.crit) out.push({ icon: '💥', label: 'Critical', text: `+${eq.bonuses.crit} percentage points of critical hit chance on every ${PAIRED.has(type) ? 'pair of ' : ''}${weaponTypeName(type)}`, chip: `+${eq.bonuses.crit} pp` });
  const vs = WEAPON_VS_RACE[type];
  if (vs?.strong.length) out.push({ icon: '🎯', label: 'Strong against', text: raceList(vs.strong) });
  const fam = ARMOUR_FAMILIES[ARMOUR_FAMILY[classId]];
  if (fam) out.push({ icon: '🧥', label: 'Armour', text: `${fam.name}. ${fam.desc}` });
  out.push({ icon: '📈', label: 'Passive perks', text: `Earn a perk or rank every 20 levels in ${TRACKS[cls.style]}.` });
  return out;
}

/** A short line for tight spaces (the class picker card). */
export function classPerkSummary(classId) {
  return classPerks(classId).slice(1).filter((p) => ['Speed', 'Reach', 'Cleave', 'No cleave', 'Dual wield', 'Critical'].includes(p.label))
    .map((p) => (p.label === 'Speed' ? p.text.replace('Attacks every ', 'every ') : p.label === 'Reach' ? `${p.text} reach` : p.label === 'Cleave' ? `cleave ${p.text.split('%')[0]}%` : p.label.toLowerCase()))
    .join(' · ');
}

// The class picker's spotlight shows three chips (a row of seven wrapped on a
// desktop and ran off the side of a phone): the swing speed, the reach, and
// the first of these the class has, the trait that sets it apart most.
const KEY_TRAIT = ['Dual wield', 'Cleave', 'Critical', 'Second weapon', 'No cleave', 'Strong against', 'Armour', 'Passive perks'];

/** The spotlight's chips and the perks kept behind its "more" button:
 *  { key: [{ icon, label, text, chip }] x3, rest: [{ icon, label, text }] }.
 *  `chip` is the short text for the chip (the full text is in `text`). */
export function classKeyPerks(classId) {
  const perks = classPerks(classId).slice(1);
  const find = (label) => perks.find((p) => p.label === label);
  const third = KEY_TRAIT.map(find).find(Boolean);
  const chipText = (p) => (p.label === 'Speed' ? p.text.replace('Attacks ', '')
    : p.label === 'Cleave' ? `${p.text.split('%')[0]}% splash`
      : p.label === 'Critical' ? p.chip
        : p.label === 'Second weapon' ? p.text.replace('Can also wield ', '')
          : p.label === 'Dual wield' || p.label === 'No cleave' ? ''
            : p.label === 'Armour' ? p.text.split('.')[0] : p.text);
  const key = [find('Speed'), find('Reach'), third].filter(Boolean);
  return { key: key.map((p) => ({ ...p, chip: chipText(p) })), rest: perks.filter((p) => !key.includes(p)) };
}

export { WEAPON_TYPE_NAMES };
