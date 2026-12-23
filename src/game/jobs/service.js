import { buff, cue, gain, heal } from './helpers.js';
import { chebyshev } from '../../core/utils.js';
import { CLASS_TECHNIQUE_SHORTCUT as T } from '../../data/keyboard.js';

const hurt = game => game.player.hp < game.maxHp() / 2;
const broken = ({ target, now }) => target?.sunderUntil > now;
const hint = (text, readyKey, until) => ({ text, readyKey, ...(until != null && { until }) });
const booked = ({ s, target, now }) => s.booking === target && now < s.dropBy;
const live = ({ s, target, now }, id) => !!target && s[id]?.foe === target && now < s[id].until;
function mark({ s, target, now }, id, ticks) {
  s[id] = { foe: target, until: now + ticks };
}
function longTrip(ctx) {
  if (!booked(ctx)) return false;
  const { s, game: { player } } = ctx;
  const distance = chebyshev(s.pickX, s.pickY, player.x, player.y);
  return distance >= 2 && distance <= 6;
}

function advance(game, id) {
  if (!(game.abilityCd[id] > 0)) return;
  game.abilityCd[id] = Math.max(0, game.abilityCd[id] - 2);
  game.bus.emit('ability');
}

const drops = ({ s, now }) => now < s.dryAt ? s.rain : 0;
function collect(ctx, n) {
  const stored = drops(ctx);
  ctx.s.rain = Math.min(2, stored + n);
  ctx.s.dryAt = ctx.now + 10;
  if (ctx.s.rain > stored) cue(ctx, 'Rain ×' + ctx.s.rain);
}

// Affect only attackers already fighting the player. Previewing aggro through
// _aoeSpares here would reserve places in the crowd before damage is resolved.
function spray({ game, target }, radius, ticks) {
  let sprayed = 0;
  for (const n of game.nearbyNpcs()) {
    if (n === target || n.target !== game.player || !n.alive || !n.attackable || n.hp <= 0 || n.ally || n.temporaryAlly) continue;
    if (chebyshev(n.x, n.y, target.x, target.y) > radius) continue;
    game._slowFoe(n, ticks);
    sprayed++;
  }
  return sprayed;
}

const reserve = ({ now, s }) => now < s.discardAt ? s.dressing : 0;
function pack(ctx, hp) {
  if (!(hp > 0)) return;
  ctx.s.dressing = Math.min(Math.max(1, Math.round(ctx.game.maxHp() * 0.18)), reserve(ctx) + hp);
  ctx.s.discardAt = ctx.now + 10;
}

function dress(ctx) {
  const hp = reserve(ctx);
  if (!hp || ctx.game.player.hp >= ctx.game.maxHp()) return;
  ctx.s.dressing = 0;
  heal(ctx, hp / ctx.game.maxHp());
  cue(ctx, 'Dressing applied');
}

function stop({ s }) {
  s.stops = Math.min(3, (s.stops || 0) + 1);
}

function cuts({ game, target }) {
  let n = 0;
  for (const wound of target?.wounds?.bleed || []) if (wound.until > game.playMs) n++;
  return n;
}
const flowers = s => Number(!!s.orchid) + Number(!!s.jasmine) + Number(!!s.rose);
function stem(ctx, kind) {
  const { s } = ctx;
  s[kind] = true;
  // Re-picking changes the centrepiece without duplicating a flower.
  if (s.centre !== kind && flowers(s) === 3) cue(ctx, 'Centrepiece · ' + kind);
  s.centre = kind;
}
const centrepiece = s => flowers(s) === 3 ? s.centre : null;

// A cast made while the animal is approaching should still count if it
// changes direction and steps back into the square where the net was set.
const netted = ({ target, s, now }) => target && s.animal === target && now < s.expires;
const shifted = ctx => netted(ctx) && (ctx.s.shifted || ctx.target.x !== ctx.s.x || ctx.target.y !== ctx.s.y);
const tight = ctx => netted(ctx) && (ctx.now >= ctx.s.settles || shifted(ctx));

