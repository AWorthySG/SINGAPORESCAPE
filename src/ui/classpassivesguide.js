import { COMBAT_BEAT_MS, TICK_MS } from '../config.js';
import { formatNumber } from '../core/utils.js';
import { classPassives, CLASS_SKILL } from '../data/classPassives.js';
import { CLASSES, CLASS_BY_ID, SECONDARY_WEAPON, WEAPON_TYPE_NAMES, CLEAVE_SHARE, starterWeapon, weaponsOfType } from '../data/classes.js';
import { getItem, MELEE_REACH } from '../data/items.js';
import { PERK_EVERY, STYLE_TRACKS, trackPerks } from '../data/perks.js';
import { RACES, RACE_BONUS, WEAPON_VS_RACE } from '../data/races.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { maxLevelFor } from '../data/xp.js';
import { OFFHAND_SHARE, OPEN_WOUNDS, RHYTHM_MAX, RHYTHM_DMG, RANGED_TYPE_DMG, DANCE_EVADE_MAX, danceEvade } from '../game/combat.js';
import { canDualWield } from '../game/equipment.js';
import { WOUNDS, WOUND_BY_WEAPON } from '../game/game.js';
import { swingBeats } from '../game/gear.js';
import { LIFE_PERKS, LIFE_PERK_FULL_LEVEL, lifePerkText } from '../game/lifeperks.js';
import * as Mercs from '../game/mercenary.js';
import { CHI, MONK_DODGE } from '../game/monk.js';
import { PRIEST } from '../game/priest.js';
import { PROFESSION_MAX, PROFESSION_RESOURCE } from '../game/professionCombat.js';
import { ROUND_SPEND, SPECIAL_CHANCE } from '../game/rounds.js';
import * as Volley from '../game/volleys.js';
import { ZEALOT } from '../game/zealot.js';
import { skillIconSVG } from '../render/icons.js';

const BROWSE_CLASSES = [...CLASSES].sort((a, b) => a.name.localeCompare(b.name));
const TARGET_METER = new Set(['fisher', 'tailor', 'ns_regular', 'wildlife_rescuer', 'financial_advisor']);
const STAT_LABELS = {
  dmg: ['damage', '+'], crit: ['critical chance', '+'], boss: ['damage to bosses and champions', '+'],
  extra: ['chance of an extra strike'], splash: ['chance to hit a nearby foe'],
  hurt: ['more damage in proportion to your missing life', 'up to '],
};

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (chr) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[chr]);
const number = (value) => Number(value.toFixed(2)).toLocaleString('en-SG');
const pct = (share) => `${number(share * 100)}%`;
const seconds = (ticks) => `${number(ticks * TICK_MS / 1000)}s`;
const skillName = (id) => SKILL_BY_ID[id]?.name || id;

function row(name, desc, { status = '', state = '', info = '', skill = '' } = {}) {
  return `<div class="cp-row${state === 'locked' ? ' locked' : ''}">${skill ? `<span class="cp-ic" aria-hidden="true">${skillIconSVG(skill, 22)}</span>` : ''}`
    + `<div class="class-passives-copy"><div class="class-passives-name"><b>${escapeHtml(name)}</b>`
    + (status ? `<span class="cb-passive-status" data-state="${state}">${escapeHtml(status)}</span>` : '')
    + `</div><p>${escapeHtml(desc)}</p>${info ? `<small class="class-passives-level">${escapeHtml(info)}</small>` : ''}</div></div>`;
}

function group(name, rows, { desc = '', collapsible = false } = {}) {
  const list = `${desc ? `<p class="cb-passive-info">${escapeHtml(desc)}</p>` : ''}<div class="cp-list">${rows.join('')}</div>`;
  if (collapsible) return `<details class="class-passives-group"><summary class="cp-head">${escapeHtml(name)}</summary>${list}</details>`;
  return `<section class="class-passives-group"><h4 class="cp-head">${escapeHtml(name)}</h4>${list}</section>`;
}

