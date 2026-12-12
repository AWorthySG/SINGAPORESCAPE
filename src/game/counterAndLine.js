import { chebyshev } from '../core/utils.js';
import { ABILITY_BY_ID, CLASS_TECHNIQUE_SHORTCUT } from '../data/abilities.js';
import { professionPoints } from './professionCombat.js';

const SCABBARD_CHECK = 'samurai_technique';
const IAIJUTSU = 'iaijutsu';
const OPENING_TICKS = 6;
const samuraiGuards = new WeakMap();

const LINE_TICKS = 8;
const TAUT_TICKS = 5;
const MIN_TENSION = 2;
const AUTO_SETUP_TICKS = 4;
const REEL_IN = 'reel_in';
const PRIZE_CATCH = 'prize_catch';
const fisherLines = new WeakMap();

const livingFoe = (foe) => foe?.alive && foe.hp > 0;

function samuraiOpening(game, target) {
  const guard = samuraiGuards.get(game);
  return guard?.foe === target && livingFoe(target) && game.tickCount < guard.openUntil ? guard : null;
}

export const samuraiPlaystyle = {
  activate(game, ab) {
    if (ab.id === SCABBARD_CHECK) {
      samuraiGuards.set(game, { until: game.tickCount + ab.guardTicks, foe: null, openUntil: 0 });
    }
  },

  guard(game, attacker, abId) {
    if (abId !== SCABBARD_CHECK || !livingFoe(attacker)) return;
    const guard = samuraiGuards.get(game);
    if (!guard || guard.foe || game.tickCount >= guard.until) return;
    guard.foe = attacker;
    guard.openUntil = game.tickCount + OPENING_TICKS;
    game.addHitsplat?.(game.player, 0, { text: 'Opening · Iaijutsu' });
  },

  prepare(game, target, ab) {
    if (ab?.id !== IAIJUTSU) return ab;
    const guard = samuraiOpening(game, target);
    if (!guard) return ab;
    guard.openUntil = 0;
    return { ...ab, dmgMul: ab.dmgMul * 1.2, pierce: (ab.pierce || 0) + 12, scabbardOpening: true };
  },

  land(game, target, dmg, ab) {
    if (dmg > 0 && ab?.scabbardOpening) game.addHitsplat?.(target, 0, { text: 'Counter draw!' });
  },

  autoAllow(game, target, ab) {
    if (ab.id === SCABBARD_CHECK) {
      return !game.braceTicks && target?.target === game.player && livingFoe(target)
        && chebyshev(game.player.x, game.player.y, target.x, target.y) <= 1
        && (target.windup > 0 || target.attackCooldown <= 1);
    }
    return true;
  },

  autoPriority(game, target) {
    return samuraiOpening(game, target) ? ['Z', 'B', 'X', 'C', CLASS_TECHNIQUE_SHORTCUT] : null;
  },

  status(game, target) {
    if (samuraiOpening(game, target)) return { text: 'Opening · Iaijutsu', readyKey: game.abilityCd?.[IAIJUTSU] > 0 ? null : 'Z' };
    return game.braceAbility === SCABBARD_CHECK && game.braceTicks > 0
      ? { text: 'Scabbard Check · block a blow', readyKey: null } : null;
  },

  reset(game) { samuraiGuards.delete(game); },
};

const finishingCast = (ab) => ab?.id === REEL_IN || ab?.id === PRIZE_CATCH;
const worthSettingUp = (target) => target.def?.boss || target.champion || target.wave || target.hp > target.maxHp * 0.45;

function fisherState(game) {
  let state = fisherLines.get(game);
  if (!state) {
    state = {};
    fisherLines.set(game, state);
  }
  return state;
}

function lineOn(game, target) {
  const line = fisherLines.get(game);
  return line?.foe === target && livingFoe(target) && game.tickCount < line.until ? line : null;
}

