// Describe the existing rolls without consuming any random numbers or storing
// player-specific chances on the shared source definitions.
import { OBJECTS } from '../data/objects.js';
import { KEIKI_CHANCE } from '../data/orchids.js';
import { dropPercent } from '../game/codex.js';
import { stallChance } from '../game/game.js';
import { HUNT_CROWD, HUNT_STOCK, JACKPOT_CHANCE, NODE_JACKPOT, RECORD_STOCK,
  SEAM_MULT, jackpotBase, jackpotChance } from '../game/jackpot.js';
import { HAUL_SKILL, LEVEL_HAUL, levelHaulPct } from '../game/levelhaul.js';
import { agilityMarkChance } from '../game/lifespecialties.js';
import { gatherSources } from '../game/skillguide.js';
import { unlockFxAt } from '../game/skillunlocks.js';
import { PERFECT_COOK_CHANCE, ROARING_FIRE_CHANCE, smithExtraChance, trophyChance } from '../game/skilling.js';
import { toolBonus, toolBonusSource } from '../game/tools.js';

const harvest = { farm: 'Record harvest', hive: 'Honey flow', pen: 'Bumper day' };
const harvestKinds = { farming: 'farm', beekeeping: 'hive', kampong_keeping: 'pen' };
const haulSkills = new Set(Object.values(HAUL_SKILL));
const stock = range => range.map(n => n * SEAM_MULT).join('–');
const groupSize = stock(HUNT_STOCK);
const sources = {
  woodcutting: ['Whole tree', `If logs remain after a chop, you can get ${SEAM_MULT}× the remaining logs. Your level, axe and tree type set the chance.`],
  mining: ['Whole seam', `If ore remains after a swing, you can get ${SEAM_MULT}× the remaining ore. Your level, pickaxe and rock type set the chance.`],
  hunter: ['Whole group', `Each catch or track can give ${groupSize} extra rolls of the main reward.`],
  diving: ['Whole reef bed', `Each dive can bring up ${groupSize} extra finds from the reef.`],
  archaeology: ['Whole trench', `Each dig can uncover ${groupSize} extra finds from the site.`],
  freeganism: ['Whole lot', 'When two or more searches remain, one search can recover all remaining pairs.'],
  foraging: ['Whole patch', 'When two or more picks remain, one pick can collect the whole patch.'],
  farming: ['Whole shared bed', 'When two or more picks remain, one pick can collect everything left in the bed.'],
  fishing: ['Trophy fish', 'Each fish you keep can earn trophy XP and coins. Schools speed up casts.'],
  thieving: ['Stall success', 'Your chance to get away with each theft depends on the stall and your level.'],
  agility: ['Mark of Grace', 'Each course obstacle can give a mark. Finishing a full course guarantees one.'],
};

// Read the usable tool once per guide or gallery, even for large inventories.
export function sourceOdds(game, skill) {
  if (!sources[skill]) return () => null;
  const level = game.skills.level(skill);
  const tools = new Map();
  function find(tag) {
    if (!tools.has(tag)) tools.set(tag, toolBonus(game, tag));
    return tools.get(tag);
  }
  return s => {
    if (level < s.level) return null;
    const d = OBJECTS[s.key];
    if (!d) return null;
    if (skill === 'fishing') return trophyChance(find(d.tool || 'rod'));
    if (skill === 'agility') return d.markChance != null ? agilityMarkChance(game, d.markChance) : null;
    if (skill === 'thieving') return d.type === 'stall' ? stallChance(d, level) : null;
    if (!NODE_JACKPOT.on) return null;
    // depleteChance only tells us whether a tree is finite. The whole-tree
    // roll happens if stock remains after taking ordinary and double logs.
    if (skill === 'woodcutting' && !(d.depleteChance > 0)) return null;
    if (skill === 'woodcutting' || skill === 'mining') return jackpotChance(find(s.tool).find, level, d.level);
    if (['garden', 'forage', 'reclaim'].includes(d.type) && !(d.picks > 1)) return null;
    return jackpotBase(level, s.level);
  };
}

function badge(label, chance) {
  if (chance == null) return '';
  return `<span class="sg-odds"><b>${dropPercent(Math.min(1, chance))}</b> ${label}</span>`;
}

export function nodeOddsHTML(s, odds) {
  const chance = odds(s);
  if (chance == null) return '';
  const label = s.skill === 'hunter' ? 'whole ' + (HUNT_CROWD[s.key] || 'flock') : sources[s.skill][0].toLowerCase();
  return badge(label, chance);
}

