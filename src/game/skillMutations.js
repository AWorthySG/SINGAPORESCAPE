import { abilitiesFor, CLASS_TECHNIQUES } from '../data/abilities.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { branchesFor, mutationLevel } from '../data/skillMutations.js';
import { MAX_SP } from './skillTiming.js';
import { comboGuide } from './manualCombos.js';
import { chebyshev } from '../core/utils.js';

// A combo branch follows every real finish for this skill. Each route keeps
// its own boost condition and pays its ordinary combo prize separately.
const chainEffects = {
  ward: ['thorns', .26, '26% reflection'],
  thorns: ['reduce', .14, '14% damage reduction'],
  evade: ['haste', 18, '18% attack speed'],
  haste: ['crit', .12, '+12% crit chance'],
  power: ['pierce', 16, '+16% armour pierce'],
  precision: ['critDmg', 24, '24% crit damage'],
  leech: ['reduce', .14, '14% damage reduction'],
  mend: ['lifesteal', .06, '6% lifesteal'],
};
function skillEntry(cls, skill, routes) {
  const branches = branchesFor(cls, skill);
  const finishes = [];
  if (skill.key !== 'Z' && skill.id !== 'fan_the_hammer') {
    for (const row of routes) {
      for (const finish of row.finishes) {
        if (finish.skill.id === skill.id) finishes.push({
          name: finish.name, type: finish.normal.type, condition: finish.condition,
          steps: [row.opener, row.link, skill],
        });
      }
    }
  }
  if (finishes.length) {
    const [stat, value, label] = chainEffects[finishes[0].type] || ['dmg', .15, '15% damage'];
    branches[2] = {
      id: 'combo', name: finishes[0].name, chain: { stat, value, finishes },
      text: `Finish any combo with ${skill.name} to gain ${label} for 3s. Boosted finishes double this bonus.`,
    };
  }
  branches.forEach((branch, index) => { branch.unlock = mutationLevel(skill, index); });
  return { skill, branches };
}

// The book belongs to the native class, even while holding a different weapon.
// The original ability objects and their ids stay intact for input and combos.
const books = new Map(), milestones = new Map();
export function mutationBook(cls) {
  if (!Object.hasOwn(CLASS_BY_ID, cls)) return [];
  if (!books.has(cls)) {
    const skills = [...abilitiesFor(CLASS_BY_ID[cls].style, cls), CLASS_TECHNIQUES[cls]];
    const routes = comboGuide({ jobClass: cls });
    books.set(cls, skills.filter(a => a && a.kind !== 'passive').map(skill => skillEntry(cls, skill, routes)));
  }
  return books.get(cls);
}

export function mutationMilestones(cls) {
  if (!Object.hasOwn(CLASS_BY_ID, cls)) return [];
  if (!milestones.has(cls)) {
    const list = mutationBook(cls).flatMap(({ skill, branches }) => branches.map(b =>
      ({ skill, name: b.name, unlock: b.unlock })));
    milestones.set(cls, list.sort((a, b) => a.unlock - b.unlock));
  }
  return milestones.get(cls);
}

export const MUTATION_SETS = 3;
export const MUTATIONS_PER_SKILL = 2;
export const MUTATION_NAME_LIMIT = 16;

// Keep the original string format for a single pick. Only paired skills
// need an array. Object keys, levels and effects always come from the book.
function choicesFor(entry, pick) {
  if (!pick || !entry) return [];
  return entry.branches.filter(b => Array.isArray(pick) ? pick.includes(b.id) : pick === b.id)
    .slice(0, MUTATIONS_PER_SKILL);
}

function readPicks(raw, cls) {
  const picks = {};
  for (const entry of mutationBook(cls)) {
    const key = entry.skill.id;
    const ids = choicesFor(entry, raw?.[key]).map(b => b.id);
    if (ids.length) picks[key] = ids.length === 1 ? ids[0] : ids;
  }
  return picks;
}

const validSet = n => Number.isInteger(n) && n >= 0 && n < MUTATION_SETS;
const cleanName = value => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, MUTATION_NAME_LIMIT) : '';
export const mutationSetName = (game, index) => game.mutations?.names?.[index] || 'Set ' + (index + 1);

