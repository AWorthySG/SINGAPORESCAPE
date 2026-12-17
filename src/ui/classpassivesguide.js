import { JOB_KITS } from '../data/jobs/index.js';
import { vehiclePassive } from '../data/abilities.js';
import { TICK_MS } from '../config.js';
import { formatNumber } from '../core/utils.js';
import { classPassives, classPassiveText, CLASS_SKILL } from '../data/classPassives.js';
import { CLASSES, CLASS_BY_ID, SECONDARY_WEAPON, WEAPON_TYPE_NAMES, CLEAVE_SHARE, starterWeapon, weaponsOfType } from '../data/classes.js';
import { getItem, MELEE_REACH } from '../data/items.js';
import { PERK_EVERY, STYLE_TRACKS, trackPerks } from '../data/perks.js';
import { RACES, RACE_BONUS, WEAPON_VS_RACE } from '../data/races.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { maxLevelFor } from '../data/xp.js';
import { OFFHAND_SHARE, OPEN_WOUNDS, RHYTHM_MAX, RHYTHM_DMG, RANGED_TYPE_DMG, DANCE_EVADE_MAX, danceEvade } from '../game/combat.js';
import { canDualWield } from '../game/equipment.js';
import { WOUNDS, WOUND_BY_WEAPON } from '../game/game.js';
import { baseAttackSeconds } from '../game/gear.js';
import { LIFE_PERKS, LIFE_PERK_FULL_LEVEL, lifePerkText } from '../game/lifeperks.js';
import * as Mercs from '../game/mercenary.js';
import { CHI, MONK_DODGE } from '../game/monk.js';
import { PRIEST } from '../game/priest.js';
import { FADE_TICKS, PROFESSION_MAX, PROFESSION_RESOURCE, TARGET_BOUND } from '../game/professionCombat.js';
import { ROUND_SPEND, SPECIAL_CHANCE } from '../game/rounds.js';
import * as Volley from '../game/volleys.js';
import { ZEALOT } from '../game/zealot.js';
import { skillIconSVG } from '../render/icons.js';
import { heroArtSrc } from '../render/sprites.js';

const BROWSE_CLASSES = [...CLASSES].sort((a, b) => a.name.localeCompare(b.name));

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

function group(name, rows, { desc = '', key = '', detail = '', open = false } = {}) {
  const list = `${desc ? `<p class="cb-passive-info">${escapeHtml(desc)}</p>` : ''}<div class="cp-list">${rows.join('')}</div>`;
  if (key) return `<details class="class-passives-group" data-passive-disclosure="${key}"${open ? ' open' : ''}>`
    + `<summary class="cp-head"><span>${escapeHtml(name)}</span>${detail ? `<span class="class-passives-summary-detail">${escapeHtml(detail)}</span>` : ''}</summary>${list}</details>`;
  return `<section class="class-passives-group"><h4 class="cp-head">${escapeHtml(name)}</h4>${list}</section>`;
}

function woundDescription({ share, secs, stacks, chance }) {
  const trigger = chance < 1 ? `Hits have a ${pct(chance)} chance to add a stack.` : 'Each hit adds a stack.';
  return `${trigger} For ${secs}s, that stack adds ${pct(share)} of the original hit’s damage each time you hit the foe again. Up to ${stacks} stacks.`;
}