export const tactics = {
  unemployed: {
    guard(ctx, id, heavy) {
      if (id === 'take_shelter') collect(ctx, heavy ? 2 : 1);
    },
    activate(ctx) {
      if (ctx.key === T) collect(ctx, 1);
    },
    prepare(ctx, ab) {
      if (ctx.key === 'Z' && ctx.game.braceTicks > 0) return { ...ab, pierce: 15 };
      if (ctx.key === 'X') return { ...ab, sunder: ab.sunder + 0.06 * drops(ctx) };
      return ab;
    },
    land(ctx) {
      if (ctx.key === 'Z' && drops(ctx) === 2 && ctx.game.braceTicks > 0) {
        ctx.s.dryAt = Math.max(ctx.s.dryAt, ctx.now + 5);
        mark(ctx, 'soaked', 5);
        cue(ctx, 'Soaked!');
      }
      if ((ctx.key === 'X' || ctx.key === 'B') && live(ctx, 'soaked') && drops(ctx)) {
        ctx.s.soaked = null;
        if (ctx.key === 'X') gain(ctx, 2);
        else buff(ctx, 'canopy', 'Dry shelter', 6, { reduce: 0.15 });
      }
      if (ctx.key === 'B') heal(ctx, drops(ctx) * 0.06);
      if (ctx.key === 'B' || ctx.key === 'X') ctx.s.rain = 0;
    },
    status(ctx) {
      if (!drops(ctx)) return hint('Take Shelter to catch rain', 'C');
      if (live(ctx, 'soaked')) {
        const until = Math.min(ctx.s.soaked.until, ctx.s.dryAt);
        return hurt(ctx.game) ? hint('Soaked · heal and shelter', 'B', until) : hint('Soaked · regain 2 Ingenuity', 'X', until);
      }
      if (drops(ctx) === 2 && ctx.game.braceTicks > 0) return hint('Jab under cover to soak this foe', 'Z', Math.min(ctx.s.dryAt, ctx.now + ctx.game.braceTicks));
      if (hurt(ctx.game)) return hint('Rain ×' + drops(ctx) + ' · heal in the storm', 'B', ctx.s.dryAt);
      return hint('Rain ×' + drops(ctx) + ' · rust armour', 'X', ctx.s.dryAt);
    },
    priority(ctx) {
      if (drops(ctx) && hurt(ctx.game)) return ['B', T, 'C', 'X', 'Z'];
      if (drops(ctx) === 2 && ctx.game.braceTicks > 0 && !live(ctx, 'soaked')) return ['Z', 'X', 'B', T, 'C'];
      if (ctx.points >= 3 || drops(ctx)) return ['X', 'B', 'C', T, 'Z'];
      return ['C', T, 'B', 'Z'];
    },
  },

  firefighter: {
    prepare(ctx, ab) {
      const { game, target, key } = ctx;
      if (key === 'B' && live(ctx, 'jet')) return { ...ab, dmgMul: ab.dmgMul * 1.14 };
      if (key !== 'Z') return ab;
      return { ...ab, professionGain: target.slowTicks > 0 ? 2 : 1, pierce: game.braceTicks > 0 ? 12 : 0 };
    },
    land(ctx, ab) {
      if (ctx.key === 'X' && ctx.target.slowTicks > 0) {
        const others = spray(ctx, ab.aoe, 5);
        ctx.s.jet = null;
        if (others) buff(ctx, 'mist', 'Water curtain', 5, { reduce: 0.05 * Math.min(3, others) });
        else {
          mark(ctx, 'jet', 6);
          cue(ctx, 'Focused jet!');
        }
      }
      if (ctx.key === 'B') {
        ctx.s.jet = null;
        const refill = Math.min(3, spray(ctx, ab.aoe, 6));
        if (refill) gain(ctx, refill);
      }
    },
    status(ctx) {
      if (live(ctx, 'jet')) return hint('Focused jet · Deluge +14%', 'B', ctx.s.jet.until);
      const { points, target } = ctx;
      if (!(target?.slowTicks > 0)) return hint('Chill with Nozzle Pulse', 'Z');
      const until = ctx.now + target.slowTicks;
      return points >= 3 ? hint('Wide spray · chill the pack', 'X', until) : hint('Chilled · double pressure bonus', 'Z', until);
    },
    priority(ctx) {
      if (live(ctx, 'jet')) return ['B', 'Z', T, 'C', 'X'];
      const { points, target } = ctx;
      return points >= 3 && target.slowTicks > 0 ? ['X', 'B', 'C', T, 'Z'] : [T, 'B', 'C', 'Z'];
    },
  },

  staff_nurse: {
    // Support activation runs just before the engine heals, including when
    // there is no attack target. Pack only the amount the player cannot use.
    activate(ctx, ab) {
      if (ctx.key === T) {
        const early = reserve(ctx) && !hurt(ctx.game) && ctx.game.player.hp < ctx.game.maxHp();
        dress(ctx);
        if (early) buff(ctx, 'rounds', 'Early intervention', 8, { reduce: .12 });
      }
      if (ctx.key !== 'C') return;
      const max = ctx.game.maxHp();
      pack(ctx, Math.max(1, Math.round(max * ab.healFrac)) - (max - ctx.game.player.hp));
    },
    tick(ctx) {
      if (reserve(ctx) && hurt(ctx.game)) dress(ctx);
    },
    prepare({ key, game }, ab) {
      return key === 'X' && hurt(game) ? { ...ab, lifesteal: 0.3 } : ab;
    },
    land(ctx) {
      if (ctx.key === 'Z' && hurt(ctx.game)) advance(ctx.game, 'nurse_first_aid');
      if (ctx.key === 'B') pack(ctx, Math.round(ctx.game.maxHp() * 0.1));
    },
    status(ctx) {
      if (hurt(ctx.game)) return hint('Urgent · Stabilise heals 30%', 'X');
      if (reserve(ctx) && ctx.game.player.hp < ctx.game.maxHp()) return hint('Triage · heal and reduce damage', T, ctx.s.discardAt);
      if (reserve(ctx)) return hint('Dressing ready · ' + reserve(ctx) + ' HP', 'Z', ctx.s.discardAt);
      return hint('First Aid stores spare healing', 'C');
    },
    priority(ctx) {
      if (reserve(ctx) && !hurt(ctx.game) && ctx.game.player.hp <= ctx.game.maxHp() * .8) return [T, 'X', 'B', 'Z', 'C'];
      if (ctx.points >= 3 || hurt(ctx.game)) return ['X', 'C', 'B', T, 'Z'];
      return reserve(ctx) ? ['B', T, 'Z'] : ['C', 'B', T, 'Z'];
    },
  },

  estate_technician: {
    prepare(ctx, ab) {
      if (ctx.key === 'B' && live(ctx, 'stripped')) return { ...ab, dmgMul: ab.dmgMul * (broken(ctx) ? 1.25 : 1), pierce: 18 };
      return ctx.key === 'B' && broken(ctx) ? { ...ab, dmgMul: ab.dmgMul * 1.25 } : ab;
    },
    land(ctx) {
      const { s, target, game } = ctx;
      if (ctx.key === 'B') s.stripped = null;
      if (s.bolt !== target || !broken(ctx)) s.bolt = null;
      if (s.bolt && ctx.key === T) {
        // Trade the second tap's cooldown reduction for a heavy opening.
        s.bolt = null;
        mark(ctx, 'stripped', 7);
        cue(ctx, 'Casing removed!');
        return;
      }
      if (ctx.key !== 'Z' || !broken(ctx)) return;
      if (!s.bolt) { s.bolt = target; return; }
      s.bolt = null;
      advance(game, 'loosen_fittings');
      advance(game, 'safety_check');
      if (game.braceTicks > 0) gain(ctx, 2);
      cue(ctx, 'Bolts out!');
    },
    status(ctx) {
      if (live(ctx, 'stripped')) return hint('Overtime · +18% armour pierce', 'B', ctx.s.stripped.until);
      if (!broken(ctx)) return hint('Expose bolts · Loosen Fittings', 'X');
      if (ctx.s.bolt === ctx.target) return hint('Tap again or remove the casing', 'Z', ctx.target.sunderUntil);
      return hint('Fault exposed · tap twice', 'Z', ctx.target.sunderUntil);
    },
    priority(ctx) {
      if (live(ctx, 'stripped')) return ['B', 'Z', 'C', 'X', T];
      if (broken(ctx)) {
        if (ctx.s.bolt === ctx.target) return ctx.game.abilityCd.overtime > 4 ? ['Z'] : [T, 'Z', 'B'];
        return ctx.points >= 3 ? ['X', 'B', 'C', T, 'Z'] : ['B', 'C', T, 'Z'];
      }
      return ctx.points >= 3 ? ['X', T, 'C', 'Z'] : [T, 'C', 'Z'];
    },
  },

  bus_captain: {
    guard(ctx, id) {
      if (id !== 'brake_check' || ctx.s.braked) return;
      ctx.s.braked = true;
      mark(ctx, 'turn', 5);
      cue(ctx, 'Clear to turn!');
    },
    normalBonus({ s }) { return s.stops === 3 ? .3 : 0; },
    activate(ctx) {
      if (ctx.key === 'C') {
        ctx.s.braked = false;
        stop(ctx);
      }
    },
    prepare({ key, s }, ab) {
      if (!s.stops) return ab;
      if (key === 'X') return { ...ab, aoe: 2, stun: 1 };
      return ab;
    },
    land(ctx) {
      const { key, s, target } = ctx;
      if (key === 'Z' && s.previous !== target) {
        stop(ctx);
        s.previous = target;
      }
      if (key === T) stop(ctx);
      if (key === 'X' && s.stops) {
        if (live(ctx, 'turn')) {
          s.turn = null;
          cue(ctx, 'Free U-turn!');
        } else s.stops--;
      }
      if (!key && !ctx.game._instantSkill && s.stops === 3) {
        const { game } = ctx;
        if (game.braceAbility !== 'brake_check') {
          game.braceCounter = 0;
          game.braceAbility = 'last_bus';
        }
        game.braceTicks = Math.max(game.braceTicks || 0, 6);
        cue(ctx, 'Interchange!');
        s.stops = 0;
        s.previous = null;
      }
    },
    status(ctx) {
      const { s } = ctx;
      if (s.stops && live(ctx, 'turn')) return hint('U-turn keeps your stops', 'X', s.turn.until);
      if (s.stops === 3) return hint('3 stops · Next normal ram +30% and guard', null);
      if (s.stops) return hint(s.stops + '/3 stops · U-turn stuns', 'X');
      return hint('Brake or switch foe for a stop', 'C');
    },
    priority(ctx) {
      const { points } = ctx;
      if (ctx.s.stops && live(ctx, 'turn')) return ['X', T, 'Z', 'C'];
      if (points >= 3) return ['X', 'C', T, 'Z'];
      return ['C', T, 'Z'];
    },
  },

  grab_driver: {
    prepare(ctx, ab) {
      // The mark belongs to the primary foe. Splashing it from a nearby
      // target cannot collect the fare or finish that booking.
      if (ctx.key === 'X' && booked(ctx)) return { ...ab, dmgMul: ab.dmgMul * 1.2, aoe: 2, ...(longTrip(ctx) && { pierce: 16 }) };
      return ab;
    },
    land(ctx) {
      const { s, key, target, now } = ctx;
      if (key === 'Z' || key === T) {
        s.pickX = ctx.game.player.x;
        s.pickY = ctx.game.player.y;
        s.booking = target;
        s.dropBy = now + 10;
        cue(ctx, 'Picked up!');
      } else if (key === 'C' && booked(ctx)) {
        gain(ctx, 1);
      } else if (key === 'X' && booked(ctx)) {
        const bonus = longTrip(ctx);
        s.booking = null;
        if (bonus) gain(ctx, 1);
        cue(ctx, bonus ? 'Long trip · +1 Fare' : 'Dropped off!');
      }
    },
    kill({ s, target }) {
      if (s.booking === target) s.booking = null;
    },
    status(ctx) {
      if (!booked(ctx)) return hint('Pick up this foe', 'Z');
      if (longTrip(ctx)) return hint('Long trip · Drop-off +16% pierce', 'X', ctx.s.dropBy);
      return hint('Drop-off +20% · drive 2–6 tiles for pierce', 'X', ctx.s.dropBy);
    },
    priority(ctx) {
      if (!booked(ctx)) return ['Z', T, 'C', 'X'];
      if (longTrip(ctx)) return ['X', 'C', T, 'Z'];
      return ctx.points >= 3 || ctx.s.dropBy - ctx.now <= 2 ? ['X', 'C', T, 'Z'] : ['C', 'X', T, 'Z'];
    },
  },

  barber: {
    // Snapshot live bleeds for the whole flurry. The first direct hit triggers
    // their usual damage, then land runs once, before any new weapon rider.
    prepare(ctx, ab) {
      if (ctx.key === 'B') return { ...ab, dmgMul: ab.dmgMul * (1 + 0.12 * cuts(ctx)) };
      if (ctx.key === T && cuts(ctx)) return { ...ab, execute: 0.5 };
      return ab;
    },
    land(ctx) {
      const { key, game, target } = ctx;
      if (!target.wounds?.bleed?.length) return;
      if (key === 'X') {
        for (const cut of target.wounds.bleed) if (cut.until > game.playMs) cut.until = game.playMs + 4000;
      }
      if (key === 'C' && cuts(ctx)) {
        buff(ctx, 'flick', 'Fast shears', 5, { haste: 25 });
        mark(ctx, 'trim', 5);
      }
      if (key === 'B') {
        if (live(ctx, 'trim')) {
          gain(ctx, Math.min(3, cuts(ctx)));
          ctx.s.trim = null;
        }
        delete target.wounds.bleed;
        cue(ctx, 'Clean finish!');
      }
    },
    status(ctx) {
      const n = cuts(ctx);
      if (n && live(ctx, 'trim')) return hint('Finish now · +' + n + ' Precision', 'B', ctx.s.trim.until);
      if (n >= 3) return hint('3 cuts · cash in or refresh', 'B');
      return hint(n + '/3 cuts · Quick Snip', 'Z');
    },
    priority(ctx) {
      const count = cuts(ctx);
      if (live(ctx, 'trim') && count) return ['B', 'X', 'Z', T, 'C'];
      if (count >= 2 && !(ctx.game.abilityCd.finishing_cut > 4)) return ['C', 'B', 'X', T, 'Z'];
      if (ctx.points >= 3) return count >= 3 ? ['X', 'B', 'C', T, 'Z'] : ['X', 'C', 'Z'];
      if (count && ctx.target.hp < ctx.target.maxHp * 0.35) return [T, 'B', 'C', 'Z'];
      return count >= 3 ? ['B', 'C', 'Z'] : count ? ['C', 'Z'] : ['Z'];
    },
  },

  florist: {
    activate(ctx) {
      if (ctx.key === 'C') stem(ctx, 'jasmine');
      if (ctx.key === T) stem(ctx, 'rose');
    },
    prepare({ key, s }, ab) {
      if (key === 'B') return { ...ab, dmgMul: ab.dmgMul * (1 + 0.14 * flowers(s)) };
      if (key === 'X') return { ...ab, aoe: centrepiece(s) === 'orchid' ? 4 : s.orchid ? 3 : 0,
        sunder: s.rose ? 0.1 : 0, ...(centrepiece(s) === 'rose' && { pierce: 16 }) };
      return ab;
    },
    land(ctx) {
      const { key, s } = ctx;
      if (key === 'Z') stem(ctx, 'orchid');
      if (key === 'X') {
        if (s.jasmine) heal(ctx, 0.08);
        if (centrepiece(s) === 'jasmine') buff(ctx, 'bloom', 'Jasmine bloom', 5, { mend: .01 });
        s.centre = null;
        s.orchid = s.rose = s.jasmine = false;
      }
    },
    status({ s }) {
      if (centrepiece(s)) return hint('Bouquet · ' + ({ rose: '+16% pierce', jasmine: 'regeneration', orchid: '4-tile sweep' })[s.centre], 'X');
      const stems = [s.orchid && 'Orchid', s.jasmine && 'Jasmine', s.rose && 'Rose'].filter(Boolean);
      if (!stems.length) return hint('Pick an orchid · Petal Toss', 'Z');
      return hint(stems.join(' + '), stems.length === 3 ? 'B' : 'X');
    },
    priority({ points, s }) {
      if (flowers(s) === 3) return ['B', 'X', 'Z'];
      if (s.orchid && points >= 3) return ['X', 'C', T, 'B', 'Z'];
      return ['C', T, 'Z'];
    },
  },

  wildlife_rescuer: {
    prepare(ctx, ab) {
      if (!tight(ctx)) return ab;
      if (ctx.key === 'X') return { ...ab, dmgMul: ab.dmgMul * 1.15, guard: ctx.distance <= 2 ? 3 : 0 };
      if (ctx.key === 'B') return { ...ab, dmgMul: ab.dmgMul * 1.18, slowTicks: ctx.distance >= 3 ? 7 : 0,
        ...(shifted(ctx) && { aoe: (ab.aoe || 0) + 1 }) };
      return ab;
    },
    land(ctx) {
      const { key, s, target, now } = ctx;
      if (s.animal !== target) s.animal = null;
      if (key === 'Z' && !netted(ctx)) {
        s.animal = target;
        s.shifted = false;
        s.x = target.x;
        s.y = target.y;
        s.expires = now + 10;
        s.settles = now + 3;
      }
      if (key === 'C' && netted(ctx)) s.settles = now;
      if ((key === 'X' || key === 'B') && tight(ctx)) {
        if (key === 'X' && shifted(ctx)) gain(ctx, 2);
        s.animal = null;
        cue(ctx, 'Safely netted!');
      }
    },
    tick({ s, now }) {
      const n = s.animal;
      if (!n) return;
      if (!n.alive || n.hp <= 0 || now >= s.expires) s.animal = null;
      else if (n.x !== s.x || n.y !== s.y) {
        s.settles = now;
        s.shifted = true;
      }
    },
    status(ctx) {
      if (!netted(ctx)) return hint('Set a net · Net Cast', 'Z');
      const until = ctx.s.expires;
      if (shifted(ctx)) return ctx.distance <= 2 ? hint('Moving catch · +2 Patience', 'X', until) : hint('Moving catch · wider sweep and chill', 'B', until);
      if (tight(ctx)) return ctx.distance <= 2 ? hint('Tight net · capture and guard', 'X', until) : hint('Tight net · sweep and chill', 'B', until);
      return hint('Net settling · tighten with gloves', 'C', ctx.s.settles);
    },
    priority(ctx) {
      if (!netted(ctx)) return ['Z'];
      if (!tight(ctx)) return ctx.points >= 2 && ctx.distance >= 2 ? [T, 'C', 'Z'] : ['C', T, 'Z'];
      return ctx.distance <= 2 ? ['X', 'B', T, 'Z'] : ['B', 'X', T, 'Z'];
    },
  },
};
