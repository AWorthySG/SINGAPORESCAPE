// Auto battle's plan for the chosen specialisation (awakenings.js): opener,
// then closer within the combo window, then the amplification key while the
// finisher buff lasts. Auto battle presses the next step as soon as it can
// and keeps enough SP (and the amplification key's cooldown) for the steps
// still to come, so other skills no longer eat the combo. Survival skills
// (low-life heals, guards against a telegraphed blow) still go first in
// Game._autoSkills. Disabling either step drops the pair. Disabling just
// the amplifier leaves the normal finisher available.
import { COMBO_TICKS, FINISHER_TICKS } from '../data/awakenings.js';
import { amplificationKey, awakeningCue, selectedPath } from './awakenings.js';
import { autoSkillAllowed } from './autoSkillPrefs.js';
import { comboGuide, MANUAL_COMBO_MS } from './manualCombos.js';
import { SP_REGEN, skillCost } from './skillTiming.js';
import { TICK_MS } from '../config.js';

const SP_PER_TICK = SP_REGEN * TICK_MS / 1000;
// A combo step this close to ready holds every other SP-costing skill.
const HOLD_TICKS = 2;

// Class guide routes and specialisation chains can overlap. Only consider
// guide steps which leave the awakening planner's resources intact. Never
// invent a move, switch targets or walk into danger to satisfy a condition.
const offensive = new Set(['power', 'pierce', 'precision', 'haste', 'recycle']);

// Budget for high-impact offensive buffs and for kits where a purely
// defensive C would otherwise displace the next damage buff entirely.
export function sustainedSetup(abilities) {
  const x = abilities.find(ab => ab.key === 'X');
  if (!x?.buff) return null;
  const utility = abilities.find(ab => ab.key === 'C');
  return x.buff.dmg >= .45 || x.buff.haste >= 80 || (utility && !utility.strike && utility.kind !== 'attack')
    ? x : null;
}

export function nextClassStep(game, foe, { ready, enabled, spare, burst, plan }) {
  const state = game.manualCombo;
  const finishing = state?.stage === 'link';
  const continuing = finishing || !!state?.rows?.length;
  const rows = finishing ? [state.row] : continuing ? state.rows : comboGuide(game);
  if (!rows.length || rows[0].opener.mode !== game.combatMode()) return null;

  const usable = ab => enabled(ab) && !game.lifeCostBlocked(ab)
    && !(ab.kind === 'guard' && game.braceTicks > 0)
    && !(ab.kind === 'buff' && game.abilityActive(ab.id));
  const readyIn = ab => (game.abilityCd[ab.id] || 0) * TICK_MS + game.abilityTiming(ab).castMs;
  const window = continuing ? state.ms : MANUAL_COMBO_MS;
  let best = null, high = -Infinity, pending = false;
  for (const row of rows) {
    if (!finishing && (!usable(row.link) || (!continuing && !usable(row.opener)))) continue;
    for (const finish of row.finishes) {
      if (!usable(finish.skill)) continue;
      const next = finishing ? finish.skill : continuing ? row.link : row.opener;
      const press = ready(next.key);
      if (!press) {
        // Let an imminent finisher recover between basics. Never hold
        // the rotation for a disabled, unaffordable or expired choice.
        if (finishing && game.abilityCd[next.id] > 0 && readyIn(next) < Math.min(window, TICK_MS * 1.5)
          && spare(next) && game.canAffordAbility(next)) pending = true;
        continue;
      }
      if (press.id !== next.id || !spare(press) || readyIn(press) >= window) continue;
      // Don't open a route whose later steps are disabled or still cooling
      // down when the windows close. A repeated opener needs a fresh cooldown.
      const steps = finishing ? [press] : continuing ? [press, finish.skill] : [press, row.link, finish.skill];
      if (steps.some(ab => plan && !plan.spare(ab))) continue;
      if (steps.length === 3 && readyIn(row.link) >= MANUAL_COMBO_MS) continue;
      if (steps.length > 1 && readyIn(finish.skill) >= (steps.length - 1) * MANUAL_COMBO_MS) continue;
      if (steps.length === 3 && next.id === finish.skill.id && game.abilityTiming(next).cdMs >= 2 * MANUAL_COMBO_MS) continue;
      const cost = steps.reduce((sum, ab) => sum + skillCost(ab), 0);
      if (cost > game.skillPoints + (finishing ? 0 : row.effect.sp)) continue;
      if (game.jobClass === 'merchant' && steps.reduce((sum, ab) => sum + game.abilityCoinCost(ab), 0) > game.inventory.count('coins')) continue;

      // Prefer routing into a ready ultimate and an empowered finish.
      // Check the real condition again at payment, including after a cast.
      const boosted = finishing && finish.check(game, state, foe);
      const score = (steps.includes(burst) ? 8 : 0) + (boosted ? 6 : 0)
        + (!continuing && (press.buff?.dmg || press.buff?.haste) ? 5 : 0)
        + (offensive.has(finish.normal.type) ? 4 : 0)
        + (!finishing && offensive.has(row.effect.type) ? 2 : 0)
        + (steps.some(ab => ab.key === 'X') ? 1 : 0)
        - (steps.length === 3 && next.id === finish.skill.id ? 3 : 0);
      if (score > high) { high = score; best = { press }; }
    }
  }
  // If the chosen sequence would leave a large offensive setup unused,
  // put it up before the chain. Never interrupt a chain already in flight.
  if (best && !continuing) {
    const setup = ready('X');
    if ((setup?.buff?.dmg >= .5 || setup?.buff?.haste >= 50) && usable(setup) && spare(setup)) return { press: setup };
  }
  return best || (pending ? { press: null } : null);
}

