import { ELEMENTS } from '../data/magic.js';
import { getItem } from '../data/items.js';
import {
  ATTACK_TO_STRENGTH, CRIT_MULT, DAMAGE_TAPER_FROM, LEVEL_BONUS_CAP, MAGIC_ATTUNE, MEGA_CRIT_CHANCE,
  MEGA_CRIT_MULT, OFFHAND_SHARE, RHYTHM_DMG, RHYTHM_MAX, STYLES, WEAKNESS_BONUS,
  armourMult, critChanceFactor, critMultiplier, danceEvade, defenceRoll, hitChance, hitRollMin, levelBonuses,
} from '../game/combat.js';
import { CRIT_PER_INT, DMG_PER_POINT, LIFE_PER_STR, MAX_STAT_POINTS, SPEED_PER_DEX } from '../game/attributes.js';
import { glyphMod } from '../game/enchanting.js';
import { critNow, dpsNow, hitReductionNow, maxHitNow } from '../game/statsheet.js';
import { extraStrikeText } from '../data/perks.js';
import { HASTE_PER_INT, SP_REGEN } from '../game/skillTiming.js';
import { skillPointLabel, timingDetails, timingSummary } from './skillTimingText.js';

const MODE_NAMES = { melee: 'Melee', ranged: 'Ranged', magic: 'Magic', dance: 'Dance' };
const number = new Intl.NumberFormat('en-SG', { maximumFractionDigits: 2 });
const n = (value) => number.format(value);
const pct = (value) => `${n(value)}%`;
const fractionPct = (value) => pct(value * 100);
const chancePct = (chance) => fractionPct(Math.min(1, Math.max(0, chance)));
const hitRange = (max) => `${n(hitRollMin(max))}–${n(max)}`;
const esc = (value) => String(value).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);

function guideRow(id, label, value, description, examples = []) {
  const parts = examples.map(([name, total]) => `<div><dt>${esc(name)}</dt><dd>${esc(total)}</dd></div>`).join('');
  return `<details class="combat-guide-row" data-stats-disclosure="guide:${id}">
    <summary><span class="combat-guide-label">${esc(label)}</span><span class="combat-guide-value">${esc(value)}</span></summary>
    <div class="combat-guide-body"><p>${esc(description)}</p>${parts ? `<dl>${parts}</dl>` : ''}</div>
  </details>`;
}

function critRows(crit, gear, buff, hand = '') {
  const factor = critChanceFactor(crit.total);
  const damage = gear.critDmg + buff;
  const times = value => `×${+value.toFixed(4)}`;
  const rows = [
    ...(hand ? [['Crit chance', fractionPct(crit.total)]] : []),
    ['Crit damage from gear and buffs', `+${pct(damage)}`],
    ...(factor > 1 ? [
      ['Hits that crit', chancePct(crit.total)],
      ['Multiplier from crit chance', times(factor)],
    ] : []),
    ['Normal crit multiplier', times(critMultiplier(CRIT_MULT, crit.total, damage))],
    ['Mega crit multiplier', times(critMultiplier(MEGA_CRIT_MULT, crit.total, damage))],
  ];
  return hand ? rows.map(([name, value]) => [`${hand} ${name.toLowerCase()}`, value]) : rows;
}