function stepBack(line, spot, target) {
  const moved = chebyshev(line.x, line.y, spot.x, spot.y);
  return moved >= 1 && moved <= 2
    && chebyshev(spot.x, spot.y, target.x, target.y) > chebyshev(line.x, line.y, target.x, target.y);
}

function taut(game, target, line) {
  return line && professionPoints(game, target) >= MIN_TENSION
    && (game.tickCount < line.tautUntil || stepBack(line, game.player, target));
}

export const fisherPlaystyle = {
  prepare(game, target, ab) {
    if (!finishingCast(ab)) return ab;
    const state = fisherLines.get(game);
    if (state) state.autoWaitFoe = state.autoTried = null;
    const line = lineOn(game, target);
    if (!taut(game, target, line)) return ab;
    line.until = line.tautUntil = 0;
    return { ...ab, dmgMul: ab.dmgMul * 1.12, bleed: Math.max(ab.bleed || 0, 0.03), tautLine: true };
  },

  land(game, target, dmg, ab) {
    if (!(dmg > 0) || game.combatMode() !== 'ranged') return;
    if (ab?.tautLine) game.addHitsplat?.(target, 0, { text: 'Taut line!' });
    if (!livingFoe(target) || !game.player.alive) return;
    const previous = lineOn(game, target);
    const line = fisherState(game);
    let tautUntil = previous?.tautUntil || 0;
    if (finishingCast(ab) || professionPoints(game, target) < MIN_TENSION) tautUntil = 0;
    else if (previous && stepBack(previous, game.player, target)) tautUntil = game.tickCount + TAUT_TICKS;
    Object.assign(line, { foe: target, x: game.player.x, y: game.player.y, until: game.tickCount + LINE_TICKS, tautUntil });
  },

  autoAllow(game, target, ab) {
    if (!finishingCast(ab) || !livingFoe(target) || !worthSettingUp(target)) return true;
    const p = game.player, line = lineOn(game, target), step = line?.autoStep;
    if (step && game.tickCount < step.until && p.isMoving && p.tx === step.x && p.ty === step.y) return false;
    if (taut(game, target, line)) return true;

    // Give ordinary casts time to build Tension and the next world tick time
    // to choose a safe step. A blocked retreat or short wait releases the cast.
    const state = fisherState(game);
    if (state.autoWaitFoe !== target) {
      state.autoWaitFoe = target;
      state.autoWaitUntil = game.tickCount + AUTO_SETUP_TICKS;
    }
    return game.tickCount >= state.autoWaitUntil || professionPoints(game, target) >= MIN_TENSION
      && (state.autoTried === target || game.tickCount < (state.autoMoveAfter || 0));
  },

  autoMove(game, target, ready) {
    const line = lineOn(game, target);
    if (!line || !worthSettingUp(target) || professionPoints(game, target) < MIN_TENSION || game.tickCount < (line.autoMoveAfter || 0)
      || taut(game, target, line) || (!ready('X') && !ready('B'))) return null;
    const range = game.attackRange();
    const step = game.classTacticalStep(target, (spot) => stepBack(line, spot, target)
      && chebyshev(spot.x, spot.y, target.x, target.y) <= range ? 1 : 0);
    line.autoTried = target;
    if (step) {
      line.autoStep = { ...step, until: game.tickCount + 3 };
      line.autoMoveAfter = game.tickCount + LINE_TICKS;
    }
    return step;
  },

  status(game, target) {
    const line = lineOn(game, target);
    if (!line || professionPoints(game, target) < MIN_TENSION) return null;
    if (!taut(game, target, line)) return { text: 'Hooked · step back to tighten the line', readyKey: null };
    const prize = game.abilityUnlocked(ABILITY_BY_ID[PRIZE_CATCH]);
    const readyKey = !(game.abilityCd?.[REEL_IN] > 0) ? 'X' : prize && !(game.abilityCd?.[PRIZE_CATCH] > 0) ? 'B' : null;
    return { text: prize ? 'Taut line · Reel In or Prize Catch' : 'Taut line · Reel In', readyKey };
  },

  reset(game) { fisherLines.delete(game); },
};
