import { CLASS_TECHNIQUE_SHORTCUT as T } from '../../data/keyboard.js';
import { chebyshev } from '../../core/utils.js';
import { buff, crowd, cue, gain, heal } from './helpers.js';

const hurt = ({ game }) => game.player.hp < game.maxHp() * 0.65;
const broadcast = ({ s }, n) => { s.viewers = Math.min(3, (s.viewers || 0) + n); };
const deposit = (s, n) => { s.savings = Math.min(5, (s.savings || 0) + n); };
const double = (ab, share) => ({ ...ab, hits: 2, dmgMul: ab.dmgMul * share });

function openHouse({ s, now, game }) {
  s.x = game.player.x;
  s.y = game.player.y;
  s.openUntil = now + 10;
}
function onSite({ s, now, game }) {
  return now < s.openUntil && chebyshev(game.player.x, game.player.y, s.x, s.y) <= 1;
}
const remaining = ({ s, now }) => now < s.deadline ? s.items : 0;
const complete = ({ s, points }, cups = points) => cups + (s.eggs ? 1 : 0) >= (s.table || 3);
const signalAt = ({ distance }) => distance <= 2 ? 'Red' : 'Green';

export const tactics = {
  social_influencer: {
    prepare({ s, key, target }, ab) {
      if (key === 'Z' && s.subject && target !== s.subject) return { ...ab, professionGain: 2 };
      if (key === 'C' && s.viewers) return { ...ab, guard: s.viewers * 2 };
      if (key === 'B' && s.viewers) return { ...ab, dmgMul: ab.dmgMul * (1 + s.viewers * 0.1) };
      return ab;
    },
    land(ctx) {
      const { s, key, target, spent } = ctx;
      if (key === 'Z') s.subject = target;
      if (key === 'X') broadcast(ctx, 1 + (spent >= 3 ? crowd(ctx, 2) : 0));
      if (key === T) broadcast(ctx, crowd(ctx, 2) ? 1 : 2);
      if (s.viewers && (key === 'B' || key === 'C')) {
        if (key === 'B') gain(ctx, s.viewers);
        s.viewers = 0;
      }
    },
    status(ctx) {
      const { s, points } = ctx;
      if (s.viewers) return { text: s.viewers + '/3 viewers · Guard or go live', readyKey: hurt(ctx) ? 'C' : 'B' };
      return points >= 3 ? { text: 'Ready to go viral', readyKey: 'X' }
        : { text: 'Flash a new foe for extra Hype', readyKey: 'Z' };
    },
    priority(ctx) {
      if (ctx.s.viewers) return hurt(ctx) ? ['C', 'B', 'X', T, 'Z'] : ['B', 'C', T, 'X', 'Z'];
      return ctx.points >= 3 ? ['X', T, 'C', 'Z'] : [T, 'Z'];
    },
  },

  financial_advisor: {
    activate(ctx, ab) {
      const { game, s, key } = ctx;
      if (key === 'C') s.covered = false;
      // The base heal resolves just after this hook. Withdraw only enough
      // to cover the shortfall so minor scratches don't empty the account.
      if (key !== T || !s.savings) return;
      const max = game.maxHp();
      const shortfall = max - game.player.hp - Math.max(1, Math.round(max * ab.healFrac));
      if (shortfall <= 0) return;
      const withdrawn = Math.min(s.savings, 3, Math.ceil(shortfall / (max * 0.03)));
      s.savings -= withdrawn;
      heal(ctx, withdrawn * 0.03);
    },
    guard({ s }, id) {
      if (id !== 'diversify' || s.covered) return;
      s.covered = true;
      deposit(s, 2);
    },
    prepare({ s, key }, ab) {
      if (key === 'Z' && s.savings) return { ...ab, pierce: 2 * s.savings };
      return key === 'B' && s.savings ? { ...ab, dmgMul: ab.dmgMul * (1 + 0.09 * s.savings) } : ab;
    },
    land({ s, key, spent }) {
      if (key === 'X') deposit(s, spent);
      if (key === 'B') s.savings = 0;
    },
    status(ctx) {
      const { s, points } = ctx;
      const key = hurt(ctx) && s.savings ? T : s.savings >= 4 ? 'B' : points >= 4 ? 'X' : 'Z';
      return { text: (s.savings || 0) + '/5 saved · ' + (key === T ? 'Emergency Fund' : key === 'B' ? 'Cash out' : 'Stay invested'), readyKey: key };
    },
    priority(ctx) {
      if (hurt(ctx)) return [T, 'C', 'X', 'Z'];
      if (ctx.s.savings >= 4) return ctx.points >= 4 ? ['B', 'X', 'C', 'Z'] : ['B', 'C', 'Z'];
      return ctx.points >= 4 ? ['X', 'C', 'Z'] : ['C', 'Z'];
    },
  },

  property_agent: {
    activate(ctx) {
      if (ctx.key === 'C') openHouse(ctx);
    },
    prepare(ctx, ab) {
      if (!onSite(ctx)) return ab;
      if (ctx.key === 'Z') return { ...ab, professionGain: 2 };
      if (ctx.key === 'X') return { ...ab, stun: 1 };
      if (ctx.key === 'B') return { ...ab, execute: 0.3 };
      if (ctx.key === T) return { ...ab, sunder: 0.14 };
      return ab;
    },
    land(ctx) {
      const { s, now, key } = ctx;
      if (key === 'Z' && now >= (s.openUntil || 0)) openHouse(ctx);
      if (key === T && onSite(ctx)) s.openUntil += 5;
      if (key === 'B' && onSite(ctx)) s.openUntil = now;
    },
    status(ctx) {
      if (ctx.now >= (ctx.s.openUntil || 0)) return { text: 'Open a viewing here', readyKey: 'Z' };
      if (!onSite(ctx)) return { text: 'Move the viewing here', readyKey: 'C' };
      const close = ctx.target && ctx.target.hp < ctx.target.maxHp * 0.35;
      return { text: close ? 'On site · Close the deal' : 'On site · Fill Urgency for a crowd', readyKey: close ? 'B' : ctx.points === 5 ? 'X' : 'Z' };
    },
    priority(ctx) {
      if (ctx.points >= 5) return onSite(ctx) && ctx.target.hp < ctx.target.maxHp * 0.35 ? ['B', 'X', T, 'Z'] : ['X', 'B', T, 'C', 'Z'];
      return onSite(ctx) ? [T, 'Z'] : ['C', 'Z'];
    },
  },

  middle_manager: {
    activate(ctx) {
      if (ctx.key !== 'C' || !remaining(ctx)) return;
      heal(ctx, 0.04 * remaining(ctx));
      ctx.s.items = 0;
    },
    prepare(ctx, ab) {
      return ctx.key === 'B' && remaining(ctx) ? { ...ab, dmgMul: ab.dmgMul * (1 + 0.12 * remaining(ctx)) } : ab;
    },
    land(ctx) {
      const { s, game, key, spent, now } = ctx;
      if (key === 'X' && spent >= 3) {
        s.items = 3;
        s.deadline = now + 7;
        return;
      }
      if (!remaining(ctx) || !key) return;
      const done = key === 'Z' ? 1 : key === T ? 2 : key === 'B' ? 3 : 0;
      s.items = Math.max(0, s.items - done);
      if (!s.items) {
        game.abilityCd.synergy = Math.max(0, (game.abilityCd.synergy || 0) - 4);
        game.bus.emit('ability');
        cue(ctx, 'Meeting adjourned!');
      }
    },
    status(ctx) {
      const n = remaining(ctx);
      if (n) return { text: 'Meeting · ' + n + ' left · ' + ((ctx.s.deadline - ctx.now) * 0.6).toFixed(1) + 's', readyKey: hurt(ctx) ? 'C' : 'Z' };
      return { text: '3+ Agenda to book a meeting', readyKey: ctx.points >= 3 ? 'X' : 'Z' };
    },
    priority(ctx) {
      if (!remaining(ctx)) return ctx.points >= 3 ? ['X', 'Z'] : ['Z'];
      return hurt(ctx) ? ['C', 'B', T, 'Z'] : ['B', T, 'Z'];
    },
  },

  startup_founder: {
    prepare({ key, points, s, now }, ab) {
      if (key === 'Z') return { ...ab, slowTicks: points === 5 ? 3 : 0, aoe: now < s.offer ? 1 : 0 };
      if (key === 'C' && points <= 1) return { ...ab, professionGain: 3 };
      if (key === 'B' && now < s.offer) return { ...ab, dmgMul: ab.dmgMul * (points <= 1 ? 1.4 : 1.2) };
      if (key === T && points >= 4) return double(ab, 0.65);
      return ab;
    },
    land(ctx) {
      const { s, key, now, spent } = ctx;
      if (key === 'X' && spent === 5) {
        s.offer = now + 6;
        cue(ctx, 'Investors ready!');
      }
      if (key === 'B') {
        s.offer = now;
        gain(ctx, 5);
      }
    },
    status({ s, now, points }) {
      if (now < s.offer) return { text: 'Series A · ' + (points <= 1 ? '+40%' : '+20%'), readyKey: 'B' };
      if (points <= 1) return { text: 'Low Runway · Pivot', readyKey: 'C' };
      return points < 5 ? { text: 'Build to 5 for investors', readyKey: 'Z' } : { text: 'Pitch to investors', readyKey: 'X' };
    },
    priority({ s, now, points }) {
      if (now < s.offer) return points <= 1 ? ['B', 'C', 'Z'] : ['B', T, 'Z'];
      if (points === 5) return ['X', T, 'Z'];
      if (points <= 1) return ['C', 'Z'];
      return points === 4 ? [T, 'Z'] : ['Z'];
    },
  },

  personal_trainer: {
    activate(ctx) {
      const { s, key, now } = ctx;
      if (key === T) s.braced = false;
      if (key === 'C' && now < s.rest) {
        s.rest = now;
        heal(ctx, 0.08);
      }
    },
    guard(ctx, id) {
      if (id !== 'personal_trainer_technique' || ctx.s.braced) return;
      ctx.s.braced = true;
      gain(ctx, 2);
    },
    prepare({ key, s, now }, ab) {
      if (now >= (s.rest || 0)) return ab;
      if (key === 'Z') return { ...ab, crit: true, professionGain: 2 };
      if (key === 'B') return { ...double(ab, 0.65), crit: true };
      return ab;
    },
    land(ctx) {
      const { key, s, now, spent } = ctx;
      if (key === 'X' && spent === 5) {
        s.rest = now + 8;
        cue(ctx, 'Set complete!');
      }
      if (key === 'Z' || key === 'B') s.rest = now;
    },
    status(ctx) {
      if (ctx.now < ctx.s.rest) return { text: 'Rest · Shake, critical lift or double kick', readyKey: hurt(ctx) ? 'C' : 'Z' };
      return { text: 'Finish 5 Reps to rest', readyKey: ctx.points === 5 ? 'X' : 'Z' };
    },
    priority(ctx) {
      if (ctx.now < ctx.s.rest) return hurt(ctx) ? ['C', 'B', 'Z'] : ['B', 'Z'];
      if (ctx.points === 5) return ['X', 'Z'];
      return hurt(ctx) ? ['C', 'Z'] : ['Z'];
    },
  },

  kopitiam_barista: {
    activate({ s, key }) {
      if (key === 'C') s.eggs = true;
    },
    prepare(ctx, ab) {
      if (ctx.key === T && ctx.s.table === 5) return { ...ab, professionGain: 2 };
      if (ctx.key === 'X' && complete(ctx)) return { ...ab, dmgMul: ab.dmgMul * 1.2, aoe: 2 };
      return ab;
    },
    land(ctx) {
      const { s, key, spent } = ctx;
      if (key === 'X') {
        if (complete(ctx, spent)) {
          s.table = s.table === 5 ? 3 : 5;
          s.served = Math.min(2, (s.served || 0) + 1);
          cue(ctx, 'Table served!');
        }
        s.eggs = false;
      }
      if (key === 'B' && s.served) {
        buff(ctx, 'rush', 'Morning Rush', s.served * 5, { haste: 30 });
        s.served = 0;
      }
    },
    status(ctx) {
      const { s, points } = ctx;
      const text = 'Table of ' + (s.table || 3) + ' · ' + points + ' kopi' + (s.eggs ? ' + eggs' : '') + ' · ' + (s.served || 0) + '/2 served';
      return { text, readyKey: complete(ctx) ? 'X' : s.served === 2 ? 'B' : 'Z' };
    },
    priority(ctx) {
      if (complete(ctx)) return ctx.s.served === 2 ? ['B', 'X', 'Z'] : ['X', 'Z'];
      return ctx.s.table === 5 ? [T, 'C', 'Z'] : ['C', 'Z'];
    },
  },

  mrt_controller: {
    activate({ s, key }) {
      if (key === 'C') s.signal = 'Green';
      if (key === T) s.signal = 'Red';
    },
    prepare(ctx, ab) {
      const { s, key } = ctx;
      if (!s.signal) return ab;
      if (key === 'Z' && signalAt(ctx) !== s.signal) return { ...ab, professionGain: 2 };
      if (key === 'X') return s.signal === 'Green' ? double(ab, 0.6) : { ...ab, stun: 2 };
      if (key === 'B') return s.signal === 'Green' ? { ...ab, hits: 5 } : { ...ab, guard: 5 };
      return ab;
    },
    land(ctx) {
      if (ctx.key === 'Z') ctx.s.signal = signalAt(ctx);
      if (ctx.key === 'X' || ctx.key === 'B') ctx.s.signal = null;
    },
    status(ctx) {
      const { signal } = ctx.s;
      if (!signal) return { text: 'Set ' + signalAt(ctx).toLowerCase() + ' signal', readyKey: 'Z' };
      return { text: signal === 'Green' ? 'Green · Double shot or fifth train' : 'Red · Stun or guard', readyKey: ctx.points >= 3 ? 'X' : 'B' };
    },
    priority({ s, points, distance }) {
      if (!s.signal) return distance <= 2 ? ['Z'] : ['C', 'Z'];
      return points >= 3 ? ['X', 'B', 'Z'] : ['B', 'Z'];
    },
  },
};