function weaponEffects(cls, type) {
  const out = [];
  const add = (name, desc) => out.push({ name, desc });
  const share = cls.style === 'melee' && CLEAVE_SHARE[type];
  if (share) {
    const area = type === '2h_sword' ? 'all eligible foes within 3 tiles of you or the target'
      : type === 'spear' ? 'up to 3 other foes along the thrust, as far as 2.5 tiles past the target'
        : 'up to 3 other foes near you or your target';
    add('Cleave', `Hits ${area} for ${pct(share)} of the original hit’s damage each.`);
  }
  const wound = WOUNDS[WOUND_BY_WEAPON[type]];
  if (wound && cls.id !== 'fisher') add(wound.label, woundDescription(wound));
  if (type === 'staff') add('Elemental runes', 'An elemental staff supplies unlimited runes of its own element while equipped. Other required runes still come from your inventory.');
  if (type === 'shortbow') add('Arrow spread', `One arrow from your quiver becomes ${Volley.SHORTBOW_ARROWS} arrows at ${pct(Volley.SHORTBOW_ARROW_DMG)} damage each. Up to ${Volley.SHORTBOW_FAN_FOES} other foes within ${Volley.SHORTBOW_FAN_TILES} tiles take a separate arrow at ${pct(Volley.SHORTBOW_FAN_SHARE)}.`);
  if (type === 'longbow') add('Piercing arrows', `A longbow shot deals ${pct(RANGED_TYPE_DMG.longbow - 1)} more damage. It pierces through foes lined up within ${Volley.LONGBOW_PIERCE_TILES} tiles beyond the target, dealing ${pct(Volley.LONGBOW_PIERCE_SHARE)} of the shot’s damage to each. Hit up to ${Volley.LONGBOW_PIERCE_LEVELS.map((level, i) => `${i + 1} at Ranged ${level}`).join(', ')}.`);
  if (type === 'rifle') add('Piercing rounds', `A rifle shot deals ${RANGED_TYPE_DMG.rifle}× damage. It can hit other foes within 1.5 tiles of the shot’s path, from beside the target to 10 tiles beyond it.`);
  if (ROUND_SPEND[type]) add('Loaded rounds', `Fires basic shots without ammunition. Loaded rounds add damage and each shot has a ${pct(ROUND_SPEND[type])} chance of spending one. Special rounds have a ${pct(SPECIAL_CHANCE)} chance of applying their effect on a landed hit.`);
  const ricochet = Volley.RICOCHET[type];
  if (ricochet) add('Ricochet', `Strikes up to ${ricochet.hits} additional ${ricochet.hits === 1 ? 'foe' : 'foes'} within 3 tiles of the target for ${pct(ricochet.share)} of the shot.`);
  if (cls.style === 'dance') add('Ricochet', `The strike can bounce ${Volley.DANCE_RICOCHET} times, or ${Volley.DANCE_RICOCHET + 1} times at full Rhythm. Each bounce reaches up to 3 tiles from the previous foe and deals ${pct(Volley.RICOCHET_SHARE)} of the original hit’s damage.`);
  if (type === 'casting_rod') {
    add('Rod splash', `Basic attacks hit up to ${Volley.FISHER_SPLASH_FOES} additional foes within ${Volley.FISHER_SPLASH_TILES} tiles for ${pct(Volley.FISHER_SPLASH_SHARE)} of the hit.`);
    add('Reel in', 'Rod hits can draw a living, mobile ordinary monster one tile closer if it has a clear path. Bosses, Champions and Endless Gate wave monsters are immune.');
  }
  if (cls.id === 'fisher') add('Tackle box', 'Equip a tackle box in your off hand with a combat rod or crossbow for its fishing and combat bonuses.');
  if (type === 'cane') add('Coin throws', `Each basic throw costs 1 coin, plus 1 per 10 Ranged levels. It can hit up to ${Mercs.ALLY_SCATTER_FOES} nearby foes for ${pct(Mercs.ALLY_SCATTER)} of the original hit’s damage each.`);
  if (cls.id === 'zealot' && type === 'censer') add('Fervour', `Deal ${pct(ZEALOT.fervour / 2)} more censer damage at half life. The bonus approaches ${pct(ZEALOT.fervour)} as your life falls.`);
  if (cls.id === 'zealot' && type === 'orb') add('Orb damage', `The Zealot deals ${pct(1 - ZEALOT.orb)} less damage when wielding an orb.`);
  if (cls.id === 'priest' && type === 'censer') add('Censer damage', `The Priest deals ${pct(1 - PRIEST.censer)} less damage when wielding a censer.`);
  return out;
}

