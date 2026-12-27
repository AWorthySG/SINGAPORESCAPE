// Adapt the island jobs to the same combat callbacks as the other classes.
// A job can have an opening (prepare), a payoff on a confirmed hit (land),
// and separate reactions to a block, a defeat or the passage of time.
import { ABILITY_BY_ID, ABILITIES, CLASS_TECHNIQUES, CLASS_TECHNIQUE_SHORTCUT } from '../../data/abilities.js';
import { chebyshev } from '../../core/utils.js';
import { FADE_TICKS, PROFESSION_MAX, PROFESSION_RESOURCE, professionPoints } from '../professionCombat.js';
import { tactics as street } from './street.js';
import { tactics as service } from './service.js';
import { tactics as city } from './city.js';
import { tactics as neighbourhood,beatCue } from './neighbourhood.js';

const jobs = { ...street, ...service, ...city, ...neighbourhood };
const defaultOrder = ['B', 'X', 'C', CLASS_TECHNIQUE_SHORTCUT, 'Z'];

// A player can carry a prepared recipe or a route from one opponent to
// another. Target-bound meters still disappear with their owner. Reading
// the HUD or planning a rotation never starts or refreshes either clock.
const fights = new WeakMap();

// A ground cue must never create, extend or clear a fight. Return only the
// tile and outcome needed to paint it, never a mutable combat-state record.
export function jobPosition(game) {
  const { player, jobClass, tickCount: now } = game;
  if (jobClass !== 'grab_driver' && jobClass !== 'event_photographer' && jobClass !== 'mrt_controller') return null;
  const fight = fights.get(player);
  if (!fight || fight.cls !== jobClass || now >= fight.until || !player.alive || player.hp <= 0) return null;
  const action = player.action;
  if (action && action.type !== 'attack') return null;
  // A manual step can clear the attack while keeping the selected foe.
  // A selection by itself, with no fighting or movement, is insufficient.
  const target = action?.npc || (player.stick || player.isMoving || player.path?.length
    ? game._classAbilityTarget?.() : null);
  if (!target?.alive || target.hp <= 0 || target.ally || target.attackable === false
      || (player.target && player.target !== target)) return null;
  const s = fight.state;
  if (game.combatMode() !== CLASS_TECHNIQUES[jobClass]?.mode) return null;
  if (jobClass === 'grab_driver' && s.booking === target && now < s.dropBy) {
    const d = chebyshev(s.pickX, s.pickY, player.x, player.y);
    return { kind: 'pickup', x: s.pickX, y: s.pickY, ready: d >= 2 && d <= 6, inward: d > 6 };
  }
  if (jobClass === 'event_photographer' && s.subject === target && now < s.printUntil
      && game.abilityUnlocked(ABILITY_BY_ID.event_photographer_b)) {
    return { kind: 'tripod', x: s.tripodX, y: s.tripodY, ready: player.x === s.tripodX && player.y === s.tripodY };
  }
  if (jobClass === 'mrt_controller' && s.platform === target && now < s.departure && s.signal) {
    const close = chebyshev(target.x, target.y, player.x, player.y) <= 2;
    const inward = s.signal === 'Green';
    return { kind: 'signal', x: target.x, y: target.y, inward, ready: close === inward };
  }
  return null;
}

export function hostBeat(game){
  if(game.jobClass!=='karaoke_host'||!game.player.alive||game.player.hp<=0)return;
  const fight=fights.get(game.player);
  if(fight?.cls==='karaoke_host'&&fight.until>game.tickCount&&game.combatMode()===CLASS_TECHNIQUES.karaoke_host.mode){
    return beatCue(game,fight.state);
  }
}
function context(game, target, ab, active = false) {
  const { player, tickCount: now, jobClass } = game;
  let fight = fights.get(player);
  if (fight && (fight.cls !== jobClass || now >= fight.until)) {
    fights.delete(player);
    fight = null;
  }
  if (active) {
    if (!fight) fights.set(player, fight = { cls: jobClass, state: {} });
    fight.until = now + FADE_TICKS;
  }
  // A support skill's follow-up only carries the ID of the original cast.
  const skill = ab && ABILITY_BY_ID[ab.id];
  return {
    game, target, now, s: fight?.state ?? {},
    key: skill?.cls === jobClass ? skill.key : undefined,
    distance: target ? chebyshev(player.x, player.y, target.x, target.y) : Infinity,
    points: professionPoints(game, target), spent: ab?.professionSpent || 0,
  };
}

