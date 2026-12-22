import { CLASS_TECHNIQUE_SHORTCUT as T } from '../../data/keyboard.js';
import { buff, cue, heal } from './helpers.js';

const tip = (text, readyKey) => ({ text, readyKey });
const hurt = (game) => game.player.hp < game.maxHp() * .75;
const ultimate = (game) => game.skills.combatLevel() >= 45 && !(game.abilityCd[game.jobClass + '_b'] > 0);
const developed = ({ s, target, now }) => s.subject === target && s.printUntil > now;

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

const ripe = ({ points, s, now, game }) => points === 3 || points === 4
  || s.splitUntil > now || game.stackBuffUp('durian_seller_technique');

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

function salvage(ctx) {
  const { s } = ctx;
  if (s.scrap === 2) return;
  s.scrap = (s.scrap || 0) + 1;
  cue(ctx, 'Scrap ' + s.scrap + '/2');
}

const recipes = {
  less: { label: 'Less ice · heal', effects: { lifesteal: .24 } },
  extra: { label: 'Extra ice · guard', effects: { guard: 4, stun: 1 } },
};
const booth = game => game.braceTicks > 0 && game.braceAbility === 'karaoke_host_technique';
const onBeat = ({ game, s, now }) => booth(game) || (s.songUntil > now && (s.songUntil - now) % 2 === 0);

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
      return ctx.key === 'B' && onLine(ctx) ? { ...ab, hits: 3 } : ab;
    },
    land(ctx, ab) {
      if (ctx.key === 'B' && ab.hits === 3) cue(ctx, 'Queue jumper!');
    },
    status(ctx) {
      if (onLine(ctx) && ultimate(ctx.game)) return tip('On the line · three sweeps', 'B');
    },
    priority(ctx) {
      if (onLine(ctx) && ultimate(ctx.game)) return ['B'];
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
      if (ctx.key !== 'X') return;
      ctx.s.splitUntil = 0;
      if (ab.crit) cue(ctx, 'Just ripe!');
    },
    status(ctx) {
      if (ctx.points === 5 && ultimate(ctx.game)) return tip('Full crate · stun', 'B');
      return ripe(ctx) ? tip('Perfect split · critical hit', 'X')
        : ctx.points === 5 ? tip('Block with Shell Guard to split', 'C') : tip('Tap for 3–4 Ripeness', 'Z');
    },
    priority(ctx) {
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
        buff(ctx, 'toast', 'Yam seng!', 6, { haste: 30 });
        cue(ctx, 'Yam seng!');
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
      const next = keys.find(k => !used.includes(k) && !(ctx.game.abilityCd['wedding_emcee_' + (k === T ? 'technique' : k.toLowerCase())] > 0));
      return tip(used.length === 2 ? '2/3 · one new skill for yam seng!' : '1/3 · use a different skill', next);
    },
    priority(ctx) {
      const used = toasts(ctx);
      if (!used.length) return ['Z', 'C', T, 'X', 'B'];
      const order = hurt(ctx.game) ? ['C', 'X', T, 'Z'] : used.length === 1 && ctx.points < 5 ? [T, 'C', 'X', 'Z'] : ['X', 'C', T, 'Z'];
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
      return ctx.key === 'X' && overdue(ctx) ? { ...ab, sunder: .15, stun: 1 } : ab;
    },
    land(ctx, ab) {
      if (ctx.key === 'X') {
        if (ab.stun) cue(ctx, 'Overtime!');
        ctx.s.ticket = null;
      } else if (ctx.key === 'B') {
        if (overdue(ctx)) shorten(ctx.game, 'carpark_attendant_x', 5);
        issueTicket(ctx, true);
      } else if ((ctx.key === 'Z' || ctx.key === T) && !hasTicket(ctx)) issueTicket(ctx);
    },
    status(ctx) {
      if (!hasTicket(ctx)) return tip('Punch a ticket', 'Z');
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
      if (ctx.key === 'X' && ctx.spent >= 3) salvage(ctx);
      if (ctx.key === 'B') ctx.s.scrap = 0;
    },
    status({ s, game }) {
      if (!s.scrap) return tip('Spend 3 Bundles or block for scrap', 'X');
      const next = hurt(game) && game.skills.combatLevel() >= 25 ? T : ultimate(game) ? 'B' : 'Z';
      return tip('Scrap ' + s.scrap + '/2 · ' + (next === T ? 'repair' : next === 'B' ? 'extra swings' : 'gather Bundles'), next);
    },
    priority({ s, game, points }) {
      if (hurt(game) && s.scrap) return [T, 'X', 'C', 'B', 'Z'];
      if (s.scrap === 2) return ['B', 'X', 'C', 'Z', T];
      return points >= 3 ? ['X', 'C', 'B', 'Z', T] : ['C', 'Z', 'X', 'B', T];
    },
  },

  event_photographer: {
    prepare(ctx, ab) {
      return ctx.key === 'B' && developed(ctx) ? { ...ab, hits: 6 } : ab;
    },
    land({ key, s, target, now, game }, ab) {
      if (ab?.photoBonus) {
        s.subject = target;
        s.printUntil = now + 8;
      }
      if (key === 'C') shorten(game, 'event_photographer_x', 3);
      if (key === 'B') s.subject = null;
    },
    status(ctx) {
      if (developed(ctx) && ultimate(ctx.game)) return tip('New angle · six shots', 'B');
    },
    priority(ctx) {
      if (developed(ctx) && ultimate(ctx.game)) return ['B'];
    },
  },

  bubble_tea_barista: {
    prepare({ key, s }, ab) {
      if (key !== 'X' && key !== 'B') return ab;
      const recipe = key === 'X' ? s.order : s.lastOrder;
      return recipe ? { ...ab, ...recipes[recipe].effects } : ab;
    },
    land({ key, s }) {
      if (key === 'C') s.order = 'less';
      if (key === T) s.order = 'extra';
      if (key === 'X') {
        s.lastOrder = s.order;
        s.order = null;
      }
    },
    status({ s, game }) {
      if (s.order) return tip(recipes[s.order].label, 'X');
      if (s.lastOrder && ultimate(game)) return tip('Repeat · ' + recipes[s.lastOrder].label, 'B');
      return tip('Select ice before Extra Pearls', hurt(game) || game.skills.combatLevel() < 25 ? 'C' : T);
    },
    priority({ s, points, game }) {
      if (s.order && points >= 3) return s.lastOrder ? ['X', 'B', 'Z', 'C', T] : ['X', 'Z', 'B', 'C', T];
      if (s.order) return ['Z', 'X', 'B', 'C', T];
      if (s.lastOrder && ultimate(game)) return ['B', 'X', 'C', T, 'Z'];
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
    },
    status(ctx) {
      if (onBeat(ctx)) return tip('On beat · hit the note!', ctx.game.abilityCd.karaoke_host_x > 0 && ultimate(ctx.game) ? 'B' : 'X');
      return ctx.s.songUntil > ctx.now ? tip('Beat in 0.6s') : tip('Pick a song to set the beat', 'Z');
    },
    priority(ctx) {
      return onBeat(ctx) ? ['X', 'B', 'C', T, 'Z'] : [T, 'Z', 'X', 'B', 'C'];
    },
  },
};
