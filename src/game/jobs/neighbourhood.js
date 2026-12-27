import { CLASS_TECHNIQUE_SHORTCUT as T } from '../../data/keyboard.js';
import { buff, cue, gain, heal } from './helpers.js';

const tip = (text, readyKey, until) => until == null ? { text, readyKey } : { text, readyKey, until };
const hurt = (game) => game.player.hp < game.maxHp() * .75;
const ultimate = (game) => game.skills.combatLevel() >= 45 && !(game.abilityCd[game.jobClass + '_b'] > 0);
const developed = ({ s, target, now }) => s.subject === target && s.printUntil > now;
const backAtTripod = ({ game, s }) => game.player.x === s.tripodX && game.player.y === s.tripodY;
const ready = ({ game }, key) => !(game.abilityCd[game.jobClass + '_' + (key === T ? 'technique' : key.toLowerCase())] > 0);

function shorten(game, id, ticks) {
  if (!(game.abilityCd[id] > 0)) return;
  game.abilityCd[id] = Math.max(0, game.abilityCd[id] - ticks);
  game.bus.emit('ability');
}

// The line is an axis-aligned segment, sometimes shortened by obstacles.
function onLine({ game, target, now }) {
  const line = game.classField;
  return line?.kind === 'queue' && line.until > now && target
    && target.x >= Math.min(line.x, line.x2) && target.x <= Math.max(line.x, line.x2)
    && target.y >= Math.min(line.y, line.y2) && target.y <= Math.max(line.y, line.y2);
}

// The ticket belongs to this exact barrier, even if a later one is placed
// on the same tiles. Remaining in place and slipping past it have different costs.
const checked = ({ game, s, target, now }) => s.checkedFoe === target
  && s.checkedLine === game.classField && s.checkedLine?.until > now;

const ripe = ({ points, s, now, game }) => points === 3 || points === 4
  || s.splitUntil > now || game.stackBuffUp('durian_seller_technique');
const savedFruit = ({ s, now }) => s.fruitUntil > now && s.fruit;

// A third distinct hit ends the toast. Repeating Mic Check cannot extend it.
const toasts = ({ s, now }) => s.toastUntil > now ? s.toasts : [];
const toastKey = key => key === 'Z' || key === 'C' || key === 'X' || key === T;
const completesToast = ctx => toasts(ctx).length === 2 && !toasts(ctx).includes(ctx.key);

function issueTicket({ target, s, now }, expired = false) {
  s.ticket = { target, x: target.x, y: target.y, due: expired ? now : now + 3 };
}

const moved = ticket => ticket.x !== ticket.target.x || ticket.y !== ticket.target.y;
const hasTicket = ({ target, s }) => target && s.ticket?.target === target;
const overdue = ctx => hasTicket(ctx) && ctx.s.ticket.due <= ctx.now
  && (!moved(ctx.s.ticket) || ctx.game.stackBuffUp('carpark_attendant_c'));
const justDue = ctx => overdue(ctx) && ctx.now < ctx.s.ticket.due + 2;

function salvage(ctx) {
  const { s } = ctx;
  if (s.scrap === 2) return;
  s.scrap = (s.scrap || 0) + 1;
  if (s.scrap === 2) s.stripFoe = null;
  cue(ctx, 'Scrap ' + s.scrap + '/2');
}
const canStrip = ({ s, target, now }) => s.scrap < 2 && s.stripFoe === target && s.stripUntil > now;

const recipes = {
  less: { label: 'Less ice · heal', effects: { lifesteal: .24 } },
  extra: { label: 'Extra ice · guard', effects: { guard: 4, stun: 1 } },
};
const mixed = s => s.order && s.lastOrder && s.order !== s.lastOrder;
const booth = game => game.braceTicks > 0 && game.braceAbility === 'karaoke_host_technique';
const onBeat = ({ game, s, now }) => booth(game) || (s.songUntil > now && (s.songUntil - now) % 2 === 0);
const nextBeat = ctx => ctx.s.replyAt === ctx.now && onBeat(ctx);
const replyKey = ctx => ctx.s.note === 'X' ? 'C' : 'X';
const duet = ctx => nextBeat(ctx) && (ctx.key === 'B' || ctx.key === replyKey(ctx));

// Feed the stage display from the very same beat as the damage resolver.
export function beatCue(game,s){
  const now=game.tickCount,ctx={game,s,now};
  if(!booth(game)&&!(s.songUntil>now))return;
  const pulse=onBeat(ctx);
  return {
    pulse,reply:nextBeat(ctx),soon:now+1===s.replyAt&&(booth(game)||s.songUntil>s.replyAt),
    booth:booth(game),key:replyKey(ctx),
  };
}

