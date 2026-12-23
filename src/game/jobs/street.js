import { chebyshev } from '../../core/utils.js';
import { CLASS_TECHNIQUE_SHORTCUT as T } from '../../data/keyboard.js';
import { tuitionSubjects } from '../../data/jobs/street.js';
import { buff, cue, gain, heal } from './helpers.js';

const finishing = key => key === 'X' || key === 'B';
const hurt = game => game.player.hp < game.maxHp() * 0.7;
const cueFor = (text, readyKey, until) => ({ text, readyKey, ...(until != null && { until }) });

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
const crisp = ({ s, now }) => s.seasoned && s.fryUntil > now && s.fryUntil - now <= 3;
const inshore = ({ s, now, target, distance }) => s.cast === target && now < s.reelBy && distance <= 2;
const turning = ctx => {
  const { s, game, now, target } = ctx;
  if (s.routeUntil <= now || s.last !== target) return false;
  if (s.corner) return true;
  if (!newStop(ctx) || !s.leg) return false;
  const dx = game.player.x - s.x, dy = game.player.y - s.y;
  // Parallel steps and riding straight back over the same track don't turn a corner.
  return dx * s.leg.y !== dy * s.leg.x;
};
const detained = ({ s, target, now }) => s.detained === target && now < s.release;
const flanking = ({ s, target, game, now }) => {
  if (s.pinned !== target || now >= s.pinUntil) return false;
  const { x, y } = game.player;
  const step = chebyshev(s.fireX, s.fireY, x, y);
  return step >= 1 && step <= 3 && (x - s.fireX) * s.aimY !== (y - s.fireY) * s.aimX;
};