function playstyle(cls, job, base = {}) {
  const ultimate = ABILITIES.find(a => a.cls === cls && a.key === 'B');
  const orderKeys = ultimate.kind === 'passive' ? defaultOrder.filter(key => key !== 'B') : defaultOrder;
  const technique = CLASS_TECHNIQUES[cls];
  return {
    // Keep the Fisher's footwork, photo framing and stanchion placement.
    ...base,
    ...(job.normalBonus && { normalBonus: (game, target) => job.normalBonus(context(game, target)) }),
    // Job modifiers are pure. Base preparation can consume a counter or
    // fishing line, so opt in only to the photographer's framing calculation.
    previewStrike(game, target, ab) {
      const move = cls === 'event_photographer' ? base.prepare(game, target, ab) : ab;
      return job.prepare ? job.prepare(context(game, target, move), move) : move;
    },
    prepare(game, target, ab) {
      const move = base.prepare ? base.prepare(game, target, ab) : ab;
      return job.prepare ? job.prepare(context(game, target, move, true), move) : move;
    },
    land(game, target, damage, ab) {
      base.land?.(game, target, damage, ab);
      job.land?.(context(game, target, ab, true), ab, damage);
    },
    activate(game, ab, target) {
      base.activate?.(game, ab, target);
      // Arming then cancelling an attack must never earn a setup.
      if (ab.cls === cls && ab.kind !== 'attack') job.activate?.(context(game, target, ab, true), ab);
    },
    guard(game, target, id, heavy) {
      base.guard?.(game, target, id, heavy);
      job.guard?.(context(game, target, null, true), id, heavy);
    },
    kill(game, target) {
      base.kill?.(game, target);
      job.kill?.(context(game, target, null, true));
    },
    tick(game) {
      base.tick?.(game);
      const fight = fights.get(game.player);
      if (!fight) return;
      if (fight.until <= game.tickCount) {
        fights.delete(game.player);
        game.bus.emit('profession');
      } else if (job.tick) {
        job.tick(context(game, game.player.action?.npc ?? null));
      }
    },
    reset(game) {
      base.reset?.(game);
      fights.delete(game.player);
      for (const key of Object.keys(game.stackBuffs)) {
        if (key.startsWith('job_' + cls + '_')) delete game.stackBuffs[key];
      }
    },
    status(game, target) {
      if (!target?.alive || target.hp <= 0 || game.combatMode() !== ultimate.mode) return null;
      const ctx = context(game, target);
      const cue = job.status?.(ctx) ?? base.status?.(game, target);
      const gated = cue?.readyKey === 'B' ? ultimate : cue?.readyKey === CLASS_TECHNIQUE_SHORTCUT ? technique : null;
      if (!gated || game.abilityUnlocked(gated)) return cue;
      // Never point a new character at a locked button. Preserve any
      // positional advice, otherwise explain when the move becomes usable.
      return base.status?.(game, target) ?? {
        text: `${PROFESSION_RESOURCE[cls]} ${ctx.points}/${PROFESSION_MAX} · ${gated.name} at level ${gated.unlock}`,
      };
    },
    autoPriority(game, target, explicitOnly = false) {
      if (game.combatMode() !== ultimate.mode) return null;
      // A job can script its setup without prescribing every fallback.
      // Auto Battle ranks the remaining moves against the live target.
      const order = job.priority?.(context(game, target)) ?? base.autoPriority?.(game, target);
      if (explicitOnly || !order || order.length >= orderKeys.length) return order;
      return order.concat(orderKeys.filter(key => !order.includes(key)));
    },
  };
}

export function registerJobTactics(styles) {
  for (const [cls, job] of Object.entries(jobs)) styles.set(cls, playstyle(cls, job, styles.get(cls)));
}
