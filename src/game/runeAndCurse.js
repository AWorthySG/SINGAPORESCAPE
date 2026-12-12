import { TILE } from '../config.js';
import { chebyshev } from '../core/utils.js';
import { ABILITY_BY_ID, CLASS_TECHNIQUE_SHORTCUT } from '../data/abilities.js';
import { magicXp } from './combat.js';

const ARCANE_POWER = 'arcane_power';
const METEOR = 'wizard_meteor';
const HEX = 'hex';
const SOUL_SIPHON = 'soul_siphon';
const CHAOS_STORM = 'chaos_storm';

const RUNE_RADIUS = 2;
const RUNE_CHARGE_TICKS = 3;
const RUNE_TICKS = 10;
const RUNE_FOES = 4;
const RUNE_TINT = '#8fb8ff';
const CURSE_TICKS = 10;
const CURSE_RADIUS = 3;
const CURSE_FOES = 3;
const CURSE_TINT = '#c694fa';
const SIPHON_EMERGENCY_LIFE = 0.35;
const AUTO_CURSE_FIRST = ['Z', 'X', 'C', CLASS_TECHNIQUE_SHORTCUT, 'B'];
const AUTO_DRAIN_FIRST = ['C', 'B', 'X', CLASS_TECHNIQUE_SHORTCUT, 'Z'];

function isFoe(target) {
  return target?.alive && target.attackable && !target.ally && target.hp > 0;
}

function distance(a, b) {
  return chebyshev(a.x, a.y, b.x, b.y);
}

function foesAround(game, center, radius, except = null) {
  return game.nearbyNpcs()
    .filter((foe) => foe !== except && isFoe(foe) && distance(foe, center) <= radius)
    .sort((a, b) => distance(a, center) - distance(b, center));
}

function activeRune(game) {
  const field = game.classField;
  return field?.kind === 'rune' && game.tickCount < field.until ? field : null;
}

function plantRune(game, target, damage) {
  game.classField = {
    kind: 'rune',
    x: Math.round(target.x),
    y: Math.round(target.y),
    radius: RUNE_RADIUS,
    readyAt: game.tickCount + RUNE_CHARGE_TICKS,
    until: game.tickCount + RUNE_TICKS,
    target,
    power: damage * (target.def.hpScale || 1),
  };
  game.bus.emit('ability');
}

function burstRune(game, field, trigger = null) {
  const charged = game.tickCount >= field.readyAt;
  const power = field.power * (charged ? 0.6 : 0.3);
  const foes = foesAround(game, field, field.radius);
  const priority = foes.indexOf(trigger || field.target);
  if (priority > 0) foes.unshift(foes.splice(priority, 1)[0]);
  let struck = 0;
  let dealt = 0;
  for (const foe of foes) {
    if (foe !== trigger && foe !== field.target && game._aoeSpares(foe)) continue;
    const damage = Math.max(1, Math.round(power / (foe.def.hpScale || 1)));
    dealt += game._applyAttackDot(foe, damage, RUNE_TINT);
    if (!foe.target) foe.target = game.player;
    // Meteor's own target is cleaned up by the attack already in progress.
    if (foe.hp <= 0 && foe !== trigger) game.killNpc(foe);
    if (++struck >= RUNE_FOES) break;
  }
  if (!struck && !trigger) return;
  game.classField = null;
  const x = (field.x + 0.5) * TILE, y = (field.y + 0.5) * TILE;
  game.effects.push({ type: 'blast', x, y, r: (field.radius + 0.5) * TILE, color: RUNE_TINT, life: 420, maxLife: 420 });
  if (dealt > 0) {
    const mult = game.combatXpMult();
    for (const { skill, xp } of magicXp(dealt)) game.skills.addXp(skill, xp * mult);
  }
  game.bus.emit('ability');
}

function clearRune(game) {
  if (game.classField?.kind !== 'rune') return;
  game.classField = null;
  game.bus.emit('ability');
}

