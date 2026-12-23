import { CLASS_TECHNIQUE_SHORTCUT as T } from '../../data/keyboard.js';
import { chebyshev } from '../../core/utils.js';
import { buff, crowd, cue, gain, heal } from './helpers.js';

const hurt = ({ game }) => game.player.hp < game.maxHp() * 0.65;
const broadcast = ({ s }, n) => { s.viewers = Math.min(3, (s.viewers || 0) + n); };
const deposit = (s, n) => { s.savings = Math.min(5, (s.savings || 0) + n); };
const double = (ab, share) => ({ ...ab, hits: 2, dmgMul: ab.dmgMul * share });
const timed = (text, readyKey, until) => ({ text, readyKey, until });
const boosted = (ab, scale) => ({ ...ab, dmgMul: ab.dmgMul * scale });
const framed = ({ s, target, now }) => target && now < s.frameUntil;
const mature = ({ s, now }) => s.savings && now >= s.maturity && now < s.redeemUntil;

function openHouse({ s, now, game }) {
  s.x = game.player.x;
  s.y = game.player.y;
  s.openUntil = now + 10;
  s.buyer = null;
}
function onSite({ s, now, game }) {
  return now < s.openUntil && chebyshev(game.player.x, game.player.y, s.x, s.y) <= 1;
}
const remaining = ({ s, now }) => now < s.deadline ? s.items : 0;
const visiting = ({ s, target }) => target && chebyshev(target.x, target.y, s.x, s.y) <= 1;
const bid = ctx => onSite(ctx) && ctx.target === ctx.s.buyer && ctx.now < ctx.s.bidUntil;
const movedPitch = ({ s, now, game }) => now < s.offer && chebyshev(game.player.x, game.player.y, s.px, s.py) > 0;
const complete = ({ s, points }, cups = points) => cups + (s.eggs ? 1 : 0) >= (s.table || 3);
const signalAt = ({ distance }) => distance <= 2 ? 'Red' : 'Green';
const crossed = ctx => ctx.now < ctx.s.departure && ctx.target === ctx.s.platform && signalAt(ctx) !== ctx.s.signal;

