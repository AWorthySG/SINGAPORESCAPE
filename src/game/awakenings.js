import { AWAKENINGS, AWAKEN_LEVEL, COMBO_TICKS, FINISHER_TICKS } from '../data/awakenings.js';

// Permanent progress belongs to the character's class. A saved combo never
// restores a timed effect or a partially completed sequence.
export function readAwakening(raw, cls) {
  if (!raw || raw.cls !== cls || !Number.isInteger(raw.path) || !Array.isArray(AWAKENINGS[cls]) || !AWAKENINGS[cls][raw.path]) return null;
  const counts = list => AWAKENINGS[cls].map((_, i) =>
    Number.isSafeInteger(list?.[i]) && list[i] > 0 ? list[i] : 0);
  const combos = counts(raw.combos);
  return { cls, path: raw.path, combos, ultimates: counts(raw.ultimates).map((n, i) => Math.min(n, combos[i])) };
}

export function selectedPath(game) {
  const a = game.awakening;
  return a && a.cls === game.jobClass ? AWAKENINGS[a.cls]?.[a.path] : null;
}

export function resetAwakening(game) {
  game.awakeningChain = null;
  game.awakeningSignature = null;
  if (game.stackBuffs) delete game.stackBuffs.awakening;
}

export function awakeningBlock(game, cls) {
  if (!game.jobClass) return 'Choose your class to specialise.';
  if (cls !== game.jobClass) return 'Preview only. You can specialise in your own class.';
  if (game.skills.combatLevel() < AWAKEN_LEVEL) return `Reach combat level ${AWAKEN_LEVEL} to choose a path.`;
  // Paths can change mid-fight (the half-built combo and finisher are dropped),
  // but not while knocked out or during a rated Arena duel.
  if (!game.player.alive) return 'Get back on your feet to change your specialisation.';
  if (game.arenaDuel) return 'Finish the duel to change your specialisation.';
  if (game.armedAbility || game._strikeAb || game.queuedAbility || game._queuedAbilityArm)
    return 'Use or cancel your readied skill before changing paths.';
  return '';
}

export function chooseAwakening(game, cls, path) {
  if (!Number.isInteger(path) || !AWAKENINGS[cls]?.[path] || awakeningBlock(game, cls)) return false;
  if (selectedPath(game)?.path === path) return false;
  resetAwakening(game);
  game.awakening = readAwakening({ ...game.awakening, cls, path }, cls);
  game.saveSoon = true;
  game.msg(`Specialisation chosen · ${selectedPath(game).name}`, 'level');
  game.bus.emit('ability');
  return true;
}

export const amplificationKey = skills => skills.B.kind === 'passive' ? 'Z' : 'B';

// Shared by the action bar and auto battle. Ignore stale timers even when the
// game has advanced many ticks since the last UI paint.
export function awakeningCue(game, path = selectedPath(game)) {
  if (!path || !game.player.alive || path.style !== game.combatMode()) return null;
  const buff = game.stackBuffs?.awakening;
  if (buff?.until > game.tickCount) {
    // A driver has no castable B. The next basic skill powers up the
    // completed combo, retaining each path's usual enhanced rewards.
    const follow = amplificationKey(path.skills);
    const boost = !buff.enhanced && game.abilityUnlocked(path.skills[follow]);
    return { stage: buff.enhanced ? 'enhanced' : 'active', key: boost ? follow : null, ticks: buff.until - game.tickCount };
  }
  const chain = game.awakeningChain;
  if (chain?.until > game.tickCount) return { stage: 'primed', key: path.closer, ticks: chain.until - game.tickCount };
  return { stage: 'start', key: path.opener, ticks: 0 };
}

export function awakeningOrder(game, order, ready) {
  const path = selectedPath(game), cue = awakeningCue(game, path);
  if (!cue?.key) return order;
  const first = cue.key;
  if (cue.stage === 'start' && (!order.includes(path.closer) || !ready(path.closer))) return order;
  if (!order.includes(first) || !ready(first)) return order;
  const priority = cue.stage === 'start' && order.includes(path.closer) ? [first, path.closer] : [first];
  return [...priority, ...order.filter(k => !priority.includes(k))];
}

// Called once when a cast is paid for. Strike riders, extra hits, queued
// abilities and cancelled attacks must never advance the sequence themselves.
export function advanceAwakening(game, ab, target) {
  const path = selectedPath(game);
  if (!path || path.skills[ab.key]?.id !== ab.id) return;
  const cue = awakeningCue(game, path);
  if (!cue) return;
  const ultimate = cue.stage === 'active' && cue.key === ab.key;
  if (!ultimate) {
    if (cue.stage === 'active' || cue.stage === 'enhanced') return;
    if (ab.key === path.opener) {
      game.awakeningChain = { until: game.tickCount + COMBO_TICKS };
      return;
    }
    if (cue.stage !== 'primed' || ab.key !== path.closer) return;
  }
  game.awakeningChain = null;
  if (!ultimate) game.awakeningSignature = {
    path, hits: 0, x: game.player.x, y: game.player.y, last: null, spent: false,
  };
  game.stackBuffs.awakening = {
    id: 'awakening', name: path.finisher, enhanced: ultimate,
    until: game.tickCount + FINISHER_TICKS, ...(ultimate ? path.enhanced : path.buff),
  };
  const counts = ultimate ? game.awakening.ultimates : game.awakening.combos;
  counts[path.path] = Math.min(Number.MAX_SAFE_INTEGER, counts[path.path] + 1);
  if (game.skipPresentation || game.backgroundProgress) return;
  const { x, y } = game.player.renderCenter();
  const end = target?.renderCenter?.() ?? { x, y };
  game.effects.push({ type: 'awakening', cls: path.cls, path: path.path, colour: path.colour,
    ultimate, x, y, ex: end.x, ey: end.y, life: 1050, maxLife: 1050 });
  game.addHitsplat?.(game.player, 0, { text: ultimate ? `✦ ${path.finisher}` : path.finisher });
}