export const wizardPlaystyle = {
  land(game, target, damage, ability) {
    if (!game.player.alive) return;
    if (ability?.id === ARCANE_POWER) {
      plantRune(game, target, damage);
    } else if (ability?.id === METEOR) {
      const field = activeRune(game);
      if (field && distance(target, field) <= field.radius) burstRune(game, field, target);
    }
  },

  tick(game) {
    const field = game.classField;
    if (field?.kind !== 'rune') return;
    if (!game.player.alive || game.tickCount >= field.until || distance(game.player, field) > game.attackRange() + field.radius) {
      clearRune(game);
      return;
    }
    if (game.tickCount < field.readyAt) return;
    burstRune(game, field);
    if (game.classField === field && game.tickCount === field.readyAt) game.bus.emit('ability');
  },

  status(game, target) {
    const field = activeRune(game);
    if (!field) return { text: 'Arcane Power plants a rune', readyKey: null };
    if (game.tickCount >= field.readyAt) return { text: 'Rune charged · waiting for a foe', readyKey: null };
    const meteorReady = isFoe(target) && distance(target, field) <= field.radius
      && game.abilityUnlocked(ABILITY_BY_ID[METEOR]) && !(game.abilityCd[METEOR] > 0);
    return { text: meteorReady ? 'Rune charging · Meteor can ignite it early' : 'Rune charging · keep foes inside', readyKey: meteorReady ? 'B' : null };
  },

  autoAllow(game, target, ability) {
    if (ability.id !== METEOR || !isFoe(target) || (!target.def.boss && !target.champion) || target.hp <= target.maxHp * 0.25) return true;
    const field = activeRune(game);
    if (field) return distance(target, field) > field.radius || game.tickCount >= field.readyAt;
    // The auto bar checks B before X. Give X the opener when it can plant a
    // rune right away, but use Meteor if Arcane Power is already unavailable.
    return game.abilityCd[ARCANE_POWER] > 0 || game.abilityActive(ARCANE_POWER);
  },

  reset: clearRune,
};

function activeCurse(game, target) {
  const curse = game._sorcererCurses?.get(target);
  return curse && game.tickCount < curse.until ? curse : null;
}

function applyCurse(game, target, until, canSpread) {
  const alreadyMarked = activeCurse(game, target);
  const curses = game._sorcererCurses ??= new Map();
  curses.set(target, { until, canSpread });
  if (alreadyMarked || !isFoe(target)) return;
  game.addHitsplat(target, 0, { text: 'Cursed!', tint: CURSE_TINT });
  game.spawnSparkle(target, CURSE_TINT, 4);
}

function spreadCurse(game, source, curse) {
  if (!curse?.canSpread) return;
  let spread = 0;
  for (const foe of foesAround(game, source, CURSE_RADIUS, source)) {
    if (activeCurse(game, foe) || game._aoeSpares(foe)) continue;
    applyCurse(game, foe, curse.until, false);
    if (++spread >= CURSE_FOES) break;
  }
  // Storm and a kill share a single spread. Spread marks can fuel Siphon,
  // and end here instead of cascading through every monster in the pack.
  if (spread) {
    curse.canSpread = false;
    game.bus.emit('ability');
  }
}

const MARKED_SIPHON = 0.75;

function emergencyDrain(game, target) {
  return game.player.hp < game.maxHp() * SIPHON_EMERGENCY_LIFE
    && (game.abilityCd[HEX] > 0 || target.hp <= target.maxHp * 0.25);
}

export const sorcererPlaystyle = {
  prepare(game, target, ability) {
    if (ability?.id !== SOUL_SIPHON || !activeCurse(game, target)) return ability;
    return { ...ability, dmgMul: ability.dmgMul * 1.25, lifesteal: MARKED_SIPHON };
  },

  land(game, target, damage, ability) {
    if (!game.player.alive) return;
    if (ability?.id === HEX) {
      applyCurse(game, target, game.tickCount + CURSE_TICKS, true);
      game.bus.emit('ability');
    } else if (ability?.id === CHAOS_STORM) {
      spreadCurse(game, target, activeCurse(game, target));
    }
  },

  kill(game, target) {
    if (game.player.alive) spreadCurse(game, target, activeCurse(game, target));
    if (game._sorcererCurses?.delete(target)) game.bus.emit('ability');
  },

  tick(game) {
    const curses = game._sorcererCurses;
    if (!curses?.size) return;
    let changed = false;
    for (const [foe, curse] of curses) {
      if (game.player.alive && isFoe(foe) && game.tickCount < curse.until) continue;
      curses.delete(foe);
      changed = true;
    }
    if (changed) game.bus.emit('ability');
  },

  status(game, target) {
    if (!isFoe(target) || !activeCurse(game, target)) return { text: 'Hex marks a foe for Soul Siphon', readyKey: null };
    const siphonReady = game.combatMode() === 'magic' && !(game.abilityCd[SOUL_SIPHON] > 0);
    return { text: 'Cursed · stronger Soul Siphon', readyKey: siphonReady ? 'C' : null };
  },

  autoAllow(game, target, ability) {
    if (ability.id !== SOUL_SIPHON && ability.id !== CHAOS_STORM) return true;
    if (activeCurse(game, target)) return true;
    return ability.id === SOUL_SIPHON && emergencyDrain(game, target);
  },

  autoPriority(game, target) {
    const marked = activeCurse(game, target);
    if (emergencyDrain(game, target) || (marked && game.player.hp < game.maxHp() * SIPHON_EMERGENCY_LIFE)) return AUTO_DRAIN_FIRST;
    if (!marked) return AUTO_CURSE_FIRST;
    return null;
  },

  reset(game) {
    if (!game._sorcererCurses?.size) return;
    game._sorcererCurses.clear();
    game.bus.emit('ability');
  },
};