// Read the subject actually cast, including a fallback when runes ran out.
const lessons = Object.fromEntries(tuitionSubjects.map(subject => [subject.id, subject]));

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
        if (key === 'B') return { ...ab, dmgMul: ab.dmgMul * 1.25, ...(crisp({ s, now }) && { pierce: 16 }) };
      }
      return ab;
    },
    activate(ctx) {
      if (ctx.key === 'C' && ctx.s.fryUntil > ctx.now) {
        if (crisp(ctx)) buff(ctx, 'supper', 'Hot supper', 5, { reduce: .12 });
        ctx.s.fryUntil = 0;
        heal(ctx, 0.08);
        cue(ctx, 'Meal served!');
      }
    },
    land(ctx) {
      const { key, s, now, spent } = ctx;
      if (key === 'X' && spent >= 3) {
        s.seasoned = false;
        s.fryUntil = now + 6;
        cue(ctx, 'Stir-fry!');
      }
      if (key === T && s.fryUntil > now) s.fryUntil += 3;
      if (key === 'Z' && s.fryUntil > now) {
        s.seasoned = true;
        cue(ctx, 'Seasoned!');
      }
      if (key === 'B') s.seasoned = false;
    },
    status({ game, s, now, points }) {
      if (crisp({ s, now })) return hurt(game)
        ? cueFor('Serve now · heal and reduce damage', 'C', s.fryUntil) : cueFor('Serve now · +16% armour pierce', 'B', s.fryUntil);
      if (s.seasoned && s.fryUntil > now) return cueFor('Seasoned · wait for the sizzle', null, s.fryUntil - 3);
      if (s.fryUntil > now) return hurt(game)
        ? cueFor('Cover the wok to heal', 'C', s.fryUntil) : cueFor('Stir-fry · taps splash', 'Z', s.fryUntil);
      return points >= 3 ? cueFor('Hot wok · sweep to stir-fry', 'X') : cueFor('Tap to heat the wok', 'Z');
    },
    priority({ game, s, now, points }) {
      if (s.fryUntil > now && !s.seasoned && !hurt(game)) return ['Z', 'B', T];
      if (s.fryUntil > now && s.seasoned && !crisp({ s, now }) && !hurt(game)) return ['Z'];
      if (s.fryUntil > now) return hurt(game) ? ['C', 'B', T, 'Z'] : ['B', T, 'Z'];
      return points >= 3 ? ['X', 'C', 'Z'] : ['Z'];
    },
  },

  fisher: {
    // The existing step-back bonus and legal auto retreat stay in counterAndLine.
    // Snapshot old wounds before the combat system refreshes them on a hit.
    prepare(ctx, ab) {
      const { key, game, target, distance } = ctx;
      if (key === 'X' && inshore(ctx)) return { ...ab, pierce: 18 };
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
      if (ctx.key === 'Z' && ctx.distance >= 4) {
        ctx.s.cast = ctx.target;
        ctx.s.reelBy = ctx.now + 9;
      } else if (inshore(ctx) && (ctx.key === 'C' || ctx.key === 'X')) {
        ctx.s.cast = null;
        if (ctx.key === 'C') buff(ctx, 'landing', 'Safe landing', 6, { thorns: .18 });
        cue(ctx, 'Landed!');
      }
      if (ctx.key === 'B' && ab.hooks) heal(ctx, 0.02 * ab.hooks);
    },
    status(ctx) {
      if (inshore(ctx)) return hurt(ctx.game) ? cueFor('Inshore · brace and reflect', 'C', ctx.s.reelBy) : cueFor('Inshore · Reel In +18% pierce', 'X', ctx.s.reelBy);
      const { distance, points } = ctx;
      if (points >= 2) return null;  // keep the live hooked and taut line cues
      return distance <= 1 ? cueFor('Close catch · Steady Footing', 'C') : cueFor('Flick Cast to hook a foe', 'Z');
    },
    priority(ctx) {
      const { game, target } = ctx;
      if (inshore(ctx)) return hurt(game) ? ['C', 'X', 'B', T, 'Z'] : ['X', 'C', 'B', T, 'Z'];
      if (hurt(game) && target.wounds?.fisherBleed?.length >= 3) return ['B', 'X', 'C', T, 'Z'];
      return ['X', 'B', 'C', T, 'Z'];
    },
  },

  tailor: {
    prepare(ctx, ab) {
      if (!threadOpen(ctx)) return ab;
      if (ctx.key === 'Z') return { ...ab, professionGain: 2 };
      if (ctx.key === 'B') return { ...ab, dmgMul: ab.dmgMul * 1.2, bleed: ctx.s.knotted ? .08 : .05 };
      return ab;
    },
    land(ctx) {
      const { key, s, target, now } = ctx;
      if (key === 'X') {
        s.thread = target;
        s.knotted = false;
        s.until = now + 10;
      } else if (key === 'Z' && threadOpen(ctx) && !s.knotted) {
        s.knotted = true;
        cue(ctx, 'Double knot!');
      } else if ((key === 'B' || key === 'C') && threadOpen(ctx)) {
        s.thread = null;
        if (key === 'C') heal(ctx, 0.09);
        if (key === 'C' && s.knotted) buff(ctx, 'padding', 'Quilted lining', 6, { thorns: .15 });
        cue(ctx, key === 'C' ? 'Stitched up!' : 'Seam torn!');
      }
    },
    kill({ s, target }) {
      if (s.thread === target) s.thread = null;
    },
    status(ctx) {
      if (threadOpen(ctx) && ctx.s.knotted) return hurt(ctx.game)
        ? cueFor('Knot · heal and reflect', 'C', ctx.s.until) : cueFor('Knot · tear for 8% bleed', 'B', ctx.s.until);
      if (threadOpen(ctx)) return hurt(ctx.game)
        ? cueFor('Loose thread · sew to heal', 'C', ctx.s.until) : cueFor('Loose thread · extra Stitches', 'Z', ctx.s.until);
      return ctx.points >= 3 ? cueFor('Unpick a seam', 'X') : cueFor('Build Stitches on one foe', 'Z');
    },
    priority(ctx) {
      if (threadOpen(ctx) && !ctx.s.knotted && !hurt(ctx.game)) return ['Z', 'B', T, 'X', 'C'];
      if (threadOpen(ctx)) return hurt(ctx.game) ? ['C', 'B', T, 'Z'] : ['B', T, 'X', 'Z'];
      return ctx.points >= 3 ? ['X', T, 'C', 'Z'] : ['Z'];
    },
  },

  delivery_rider: {
    prepare(ctx, ab) {
      return ctx.key === 'X' && routeOpen(ctx) ? { ...ab, stun: 1, ...(turning(ctx) && { aoe: 1 }) } : ab;
    },
    land(ctx) {
      const { game, target, s, now, key, spent } = ctx;
      const moved = newStop(ctx);
      if (s.last !== target || !(s.routeUntil > now)) {
        s.corner = false;
        s.leg = null;
      }
      if (moved) {
        if (turning(ctx) && !s.corner) {
          s.corner = true;
          cue(ctx, 'Corner swing!');
        }
        if (s.last === target) s.leg = { x: game.player.x - s.x, y: game.player.y - s.y };
        s.pickupUntil = 0;
        s.movedAt = now;
      }
      if (key === 'X' && (moved || s.routeUntil > now)) {
        s.routeUntil = 0;
        s.corner = false;
        s.leg = null;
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
      const until = ctx.s.routeUntil > ctx.now ? ctx.s.routeUntil : undefined;
      if (routeOpen(ctx) && turning(ctx)) return cueFor('Corner swing · splash nearby foes', 'X', until);
      if (routeOpen(ctx)) return cueFor('Next stop · Express Delivery', 'X', until);
      if (ctx.target && ctx.target.hp < ctx.target.maxHp * 0.35) return cueFor('Slingbag +28% · foe below 35% life', null);
      return cueFor('Move 1–4 tiles between hits', null);
    },
    priority(ctx) {
      if (routeOpen(ctx)) return ['X', 'C', 'Z'];
      if (ctx.target.hp < ctx.target.maxHp * 0.35) return ['X', 'Z'];
      return ctx.points >= 3 ? [T, 'X', 'C', 'Z'] : ['C', 'Z'];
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
      const result = { ...ab, ...lesson.bonus };
      if (noted === topic) result.dmgMul *= 1.12;
      else if (noted) Object.assign(result, lessons[noted].bonus);
      if (noted && s.corrected) {
        if (noted === topic && key === 'X') result.professionGain = (result.professionGain || 0) + 2;
        else if (noted === topic) result.pierce = (result.pierce || 0) + 14;
        else result.dmgMul *= 1.1;
      }
      if (key === 'B' && points >= 5) result.crit = true;
      return result;
    },
    land(ctx, ab) {
      const { key, now, s } = ctx;
      if (ab?.topic && (key === 'Z' || !(s.noteUntil > now))) {
        s.topic = ab.topic;
        s.corrected = false;
        s.noteUntil = now + 10;
      } else if (s.noteUntil > now) {
        if (key === T && ab?.topic) {
          s.corrected = true;
          cue(ctx, 'Corrections ready!');
        }
        if (key === 'C') s.noteUntil = now + 10;
        if (finishing(key)) {
          s.noteUntil = 0;
          cue(ctx, 'Lesson complete!');
        }
      }
    },
    status({ s, now, points }) {
      if (s.noteUntil > now && s.corrected) return points >= 5
        ? cueFor('Full Marks · repeat for pierce or switch for +10%', 'B', s.noteUntil)
        : cueFor('Quiz · repeat for Revision or switch for +10%', 'X', s.noteUntil);
      if (s.noteUntil > now) return cueFor(lessons[s.topic].name + ' · repeat or change subject', points >= 3 ? 'X' : 'Z', s.noteUntil);
      return cueFor('Worked Example · note a subject', 'Z');
    },
    priority({ points, s, now }) {
      if (s.noteUntil > now && !s.corrected && points >= 3) return [T, 'X', 'B', 'C', 'Z'];
      if (points >= 5) return ['B', 'X', 'C', T, 'Z'];
      if (s.noteUntil > now && points < 3) return ['C', 'Z'];
      return ['X', 'C', T, 'Z'];
    },
  },

  civil_servant: {
    prepare(ctx, ab) {
      if (finishing(ctx.key) && hasCase(ctx) && ctx.s.priorityUntil > ctx.now) {
        return ctx.key === 'X' ? { ...ab, guard: 6, pierce: 18 } : { ...ab, aoe: (ab.aoe || 0) + 1 };
      }
      if (ctx.key === 'X' && hasCase(ctx) && ctx.s.stamped) return { ...ab, guard: 6 };
      return ab;
    },
    land(ctx) {
      const { target, key, now, s } = ctx;
      if (key === 'Z') {
        if (!hasCase(ctx)) {
          s.stamped = false;
          s.priorityUntil = 0;
        }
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
    guard(ctx, id, heavy) {
      if (hasCase(ctx) && id === 'service_counter' && heavy) {
        ctx.s.stamped = true;
        ctx.s.priorityUntil = ctx.now + 6;
        ctx.s.until = Math.max(ctx.s.until, ctx.s.priorityUntil);
        cue(ctx, 'Priority case!');
        return;
      }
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
      if (ctx.s.priorityUntil > ctx.now) return cueFor('Priority · pierce or wider approval', 'X', ctx.s.priorityUntil);
      return ctx.s.stamped ? cueFor('Stamped · close or approve', 'X', ctx.s.until) : cueFor('Guard against this foe to stamp', 'C', ctx.s.until);
    },
    priority(ctx) {
      if (hasCase(ctx) && ctx.target.windup > 0 && !(ctx.s.priorityUntil > ctx.now)) return ['C', 'X', 'B', T, 'Z'];
      if (hasCase(ctx) && ctx.s.priorityUntil > ctx.now && !otherAttackers(ctx)) return ['X', 'B', 'C', 'Z'];
      if (hasCase(ctx) && ctx.s.stamped) return ['B', 'X', 'C', 'Z'];
      if (ctx.points >= 3) return ['X', 'C', 'B', 'Z'];
      return hasCase(ctx) ? ['C', T, 'Z'] : ['Z'];
    },
  },

  policeman: {
    prepare(ctx, ab) {
      const { target, key } = ctx;
      if (key === 'Z' && target.stunTicks > 0) return { ...ab, slowTicks: 5, custody: true };
      if (key === 'B' && detained(ctx)) return { ...ab, pierce: 18, ...(target.windup > 0 && { crit: true }) };
      if (key === 'X' && target.windup > 0) return { ...ab, crit: true, interrupted: true };
      if (key === 'B' && target.windup > 0) return { ...ab, crit: true };
      if (key === T && target.slowTicks > 0) return { ...ab, stun: 1 };
      return ab;
    },
    land(ctx, ab) {
      if (ab?.custody) {
        ctx.s.detained = ctx.target;
        ctx.s.release = ctx.now + 6;
        cue(ctx, 'In custody!');
      } else if (detained(ctx) && (ctx.key === 'B' || ctx.key === T)) {
        if (ctx.key === T) gain(ctx, 2);
        ctx.s.detained = null;
      }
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
      if (detained(ctx)) return cueFor('Custody · pierce or gain Composure', 'B', ctx.s.release);
      if (ctx.target?.stunTicks > 0) return cueFor('Detained · Baton Check to slow', 'Z', ctx.now + ctx.target.stunTicks);
      return ctx.points >= 3 ? cueFor('Apprehend or hold for a heavy blow', 'X') : cueFor('Patrol Guard · block to build Composure', 'C');
    },
    priority(ctx) {
      if (ctx.target.windup > 0) return ['X', 'C', T, 'B', 'Z'];
      if (detained(ctx)) return ['B', T, 'X', 'Z', 'C'];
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
      if (ctx.key === 'X' && flanking(ctx)) return { ...ab, crit: true, pierce: (ab.pierce || 0) + 14 };
      if (!steady(ctx)) return ab;
      if (ctx.key === 'X') return { ...ab, crit: true };
      if (ctx.key === 'B') return { ...ab, crit: true, dmgMul: ab.dmgMul * 1.15, slowTicks: 6 };
      return ab;
    },
    land(ctx) {
      const { game, s, target, key, now } = ctx;
      if (key === 'B' && steady(ctx)) {
        s.pinned = target;
        s.pinUntil = now + 6;
        s.fireX = game.player.x;
        s.fireY = game.player.y;
        s.aimX = target.x - s.fireX;
        s.aimY = target.y - s.fireY;
        cue(ctx, 'Pinned · sidestep!');
      } else if (key === 'X' || s.pinned !== target) s.pinned = null;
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
      if (s.pinned === target) s.pinned = null;
      if (s.mark === target) s.mark = null;
    },
    status(ctx) {
      if (flanking(ctx)) return cueFor('Flank · critical shot and +14% pierce', 'X', ctx.s.pinUntil);
      if (ctx.s.pinned === ctx.target && ctx.now < ctx.s.pinUntil) return cueFor('Sidestep 1–3 tiles for a flank', null, ctx.s.pinUntil);
      if (steady(ctx)) return cueFor('Steady · critical shot or suppression', 'X');
      return ctx.s.mark === ctx.target && onFiringTile(ctx)
        ? cueFor('Hold this firing position', null, ctx.s.ready) : cueFor('Sighting Shot · take aim', 'Z');
    },
    priority(ctx) {
      if (flanking(ctx)) return ['X', 'B', T, 'C', 'Z'];
      if (steady(ctx) && ctx.points < 5) return ['B', 'X', 'C', 'Z'];
      if (steady(ctx) || ctx.points >= 5) return ['X', 'B', 'C', 'Z'];
      return ctx.s.mark === ctx.target && onFiringTile(ctx) ? ['C', 'Z'] : [T, 'Z'];
    },
  },
};