function styleRows(game, hit, gear) {
  const sk = game.skills, lv = levelBonuses(sk);
  const rows = {
    melee: guideRow('melee', 'Melee', `Level ${n(sk.attack)}`,
      `Melee level supplies your Strength skill and adds another ${fractionPct(ATTACK_TO_STRENGTH)} of its level to the hit formula. Strength on gear adds power, and every 4 points of gear Attack add 1 more power. Weapon type affects hit size.`, [
        ['Gear and passive power', `+${n(gear.strength + Math.floor(gear.attack / 4))}`],
        ['Extra power from Melee levels', `+${n(lv.strength)}`],
      ]),
    ranged: guideRow('ranged', 'Ranged', `Level ${n(sk.ranged)}`,
      'Ranged level and half of your Ranged bonus build shot power. Better arrows multiply bow damage, while rounds add to gun power. Shortbows fire a spread, and longbows and sniper rifles trade speed for bigger hits.', [
        ['Ranged bonus including levels', `+${n(gear.ranged + lv.ranged)}`],
        ...(hit.mode === 'ranged' ? [['Current reach', `${n(game.attackRange())} tiles`]] : []),
      ]),
    magic: guideRow('magic', 'Magic', `Level ${n(sk.magic)}`,
      `Your spell's base power grows with Magic. Flat Magic power joins the base, including 1 point for every 16 points of gear Magic. Magic level scales the spell, and attunement starts above level ${MAGIC_ATTUNE.from}. The element affects cast speed and how hard the spell hits different races.`, [
        ...(hit.spell ? [['Spell used for the estimate', hit.spell.name]] : []),
        ['Flat Magic power including levels', `+${n(gear.magicStr + lv.magicStr + Math.floor(gear.magic / 16))}`],
      ]),
    dance: guideRow('dance', 'Dance', `Agility ${n(sk.agility)}`,
      `Agility and Dance gear power your lashes. Landing hits builds Rhythm, with ${fractionPct(RHYTHM_DMG)} more lash power per stack up to ${RHYTHM_MAX}. Agility also helps a Dancer dodge incoming blows.`, [
        ['Dance bonus including levels', `+${n(gear.dance + lv.dance)}`],
        ...(hit.mode === 'dance' ? [
          ['Current Rhythm', `${game.danceRhythm || 0} / ${RHYTHM_MAX}`],
          ['Hit at current Rhythm', hitRange(maxHitNow(game, { rhythm: game.danceRhythm || 0 }).max)],
          ['Dance evasion before other perks', chancePct(danceEvade(sk.agility, game.player.danceStyle))],
        ] : []),
      ]),
  };
  return [rows[hit.mode], ...Object.entries(rows).filter(([mode]) => mode !== hit.mode).map(([, row]) => row)].join('');
}