function woundDescription({ share, secs, stacks, chance }) {
  const trigger = chance < 1 ? `${pct(chance)} chance on a landed hit` : 'Each landed hit';
  return `${trigger} applies a stack. For ${secs}s, later hits add ${pct(share)} of the original hit per stack. Up to ${stacks} stacks.`;
}

function weaponEffects(cls, type) {
  const out = [];
  const add = (name, desc) => out.push({ name, desc });
  const share = cls.style === 'melee' && CLEAVE_SHARE[type];
  if (share) {
    const area = type === '2h_sword' ? 'all eligible foes within 3 tiles of you or the target'
      : type === 'spear' ? 'up to 3 other foes along the thrust, as far as 2.5 tiles past the target'
        : 'up to 3 other foes near you or your target';
    add('Cleave', `Sweeps ${pct(share)} of the hit into ${area}.`);
  }
  const wound = WOUNDS[WOUND_BY_WEAPON[type]];
  if (wound && cls.id !== 'fisher') add(wound.label, woundDescription(wound));
  if (type === 'staff') add('Elemental runes', 'An elemental staff supplies unlimited runes of its own element while equipped. Other required runes still come from your inventory.');
  if (type === 'shortbow') add('Arrow spread', `One arrow from your quiver becomes ${Volley.SHORTBOW_ARROWS} arrows at ${pct(Volley.SHORTBOW_ARROW_DMG)} damage each. Up to ${Volley.SHORTBOW_FAN_FOES} other foes within ${Volley.SHORTBOW_FAN_TILES} tiles take a separate arrow at ${pct(Volley.SHORTBOW_FAN_SHARE)}.`);
  if (type === 'longbow') add('Piercing arrows', `The longbow applies a ×${RANGED_TYPE_DMG.longbow} shot multiplier. Foes lined up within ${Volley.LONGBOW_PIERCE_TILES} tiles past the target take ${pct(Volley.LONGBOW_PIERCE_SHARE)} of the shot. Hits up to ${Volley.LONGBOW_PIERCE_LEVELS.map((level, i) => `${i + 1} at Ranged ${level}`).join(', ')}.`);
  if (type === 'rifle') add('Piercing rounds', `The rifle applies a ×${RANGED_TYPE_DMG.rifle} shot multiplier. The round hits eligible foes within 1.5 tiles of the shot line from alongside the target to 10 tiles beyond it.`);
  if (ROUND_SPEND[type]) add('Loaded rounds', `Fires basic shots without ammunition. Loaded rounds add damage and each shot has a ${pct(ROUND_SPEND[type])} chance of spending one. Special rounds have a ${pct(SPECIAL_CHANCE)} chance of applying their effect on a landed hit.`);
  const ricochet = Volley.RICOCHET[type];
  if (ricochet) add('Ricochet', `Strikes up to ${ricochet.hits} additional ${ricochet.hits === 1 ? 'foe' : 'foes'} within 3 tiles of the target for ${pct(ricochet.share)} of the shot.`);
  if (cls.style === 'dance') add('Ricochet', `The strike jumps to up to ${Volley.DANCE_RICOCHET} nearby foes, or ${Volley.DANCE_RICOCHET + 1} at full Rhythm. Each bounce deals ${pct(Volley.RICOCHET_SHARE)} of the hit.`);
  if (type === 'casting_rod') {
    add('Rod splash', `Basic attacks hit up to ${Volley.FISHER_SPLASH_FOES} additional foes within ${Volley.FISHER_SPLASH_TILES} tiles for ${pct(Volley.FISHER_SPLASH_SHARE)} of the hit.`);
    add('Reel in', 'Rod hits can draw a living, mobile ordinary monster one tile closer if it has a clear path. Bosses, Champions and Endless Gate wave monsters are immune.');
  }
  if (cls.id === 'fisher') add('Tackle box', 'A tackle box can occupy the off-hand slot with a combat rod or crossbow. Its fishing and combat bonuses apply while equipped.');
  if (type === 'cane') add('Coin throws', `Each basic throw costs 1 coin plus 1 more per 10 Ranged levels. It scatters into up to ${Mercs.ALLY_SCATTER_FOES} nearby foes for ${pct(Mercs.ALLY_SCATTER)} of the hit.`);
  if (cls.id === 'zealot' && type === 'censer') add('Fervour', `Censer damage increases as your life falls. Half life gives +${pct(ZEALOT.fervour / 2)} damage, with up to +${pct(ZEALOT.fervour)} near zero life.`);
  if (cls.id === 'zealot' && type === 'orb') add('Orb damage', `With an orb, the Zealot deals ${pct(ZEALOT.orb)} of the orb’s base damage.`);
  if (cls.id === 'priest' && type === 'censer') add('Censer damage', `With a censer, the Priest deals ${pct(PRIEST.censer)} of the damage it would otherwise deal with that weapon.`);
  return out;
}