export const tactics = {
  // Placement, framing and automatic footwork remain in photoAndQueue.js.
  queue_marshal: {
    activate({ key, s, game }) {
      if (key === 'C') s.post = game.classField;
    },
    guard({ s, now, game }, id) {
      if (id !== 'queue_marshal_c' || s.post?.kind !== 'queue' || game.classField !== s.post || s.post.until <= now) return;
      s.post.until += 3;
      s.post = null;
    },
    prepare(ctx, ab) {
      if (ctx.key === 'X' && checked(ctx)) {
        return onLine(ctx) ? { ...ab, dmgMul: ab.dmgMul * 1.12 } : { ...ab, slowTicks: 4 };
      }
      return ctx.key === 'B' && onLine(ctx) ? { ...ab, hits: 3 } : ab;
    },
    land(ctx, ab) {
      if (ctx.key === 'Z' && onLine(ctx)) {
        ctx.s.checkedFoe = ctx.target;
        ctx.s.checkedLine = ctx.game.classField;
        cue(ctx, 'Ticket checked!');
      } else if (ctx.key === 'X' && checked(ctx)) {
        cue(ctx, onLine(ctx) ? 'In line · +12%' : 'Cut in · slowed');
        ctx.s.checkedFoe = null;
      }
      if (ctx.key === 'B' && ab.hits === 3) cue(ctx, 'Queue jumper!');
    },
    status(ctx) {
      if (checked(ctx) && ready(ctx, 'X')) return tip(onLine(ctx) ? 'Checked · +12% damage' : 'Left the line · slow', 'X', ctx.s.checkedLine.until);
      if (onLine(ctx) && ultimate(ctx.game)) return tip('On the line · three sweeps', 'B', ctx.game.classField.until);
      if (onLine(ctx) && !checked(ctx)) return tip('Check their ticket on the line', 'Z', ctx.game.classField.until);
    },
    priority(ctx) {
      if (checked(ctx) && ready(ctx, 'X')) return ['X', 'B'];
      if (onLine(ctx) && ultimate(ctx.game)) return ['B'];
      if (onLine(ctx) && !checked(ctx)) return ['Z', 'X'];
    },
  },

  durian_seller: {
    guard({ s, now }, id) {
      if (id === 'durian_seller_c') s.splitUntil = now + 6;
    },
    prepare(ctx, ab) {
      if (ctx.key === 'X' && ripe(ctx)) return { ...ab, crit: true };
      if (ctx.key === 'B') {
        const strike = ripe(ctx) ? { ...ab, crit: true } : ab;
        return ctx.points === 5 ? { ...strike, dmgMul: ab.dmgMul * 1.2, stun: 2 } : strike;
      }
      return ab;
    },
    land(ctx, ab) {
      if (ctx.key === 'Z' && savedFruit(ctx)) {
        if (ctx.s.fruit === 3) {
          heal(ctx, .05);
          cue(ctx, 'Sweet flesh · heal');
        } else {
          gain(ctx, 1);
          cue(ctx, 'Fresh husk · +1 Ripeness');
        }
        ctx.s.fruit = 0;
      }
      if (ctx.key !== 'X') return;
      ctx.s.splitUntil = 0;
      // Use the original spend. The landed hit has already started filling
      // the meter again and would otherwise give the wrong fruit.
      ctx.s.fruit = ctx.spent === 3 || ctx.spent === 4 ? ctx.spent : 0;
      ctx.s.fruitUntil = ctx.now + 10;
      if (ab.crit) cue(ctx, 'Just ripe!');
    },
    status(ctx) {
      if (savedFruit(ctx) && ready(ctx, 'Z')) return tip(ctx.s.fruit === 3 ? 'Eat fruit · heal 5%' : 'Replant · +1 Ripeness', 'Z', ctx.s.fruitUntil);
      if (ctx.points === 5 && ultimate(ctx.game)) return tip('Full crate · stun', 'B');
      const splitUntil = Math.max(ctx.s.splitUntil || 0, ctx.game.stackBuffs?.durian_seller_technique?.until || 0);
      return ripe(ctx) ? tip('Perfect split · critical hit', 'X', splitUntil > ctx.now ? splitUntil : null)
        : ctx.points === 5 ? tip('Block with Shell Guard to split', 'C') : tip('Tap for 3–4 Ripeness', 'Z');
    },
    priority(ctx) {
      if (savedFruit(ctx) && (ctx.s.fruit === 3 ? hurt(ctx.game) : ctx.points < 3)) return ['Z', 'B', 'X', T, 'C'];
      if (ctx.points === 5) return ['B', 'X', T, 'C', 'Z'];
      if (ctx.points >= 3) return ['X', 'C', T, 'Z', 'B'];
      return ['C', 'Z', 'X', T, 'B'];
    },
  },

  wedding_emcee: {
    prepare(ctx, ab) {
      if (ctx.key === 'X' && completesToast(ctx)) return { ...ab, aoe: 3, dmgMul: ab.dmgMul * 1.2 };
      return ab;
    },
    land(ctx) {
      const { key, s, now } = ctx;
      if (!toastKey(key) && key !== 'B') return;
      const used = toasts(ctx);
      if (key === 'B' || completesToast(ctx)) {
        if (key === 'C') heal(ctx, .09);
        // Close the sequence with a longer speed boost or a protective
        // toast instead of the heal or wide attack. B stays an instant toast.
        const mods = key === T ? { haste: 30, reduce: .12 } : { haste: 30 };
        buff(ctx, 'toast', 'Yam seng!', key === 'Z' ? 9 : 6, mods);
        cue(ctx, key === T ? 'Yam seng! · Guard' : key === 'Z' ? 'Yam seng! · 5.4s' : 'Yam seng!');
        s.toastUntil = 0;
      } else if (!used.includes(key)) {
        if (!used.length) s.toastUntil = now + 12;
        s.toasts = [...used, key];
      }
    },
    status(ctx) {
      const used = toasts(ctx);
      if (!used.length) return tip('Start a toast with Mic Check', 'Z');
      const keys = hurt(ctx.game) ? ['C', 'X', 'Z', T] : ['X', 'C', 'Z', T];
      const next = keys.find(k => !used.includes(k) && ready(ctx, k));
      if (used.length === 2 && next) {
        const ending = { C: 'extra heal', X: 'wide attack', Z: 'longer haste', [T]: 'damage reduction' };
        return tip('2/3 · finish for ' + ending[next], next, ctx.s.toastUntil);
      }
      return tip(used.length === 2 ? '2/3 · one new skill for yam seng!' : '1/3 · use a different skill', next, ctx.s.toastUntil);
    },
    priority(ctx) {
      const used = toasts(ctx);
      if (!used.length) return ['Z', 'C', T, 'X', 'B'];
      const order = hurt(ctx.game) ? ['C', T, 'X', 'Z'] : used.length === 1 && ctx.points < 5 ? [T, 'C', 'X', 'Z'] : ['X', 'Z', T, 'C'];
      return [...order.filter(key => !used.includes(key)), 'B', ...used];
    },
  },

  carpark_attendant: {
    tick({ s, now, game }) {
      const t = s.ticket;
      if (!t) return;
      if (!t.target.alive || t.target.hp <= 0) { s.ticket = null; return; }
      if (!moved(t)) return;
      if (!game.stackBuffUp('carpark_attendant_c')) t.due = now + 3;
      t.x = t.target.x;
      t.y = t.target.y;
    },
    prepare(ctx, ab) {
      if (ctx.key !== 'X' || !overdue(ctx)) return ab;
      return { ...ab, sunder: .15, stun: 1, dmgMul: ab.dmgMul * (justDue(ctx) ? 1.15 : 1) };
    },
    land(ctx, ab) {
      if (ctx.key === 'X') {
        if (ab.stun) cue(ctx, justDue(ctx) ? 'Right on time · +15%' : 'Overtime!');
        ctx.s.ticket = null;
      } else if (ctx.key === 'B') {
        if (overdue(ctx)) shorten(ctx.game, 'carpark_attendant_x', 5);
        issueTicket(ctx, true);
      } else if ((ctx.key === 'Z' || ctx.key === T) && !hasTicket(ctx)) issueTicket(ctx);
    },
    status(ctx) {
      if (!hasTicket(ctx)) return tip('Punch a ticket', 'Z');
      if (justDue(ctx)) return tip('Due now · +15% damage', 'X', ctx.s.ticket.due + 2);
      if (overdue(ctx)) return tip('Expired · collect the fine', 'X');
      return tip('Ticket due in ' + (Math.max(1, ctx.s.ticket.due - ctx.now) * .6).toFixed(1) + 's', 'C');
    },
    priority(ctx) {
      if (!hasTicket(ctx)) return [T, 'Z', 'C', 'X', 'B'];
      return overdue(ctx) ? ['X', 'B', T, 'C', 'Z'] : ['C', T, 'Z', 'B', 'X'];
    },
  },

  karung_guni: {
    activate(ctx) {
      if (ctx.key === 'C') ctx.s.firstBlock = true;
      if (ctx.key === T && ctx.s.scrap) {
        heal(ctx, ctx.s.scrap * .04);
        ctx.s.scrap = 0;
        ctx.s.stripFoe = null;
      }
    },
    guard(ctx, id) {
      if (id !== 'karung_guni_c' || !ctx.s.firstBlock) return;
      ctx.s.firstBlock = false;
      salvage(ctx);
    },
    kill: salvage,
    prepare({ key, target, now, s }, ab) {
      if (key === 'Z' && target.sunderUntil > now) return { ...ab, professionGain: 2 };
      if (key === 'B' && s.scrap) return { ...ab, hits: ab.hits + s.scrap };
      return ab;
    },
    land(ctx) {
      if (ctx.key === 'X' && ctx.spent >= 3) {
        salvage(ctx);
        // A first pass loosens a spare component. Do not let a player
        // spend two pieces and then claim a third from an already full load.
        ctx.s.stripFoe = ctx.s.scrap < 2 ? ctx.target : null;
        ctx.s.stripUntil = ctx.now + 10;
      }
      if (ctx.key === 'Z' && canStrip(ctx)) {
        ctx.s.stripFoe = null;
        salvage(ctx);
      }
      if (ctx.key === 'B') {
        ctx.s.scrap = 0;
        ctx.s.stripFoe = null;
      }
    },
    status(ctx) {
      const { s, game } = ctx;
      if (canStrip(ctx) && ready(ctx, 'Z')) return tip('Loose part · hit again for scrap', 'Z', s.stripUntil);
      if (!s.scrap) return tip('Spend 3 Bundles or block for scrap', 'X');
      const next = hurt(game) && game.skills.combatLevel() >= 25 ? T : ultimate(game) ? 'B' : 'Z';
      return tip('Scrap ' + s.scrap + '/2 · ' + (next === T ? 'repair' : next === 'B' ? 'extra swings' : 'gather Bundles'), next);
    },
    priority(ctx) {
      const { s, game, points } = ctx;
      if (hurt(game) && s.scrap) return [T, 'X', 'C', 'B', 'Z'];
      if (canStrip(ctx)) return ['Z', 'C', 'X', 'B', T];
      if (s.scrap === 2) return ['B', 'X', 'C', 'Z', T];
      return points >= 3 ? ['X', 'C', 'B', 'Z', T] : ['C', 'Z', 'X', 'B', T];
    },
  },

  event_photographer: {
    prepare(ctx, ab) {
      if (ctx.key !== 'B' || !developed(ctx)) return ab;
      // Stepping back to the framing tile earns a second compositional
      // bonus. The six-shot option always remains available from safety.
      return backAtTripod(ctx)
        ? { ...ab, hits: 6, pierce: (ab.pierce || 0) + 12 }
        : { ...ab, hits: 6 };
    },
    land({ key, s, target, now, game }, ab) {
      if (ab?.photoBonus) {
        s.subject = target;
        s.printUntil = now + 8;
        s.tripodX = ab.photoBonus.x;
        s.tripodY = ab.photoBonus.y;
      }
      if (key === 'C') shorten(game, 'event_photographer_x', 3);
      if (key === 'B') s.subject = null;
    },
    status(ctx) {
      if (developed(ctx) && ultimate(ctx.game)) {
        if (backAtTripod(ctx)) return tip('Six shots · +12% pierce', 'B', ctx.s.printUntil);
        const dx = ctx.s.tripodX - ctx.game.player.x, dy = ctx.s.tripodY - ctx.game.player.y;
        const step = (dx ? (dx < 0 ? '←' : '→') + Math.abs(dx) : '')
          + (dy ? (dy < 0 ? '↑' : '↓') + Math.abs(dy) : '');
        return tip('Six shots now · ' + step + ' for +12% pierce', 'B', ctx.s.printUntil);
      }
    },
    priority(ctx) {
      if (developed(ctx) && ultimate(ctx.game)) return ['B'];
    },
  },

  bubble_tea_barista: {
    prepare({ key, s }, ab) {
      if (key !== 'X' && key !== 'B') return ab;
      const recipe = key === 'X' ? s.order : s.lastOrder;
      if (key === 'X' && mixed(s)) {
        return { ...ab, ...recipes[recipe].effects, aoe: 2, dmgMul: ab.dmgMul * 1.1 };
      }
      return recipe ? { ...ab, ...recipes[recipe].effects } : ab;
    },
    land(ctx) {
      const { key, s } = ctx;
      if (key === 'C') s.order = 'less';
      if (key === T) s.order = 'extra';
      if (key === 'X') {
        if (mixed(s)) cue(ctx, 'Mixed order · +10%');
        s.lastOrder = s.order;
        s.order = null;
      }
    },
    status({ s, game }) {
      if (mixed(s)) return tip('Mixed order · +10% and 2 tiles', 'X');
      if (s.order) return tip(recipes[s.order].label, 'X');
      if (s.lastOrder && ultimate(game)) return tip('Repeat · ' + recipes[s.lastOrder].label, 'B');
      if (s.lastOrder && game.skills.combatLevel() >= 25) {
        return tip('Switch ice for a wider hit', s.lastOrder === 'extra' ? 'C' : T);
      }
      return tip('Select ice before Extra Pearls', hurt(game) || game.skills.combatLevel() < 25 ? 'C' : T);
    },
    priority({ s, points, game }) {
      if (s.order && points >= 3) return s.lastOrder ? ['X', 'B', 'Z', 'C', T] : ['X', 'Z', 'B', 'C', T];
      if (s.order) return ['Z', 'X', 'B', 'C', T];
      if (s.lastOrder && ultimate(game)) return ['B', 'X', 'C', T, 'Z'];
      if (s.lastOrder === 'extra') return ['C', 'Z', 'X', T, 'B'];
      if (s.lastOrder === 'less' && !hurt(game)) return [T, 'Z', 'X', 'C', 'B'];
      if (points === 5) return ['X', 'C', T, 'B', 'Z'];
      return hurt(game) ? ['C', T, 'B', 'Z', 'X'] : [T, 'C', 'B', 'Z', 'X'];
    },
  },

  karaoke_host: {
    prepare(ctx, ab) {
      if (!onBeat(ctx)) return ab;
      if (ctx.key === 'X') return { ...ab, crit: true, aoe: 2 };
      if (ctx.key === 'C') return { ...ab, stun: 2 };
      if (ctx.key === 'B') return { ...ab, crit: true, dmgMul: ab.dmgMul * 1.25 };
      return ab;
    },
    land(ctx) {
      if (ctx.key === 'Z' && !(ctx.s.songUntil > ctx.now)) ctx.s.songUntil = ctx.now + 12;
      if (ctx.key === 'B' && onBeat(ctx)) shorten(ctx.game, 'karaoke_host_x', 4);
      // One tick is 0.6s. The reply must land on the very next pulse.
      // The booth protects the beat, but mashing two buttons together still
      // doesn't earn a duet. Basic attacks between notes are harmless.
      if (duet(ctx)) {
        buff(ctx, 'duet', 'Duet', 5, { dmg: .12 });
        cue(ctx, 'Duet · +12% damage');
        ctx.s.replyAt = null;
      } else if ((ctx.key === 'X' || ctx.key === 'C') && onBeat(ctx)) {
        ctx.s.note = ctx.key;
        ctx.s.replyAt = ctx.now + 2;
      }
    },
    status(ctx) {
      if (nextBeat(ctx) && (ultimate(ctx.game) || ready(ctx, replyKey(ctx)))) {
        return tip('Duet now · +12% damage', ultimate(ctx.game) ? 'B' : replyKey(ctx), ctx.s.replyAt + 1);
      }
      if (ctx.s.replyAt === ctx.now + 1 && (ctx.s.songUntil > ctx.s.replyAt || booth(ctx.game))) return tip('Duet in 0.6s');
      if (onBeat(ctx)) return tip('On beat · hit the note!', ctx.game.abilityCd.karaoke_host_x > 0 && ultimate(ctx.game) ? 'B' : 'X',
        ctx.now + (booth(ctx.game) ? ctx.game.braceTicks : 1));
      return ctx.s.songUntil > ctx.now ? tip('Beat in 0.6s') : tip('Pick a song to set the beat', 'Z');
    },
    priority(ctx) {
      if (nextBeat(ctx)) return ['B', replyKey(ctx), ctx.s.note, T, 'Z'];
      return onBeat(ctx) ? ['X', 'B', 'C', T, 'Z'] : [T, 'Z', 'X', 'B', 'C'];
    },
  },
};