function weaponGroup(cls, type, wornType) {
  const id = type === cls.weapon ? starterWeapon(cls.id) : weaponsOfType(type)[0];
  const eq = getItem(id).equip;
  const name = WEAPON_TYPE_NAMES[type];
  const matching = wornType === type;
  const range = cls.style === 'magic' ? 8 : eq.range || (cls.style === 'dance' ? 3 : cls.style === 'ranged' ? 12 : MELEE_REACH);
  const period = baseAttackSeconds(id, cls.id);
  const rows = [row('Starter weapon stats', `Reaches ${range} tiles and attacks every ${Number(period.toFixed(3))}s. Attack speed${cls.style === 'magic' ? ' and spell choice' : ''} can change the interval.`)];
  const crit = eq.bonuses?.crit;
  if (crit) rows.push(row('Weapon critical chance', `The starter weapon adds ${number(crit)} percentage ${crit === 1 ? 'point' : 'points'} to your critical hit chance.`));
  if (canDualWield(id, cls.id)) {
    const pair = cls.id === 'monk' ? 'Pair monk knuckles with monk gloves, or equip two weapons of the same kind.' : 'Equip a weapon of this type in each hand.';
    rows.push(row('Dual wield', `${pair} Your off-hand strike deals ${pct(OFFHAND_SHARE)} damage using that weapon’s own stats.`));
  }
  const strong = cls.style !== 'magic' && WEAPON_VS_RACE[type]?.strong;
  if (strong?.length) rows.push(row('Race matchups', `+${pct(RACE_BONUS.dmg - 1)} damage against ${strong.map((race) => RACES[race].name.toLowerCase()).join(', ')}.`));
  rows.push(...weaponEffects(cls, type).map(({ name: label, desc }) => row(label, desc)));
  return group(matching ? 'Equipped weapon traits' : type === cls.weapon ? 'Primary weapon traits' : 'Secondary weapon traits', rows, {
    key: `weapon-${type}`, detail: name, open: matching,
  });
}

// Explain the baseline next to skills that award extra points. The same
// rules also appear in the class passives tab, including for other classes.
export function professionMeterGuide(id) {
  const gain = id === 'civil_servant' ? 'Block a hit while braced to earn 1 point, or 2 for a heavy hit.'
    : 'Direct hits earn 1 point.';
  const block = id === 'policeman' ? ' Blocking while braced also earns 1 point, or 2 for a heavy hit.' : '';
  const reposition = id === 'delivery_rider' ? ' Move 1–4 tiles between hits on the same foe for 1 extra point.' : '';
  const target = TARGET_BOUND.has(id) ? ' Switching targets or defeating this enemy resets the meter.' : '';
  return `${gain} This can happen once every ${seconds(1)}. Skills can add extra points.${block}${reposition} Keep up to ${PROFESSION_MAX} points. They expire after ${seconds(FADE_TICKS)} without a gain.${target}`;
}

