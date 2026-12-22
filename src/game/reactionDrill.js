import { TICK_MS } from '../config.js';
import { BOSS_MECHANICS } from '../data/bossMechanics.js';
import { catchBlow, counterDamage, finishResponseTick, react, reactionCue, reactionWindow } from './battleTiming.js';
import { startQuickStep } from './quickStep.js';

export const DRILL_FOES = { guard: 'macaque_alpha', dodge: 'merlion', interrupt: 'reservoir_serpent' };

export function drillPlan(shuffle, random = Math.random) {
  const kinds = [...Object.keys(DRILL_FOES), ...Object.keys(DRILL_FOES)];
  if (shuffle) {
    for (let i = kinds.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
    }
  }
  return kinds.map(kind => ({ kind, lead: shuffle ? 950 + Math.floor(random() * 1300) : 1800 }));
}

// One throwaway encounter per round. Never pass in a world player, NPC,
// event bus or clock. The cast, guard and step all use normal combat rules.
export function drillRound({ kind, lead }, cls, mode) {
  const duration = reactionWindow(kind);
  const impact = lead + duration;
  const player = { x: 2, y: 0, fx: 2, fy: 0, alive: true, _clear: () => true, speed: () => 0, stopNow() {} };
  const foe = { name: DRILL_FOES[kind], alive: true, target: player, x: kind === 'guard' ? 3 : 5, y: 0, attackCooldown: 1 };
  player.target = foe;
  const g = {
    jobClass: cls || 'trainee', combatMode: () => mode, player, tickCount: 0, playMs: 0, stackBuffs: {},
    bus: { emit() {} }, msg() {}, addHitsplat() {}, spawnSparkle() {}, _stopAutoBattleForMove() {},
    _classAbilityTarget: () => foe, moveInput: { x: 0, y: 0 },
  };
  if (kind === 'interrupt') {
    foe.mech = { type: 'cast', md: BOSS_MECHANICS[foe.name], until: 1 };
    g._mechActive = new Set([foe]);
  }
  if (kind === 'dodge') g.hazards = [{ npc: foe, cx: 2, cy: 0, r: 1, fireTick: 1 }];
  let pressedAt, counterWindow, outcome;
  function finish(reason, success = false, damage = 0) {
    outcome = { phase: 'result', reason, success, damage, ms: pressedAt == null ? null : Math.round(pressedAt - lead), x: player.fx };
    return outcome;
  }
  // Elapsed milliseconds since the wind-up began. Always advance to the
  // input timestamp, even if a rendering frame was delayed or dropped.
  return function advance(ms, input) {
    if (outcome) return outcome;
    if (player.quickStep) {
      const step = player.quickStep;
      const travelled = Math.min(step.remaining, (Math.min(ms, impact) - pressedAt) * step.speed);
      player.fx = 2 + step.x * travelled;
      player.x = Math.round(player.fx);
    }
    if (ms >= impact && !g.tickCount) {
      g.tickCount = 1;
      g.playMs = impact;
      if (kind === 'dodge' && player.quickStep) {
        finishResponseTick(g);
        return g.stackBuffs.perfectDodge ? finish('clear', true) : finish('inDanger');
      }
      if (!catchBlow(g, foe)) return finish('late');
      counterWindow = reactionCue(g).left;
    }
    g.playMs = ms;
    g.tickAcc = TICK_MS - (impact - ms);
    if (counterWindow && !reactionCue(g)) return finish('missedCounter');
    if (pressedAt != null && !counterWindow) {
      return { phase: 'committed', progress: (impact - ms) / duration, x: player.fx };
    }
    if (input) {
      if (ms < lead) return finish('early');
      if ((kind === 'dodge') !== (input === 'step')) return finish('wrong');
      if (kind === 'dodge') {
        if (startQuickStep(g)) return finish('inDanger');
      } else {
        if (!react(g)) return finish('late');
        if (kind === 'interrupt') return finish('broken', true);
        if (counterWindow) return finish('countered', true, counterDamage(g, foe, 100));
      }
      pressedAt = ms;
      return { phase: 'committed', progress: (impact - ms) / duration, x: player.fx };
    }
    if (counterWindow) return { phase: 'counter', progress: reactionCue(g).left / counterWindow };
    if (ms < lead) return { phase: 'wait', progress: 1 - ms / lead };
    return { phase: kind, progress: (impact - ms) / duration };
  };
}
