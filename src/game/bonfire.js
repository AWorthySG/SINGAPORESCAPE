// Bonfires (the owner's ask): lighting a fire burns every log of that kind in
// one go, onto one fire; more logs on a fire make it bigger and longer-lasting;
// and standing near a fire warms you, more strongly and from further away the
// bigger it is.
//
// Kept out of game.js and skilling.js: resolveFiremake calls burnAll, the tick
// calls tickWarmth, and outsideBonuses adds warmthBonus to your stats.

import { fireSpecialtyRate } from './lifespecialties.js';
import { getItem } from '../data/items.js';
import { FIRE_LIFETIME_TICKS, TICK_MS } from '../config.js';
import { randInt } from '../core/utils.js';
import { afterFireLit } from './skillunlocks.js';

import { FIRE_XP, ROARING_FIRE_CHANCE, bonusRecipeXp } from './skilling.js';
export const FIRE_LIFE_PER_LOG = 20;            // ticks each log after the first adds (12s)
export const FIRE_MAX_LIFE = 3000;              // ticks at most (30 minutes)

/** How many logs a fire holds (a plain fire is one). */
export const fireLogs = (o) => Math.max(1, o?.logs || 1);
/** Its size step: 1 log 0, 2-3 logs 1, 4-7 logs 2, ... (doubling each step). */
export const fireStep = (o) => Math.floor(Math.log2(fireLogs(o)));
/** The warmth a fire gives: +3% damage, and +3% more per doubling of its logs, at most +30%. */
export const warmthPct = (o) => Math.min(30, 3 * (1 + fireStep(o)));
/** How far it reaches (tiles): 3, and one more per doubling, at most 10. */
export const warmthRadius = (o) => Math.min(10, 3 + fireStep(o));
/** How much bigger it is drawn: 1x, up to 2.5x for a great bonfire. */
export const fireScale = (o) => Math.min(2.5, 1 + fireStep(o) * 0.15);

/** Add `n` logs to a fire: bigger, and burning longer. */
export function feedFire(fire, n) {
  if (!fire || n <= 0) return;
  fire.logs = fireLogs(fire) + n;
  // A fire that never burns out (your home's hearth, home.js) stays that way:
  // capping it here used to leave the hearth half an hour to live.
  if (fire.lifetime === Infinity) return;
  fire.lifetime = Math.min(FIRE_MAX_LIFE, (fire.lifetime || FIRE_LIFETIME_TICKS) + n * FIRE_LIFE_PER_LOG);
}

/**
 * Burn up to `limit` logs (all, by default) of the kinds in `kinds` (the one
 * picked, or all you can burn, best first) on the tile the player stands on: a
 * new fire, or the one already there. You choose how many (ui.askFireLogs).
 * XP, ash and the odd coin are counted for each log, as when they burned one
 * by one. Returns how many logs burned.
 */
export function burnAll(game, kinds, limit = Infinity) {
  const p = game.player, lvl = game.skills.level('firemaking');
  let here = game.world.objectAt(p.x, p.y);
  if (here && here.def.type !== 'fire') return 0;
  let burned = 0, xp = 0, roars = 0, coins = 0;
  const ash = new Map();
  const held = game.inventory.hold?.();
  try {
    for (const id of kinds) {
      const def = getItem(id);
      if (lvl < (def.firemaking || 1)) continue;
      const n = Math.min(game.inventory.count(id), limit - burned);
      if (n <= 0) continue;
      game.inventory.remove(id, n);
      const tending = !!here;
      if (!here) { here = game.world.lightFire(p.x, p.y); if (!here) break; feedFire(here, n - 1); }
      else feedFire(here, n);
      afterFireLit(game, here, id);   // Firemaking unlocks (skillunlocks.js): longer burns, a log saved
      const base = Math.round((def.fmXp || 40) * FIRE_XP);
      const lightingRate = fireSpecialtyRate(game, id, tending);
      const tendingRate = fireSpecialtyRate(game, id, true);
      for (let i = 0; i < n; i++) {
        if (i % 4096 === 0) game.checkAwayBudget?.();
        const rate = i === 0 ? lightingRate : tendingRate;
        // A fire occasionally roars up for bonus XP; rarely, something glints in the embers.
        if (Math.random() < ROARING_FIRE_CHANCE) { xp += bonusRecipeXp(base) * rate; roars++; } else xp += base * rate;
        if (Math.random() < 0.012) coins += randInt(15, 90);
      }
      if (def.ash) ash.set(def.ash, (ash.get(def.ash) || 0) + n);   // the endgame logs leave an ash
      burned += n;
    }
    for (const [id, n] of ash) {
      const room = Math.min(n, game.inventory.canAdd(id, n));
      if (room > 0) game.inventory.add(id, room);
      if (n > room) game.world.addGroundItem(id, n - room, p.x, p.y);
    }
    if (coins) game.inventory.add('coins', coins);
  } finally { if (held) game.inventory.release(); }
  if (!burned) return 0;
  game.skills.addXp('firemaking', xp, 'resource');
  game.bus.emit('sfx', 'make:firemaking');
  const size = fireLogs(here);
  game.msg(burned > 1
    ? `You pile ${burned} logs onto the fire${roars ? ` (it roars up ${roars} time${roars > 1 ? 's' : ''})` : ''}: a ${size}-log bonfire, warming you within ${warmthRadius(here)} tiles of it (+${warmthPct(here)}% damage).`
    : roars ? 'The fire roars to life — bonus Firemaking XP!' : 'The fire catches and the logs begin to burn.', burned > 1 || roars ? 'level' : undefined);
  if (coins) game.msg(`You spot ${coins} coins glinting in the ashes.`);
  if (roars) game.spawnSparkle?.(p, '#ffae3a', Math.min(16, 6 + roars));
  return burned;
}