/** The path's skill on that key, as the action bar has it right now. */
function pathSkill(bar, path, key) {
  const ab = bar.find((a) => a.key === key);
  return ab && ab.id === path.skills[key]?.id && ab.kind !== 'passive' ? ab : null;
}

/** The chosen path's combo skills switched off for auto use: while any is
 *  off, auto battle can't finish the combo. Empty when it can. */
export function comboSkillsOff(game) {
  const path = selectedPath(game);
  if (!path) return [];
  const keys = [path.opener, path.closer, amplificationKey(path.skills)];
  const bar = game.currentAbilities();
  return [...new Set(keys)].map((key) => pathSkill(bar, path, key) || path.skills[key])
    .filter((ab) => ab && ab.kind !== 'passive' && !autoSkillAllowed(game, ab));
}

/** `available(key)` is auto battle's own check: unlocked, off cooldown,
 *  affordable and allowed. Returns null with no plan, otherwise
 *  { stage, press, spare(ab) }: `press` is the step to use now (or null) and
 *  `spare` says whether another skill may be spent without hurting the plan. */
export function autoComboPlan(game, available) {
  const path = selectedPath(game), cue = awakeningCue(game, path);
  if (!cue) return null;
  const bar = game.currentAbilities();
  const opener = pathSkill(bar, path, path.opener);
  const closer = pathSkill(bar, path, path.closer);
  const amp = pathSkill(bar, path, amplificationKey(path.skills));
  const usable = ab => !!ab && game.abilityUnlocked(ab) && autoSkillAllowed(game, ab)
    && !game.lifeCostBlocked?.(ab)
    && (game.jobClass !== 'merchant' || game.inventory.count('coins') >= game.abilityCoinCost(ab));
  if (!usable(opener) || !usable(closer)) return null;
  const ampOn = usable(amp);
  const cd = ab => game.abilityCd[ab.id] || 0;
  const recovery = ab => {
    const timing = game.abilityTiming(ab);
    return (timing.castMs + timing.cdMs) / TICK_MS;
  };
  const primed = cue.stage === 'primed';
  const finishing = cue.stage === 'active' || cue.stage === 'enhanced';
  const pendingAmp = cue.stage === 'active' && cue.key && ampOn;
  const next = finishing ? (pendingAmp ? amp : null) : primed ? closer : opener;

  // Cooldowns advance on frames, SP on whole ticks. Reserve only what
  // can't regenerate by each payment, including the strike after a buff.
  // Even an amplifier followed by a full combo costs at most 97 SP.
  let spent = 0, reserve = 0;
  const due = new Map();
  const payAt = (ab, at) => {
    spent += skillCost(ab);
    reserve = Math.max(reserve, spent - Math.floor(at) * SP_PER_TICK);
    if (!due.has(ab.key)) due.set(ab.key, at);
  };
  const regenWait = cost => Math.max(0, Math.ceil((spent + cost - game.skillPoints) / SP_PER_TICK - 1e-9));
  let start = finishing ? cue.ticks : 0;
  let ampReady = ampOn ? cd(amp) : 0;
  if (pendingAmp) {
    const boost = Math.max(cd(amp), regenWait(skillCost(amp)));
    if (boost < cue.ticks) {
      payAt(amp, boost);
      start = boost + FINISHER_TICKS;
      ampReady = boost + recovery(amp);
    }
  }

  const pairCost = (primed ? 0 : skillCost(opener)) + skillCost(closer);
  const close = Math.max(cd(closer), regenWait(pairCost));
  const amplify = ampOn ? Math.max(ampReady, regenWait(pairCost + skillCost(amp))) : 0;
  if (!primed) {
    // Don't hold a ready opener just because the closer needs another
    // tick of SP. Leave a margin for the weapon swing or a spell cast.
    const window = COMBO_TICKS - HOLD_TICKS;
    start = Math.max(start, cd(opener), regenWait(skillCost(opener)), close - window);
    if (amplify > Math.max(close, start) + FINISHER_TICKS - HOLD_TICKS) {
      start = amplify - (FINISHER_TICKS - HOLD_TICKS);
    }
    payAt(opener, start);
  }
  const finish = Math.max(start, close);
  payAt(closer, finish);
  if (ampOn) payAt(amp, Math.max(finish, amplify));

  const press = next && due.get(next.key) === 0 && available(next.key)?.id === next.id ? next : null;
  const hold = next && due.get(next.key) <= HOLD_TICKS;
  return {
    stage: cue.stage, press,
    spare(ab) {
      if (ab === press) return true;
      // Reopening an unfinished pair resets its window. Other skills can
      // fill a gap if their actual hasted cooldown ends before their turn.
      if (ab === next || (!finishing && ab === opener)) return false;
      const at = due.get(ab.key);
      if (at != null && recovery(ab) > at) return false;
      const cost = skillCost(ab);
      return !cost || (!hold && game.skillPoints - cost + 1e-9 >= reserve);
    },
  };
}