export const tactics = {
  social_influencer: {
    prepare(ctx, ab) {
      const { s, key, target } = ctx;
      if (key === 'Z' && s.subject && target !== s.subject) return { ...ab, professionGain: 2 };
      if (framed(ctx) && key === T && target === s.subject) return { ...ab, pierce: (ab.pierce || 0) + 12 };
      if (framed(ctx) && key === 'X' && target !== s.subject) return { ...boosted(ab, 1.15), aoe: 2 };
      if (key === 'C' && s.viewers) return { ...ab, guard: s.viewers * 2 };
      if (key === 'B' && s.viewers) return { ...ab, dmgMul: ab.dmgMul * (1 + s.viewers * 0.1) };
      return ab;
    },
    land(ctx) {
      const { s, key, target, spent } = ctx;
      if (key === 'Z') {
        s.subject = target;
        s.frameUntil = ctx.now + 8;
      }
      if (framed(ctx) && (key === T || key === 'X')) {
        if (key === T ? target === s.subject : target !== s.subject) {
          broadcast(ctx, 1);
          cue(ctx, key === T ? 'Portrait!' : 'Group shot!');
        }
        s.frameUntil = ctx.now;
      }
      if (key === 'X') broadcast(ctx, 1 + (spent >= 3 ? crowd(ctx, 2) : 0));
      if (key === T) broadcast(ctx, crowd(ctx, 2) ? 1 : 2);
      if (s.viewers && (key === 'B' || key === 'C')) {
        if (key === 'B') gain(ctx, s.viewers);
        s.viewers = 0;
      }
    },
    status(ctx) {
      const { s, points } = ctx;
      if (framed(ctx) && (s.viewers || 0) < 3 && !hurt(ctx)) {
        const same = ctx.target === s.subject;
        return timed(same ? 'Portrait · Close-Up' : 'Group shot · Going Viral', same ? T : 'X', s.frameUntil);
      }
      if (s.viewers) return { text: s.viewers + '/3 viewers · Guard or go live', readyKey: hurt(ctx) ? 'C' : 'B' };
      return points >= 3 ? { text: 'Ready to go viral', readyKey: 'X' }
        : { text: 'Flash a new foe for extra Hype', readyKey: 'Z' };
    },
    priority(ctx) {
      if (framed(ctx) && (ctx.s.viewers || 0) < 3 && !hurt(ctx)) return ctx.target === ctx.s.subject ? [T, 'X', 'B'] : ['X', T, 'B'];
      if (ctx.s.viewers) return hurt(ctx) ? ['C', 'B', 'X', T, 'Z'] : ['B', 'C', T, 'X', 'Z'];
      return ctx.points >= 3 ? ['X', T, 'C', 'Z'] : ['Z', T];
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
      if (mature(ctx)) {
        s.redeemUntil = ctx.now;
        cue(ctx, 'Savings protected!');
      } else s.savings -= withdrawn;
      heal(ctx, withdrawn * 0.03);
    },
    guard({ s, now }, id) {
      if (id !== 'diversify' || s.covered) return;
      s.covered = true;
      deposit(s, 2);
      if (now < s.maturity) s.maturity = now;
    },
    prepare(ctx, ab) {
      const { s, key } = ctx;
      if (key === 'Z' && s.savings) return { ...ab, pierce: 2 * s.savings };
      return key === 'B' && s.savings ? boosted(ab, 1 + 0.09 * s.savings + (mature(ctx) ? 0.15 : 0)) : ab;
    },
    land(ctx) {
      const { s, key, spent, now } = ctx;
      if (key === 'X') {
        deposit(s, spent);
        if (spent >= 3) {
          s.maturity = now + 4;
          s.redeemUntil = now + 11;
          cue(ctx, 'Fixed deposit!');
        }
      }
      if (key === 'B') {
        if (mature(ctx)) cue(ctx, 'Dividend!');
        s.savings = 0;
        s.maturity = s.redeemUntil = now;
      }
    },
    status(ctx) {
      const { s, points } = ctx;
      if (mature(ctx)) return timed('Dividend · Free withdrawal or +15%', hurt(ctx) ? T : 'B', s.redeemUntil);
      if (ctx.now < s.maturity && s.savings) return timed('Block to mature early', 'C', s.maturity);
      const key = hurt(ctx) && s.savings ? T : s.savings >= 4 ? 'B' : points >= 4 ? 'X' : 'Z';
      return { text: (s.savings || 0) + '/5 saved · ' + (key === T ? 'Emergency Fund' : key === 'B' ? 'Cash out' : 'Stay invested'), readyKey: key };
    },
    priority(ctx) {
      if (hurt(ctx)) return [T, 'C', 'X', 'Z'];
      if (mature(ctx)) return ['B', 'Z', 'C'];
      if (ctx.now < ctx.s.maturity && ctx.s.savings) return ['C', 'Z'];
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
      if (ctx.key === 'B') return { ...(bid(ctx) ? boosted(ab, 1.16) : ab), execute: 0.3 };
      if (ctx.key === T) return { ...ab, sunder: 0.14 };
      return ab;
    },
    land(ctx) {
      const { s, now, key } = ctx;
      if (key === 'Z' && now >= (s.openUntil || 0)) openHouse(ctx);
      if (key === 'X' && ctx.spent >= 3 && onSite(ctx) && visiting(ctx)) {
        s.buyer = ctx.target;
        s.bidUntil = now + 6;
        s.openUntil = Math.max(s.openUntil, s.bidUntil);
        cue(ctx, 'Offer received!');
      }
      if (key === T && onSite(ctx)) s.openUntil += 5;
      if (key === 'B' && onSite(ctx)) s.openUntil = now;
    },
    status(ctx) {
      if (ctx.now >= (ctx.s.openUntil || 0)) return { text: 'Open a viewing here', readyKey: 'Z' };
      if (!onSite(ctx)) return timed('Move the viewing here', 'C', ctx.s.openUntil);
      if (bid(ctx)) return timed('Close this offer · +16%', 'B', ctx.s.bidUntil);
      const close = ctx.target && ctx.target.hp < ctx.target.maxHp * 0.35;
      if (!close && ctx.points >= 3 && visiting(ctx)) return timed('Buyer on site · Invite bids', 'X', ctx.s.openUntil);
      return timed(close ? 'On site · Close the deal' : 'On site · Fill Urgency for a crowd', close ? 'B' : ctx.points === 5 ? 'X' : 'Z', ctx.s.openUntil);
    },
    priority(ctx) {
      if (bid(ctx)) return ['B', T, 'Z'];
      if (onSite(ctx) && ctx.target?.hp < ctx.target?.maxHp * 0.35) return ['B', 'X', T, 'Z'];
      if (ctx.points >= 3 && onSite(ctx) && visiting(ctx)) return ['X', T, 'Z'];
      if (ctx.points >= 5) return ['X', 'B', T, 'C', 'Z'];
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
      const n = remaining(ctx);
      if (ctx.key === T && n === 2) return { ...boosted(ab, 1.18), aoe: 2 };
      if (ctx.key === 'Z' && n === 1 && ctx.s.delegated) return { ...boosted(ab, 1.2), pierce: (ab.pierce || 0) + 10 };
      return ctx.key === 'B' && n ? boosted(ab, 1 + 0.12 * n) : ab;
    },
    land(ctx) {
      const { s, game, key, spent, now } = ctx;
      if (key === 'X' && spent >= 3) {
        s.items = 3;
        s.deadline = now + 7;
        s.delegated = false;
        return;
      }
      if (!remaining(ctx) || !key) return;
      if (key === T) s.delegated = true;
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
      if (n) {
        const action = hurt(ctx) ? 'C' : n === 2 ? T : 'Z';
        const plan = hurt(ctx) ? 'Leave to heal' : n === 2 ? 'Forward for splash' : n === 1 && ctx.s.delegated ? 'Finish for pierce' : n + ' tasks left';
        return timed(plan, action, ctx.s.deadline);
      }
      return { text: '3+ Agenda to book a meeting', readyKey: ctx.points >= 3 ? 'X' : 'Z' };
    },
    priority(ctx) {
      if (!remaining(ctx)) return ctx.points >= 3 ? ['X', 'Z'] : ['Z'];
      if (hurt(ctx)) return ['C', 'B', T, 'Z'];
      if (remaining(ctx) === 2) return [T, 'B', 'Z'];
      if (remaining(ctx) === 1) return ['Z', 'B', T];
      if (ctx.s.deadline - ctx.now <= 2) return ['B', T, 'Z'];
      return crowd(ctx, 2) ? ['Z', T, 'B'] : ['B', T, 'Z'];
    },
  },

  startup_founder: {
    prepare({ key, points, s, now }, ab) {
      if (key === 'Z') return { ...ab, slowTicks: points === 5 ? 3 : 0, aoe: now < s.offer ? 1 : 0 };
      if (key === 'C' && points <= 1) return { ...ab, professionGain: 3 };
      if (key === 'B' && now < s.offer) return { ...ab, dmgMul: ab.dmgMul * (points <= 1 ? 1.4 : 1.2) };
      if (key === T && now < s.launch) return { ...ab, hits: 3, dmgMul: ab.dmgMul * 0.55, aoe: 1 };
      if (key === T && points >= 4) return double(ab, 0.65);
      return ab;
    },
    land(ctx) {
      const { s, key, now, spent } = ctx;
      if (key === 'X' && spent === 5) {
        s.offer = now + 6;
        s.px = ctx.game.player.x;
        s.py = ctx.game.player.y;
        cue(ctx, 'Investors ready!');
      }
      if (key === 'C' && movedPitch(ctx)) {
        s.offer = now;
        s.launch = now + 7;
        cue(ctx, 'New market!');
      }
      if (key === T) s.launch = now;
      if (key === 'B') {
        s.offer = now;
        gain(ctx, 5);
      }
    },
    status(ctx) {
      const { s, now, points } = ctx;
      if (now < s.launch) return timed('Triple launch', T, s.launch);
      if (movedPitch(ctx)) return timed('Pivot for splash or take Series A', 'C', s.offer);
      if (now < s.offer) return timed('Series A · ' + (points <= 1 ? '+40%' : '+20%'), 'B', s.offer);
      if (points <= 1) return { text: 'Low Runway · Pivot', readyKey: 'C' };
      return points < 5 ? { text: 'Build to 5 for investors', readyKey: 'Z' } : { text: 'Pitch to investors', readyKey: 'X' };
    },
    priority(ctx) {
      const { s, now, points } = ctx;
      if (now < s.launch) return [T, 'X', 'B'];
      if (movedPitch(ctx) && crowd(ctx, 1)) return ['C', 'B', 'Z'];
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
      ctx.s.spotter = ctx.now + 5;
      cue(ctx, 'Counter set!');
      gain(ctx, 2);
    },
    prepare({ key, s, now }, ab) {
      if (key === 'X' && now < s.spotter) return { ...ab, burn: (ab.burn || 0) + 0.025 };
      if (now >= (s.rest || 0)) return ab;
      if (key === 'Z') return { ...ab, crit: true, professionGain: 2 };
      if (key === 'B') return { ...double(ab, 0.65), crit: true };
      return ab;
    },
    land(ctx) {
      const { key, s, now, spent } = ctx;
      if (key === 'X') {
        if (spent === 5 || spent >= 3 && now < s.spotter) {
          s.rest = now + 8;
          cue(ctx, 'Set complete!');
        }
        s.spotter = now;
      }
      if (key === 'Z' || key === 'B') s.rest = now;
    },
    status(ctx) {
      if (ctx.now < ctx.s.rest) return timed('Rest · Shake, critical lift or double kick', hurt(ctx) ? 'C' : 'Z', ctx.s.rest);
      if (ctx.now < ctx.s.spotter) return timed('3 Reps for rest', ctx.points >= 3 ? 'X' : 'Z', ctx.s.spotter);
      return { text: 'Finish 5 Reps to rest', readyKey: ctx.points === 5 ? 'X' : 'Z' };
    },
    priority(ctx) {
      if (ctx.now < ctx.s.rest) return hurt(ctx) ? ['C', 'B', 'Z'] : ['B', 'Z'];
      if (ctx.now < ctx.s.spotter && ctx.points >= 3) return ['X', 'Z'];
      if (ctx.points === 5) return ['X', 'Z'];
      if (ctx.target?.target === ctx.game.player && ctx.points < 4) return [T, 'Z'];
      return hurt(ctx) ? ['C', 'Z'] : ['Z'];
    },
  },

  kopitiam_barista: {
    activate({ s, key }) {
      if (key === 'C') s.eggs = true;
    },
    prepare(ctx, ab) {
      if (ctx.now < ctx.s.refill) {
        if (ctx.key === 'Z') return { ...ab, professionGain: 3 };
        if (ctx.key === 'B') return boosted(ab, 1.12);
      }
      if (ctx.key === T && ctx.s.table === 5) return { ...ab, professionGain: 2 };
      if (ctx.key === 'X' && complete(ctx)) return { ...ab, dmgMul: ab.dmgMul * 1.2, aoe: 2 };
      return ab;
    },
    land(ctx) {
      const { s, key, spent, now } = ctx;
      if (key === 'Z' || key === 'B') s.refill = now;
      if (key === 'X') {
        if (complete(ctx, spent)) {
          const extra = spent + (s.eggs ? 1 : 0) - (s.table || 3);
          if (!extra) s.refill = now + 8;
          else heal(ctx, 0.02 * extra);
          s.table = s.table === 5 ? 3 : 5;
          s.served = Math.min(2, (s.served || 0) + 1);
          cue(ctx, extra ? 'Spare cups!' : 'Perfect order!');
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
      if (ctx.now < s.refill) return timed('Refill or +12% Rush', s.served === 2 ? 'B' : 'Z', s.refill);
      const text = 'Table of ' + (s.table || 3) + ' · ' + points + ' kopi' + (s.eggs ? ' + eggs' : '') + ' · ' + (s.served || 0) + '/2 served';
      return { text, readyKey: complete(ctx) ? 'X' : s.served === 2 ? 'B' : 'Z' };
    },
    priority(ctx) {
      if (ctx.now < ctx.s.refill) return ctx.s.served === 2 ? ['B', 'Z', 'X'] : ['Z', 'B', 'X'];
      if (complete(ctx)) return ctx.s.served === 2 ? ['B', 'X', 'Z'] : ['X', 'Z'];
      return ctx.s.table === 5 ? [T, 'C', 'Z'] : ['C', 'Z'];
    },
  },

  mrt_controller: {
    activate({ s, key }) {
      if (key === 'C') s.signal = 'Green';
      if (key === T) s.signal = 'Red';
      if (key === 'C' || key === T) s.platform = null;
    },
    prepare(ctx, ab) {
      const { s, key } = ctx;
      if (!s.signal) return ab;
      if (key === 'Z' && signalAt(ctx) !== s.signal) return { ...ab, professionGain: 2 };
      // Lock in the original signal. Either fighter can cross the line.
      if ((key === 'X' || key === 'B') && crossed(ctx)) {
        ab = s.signal === 'Red' ? boosted(ab, 1.15) : { ...ab, guard: 3 };
      }
      if (key === 'X') return s.signal === 'Green' ? double(ab, 0.6) : { ...ab, stun: 2 };
      if (key === 'B') return s.signal === 'Green' ? { ...ab, hits: 5 } : { ...ab, guard: 5 };
      return ab;
    },
    land(ctx) {
      const { key, s } = ctx;
      if (key === 'Z') {
        s.signal = signalAt(ctx);
        s.platform = ctx.target;
        s.departure = ctx.now + 8;
      }
      if (key === 'X' || key === 'B') {
        if (crossed(ctx)) cue(ctx, s.signal === 'Red' ? 'Express!' : 'Safety barrier!');
        s.signal = s.platform = null;
      }
    },
    status(ctx) {
      const { signal } = ctx.s;
      if (!signal) return { text: 'Set ' + signalAt(ctx).toLowerCase() + ' signal', readyKey: 'Z' };
      if (ctx.target === ctx.s.platform && ctx.now < ctx.s.departure) {
        const text = crossed(ctx) ? signal === 'Red' ? 'Express · +15%' : 'Safety barrier'
          : signal === 'Red' ? 'Back up beyond 2 tiles' : 'Within 2 tiles for guard';
        return timed(text, ctx.points >= 3 ? 'X' : 'B', ctx.s.departure);
      }
      return { text: signal === 'Green' ? 'Green · Double shot or fifth train' : 'Red · Stun or guard', readyKey: ctx.points >= 3 ? 'X' : 'B' };
    },
    priority({ s, points, distance, target, game }) {
      if (!s.signal) return distance <= 2 || target?.target === game.player ? ['Z', 'C'] : ['C', 'Z'];
      return points >= 3 ? ['X', 'B', 'Z'] : ['B', 'Z'];
    },
  },
};