function weaponGroup(cls, type, wornType, own) {
  const id = type === cls.weapon ? starterWeapon(cls.id) : weaponsOfType(type)[0];
  const eq = getItem(id).equip;
  const name = WEAPON_TYPE_NAMES[type];
  const matching = own && wornType === type;
  const status = own ? (matching ? 'Equipped' : 'Equip this weapon type') : '';
  const state = matching ? 'unlocked' : 'weapon';
  const range = cls.style === 'magic' ? 8 : eq.range || (cls.style === 'dance' ? 3 : cls.style === 'ranged' ? 12 : MELEE_REACH);
  const period = swingBeats(id) * COMBAT_BEAT_MS / 1000 * (cls.style === 'magic' ? 0.5 : 1);
  const rows = [row('Base attack', `${range}-tile reach and ${Number(period.toFixed(3))}s between attacks with an entry-level weapon of this type. Attack speed${cls.style === 'magic' ? ' and spell element' : ''} can change the interval.`, { status, state })];
  const crit = eq.bonuses?.crit;
  if (crit) rows.push(row('Weapon critical chance', `The starter weapon of this type contributes +${number(crit)}% critical chance.`));
  if (canDualWield(id, cls.id)) {
    const pair = cls.id === 'monk' ? 'Pair monk knuckles with monk gloves, or equip two weapons of the same kind.' : 'Equip a weapon of this type in each hand.';
    rows.push(row('Dual wield', `${pair} After the main strike, the off-hand hits using its own weapon stats at ${pct(OFFHAND_SHARE)} damage.`));
  }
  const strong = cls.style !== 'magic' && WEAPON_VS_RACE[type]?.strong;
  if (strong?.length) rows.push(row('Race matchups', `+${pct(RACE_BONUS.dmg - 1)} damage against ${strong.map((race) => RACES[race].name.toLowerCase()).join(', ')}.`));
  rows.push(...weaponEffects(cls, type).map(({ name: label, desc }) => row(label, desc)));
  return group(`${type === cls.weapon ? 'Primary' : 'Secondary'} weapon · ${name}`, rows, { collapsible: type !== cls.weapon && !matching });
}