export function readMutations(raw, cls) {
  if (!raw || raw.cls !== cls || !Object.hasOwn(CLASS_BY_ID, cls)) return null;
  const picks = readPicks(raw.picks, cls);
  const active = validSet(raw.active) ? raw.active : 0;
  const sets = {}, names = {};
  for (let i = 0; i < MUTATION_SETS; i++) {
    const name = cleanName(raw.names?.[i]);
    if (name) names[i] = name;
    // An intentionally empty set is different from one never opened.
    if (i !== active && raw.sets?.[i] && typeof raw.sets[i] === 'object')
      sets[i] = readPicks(raw.sets[i], cls);
  }
  if (Object.keys(names).length) return { cls, picks, active, sets, names };
  if (active || Object.keys(sets).length) return { cls, picks, active, sets };
  return Object.keys(picks).length ? { cls, picks } : null;
}

export function savedMutations(game, ab) {
  const m = game.mutations;
  if (!ab || !m || m.cls !== game.jobClass || !m.picks?.[ab.id]) return [];
  const entry = mutationBook(m.cls).find(e => e.skill.id === ab.id);
  return choicesFor(entry, m.picks[ab.id]);
}

// Check the real combat level again at use time. An old save can remember
// a choice without granting its effect early, including after a set switch.
export function activeMutations(game, ab) {
  if (game.arenaDuel || game.pvpScene) return [];
  return savedMutations(game, ab).filter(b => game.abilityUnlocked(b));
}

export function mutationFor(game, ab) {
  return activeMutations(game, ab)[0] || null;
}

function islandBlock(game) {
  return !game.player.alive || game.arenaDuel || game.pvpScene ? 'Return to the island to change skills.' : '';
}

function inUse(game, skill) {
  return [game.armedAbility, game.casting?.id, game.queuedAbility?.id, game._queuedAbilityArm?.id,
    game.aim?.skill && game.aim.id, game._strikeAb?.id].includes(skill.id);
}

export function mutationBlock(game, skill) {
  return islandBlock(game) || (!game.abilityUnlocked(skill) ? `Unlock ${skill.name} at combat level ${skill.unlock}.`
    : inUse(game, skill) ? `Release or cancel ${skill.name} first.` : '');
}

const buffKey = (skill, branch) => 'mutation_' + skill.id + '_' + branch.id;

function equip(game, next) {
  // Removing one choice must not remove or renew its partner's buff.
  for (const entry of mutationBook(game.jobClass)) {
    const remaining = choicesFor(entry, next?.picks[entry.skill.id]);
    for (const branch of savedMutations(game, entry.skill)) {
      if (!remaining.includes(branch)) delete game.stackBuffs[buffKey(entry.skill, branch)];
    }
  }
  game.mutations = next;
  game.saveSoon = true;
  game.bus.emit('ability');
  return true;
}

// Replace the entire skill selection atomically. Retaining a dormant pick
// from an old save is allowed, but newly added choices must be unlocked.
export function selectMutation(game, skillId, selection) {
  const cls = game.jobClass;
  const entry = mutationBook(cls).find(e => e.skill.id === skillId);
  if (!entry || mutationBlock(game, entry.skill)) return false;
  const ids = selection === null ? [] : Array.isArray(selection) ? selection : [selection];
  if (ids.length > MUTATIONS_PER_SKILL) return false;
  const next = choicesFor(entry, ids);
  const previous = savedMutations(game, entry.skill);
  if (next.length !== ids.length || next.some(b => !previous.includes(b) && !game.abilityUnlocked(b))) return false;
  const state = game.mutations?.cls === cls ? game.mutations : null;
  const picks = { ...state?.picks, [skillId]: ids };
  return equip(game, readMutations({ ...state, cls, picks }, cls));
}

export function switchMutationSet(game, index) {
  const cls = game.jobClass;
  if (!validSet(index) || !mutationBook(cls).length || islandBlock(game)) return false;
  const state = game.mutations?.cls === cls ? game.mutations : null;
  const current = state?.active ?? 0;
  if (current === index) return true;
  // Start a new page from the current one. Once edited, each page stands alone.
  const picks = state?.sets?.[index] ?? state?.picks ?? {};
  for (const entry of mutationBook(cls)) {
    if (!inUse(game, entry.skill)) continue;
    const before = activeMutations(game, entry.skill);
    const after = choicesFor(entry, picks[entry.skill.id]).filter(b => game.abilityUnlocked(b));
    if (before.length !== after.length || before.some(b => !after.includes(b))) return false;
  }
  const sets = { ...state?.sets, [current]: state?.picks ?? {} };
  return equip(game, readMutations({ cls, active: index, picks, sets, names: state?.names }, cls));
}

