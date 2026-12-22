// World combat. Arena duels use their own fixed and variable times.
// Costs follow original skill slots, independent of the player's bindings.
import { TICK_MS } from '../config.js';

export const MAX_SP = 100;
export const SP_REGEN = 6;  // per second
export const HASTE_PER_INT = 0.6;

export function skillHaste(game) {
  // Read the same combined gear value as weapon timing, before temporary
  // attack-speed buffs. A faster basic attack never shortens a fixed cast.
  const mult = game.equipment?.hasteMult?.() || 1;
  const equipment = Math.max(0, 100 / mult - 100);
  return Math.min(100, Math.round(((game.attrs?.int || 0) * HASTE_PER_INT + equipment / 2) * 100) / 100);
}

export function skillCost(ab) {
  if (ab.kind === 'passive' || ab.setSkill) return 0;
  if (ab.alternate) return 15;
  return ab.key === 'B' ? 32 : ab.key === 'X' ? 18 : ab.key === 'C' ? 12 : 0;
}

export function abilityTiming(ab, haste = 0) {
  const sp = skillCost(ab);
  const baseCdMs = (ab.cd || 0) * TICK_MS;
  // Second Wind and gear powers retain their full recovery. Z can't
  // become a substitute for a weapon's own normal attack clock.
  const fixedCdMs = sp ? Math.round(baseCdMs * 0.4) : baseCdMs;
  // All ultimates release immediately. Only direct magic finishers have
  // a cast bar. Swing recovery and projectile flight run independently.
  const baseCastMs = ab.mode === 'magic' && ab.key === 'X' && ab.kind === 'attack' ? 450 : 0;
  const fixedCastMs = Math.round(baseCastMs / 3);
  const speed = 1 + Math.min(100, Math.max(0, haste)) / 100;
  const cdMs = fixedCdMs + Math.round((baseCdMs - fixedCdMs) / speed);
  const castMs = fixedCastMs + Math.round((baseCastMs - fixedCastMs) / speed);
  return { sp, cdMs, baseCdMs, fixedCdMs, castMs, baseCastMs, fixedCastMs };
}