function classTraits(cls, level, own) {
  const rows = [];
  const add = (name, desc) => rows.push(row(name, desc, { status: own ? 'Inherent' : '', state: 'unlocked' }));
  const profession = PROFESSION_RESOURCE[cls.id];
  if (profession) {
    const gain = cls.id === 'civil_servant' ? 'Gain 1 point by blocking a damaging hit while braced, or 2 from a heavy blow, once per game tick.'
      : 'Gain 1 point from a direct damaging strike, at most once per game tick.';
    const block = cls.id === 'policeman' ? ' Blocking a damaging hit while braced also grants 1 point, or 2 from a heavy blow, once per tick.' : '';
    const reposition = cls.id === 'delivery_rider' ? ' Gain an extra point when striking the same foe after moving 1–4 tiles since your last strike.' : '';
    const target = TARGET_METER.has(cls.id) ? ' The meter belongs to the current foe and resets when they die or you attack a different one.' : '';
    add(profession, `${gain}${block}${reposition} Holds up to ${PROFESSION_MAX} points and fades ${seconds(12)} after the last gain.${target}`);
  }
  if (cls.id === 'fisher') {
    const wound = WOUNDS.fisherBleed;
    add('Barbed Hook', `Direct hits apply a bleed for ${pct(wound.share)} of the original damage on later hits, up to ${wound.stacks} stacks. A hit refreshes every stack for ${wound.secs}s. Works with the combat rod or crossbow.`);
  }
  if (cls.id === 'brawler') add('Open Wounds', `Each stack makes that foe take +${pct(OPEN_WOUNDS.per)} damage from you. Gain at most one stack per ${number(OPEN_WOUNDS.everyMs / 1000)}s per foe, up to ${OPEN_WOUNDS.max} stacks (+${pct(OPEN_WOUNDS.per * OPEN_WOUNDS.max)}). Your hits refresh the stacks, which fade after about ${seconds(OPEN_WOUNDS.fadeTicks)}.`);
  if (cls.id === 'monk') {
    add('Chi', `Direct hits gain 1 Chi at most every ${number(CHI.everyMs / 1000)}s. Each Chi adds +${pct(CHI.per)} damage to both hands. At ${CHI.max}, you heal ${pct(CHI.heal)} of maximum life and return to ${CHI.keep} Chi. It fades after about ${seconds(CHI.fadeTicks)} without a direct hit.`);
    add('Light Feet', `Adds ${pct(MONK_DODGE)} dodge chance, reduced to ${pct(MONK_DODGE / 2)} against heavy blows.`);
  }
  if (cls.id === 'dancer') {
    add('Rhythm', `Landed dance strikes build Rhythm, up to ${RHYTHM_MAX} stacks. Each stack adds +${pct(RHYTHM_DMG)} damage. It fades after about ${seconds(4)} without attacking.`);
    add('Dance evasion', `While fighting in Dance style, dodge starts near ${pct(danceEvade(1))}, reaches ${pct(danceEvade(160))} by Agility 160 and grows toward ${pct(DANCE_EVADE_MAX)}. Heavy attacks halve this chance.${own ? ` Your current base dodge is ${pct(danceEvade(level))}.` : ''}`);
  }
  if (cls.id === 'priest') {
    add('Spell lifesteal', `Spells restore ${pct(PRIEST.heal)} of their damage as life.`);
    add('Smite', `Priest damage starts with +${pct(PRIEST.power - 1)} power. Undead, spirits and demons take a further +${pct(PRIEST.smite)} damage.`);
  }
  if (cls.id === 'merchant') {
    add('Merchant power', `Damage dealt by the Merchant and their allies starts at ×${Mercs.MERCHANT_POWER}. Each Ranged level above 50 adds ${number(Mercs.MERCHANT_POWER_PER_LEVEL * 100)} percentage points, up to ×${Mercs.MERCHANT_POWER_MAX}.`);
    add('A-Worthlings', `Each attack has a ${pct(Mercs.FOLLOWER_CHANCE)} chance to summon a permanent A-Worthling with ${pct(Mercs.FOLLOWER_SHARE)} of your damage. Each follower has a ${pct(Mercs.SPLIT_CHANCE)} chance per attack and a ${pct(Mercs.PASSIVE_SPLIT_CHANCE)} chance per tick to split. Up to ${Mercs.MAX_FOLLOWERS} followers’ worth of power.`);
  }
  return rows.length ? group('Inherent class traits', rows) : '';
}

function passiveEffect(passive, style) {
  const rank = passive.rank || 1;
  return Object.entries(passive.mods).map(([stat, amount]) => {
    if (stat === 'extra' && style === 'magic') return `${pct(amount * rank)} chance of a spell echo`;
    if (stat === 'splash') return `${pct(amount * rank)} chance to deal 60% of the last hit to a nearby foe`;
    const [label, prefix = ''] = STAT_LABELS[stat] || [stat];
    return `${prefix}${pct(amount * rank)} ${label}`;
  }).join(' · ');
}

