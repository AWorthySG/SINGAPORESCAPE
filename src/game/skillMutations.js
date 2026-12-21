import { abilitiesFor, CLASS_TECHNIQUES } from '../data/abilities.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { branchesFor } from '../data/skillMutations.js';
import { MAX_SP } from './skillTiming.js';
import { chebyshev } from '../core/utils.js';

// The book belongs to the native class, even while holding a different weapon.
// The original ability objects and their ids stay intact for input and combos.
const books = new Map();
export function mutationBook(cls) {
  if (!Object.hasOwn(CLASS_BY_ID, cls)) return [];
  if (!books.has(cls)) {
    const skills = [...abilitiesFor(CLASS_BY_ID[cls].style, cls), CLASS_TECHNIQUES[cls]];
    books.set(cls, skills.filter(a => a && a.kind !== 'passive').map(skill =>
      ({ skill, branches: branchesFor(cls, skill) })));
  }
  return books.get(cls);
}

export function readMutations(raw, cls) {
  if (!raw || raw.cls !== cls) return null;
  const picks = {};
  for (const { skill, branches } of mutationBook(cls)) {
    const id = raw.picks?.[skill.id];
    if (branches.some(b => b.id === id)) picks[skill.id] = id;
  }
  return Object.keys(picks).length ? { cls, picks } : null;
}

export function mutationFor(game, ab) {
  const m = game.mutations;
  if (!ab || !m || m.cls !== game.jobClass || game.arenaDuel || game.pvpScene) return null;
  const id = m.picks[ab.id];
  if (!id) return null;
  const entry = mutationBook(m.cls).find(e => e.skill.id === ab.id);
  return entry?.branches.find(b => b.id === id) || null;
}

export function mutationBlock(game, skill) {
  if (!game.player.alive || game.arenaDuel || game.pvpScene) return 'Return to the island to change skills.';
  if (!game.abilityUnlocked(skill)) return `Unlock at combat level ${skill.unlock}.`;
  if ([game.armedAbility, game.casting?.id, game.queuedAbility?.id, game._strikeAb?.id].includes(skill.id))
    return 'Release or cancel this skill first.';
  return '';
}

export function selectMutation(game, skillId, branchId) {
  const cls = game.jobClass;
  const entry = mutationBook(cls).find(e => e.skill.id === skillId);
  if (!entry || mutationBlock(game, entry.skill)) return false;
  if (branchId !== null && !entry.branches.some(b => b.id === branchId)) return false;
  const picks = { ...game.mutations?.picks, [skillId]: branchId };
  game.mutations = readMutations({ cls, picks }, cls);
  // A free change never grants a cast or resets a cooldown.
  delete game.stackBuffs['mutation_' + skillId];
  game.saveSoon = true;
  game.bus.emit('ability');
  return true;
}

// Resolve once on payment, independent of how many projectiles land.
export function castMutation(game, ab) {
  const choice = mutationFor(game, ab);
  if (!choice) return;
  if (choice.buff) {
    const id = 'mutation_' + ab.id;
    game.stackBuffs[id] = { ...choice.buff, id, name: choice.name, until: game.tickCount + 5 };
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
  const choice = mutationFor(game, ab);
  if (!choice || choice.buff || (ab.kind !== 'attack' && !ab.strike)) return ab;
  const strike = { ...(ab.strike || ab), mutation: choice.id };
  let damage = 1;
  switch (choice.id) {
    case 'first': if (npc && npc.hp >= npc.maxHp * .75) damage = 1.36; break;
    case 'near': if (npc && chebyshev(game.player.x, game.player.y, npc.x, npc.y) <= 2) damage = 1.24; break;
    case 'far': if (npc && chebyshev(game.player.x, game.player.y, npc.x, npc.y) >= 4) damage = 1.3; break;
    case 'risk': if (game.player.hp <= game.maxHp() / 2) damage = 1.4; break;
    case 'boss': if (npc?.def?.boss || npc?.champion) damage = 1.28; break;
    case 'riposte': if (game.braceTicks > 0 || npc?.windup > 0) damage = 1.45; break;
    case 'finish': strike.execute = (strike.execute || 0) + .5; break;
    case 'pierce': strike.pierce = (strike.pierce || 0) + 22; break;
    case 'rend': strike.bleed = (strike.bleed || 0) + .08; break;
    case 'burn': strike.holyfire = (strike.holyfire || 0) + .07; break;
    case 'drain': strike.lifesteal = (strike.lifesteal || 0) + .08; break;
    case 'wide': strike.aoe = (strike.aoe || 0) + 1; break;
  }
  if (damage !== 1) strike.dmgMul = (strike.dmgMul || 1) * damage;
  return ab.strike ? { ...ab, strike } : strike;
}