function classTraits(cls, level, own) {
  const rows = [];
  const add = (name, desc) => rows.push(row(name, desc));
  const ride = vehiclePassive(cls.id);
  if (ride) add(ride.name + ' · Always on', ride.desc);
  const profession = PROFESSION_RESOURCE[cls.id];
  if (profession) add(profession, professionMeterGuide(cls.id));
  if (cls.id === 'fisher') {
    const wound = WOUNDS.fisherBleed;
    add('Barbed Hook', `A direct hit adds a bleed stack. Each stack deals ${pct(wound.share)} of its original hit’s damage when you hit that foe again. Each hit refreshes all stacks for ${wound.secs}s, up to ${wound.stacks} stacks. Works with a combat rod or crossbow.`);
  }
  if (cls.id === 'brawler') add('Open Wounds', `Each stack makes that foe take +${pct(OPEN_WOUNDS.per)} damage from you. Gain at most one stack per ${number(OPEN_WOUNDS.everyMs / 1000)}s per foe, up to ${OPEN_WOUNDS.max} stacks (+${pct(OPEN_WOUNDS.per * OPEN_WOUNDS.max)}). Your hits refresh the stacks, which fade after about ${seconds(OPEN_WOUNDS.fadeTicks)}.`);
  if (cls.id === 'monk') {
    add('Chi', `Gain 1 Chi from direct hits, at most once per game tick. Each point adds ${pct(CHI.per)} damage to both hands. At ${CHI.max} Chi, recover ${pct(CHI.heal)} of maximum life and return to ${CHI.keep} Chi. Chi fades after about ${seconds(CHI.fadeTicks)} without a direct hit.`);
    add('Light Feet', `Adds ${number(MONK_DODGE * 100)} percentage points to your dodge chance, or ${number(MONK_DODGE * 50)} against heavy blows.`);
  }
  if (cls.id === 'dancer') {
    add('Rhythm', `Landed dance strikes build Rhythm, up to ${RHYTHM_MAX} stacks. Each stack adds +${pct(RHYTHM_DMG)} damage. It fades after about ${seconds(4)} without attacking.`);
    add('Dance evasion', `While fighting in Dance style, dodge starts near ${pct(danceEvade(1))}, reaches ${pct(danceEvade(160))} by Agility 160 and grows toward ${pct(DANCE_EVADE_MAX)}. Heavy attacks halve this chance.${own ? ` Your current base dodge is ${pct(danceEvade(level))}.` : ''}`);
  }
  if (cls.id === 'priest') {
    add('Spell lifesteal', `Recover life equal to ${pct(PRIEST.heal)} of your direct spell damage.`);
    add('Smite', `Deal ${pct(PRIEST.power - 1)} more damage. Against undead, spirits and demons, multiply that damage by a further ${number(1 + PRIEST.smite)}.`);
  }
  if (cls.id === 'merchant') {
    add('Merchant power', `You and your allies deal ${Mercs.MERCHANT_POWER}× damage. Each Ranged level above 50 adds ${Mercs.MERCHANT_POWER_PER_LEVEL} to the multiplier, up to ${Mercs.MERCHANT_POWER_MAX}×.`);
    add('A-Worthlings', `Each attack has a ${pct(Mercs.FOLLOWER_CHANCE)} chance to summon an A-Worthling that deals ${pct(Mercs.FOLLOWER_SHARE)} of your damage. They can split into more followers with a ${pct(Mercs.SPLIT_CHANCE)} chance each time they attack and a ${pct(Mercs.PASSIVE_SPLIT_CHANCE)} chance each game tick. Total power is capped at ${Mercs.MAX_FOLLOWERS} followers.`);
  }
  return rows.length ? group('Class traits', rows, { key: 'traits', detail: 'Available from the start', open: own }) : '';
}

function levelStatus(rank, own) {
  return own ? (rank ? { status: 'Unlocked', state: 'unlocked' } : { status: 'Locked', state: 'locked' }) : {};
}

function milestones(cls, skill, level, own) {
  const name = skillName(skill);
  const passives = classPassives(cls.id, level);
  const levelLabel = (at) => `${name} ${formatNumber(at)}`;
  const upcoming = passives.filter((p) => !p.rank).map((p) => row(p.name, classPassiveText(p, cls.style), {
    info: `Unlocks at ${levelLabel(p.unlockAt)}`, skill,
  }));
  if (!own) return group('Class unlocks', upcoming, { desc: 'Rank 1 effects. Class ranks are earned automatically as the required skill levels up.' });

  const cap = maxLevelFor(skill);
  const interval = passives.length * 100;
  const ranked = passives.map((p) => ({ ...p, nextLevel: p.unlockAt + p.rank * interval }));
  const next = ranked.reduce((soonest, p) => (p.nextLevel <= cap && (!soonest || p.nextLevel < soonest.nextLevel) ? p : soonest), null);
  const unlocked = ranked.filter((p) => p.rank).map((p) => row(`${p.name} · Rank ${p.rank}`, classPassiveText(p, cls.style), {
    info: p.nextLevel <= cap ? `Next rank at ${levelLabel(p.nextLevel)}` : 'Maximum rank', skill,
  }));
  const nextHTML = next ? '<div class="class-passives-next">'
    + `<span class="class-passives-next-label">${next.rank ? 'Next rank' : 'Next unlock'}</span>`
    + `<strong>${escapeHtml(next.name)}${next.rank ? ` · Rank ${next.rank + 1}` : ''}</strong>`
    + `<span>${escapeHtml(levelLabel(next.nextLevel))} · ${formatNumber(next.nextLevel - level)} ${next.nextLevel - level === 1 ? 'level' : 'levels'} to go</span>`
    + `<span>${next.rank ? 'Additional effect · ' : ''}${escapeHtml(classPassiveText({ ...next, rank: 1 }, cls.style))}</span></div>`
    : '<div class="class-passives-next"><strong>All class ranks earned</strong></div>';
  return nextHTML + '<section class="class-passives-milestones"><h4 class="cp-head">Unlocked class bonuses</h4>'
    + (unlocked.length ? `<div class="cp-list">${unlocked.join('')}</div>` : '<p class="cb-passive-info">Your class bonuses unlock automatically as you level up.</p>')
    + '</section>'
    + (upcoming.length ? group('Upcoming class bonuses', upcoming, { key: 'upcoming', detail: `${upcoming.length} locked` }) : '');
}

