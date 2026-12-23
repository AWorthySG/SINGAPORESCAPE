import { chebyshev } from '../core/utils.js';
import { CLASS_TECHNIQUE_SHORTCUT } from '../data/abilities.js';
import { autoSkillAllowed } from './autoSkillPrefs.js';
import { magicXp } from './combat.js';

const ARCANE_POWER = 'arcane_power';
const HEX = 'hex';
const SOUL_SIPHON = 'soul_siphon';
const CHAOS_STORM = 'chaos_storm';

const RUNE_RADIUS = 2;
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

export const wizardPlaystyle = {
  land(game, target, damage, ability) {
    if (!game.player.alive || ability?.id !== ARCANE_POWER || !(damage > 0)) return;
    const power = damage * (target.def.hpScale || 1) * 0.6;
    const foes = foesAround(game, target, RUNE_RADIUS, target);
    if (isFoe(target)) foes.unshift(target);
    let struck = 0, xpDamage = 0;
    for (const foe of foes) {
      if (foe !== target && game._aoeSpares(foe)) continue;
      const hit = Math.max(1, Math.round(power / (foe.def.hpScale || 1)));
      // One burst can hit both a boss and ordinary foes. Weight only the
      // boss's share, keeping the single XP payout after the last hit.
      const dealt = game._applyAttackDot(foe, hit, RUNE_TINT);
      xpDamage += dealt * (foe.def.boss ? game.bossLevelXpMult(foe) : 1);
      if (!foe.target) foe.target = game.player;
      // The attack in progress handles the primary target's death.
      if (foe !== target && foe.hp <= 0) game.killNpc(foe);
      if (++struck >= RUNE_FOES) break;
    }
    if (xpDamage > 0) {
      const mult = game.combatXpMult();
      for (const { skill, xp } of magicXp(xpDamage)) game.skills.addXp(skill, xp * mult);
    }
  },

  status() {
    return { text: 'Arcane Power bursts instantly on up to four foes', readyKey: null };
  },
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
    if (!autoSkillAllowed(game, HEX) || activeCurse(game, target)) return true;
    return ability.id === SOUL_SIPHON && emergencyDrain(game, target);
  },

  autoPriority(game, target) {
    const marked = activeCurse(game, target);
    if (emergencyDrain(game, target) || (marked && game.player.hp < game.maxHp() * SIPHON_EMERGENCY_LIFE)) return AUTO_DRAIN_FIRST;
    if (!marked && autoSkillAllowed(game, HEX)) return AUTO_CURSE_FIRST;
    return null;
  },

  reset(game) {
    if (!game._sorcererCurses?.size) return;
    game._sorcererCurses.clear();
    game.bus.emit('ability');
  },
};