export function recipeOddsHTML(game, r) {
  if (!r || game.skills.level(r.skill) < r.level) return '';
  if (harvest[r.kind]) return NODE_JACKPOT.on ? badge(harvest[r.kind].toLowerCase(), JACKPOT_CHANCE) : '';
  if (r.kind === 'orchid') return badge('baby orchid', KEIKI_CHANCE + (unlockFxAt(r.skill, game.skills.level(r.skill)).keiki || 0));
  if (r.kind === 'cook') return badge('perfect cook', PERFECT_COOK_CHANCE);
  if (r.kind === 'burn') return badge('roaring fire', ROARING_FIRE_CHANCE);
  if (r.kind === 'smith' || r.kind === 'smelt') return badge(r.kind === 'smith' ? 'extra piece' : 'extra bar', smithExtraChance(game.skills.level(r.skill)));
  return '';
}

export function oddsToolKey(game, skill) {
  if (skill === 'woodcutting') return toolBonusSource(game, 'axe');
  if (skill === 'mining') return toolBonusSource(game, 'pickaxe');
  if (skill === 'fishing') return toolBonusSource(game, 'rod');
  return '';
}

// The range describes unlocked sources, never a mean across dissimilar nodes.
function sourceRange(game, skill) {
  const odds = sourceOdds(game, skill);
  const rates = gatherSources().filter(s => s.skill === skill).map(odds).filter(n => n != null);
  if (!rates.length) return null;
  const low = dropPercent(Math.min(...rates)), high = dropPercent(Math.max(...rates));
  return low === high ? low : low + '–' + high;
}

// Keep this separate from the XP multiplier on each Skills card. Only rebuild
// the range on level or equipment changes, not on every timer refresh.
export function skillCardOdds(game, row) {
  const skill = row.id;
  if (!sources[skill] && !harvestKinds[skill]) return '';
  const stamp = [game.skills.level(skill), oddsToolKey(game, skill), game.jobClass, NODE_JACKPOT.on].join('|');
  if (row.oddsStamp === stamp) return row.oddsLine;
  const range = sources[skill] && sourceRange(game, skill);
  const kind = harvestKinds[skill];
  let text = '';
  if (range) text = `${sources[skill][0]} chance <b>${range}</b>`;
  else if (kind && NODE_JACKPOT.on) text = `${harvest[kind]} <b>${dropPercent(JACKPOT_CHANCE)}</b>`;
  row.oddsStamp = stamp;
  row.oddsLine = text ? `<span class="sk-class-speed sk-odds">${text}</span>` : '';
  return row.oddsLine;
}

export function skillOddsHTML(game, skill) {
  const level = game.skills.level(skill);
  const lines = [];
  if (sources[skill]) {
    const range = sourceRange(game, skill);
    if (range) {
      const [label, help] = sources[skill];
      const tool = { woodcutting: 'an axe', mining: 'a pickaxe', fishing: 'a rod' }[skill];
      const missing = tool && !oddsToolKey(game, skill) ? ` Bring ${tool} to start. These rates assume no tool bonus.` : '';
      const scope = range.includes('–') ? ' across unlocked sources' : '';
      lines.push(`<div><b>${label} · ${range}${scope}</b><span>${help}${missing}</span></div>`);
    }
  }
  if (NODE_JACKPOT.on && harvestKinds[skill]) {
    const kind = harvestKinds[skill];
    const unit = kind === 'farm' ? 'seeded harvest' : kind === 'hive' ? 'hive harvest' : 'pen collection';
    lines.push(`<div><b>${harvest[kind]} · ${dropPercent(JACKPOT_CHANCE)}</b><span>Each ${unit} can give an extra ${stock(RECORD_STOCK)}× the base yield.</span></div>`);
  }
  const extras = [];
  if (LEVEL_HAUL.on && haulSkills.has(skill)) extras.push(badge('extra item with XP', levelHaulPct(level) / 100));
  const perks = unlockFxAt(skill, level, skill === 'farming' ? 'garden' : undefined);
  if (perks.save) extras.push(badge(skill === 'firemaking' ? 'save a log' : 'keep materials', perks.save));
  if (perks.quick) extras.push(badge('extra action while training', perks.quick));
  if (perks.keep) extras.push(badge('prevent depletion', perks.keep));
  if (extras.length) lines.push(`<div class="sg-odds-extras">${extras.join('')}</div>`);
  return lines.length ? `<section class="sg-odds-panel" aria-label="Your bonus chances">${lines.join('')}</section>` : '';
}