/** Whether tile (x, y) is in a fire's warmth: a square `warmthRadius` tiles
 *  out each way (the same tile distance as every other range on the map), which
 *  is exactly the area its ground glow shows (render/firewarmth.js). */
export const inWarmth = (o, x, y) => Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) <= warmthRadius(o);

/** The strongest warmth reaching the player from a fire nearby:
 *  { pct, logs, radius, fire } or null. Where fires overlap the warmest one
 *  counts (they don't add up); between equals, the one that reaches furthest. */
export function warmthAt(game) {
  const p = game.player;
  if (!p?.alive) return null;
  const objs = game.world.objectsIn ? game.world.objectsIn(p.x - 10, p.y - 10, p.x + 10, p.y + 10) : game.world.objects;
  let best = null;
  for (const o of objs) {
    if (o.def?.type !== 'fire' || !inWarmth(o, p.x, p.y)) continue;
    const pct = warmthPct(o), radius = warmthRadius(o);
    if (!best || pct > best.pct || (pct === best.pct && radius > best.radius)) best = { pct, logs: fireLogs(o), radius, fire: o };
  }
  return best;
}

// The chat lines are smoothed, so walking (or auto battle) along the edge of a
// fire's warmth doesn't post them every tick. The bonus itself still follows
// the range exactly, tick by tick.
export const WARM_LEAVE_TICKS = 4;      // ticks out of range (about 2s) before "You leave the warmth"
export const WARM_REPEAT_TICKS = 50;    // the same "+N%" isn't told again within 30s of last having it

/** Each tick: update the warmth (exactly), and say so when it starts, grows or fades (smoothed). */
export function tickWarmth(game) {
  const w = warmthAt(game), pct = w?.pct || 0, t = game.tickCount || 0;
  game.warmth = pct;
  const m = game._warmMsg || (game._warmMsg = { said: 0, pct: 0, at: -Infinity, out: 0 });
  if (w) {
    game.warmthFire = w.fire;
    m.out = 0;
    // Entering, or a warmer fire: say so, unless you had this same warmth moments ago.
    if (pct > m.said && !(m.pct === pct && t - m.at < WARM_REPEAT_TICKS)) {
      game.msg(`A fire's warmth: +${pct}% damage while you stay within ${w.radius} tiles of it.`, 'level');
      m.pct = pct;
    }
    if (pct === m.pct) m.at = t;   // (the last tick you had the warmth last told)
    m.said = pct;
    return;
  }
  const src = game.warmthFire;
  if (!m.said) { game.warmthFire = null; return; }
  if (!game.player?.alive) { m.said = 0; m.out = 0; game.warmthFire = null; return; }   // dying says nothing
  if (src && game.world.objectAt(src.x, src.y) !== src) {
    // The fire burnt out under you: said at once (that can't flicker).
    game.msg('The fire burns out, and its warmth fades.');
  } else if (++m.out < WARM_LEAVE_TICKS) {
    return;   // only a real step away, not a stumble over the edge
  } else {
    game.msg('You leave the warmth of the fire.');
  }
  m.said = 0; m.out = 0; game.warmthFire = null;
}

/** What the HUD's warmth chip shows (ui/warmthchip.js): null while you're not
 *  warm, else { pct, radius, logs, label, tip }. The tip is said in the chat
 *  when the chip is tapped (phones have no hover) and is its title too. */
export function warmthChip(game) {
  const pct = game.warmth || 0, f = game.warmthFire;
  if (!pct || !f) return null;
  const radius = warmthRadius(f), logs = fireLogs(f);
  const life = f.lifetime === Infinity ? 'your hearth never does'
    : f.lifetime > 0 ? `about ${fmtLeft(f.lifetime * TICK_MS)} left` : 'it is burning low';
  const tip = `Fire's warmth: +${pct}% damage, every style, while you stay within ${radius} tiles of this `
    + `${logs > 1 ? `${logs}-log bonfire` : 'fire'} (the warm glow on the ground). Bigger bonfires warm more and further: `
    + '+3% for each doubling of the logs on one fire, up to +30% within 10 tiles. Overlapping fires don\'t add up. '
    + `It ends when you leave the glow or the fire burns out (${life}).`;
  return { pct, radius, logs, label: `Warm +${pct}%`, tip };
}

function fmtLeft(ms) {
  const s = Math.max(1, Math.round(ms / 1000));
  return s < 60 ? `${s}s` : `${Math.round(s / 60)} min`;
}

/** Warmth as bonuses for Equipment.extra (game.js outsideBonuses): damage for every style. */
export const warmthBonus = (game) => (game.warmth ? { atkPct: game.warmth, magPct: game.warmth } : null);