export function renameMutationSet(game, value) {
  const cls = game.jobClass;
  if (!mutationBook(cls).length || islandBlock(game)) return false;
  const state = game.mutations?.cls === cls ? game.mutations : null;
  const active = state?.active ?? 0;
  const names = { ...state?.names, [active]: cleanName(value) };
  game.mutations = readMutations({ ...state, cls, names }, cls);
  game.saveSoon = true;
  return true;
}

// Resolve once on payment, independent of how many projectiles land.
export function castMutation(game, ab, combo = null) {
  if (!game.mutations?.picks?.[ab.id]) return;
  for (const choice of activeMutations(game, ab)) applyCastEffect(game, ab, choice, combo);
}

function applyCastEffect(game, ab, choice, combo) {
  let buff = choice.buff;
  if (choice.chain) {
    if (combo?.stage !== 'finish' || combo.skill?.id !== ab.id || (combo.cls && combo.cls !== game.jobClass)
      || !choice.chain.finishes.some(f => f.name === combo.label)) return;
    buff = { [choice.chain.stat]: choice.chain.value * (combo.boosted ? 2 : 1) };
  }
  if (buff) {
    const id = buffKey(ab, choice);
    game.stackBuffs[id] = { ...buff, id, name: choice.name, until: game.tickCount + 5 };
  } else if (choice.id === 'focus') {
    game.skillPoints = Math.min(MAX_SP, game.skillPoints + 6);
  } else if (choice.id === 'heal') {
    const max = game.maxHp();
    game.player.hp = Math.min(max, game.player.hp + Math.max(1, Math.round(max * .03)));
    game.bus.emit('hp');
  } else if (choice.id === 'refresh') {
    const cd = game.abilityCd;
    const longest = game.currentAbilities().filter(a => a.id !== ab.id && cd[a.id] > 0)
      .sort((a, b) => cd[b.id] - cd[a.id])[0]?.id;
    if (longest && (cd[longest] -= 2) <= 0) {
      delete cd[longest];
      delete game.abilityDuration[longest];
    }
  }
}

// Support strikes are flattened by _takeAbility in combat. Simulators can
// pass the original ability with its nested strike and no target.
export function mutatedAbility(game, ab, npc = null) {
  if (!ab || !game.mutations?.picks?.[ab.id] || (ab.kind !== 'attack' && !ab.strike)) return ab;
  const effects = activeMutations(game, ab).filter(b => !b.buff && !b.chain
    && b.id !== 'focus' && b.id !== 'heal' && b.id !== 'refresh');
  if (!effects.length) return ab;
  const strike = { ...(ab.strike || ab), mutation: effects[0].id };
  if (effects[1]) strike.secondaryMutation = effects[1].id;
  // Both conditional percentages use the original strike as their base.
  let bonus = 0;
  for (const { id } of effects) switch (id) {
    case 'first': if (npc && npc.hp >= npc.maxHp * .75) bonus += .36; break;
    case 'near': if (npc && chebyshev(game.player.x, game.player.y, npc.x, npc.y) <= 2) bonus += .24; break;
    case 'far': if (npc && chebyshev(game.player.x, game.player.y, npc.x, npc.y) >= 4) bonus += .3; break;
    case 'risk': if (game.player.hp <= game.maxHp() / 2) bonus += .4; break;
    case 'boss': if (npc?.def?.boss || npc?.champion) bonus += .28; break;
    case 'riposte': if (game.braceTicks > 0 || npc?.windup > 0) bonus += .45; break;
    case 'finish': strike.execute = (strike.execute || 0) + .5; break;
    case 'pierce': strike.pierce = (strike.pierce || 0) + 22; break;
    case 'rend': strike.bleed = (strike.bleed || 0) + .08; break;
    case 'burn': strike.holyfire = (strike.holyfire || 0) + .07; break;
    case 'drain': strike.lifesteal = (strike.lifesteal || 0) + .08; break;
    case 'wide': strike.aoe = (strike.aoe || 0) + 1; break;
  }
  if (bonus) strike.dmgMul = (strike.dmgMul || 1) * (1 + bonus);
  return ab.strike ? { ...ab, strike } : strike;
}

export function hasStrikeMutation(strike, id) {
  return strike?.mutation === id || strike?.secondaryMutation === id;
}