function levelStatus(rank, own) {
  return own ? (rank ? { status: 'Unlocked', state: 'unlocked' } : { status: 'Locked', state: 'locked' }) : {};
}

function milestones(cls, skill, level, own) {
  const name = skillName(skill);
  const passives = classPassives(cls.id, level);
  const rows = passives.map((p) => {
    const interval = passives.length * 100;
    const nextLevel = p.unlockAt + p.rank * interval;
    const first = `${name} ${formatNumber(p.unlockAt)} to unlock`;
    const info = own && p.rank
      ? `${first} · ${nextLevel <= maxLevelFor(skill) ? `next rank at ${name} ${formatNumber(nextLevel)}` : 'maximum rank'}`
      : `${first} · ranks up every ${interval} levels`;
    return row(p.rank ? `${p.name} · Rank ${p.rank}` : p.name, passiveEffect(p, cls.style), { ...levelStatus(p.rank, own), info, skill });
  });
  const desc = own ? `Your ${name} level is ${formatNumber(level)}. Class ranks stay unlocked with either weapon type.` : `Unlocks at ${name} 100, 200 and 300. Values shown at rank 1.`;
  return group('Class milestones', rows, { desc });
}

function combatTrack(game, skill, own) {
  const level = own ? game.skills.level(skill) : 0;
  const rows = trackPerks(skill, level).map((p) => row(p.rank ? `${p.name} · Rank ${p.rank}` : p.name, p.desc, {
    ...levelStatus(p.rank, own), info: `${skillName(skill)} ${(p.index + 1) * PERK_EVERY} to unlock`, skill,
  }));
  return group(`${skillName(skill)} combat perks`, rows, {
    collapsible: true,
    desc: `Effects listed per rank. A perk unlocks every ${PERK_EVERY} levels and ranks up every ${PERK_EVERY * rows.length} levels.${own ? ` Your level is ${formatNumber(level)}.` : ''}`,
  });
}

function lifeBonuses(game, own) {
  const level = (skill) => own ? game.skills.level(skill) : LIFE_PERK_FULL_LEVEL;
  const rows = Object.keys(LIFE_PERKS).map((skill) => row(skillName(skill), lifePerkText(skill, level(skill)), {
    info: `Level ${formatNumber(level(skill))}`, skill,
  }));
  return group('Life skills that boost combat', rows, {
    collapsible: true,
    desc: own ? 'These combat bonuses come from your current life skill levels and apply to every class.'
      : `Every class gains these combat bonuses from life skills. Values shown at level ${LIFE_PERK_FULL_LEVEL}.`,
  });
}

/** Combat-only class reference. The panel that mounts it owns the browse selection. */
export function classPassivesGuideHTML(game, classId = game.jobClass) {
  const cls = CLASS_BY_ID[classId] || CLASS_BY_ID[game.jobClass] || BROWSE_CLASSES[0];
  const own = cls.id === game.jobClass;
  const skill = CLASS_SKILL[cls.style];
  const level = own ? game.skills.level(skill) : 0;
  const wornType = own ? game.weaponType() : null;
  const options = BROWSE_CLASSES.map(({ id, name }) => `<option value="${id}"${id === cls.id ? ' selected' : ''}>${escapeHtml(name)}${id === game.jobClass ? ' (you)' : ''}</option>`).join('');
  const secondary = SECONDARY_WEAPON[cls.id];
  return '<section class="class-passives-guide" aria-label="Class passives">'
    + `<label class="cb-passive-picker"><span>Class</span><select data-combat-passive-class>${options}</select></label>`
    + milestones(cls, skill, level, own)
    + classTraits(cls, level, own)
    + weaponGroup(cls, cls.weapon, wornType, own)
    + (secondary ? weaponGroup(cls, secondary, wornType, own) : '')
    + [...STYLE_TRACKS[cls.style], 'defence'].map((track) => combatTrack(game, track, own)).join('')
    + lifeBonuses(game, own)
    + '</section>';
}
