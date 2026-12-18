// Auto battle's plan for the chosen specialisation (awakenings.js): opener,
// then closer within the combo window, then the amplification key while the
// finisher buff lasts. Auto battle presses the next step as soon as it can
// and keeps enough SP (and the amplification key's cooldown) for the steps
// still to come, so other skills no longer eat the combo. Survival skills
// (low-life heals, guards against a telegraphed blow) still go first in
// Game._autoSkills. A combo skill the player switched off for auto use
// (autoSkillPrefs.js) drops the whole plan: auto battle then fights as usual.
import { COMBO_TICKS, FINISHER_TICKS } from '../data/awakenings.js';
import { amplificationKey, awakeningCue, selectedPath } from './awakenings.js';
import { autoSkillAllowed } from './autoSkillPrefs.js';
import { MAX_SP, SP_REGEN, skillCost } from './skillTiming.js';
import { TICK_MS } from '../config.js';

const SP_PER_TICK = SP_REGEN * TICK_MS / 1000;
// A combo step this close to ready holds every other SP-costing skill.
const HOLD_TICKS = 2;

/** The path's skill on that key, as the action bar has it right now. */
function pathSkill(game, path, key) {
  const ab = game.currentAbilities().find((a) => a.key === key);
  return ab && ab.id === path.skills[key]?.id && ab.kind !== 'passive' ? ab : null;
}

/** The chosen path's combo skills switched off for auto use: while any is
 *  off, auto battle can't finish the combo. Empty when it can. */
export function comboSkillsOff(game) {
  const path = selectedPath(game);
  if (!path) return [];
  const keys = [path.opener, path.closer, amplificationKey(path.skills)];
  return [...new Set(keys)].map((key) => pathSkill(game, path, key) || path.skills[key])
    .filter((ab) => ab && ab.kind !== 'passive' && !autoSkillAllowed(game, ab));
}

/** `available(key)` is auto battle's own check: unlocked, off cooldown,
 *  affordable and allowed. Returns null with no plan, otherwise
 *  { stage, press, spare(ab) }: `press` is the step to use now (or null) and
 *  `spare` says whether another skill may be spent without hurting the plan. */
export function autoComboPlan(game, available) {
  const path = selectedPath(game), cue = awakeningCue(game, path);
  if (!cue) return null;
  const usable = (ab) => !!ab && game.abilityUnlocked(ab) && autoSkillAllowed(game, ab);
  const ampKey = amplificationKey(path.skills);
  const opener = pathSkill(game, path, path.opener), closer = pathSkill(game, path, path.closer);
  const amp = pathSkill(game, path, ampKey);
  // Switched off (or not learned yet): no combo to plan for.
  if (!usable(opener) || !usable(closer)) return null;
  const ampOn = usable(amp);
  const cd = (ab) => game.abilityCd[ab.id] || 0;
  // While the finisher runs, the opener and closer do nothing: keep them
  // (and their SP) for the next combo.
  const finishing = cue.stage === 'active' || cue.stage === 'enhanced';
  const seq = cue.stage === 'active' ? (cue.key && ampOn ? [amp] : [])
    : finishing ? [] : cue.stage === 'start' ? [opener, closer] : [closer];
  const upcoming = finishing ? [...seq, opener, closer] : [...seq];
  if (ampOn && !upcoming.includes(amp)) upcoming.push(amp);
  const next = seq[0];
  let press = next && available(next.key) === next ? next : null, waitFor = next;
  // Open only when the closer can follow inside the combo window (SP
  // included) and the amplifier will be ready before the finisher ends.
  if (press && cue.stage === 'start') {
    waitFor = closer;
    const wait = cd(closer);
    const left = game.skillPoints - skillCost(next) + SP_PER_TICK * wait;
    const ampLate = ampOn && cd(amp) > wait + FINISHER_TICKS - HOLD_TICKS;
    if (wait > COMBO_TICKS - HOLD_TICKS || left < skillCost(closer) || ampLate) press = null;
  }
  const reserve = Math.min(MAX_SP, [...new Set(upcoming)].reduce((sum, ab) => sum + skillCost(ab), 0));
  const hold = !!waitFor && cd(waitFor) <= HOLD_TICKS;
  // A combo skill waits for its turn, unless it is a quick basic that will be
  // ready again by then.
  const blocked = new Set(upcoming.filter((ab) => ab !== press && (ab === next || (ab.cd || 0) > HOLD_TICKS))
    .map((ab) => ab.key));
  return {
    stage: cue.stage, press,
    spare(ab) {
      if (ab === press) return true;
      if (blocked.has(ab.key)) return false;
      const cost = skillCost(ab);
      return !cost || (!hold && game.skillPoints - cost >= reserve);
    },
  };
}