function combatTrack(game, skill, own) {
  const level = own ? game.skills.level(skill) : 0;
  const rows = trackPerks(skill, level).map((p) => row(p.rank ? `${p.name} · Rank ${p.rank}` : p.name, p.desc, {
    ...levelStatus(p.rank, own), info: `${skillName(skill)} ${(p.index + 1) * PERK_EVERY} to unlock`, skill,
  }));
  return group(`${skillName(skill)} perks`, rows, {
    key: `track-${skill}`, detail: own ? `Level ${formatNumber(level)}` : '',
    desc: `Effects are shown per rank. A perk unlocks every ${PERK_EVERY} levels and ranks up every ${PERK_EVERY * rows.length} levels.`,
  });
}

function lifeBonuses(game, own) {
  const level = (skill) => own ? game.skills.level(skill) : LIFE_PERK_FULL_LEVEL;
  const rows = Object.keys(LIFE_PERKS).map((skill) => row(skillName(skill), lifePerkText(skill, level(skill)), {
    info: `Level ${formatNumber(level(skill))}`, skill,
  }));
  return group('Life skill bonuses', rows, {
    key: 'life',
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
  const weapons = wornType === secondary ? [secondary, cls.weapon] : [cls.weapon, secondary];
  const art = heroArtSrc(cls.id);
  return `<section class="class-passives-guide" data-passive-class="${cls.id}" aria-label="Class passives">`
    + `<div class="class-passives-overview"><div class="class-passives-identity"><span class="class-passives-art">${art ? `<img src="${escapeHtml(art)}" alt="" width="52" height="52" decoding="async">` : ''}</span>`
    + `<div><span class="class-passives-own">${own ? 'Your class' : 'Class preview'}</span><h3>${escapeHtml(cls.name)}</h3><span class="class-passives-skill">${own ? `${escapeHtml(skillName(skill))} level ${formatNumber(level)}` : `Train ${escapeHtml(skillName(skill))} to unlock class bonuses`}</span></div></div></div>`
    + `<div class="class-passives-picker-actions"><label class="cb-passive-picker"><span>Browse classes</span><select data-combat-passive-class>${options}</select></label>`
    + (!own && game.jobClass ? '<button type="button" class="class-passives-home" data-passive-my-class>My class</button>' : '') + '</div>'
    + (JOB_KITS[cls.id] ? `<p class="cb-passive-info">${escapeHtml(JOB_KITS[cls.id].summary)}</p>` : '')
    + milestones(cls, skill, level, own)
    + classTraits(cls, level, own)
    + weapons.filter(Boolean).map((type) => weaponGroup(cls, type, wornType)).join('')
    + '<details class="class-passives-group class-passives-secondary" data-passive-disclosure="other"><summary class="cp-head"><span>Other combat bonuses</span><span class="class-passives-summary-detail">Combat and life skills</span></summary>'
    + [...STYLE_TRACKS[cls.style], 'defence'].map((track) => combatTrack(game, track, own)).join('')
    + lifeBonuses(game, own)
    + '</details></section>';
}
