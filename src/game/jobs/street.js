import { chebyshev } from '../../core/utils.js';
import { CLASS_TECHNIQUE_SHORTCUT as T } from '../../data/keyboard.js';
import { buff, cue, gain, heal } from './helpers.js';

const finishing = key => key === 'X' || key === 'B';
const hurt = game => game.player.hp < game.maxHp() * 0.7;
const cueFor = (text, readyKey) => ({ text, readyKey });

// A Rider can earn the delivery on the very hit that uses it. A walk up
// to a new monster only qualifies if the previous stop ended in a knockout.
function newStop({ s, now, target, game }) {
  if (!target) return false;
  if (s.pickupUntil > now && s.pickup !== target) return true;
  if (s.last !== target || s.movedAt === now) return false;
  const d = chebyshev(s.x, s.y, game.player.x, game.player.y);
  return d >= 1 && d <= 4;
}

const routeOpen = ctx => ctx.s.routeUntil > ctx.now || newStop(ctx);
const threadOpen = ({ s, now, target }) => s.thread === target && s.until > now;
const hasCase = ({ s, now, target }) => s.file === target && s.until > now;

// Read the subject actually cast, including a fallback when runes ran out.
const lessons = {
  english: { name: 'English', effect: { sunder: 0.08 } },
  maths: { name: 'Maths', effect: { pierce: 14 } },
  science: { name: 'Science', effect: { slowTicks: 4 } },
  socialstudies: { name: 'Social Studies', effect: { lifesteal: 0.12 } },
};

function otherAttackers({ game, target }, disperse = false) {
  if (!target) return 0;
  let count = 0;
  for (const npc of game.nearbyNpcs()) {
    if (npc === target || npc.target !== game.player || !npc.alive || npc.hp <= 0
      || !npc.attackable || npc.ally || npc.temporaryAlly || chebyshev(npc.x, npc.y, target.x, target.y) > 3) continue;
    if (disperse) game._stunFoe(npc, 2);
    if (++count === 4) break;
  }
  return count;
}

function onFiringTile({ game, s }) {
  return game.player.x === s.x && game.player.y === s.y;
}
function steady(ctx) {
  return ctx.s.mark === ctx.target && ctx.now >= ctx.s.ready && onFiringTile(ctx);
}