/** On-demand explanation of the formulas behind the Stats pane. */
export function combatStatGuideHTML(game) {
  const sk = game.skills, gear = game.equipment.bonuses('main'), worn = game.equipment.bonuses(), attrs = game.attrs;
  const estimate = dpsNow(game), { mh: hit, sp: speed } = estimate.rate;
  const off = hit.off ? game.equipment.bonuses('off') : null;
  const element = hit.spell ? ELEMENTS[hit.spell.element] : null;
  const weaponId = game.equipment.get('weapon');
  const weapon = weaponId ? getItem(weaponId) : null;

  const hpBase = sk.hitpoints + worn.hp, hp = game.maxHp();
  const hpPerk = game.perkMods('defence').maxhp || 0, hpAttr = attrs.str * LIFE_PER_STR;
  const defenceBlessing = game.prayerMult().def;
  const def = defenceRoll(sk.defence, STYLES.balanced.def, worn.defence) * defenceBlessing;
  const reduction = hitReductionNow(game);
  const pierce = gear.pierce + game.buffMod('pierce') + glyphMod(game, 'sunder') + (element?.pierce || 0);
  const crit = critNow(game, hit.mode), critBuff = game.buffMod('critDmg');
  const offCrit = off ? critNow(game, hit.mode, 'off') : null;
  const critSources = [
    ['Fighting level', crit.levelPart], [off ? 'Main-hand equipment' : 'Equipment', crit.base - crit.levelPart], ['Perks and potions', crit.perk],
    ['Maths mastery', crit.learn], ['Class buff', crit.buff], ['Blessings', crit.pray], ['Intelligence', crit.int],
    ['Wind spell effect', crit.gale], ['Precision glyphs', crit.glyph],
  ];
  const spend = game.unspentPoints();
  const abilities = game.currentAbilities().filter(ab => ab.kind !== 'passive');

  const hitUnit = hit.arrows > 1 ? 'one arrow' : off ? 'one main-hand hit' : 'one hit';
  const rateLabel = hit.mode === 'magic' ? 'Casts per second' : hit.mode === 'ranged' ? 'Shots per second' : 'Swings per second';
  const pace = `${Number(speed.secs.toFixed(3))} s`;
  const damageNotes = [
    ...(hit.arrows > 1 ? [['Arrows in a basic spread', n(hit.arrows)], ['Max damage per volley', n(hit.arrows * hit.max)]] : []),
    ...(off ? [['Off-hand hit range', hitRange(hit.off)], ['Off-hand share of its own weapon power', fractionPct(OFFHAND_SHARE)]] : []),
    ...(element?.chaos ? [['Chaos roll multiplier', `×${n(element.chaos.min)}–${n(element.chaos.max)}`]] : []),
    ...hit.parts,
  ];

  return `<section class="combat-guide" aria-label="Combat stat calculations">
    <p class="combat-guide-intro">${esc(`These examples use your ${MODE_NAMES[hit.mode]} loadout${weapon ? ` with ${weapon.name}` : ''}. Open a stat to see how it's worked out.`)}</p>
    ${guideRow('damage', 'Basic hit range', hitRange(hit.max),
      `A basic hit rolls from a quarter of its maximum, rounded down with a minimum of 1, up to its full maximum. The range shows ${hitUnit} before crits and target effects.${hit.mode === 'dance' ? ' The starting range uses zero Rhythm.' : ''}`, damageNotes)}
    ${guideRow('pace', 'Attack speed (ASPD)', `${speed.perSec.toFixed(2)}/s`,
      `ASPD counts basic attacks per second, including recovery. Your weapon sets the base attack time. Basic spells start at half the weapon’s swing time, adjusted by element. Equipment, Agility, Dexterity, class buffs, haste brews and Gale glyphs speed up both the attack and its recovery. Once recovery reaches 0.12 seconds, further speed bonuses shorten the attack and increase damage per hit.`, [
        ['Attack interval', pace],
        [rateLabel, n(speed.perSec)],
        [hit.mode === 'magic' ? 'Basic spell time' : 'Attack time', `${Number((speed.secs - speed.recovery).toFixed(3))} s`],
        ['Recovery', `${Number(speed.recovery.toFixed(3))} s`],
        ...speed.factors.filter(([, value]) => Math.abs(value) >= 0.01).map(([name, value]) => [name, `${value >= 0 ? '+' : ''}${pct(value)}`]),
      ])}
    ${guideRow('skill-haste', 'Skill Haste', pct(game.skillHaste()),
      'Haste speeds up the variable part of skill casts and cooldowns. The fixed part always takes the same time. Divide the variable time by 1 plus your Haste as a fraction. At 50% Haste, a 3-second variable cooldown takes 2 seconds. Add the fixed time to get the total.', [
        ['Intelligence', pct(attrs.int * HASTE_PER_INT)],
        ['Half the equipment speed bonus', pct(Math.max(0, speed.gearHaste) / 2)],
        ['Maximum Haste', '100%'],
      ])}
    ${guideRow('sp', 'Skill points (SP)', skillPointLabel(game),
      `Recover ${SP_REGEN} SP per second. All ultimates are instant. Only magic skills with a cast bar require you to stand still and keep your target in range. These times include your current Haste.`,
      abilities.map(ab => {
        const timing = game.abilityTiming(ab);
        return [ab.name, [game.abilityCostText(ab), timingSummary(timing), ...timingDetails(timing)].join(' · ')];
      }))}
    ${guideRow('dps', 'Estimated damage per second', n(estimate.perSec),
      'The estimate multiplies average damage by the hit rate before target armour and matchups. It includes crits, extra hits and either hand when dual wielding. Class skills, burns, splash damage and movement change your damage in a fight.', [
        ['Basic hits per second', n(estimate.rate.perSec)],
        ...(estimate.rate.extra ? [[hit.mode === 'magic' ? 'Spell echoes' : 'Extra strikes', extraStrikeText(estimate.rate.bonus, hit.mode)]] : []),
        [off ? 'Average main-hand hit' : 'Average hit', n(estimate.main)],
        ...(off ? [['Average off-hand hit', n(estimate.off)]] : []),
      ])}
    ${guideRow('health', 'Max life', n(hp),
      'Hitpoints level and flat life bonuses add together. The game adds life based on that total, using the combined percentage from Defence perks, consumables and Strength. The extra life rounds down.', [
        ['Hitpoints level', n(sk.hitpoints)], ['Flat life bonus', `+${n(worn.hp)}`],
        ['Perks and consumables', `+${fractionPct(hpPerk)}`], ['Strength', `+${fractionPct(hpAttr)}`], ['Extra life after rounding', `+${n(hp - hpBase)}`],
      ])}
    ${guideRow('defence', 'Defence roll', n(def),
      'Add 10 to your Defence level and 64 to your Defence bonus, then multiply the results and apply your blessing multiplier. A higher defence roll makes ordinary blows more likely to miss. Dodge effects give a separate chance to avoid the blow. A heavy telegraphed blow can still hurt.', [
        ['Defence level', n(sk.defence)], ['Equipment and passive Defence', `+${n(worn.defence)}`],
        ['Defence blessing multiplier', `×${n(defenceBlessing)}`],
        ['Hit chance for a foe with 1,000 Attack roll', chancePct(hitChance(1000, def))],
      ])}
    ${guideRow('reduction', 'Damage reduction', fractionPct(reduction.total),
      'Once a blow lands, protection, bracing, buffs and damage reduction from perks and potions each cut the remaining damage. Perks and potions share a 60% cap. Boss Ward, barriers, glyphs and some enemy effects can change the outcome.', [
        ['Protection', fractionPct(reduction.protect)], ['Bracing', fractionPct(reduction.brace)],
        ['Defensive buff', fractionPct(reduction.buff)], ['Perks and potions', fractionPct(reduction.perks)],
      ])}
    ${guideRow('armour', 'Armour pierce', pct(pierce),
      'Monster armour removes a share of your damage. Armour pierce cancels it point for point. Leftover pierce becomes extra damage. A style weakness halves armour before pierce. The example uses a foe with 30% armour and a neutral matchup.', [
        ['Damage kept at 30% armour', fractionPct(armourMult(0.3, pierce))],
        ...(off ? [['Off-hand armour pierce', pct(pierce - gear.pierce + off.pierce)]] : []),
      ])}
    ${guideRow('crit', 'Critical hit chance', fractionPct(crit.total),
      `At 100% chance every hit crits. Above 100%, your full chance multiplies crit damage after gear and buffs. At 150% with no bonuses, normal crits deal ×${critMultiplier(CRIT_MULT, 1.5)} damage and mega crits deal ×${critMultiplier(MEGA_CRIT_MULT, 1.5)}. ${fractionPct(MEGA_CRIT_CHANCE)} of crits are mega crits.${off ? ' Each hand uses its own chance. The first figure is for your main hand.' : ''}`, [
        ...critSources.filter(([, value]) => Math.abs(value) >= 0.00001).map(([name, value]) => [name, `${value >= 0 ? '+' : ''}${fractionPct(value)}`]),
        ...critRows(crit, gear, critBuff, off ? 'Main-hand' : ''),
        ...(off ? [
          ['Off-hand equipment', fractionPct(offCrit.base - offCrit.levelPart)],
          ...critRows(offCrit, off, critBuff, 'Off-hand'),
        ] : []),
      ])}
    ${styleRows(game, hit, gear)}
    ${guideRow('attributes', 'Attributes', `${n(spend)} unspent`,
      `Your best fighting level grants points at a steady pace: about 25 by level 100 and 55 by level 1,000, then one every 200 levels up to ${MAX_STAT_POINTS} at level 10,000. Each point of Strength adds ${fractionPct(DMG_PER_POINT)} melee damage and ${fractionPct(LIFE_PER_STR)} max life. Intelligence adds ${fractionPct(DMG_PER_POINT)} spell damage, ${fractionPct(CRIT_PER_INT)} spell crit chance and ${pct(HASTE_PER_INT)} skill Haste. Dexterity adds ${fractionPct(DMG_PER_POINT)} Ranged and Dance damage and ${pct(SPEED_PER_DEX)} attack speed for any style.`, [
        ['Strength points', n(attrs.str)], ['Intelligence points', n(attrs.int)], ['Dexterity points', n(attrs.dex)], ['Points earned', n(game.statPoints())],
        ...(game.nextStatPointLevel?.() ? [['Next point at level', n(game.nextStatPointLevel())]] : []),
      ])}
    ${guideRow('target', 'Target and skill effects', 'Varies by fight',
      `Your attacks land when you can reach the target and pay any ammo, rune or coin cost. Hitting a monster's style weakness adds ${fractionPct(WEAKNESS_BONUS.dmg - 1)} damage and helps pierce its armour. Race and element matchups, armour, boss mechanics, Slayer, Codex mastery and active skills all change the result. Fighting levels add gear-style bonuses up to level ${LEVEL_BONUS_CAP}, and the growth from levels tapers after ${DAMAGE_TAPER_FROM}.`)}
  </section>`;
}