export const tactics = {
  hawker: {
    prepare({ key, s, now }, ab) {
      if (s.fryUntil > now) {
        if (key === 'Z') return { ...ab, aoe: 1 };
        if (key === 'B') return { ...ab, dmgMul: ab.dmgMul * 1.25 };
      }
      return ab;
    },
    activate(ctx) {
      if (ctx.key === 'C' && ctx.s.fryUntil > ctx.now) {
        ctx.s.fryUntil = 0;
        heal(ctx, 0.08);
        cue(ctx, 'Meal served!');
      }
    },
    land(ctx) {
      const { key, s, now, spent } = ctx;
      if (key === 'X' && spent >= 3) {
        s.fryUntil = now + 6;
        cue(ctx, 'Stir-fry!');
      }
      if (key === T && s.fryUntil > now) s.fryUntil += 3;
    },
    status({ game, s, now, points }) {
      if (s.fryUntil > now) return hurt(game)
        ? cueFor('Cover the wok to heal', 'C') : cueFor('Stir-fry · taps splash', 'Z');
      return points >= 3 ? cueFor('Hot wok · sweep to stir-fry', 'X') : cueFor('Tap to heat the wok', 'Z');
    },
    priority({ game, s, now, points }) {
      if (s.fryUntil > now) return hurt(game) ? ['C', 'B', T, 'Z'] : ['B', T, 'Z'];
      return points >= 3 ? ['X', 'C', 'Z'] : ['Z'];
    },
  },

  fisher: {
    // The existing step-back bonus and legal auto retreat stay in counterAndLine.
    // Snapshot old wounds before the combat system refreshes them on a hit.
    prepare({ key, game, target, distance }, ab) {
      if (key === 'Z' && distance >= 4) return { ...ab, slowTicks: 2 };
      if (key === 'C' && distance <= 1) return { ...ab, professionGain: 2 };
      if (key !== 'B') return ab;
      let hooks = 0;
      for (const w of target.wounds?.fisherBleed || []) {
        if (w.until > game.playMs && ++hooks === 6) break;
      }
      return { ...ab, hooks };
    },
    land(ctx, ab) {
      if (ctx.key === 'B' && ab.hooks) heal(ctx, 0.02 * ab.hooks);
    },
    status({ distance, points }) {
      if (points >= 2) return null;  // keep the live hooked and taut line cues
      return distance <= 1 ? cueFor('Close catch · Steady Footing', 'C') : cueFor('Flick Cast to hook a foe', 'Z');
    },
    priority({ game, target }) {
      if (hurt(game) && target.wounds?.fisherBleed?.length >= 3) return ['B', 'X', 'C', T, 'Z'];
      return ['X', 'B', 'C', T, 'Z'];
    },
  },

  tailor: {
    prepare(ctx, ab) {
      if (!threadOpen(ctx)) return ab;
      if (ctx.key === 'Z') return { ...ab, professionGain: 2 };
      if (ctx.key === 'B') return { ...ab, dmgMul: ab.dmgMul * 1.2, bleed: 0.05 };
      return ab;
    },
    land(ctx) {
      const { key, s, target, now } = ctx;
      if (key === 'X') {
        s.thread = target;
        s.until = now + 10;
      } else if ((key === 'B' || key === 'C') && threadOpen(ctx)) {
        s.thread = null;
        if (key === 'C') heal(ctx, 0.09);
        cue(ctx, key === 'C' ? 'Stitched up!' : 'Seam torn!');
      }
    },
    kill({ s, target }) {
      if (s.thread === target) s.thread = null;
    },
    status(ctx) {
      if (threadOpen(ctx)) return hurt(ctx.game)
        ? cueFor('Loose thread · sew to heal', 'C') : cueFor('Loose thread · extra Stitches', 'Z');
      return ctx.points >= 3 ? cueFor('Unpick a seam', 'X') : cueFor('Build Stitches on one foe', 'Z');
    },
    priority(ctx) {
      if (threadOpen(ctx)) return hurt(ctx.game) ? ['C', 'B', T, 'Z'] : ['B', T, 'X', 'Z'];
      return ctx.points >= 3 ? ['X', T, 'C', 'Z'] : ['Z'];
    },
  },

  delivery_rider: {
    prepare(ctx, ab) {
      return ctx.key === 'X' && routeOpen(ctx) ? { ...ab, stun: 1 } : ab;
    },
    land(ctx) {
      const { game, target, s, now, key, spent } = ctx;
      const moved = newStop(ctx);
      if (moved) {
        s.pickupUntil = 0;
        s.movedAt = now;
      }
      if (key === 'X' && (moved || s.routeUntil > now)) {
        s.routeUntil = 0;
        if (spent) gain(ctx, Math.min(2, spent));
        cue(ctx, 'Delivered!');
      } else {
        if (moved || key === T) s.routeUntil = now + 4;
        if (key === 'C' && s.routeUntil > now) s.routeUntil += 3;
      }
      s.x = game.player.x;
      s.y = game.player.y;
      s.last = target;
    },
    kill({ target, s, now }) {
      s.pickup = target;
      s.pickupUntil = now + 8;
    },
    status(ctx) {
      if (routeOpen(ctx)) return cueFor('Next stop · Express Delivery', 'X');
      if (ctx.target && ctx.target.hp < ctx.target.maxHp * 0.35) return cueFor('Last Delivery · finishing bonus', 'B');
      return cueFor('Move 1–4 tiles between hits', null);
    },
    priority(ctx) {
      if (routeOpen(ctx)) return ['X', 'C', 'B', 'Z'];
      if (ctx.target.hp < ctx.target.maxHp * 0.35) return ['B', 'X', 'Z'];
      return ctx.points >= 3 ? [T, 'X', 'B', 'C', 'Z'] : ['C', 'Z'];
    },
  },

  tuition_teacher: {
    prepare({ game, s, now, points, key }, ab) {
      const topic = game._castElement;
      const lesson = lessons[topic];
      if (!lesson) return ab;
      if (key === 'Z' || key === T) return { ...ab, topic };
      if (!finishing(key)) return ab;
      const noted = s.noteUntil > now && s.topic;
      const result = { ...ab, ...lesson.effect };
      if (noted === topic) result.dmgMul *= 1.12;
      else if (noted) Object.assign(result, lessons[noted].effect);
      if (key === 'B' && points >= 5) result.crit = true;
      return result;
    },
    land(ctx, ab) {
      const { key, now, s } = ctx;
      if (ab?.topic && (key === 'Z' || !(s.noteUntil > now))) {
        s.topic = ab.topic;
        s.noteUntil = now + 10;
      } else if (s.noteUntil > now) {
        if (key === 'C') s.noteUntil = now + 10;
        if (finishing(key)) {
          s.noteUntil = 0;
          cue(ctx, 'Lesson complete!');
        }
      }
    },
    status({ s, now, points }) {
      if (s.noteUntil > now) return cueFor(lessons[s.topic].name + ' · repeat or change subject', points >= 3 ? 'X' : 'Z');
      return cueFor('Worked Example · note a subject', 'Z');
    },
    priority({ points, s, now }) {
      if (points >= 5) return ['B', 'X', 'C', T, 'Z'];
      if (s.noteUntil > now && points < 3) return ['C', 'Z'];
      return ['X', 'C', T, 'Z'];
    },
  },

  civil_servant: {
    prepare(ctx, ab) {
      if (ctx.key === 'X' && hasCase(ctx) && ctx.s.stamped) return { ...ab, guard: 6 };
      return ab;
    },
    land(ctx) {
      const { target, key, now, s } = ctx;
      if (key === 'Z') {
        if (!hasCase(ctx)) s.stamped = false;
        s.file = target;
        s.until = now + 12;
      } else if (hasCase(ctx)) {
        if (key === T) s.stamped = true;
        if (finishing(key) && s.stamped) {
          if (key === 'B') buff(ctx, 'approval', 'Final Approval', 6, { thorns: 0.35 });
          s.file = null;
          cue(ctx, 'Case approved!');
        }
      }
    },
    guard(ctx) {
      if (hasCase(ctx) && !ctx.s.stamped) {
        ctx.s.stamped = true;
        cue(ctx, 'Stamped!');
      }
    },
    kill({ s, target }) {
      if (s.file === target) s.file = null;
    },
    status(ctx) {
      if (!hasCase(ctx)) return cueFor('Log Case · open a file', 'Z');
      return ctx.s.stamped ? cueFor('Stamped · close or approve', 'X') : cueFor('Guard against this foe to stamp', 'C');
    },
    priority(ctx) {
      if (hasCase(ctx) && ctx.s.stamped) return ['B', 'X', 'C', 'Z'];
      if (ctx.points >= 3) return ['X', 'C', 'B', 'Z'];
      return hasCase(ctx) ? ['C', T, 'Z'] : ['Z'];
    },
  },

  policeman: {
    prepare({ target, key }, ab) {
      if (key === 'Z' && target.stunTicks > 0) return { ...ab, slowTicks: 5 };
      if (key === 'X' && target.windup > 0) return { ...ab, crit: true, interrupted: true };
      if (key === T && target.slowTicks > 0) return { ...ab, stun: 1 };
      return ab;
    },
    land(ctx, ab) {
      if (ctx.key === 'X' && ab.interrupted) {
        gain(ctx, 2);
        cue(ctx, 'Intercepted!');
      }
      if (ctx.key === 'B') {
        const count = otherAttackers(ctx, true);
        if (count) buff(ctx, 'patrol', 'Clear the Square', 5, { reduce: 0.1 * count });
      }
    },
    status(ctx) {
      if (ctx.target?.windup > 0) return cueFor('Heavy blow · Apprehend now', 'X');
      if (ctx.target?.stunTicks > 0) return cueFor('Detained · Baton Check to slow', 'Z');
      return ctx.points >= 3 ? cueFor('Apprehend or hold for a heavy blow', 'X') : cueFor('Patrol Guard · block to build Composure', 'C');
    },
    priority(ctx) {
      if (ctx.target.windup > 0) return ['X', 'C', T, 'B', 'Z'];
      if (ctx.target.stunTicks > 0 && !ctx.target.slowTicks) return ['Z'];
      if (ctx.points >= 3 || ctx.target.slowTicks > 0) return ['X', T, 'B', 'C', 'Z'];
      if (!(ctx.game.abilityCd.clear_the_square > 0) && otherAttackers(ctx)) return ['B', 'C', 'Z'];
      return ['C', 'Z'];
    },
  },

  ns_regular: {
    tick(ctx) {
      if (ctx.s.mark && !onFiringTile(ctx)) ctx.s.mark = null;
    },
    prepare(ctx, ab) {
      if (!steady(ctx)) return ab;
      if (ctx.key === 'X') return { ...ab, crit: true };
      if (ctx.key === 'B') return { ...ab, dmgMul: ab.dmgMul * 1.15, slowTicks: 6 };
      return ab;
    },
    land(ctx) {
      const { game, s, target, key, now } = ctx;
      const different = s.mark !== target || !onFiringTile(ctx);
      if (different || finishing(key)) s.mark = null;
      if (key === 'C' && s.mark) s.ready = Math.min(now, s.ready);
      if (key === T || (key === 'Z' && different)) {
        s.mark = target;
        s.x = game.player.x;
        s.y = game.player.y;
        s.ready = key === 'Z' ? now + 2 : now;
      }
    },
    kill({ s, target }) {
      if (s.mark === target) s.mark = null;
    },
    status(ctx) {
      if (steady(ctx)) return cueFor('Steady · critical shot or suppression', 'X');
      return ctx.s.mark === ctx.target && onFiringTile(ctx)
        ? cueFor('Hold this firing position', null) : cueFor('Sighting Shot · take aim', 'Z');
    },
    priority(ctx) {
      if (steady(ctx) || ctx.points >= 5) return ['X', 'B', 'C', 'Z'];
      return ctx.s.mark === ctx.target && onFiringTile(ctx) ? ['C', 'Z'] : [T, 'Z'];
    },
  },
};
