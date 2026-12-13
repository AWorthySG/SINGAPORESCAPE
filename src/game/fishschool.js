// Schools of fish: every few minutes a school of one kind of fish swims up to a
// fishing spot near you, stays for half a minute or so, then swims off. While
// it's there, each catch starts with a 1 in 2 chance to net the whole
// school at once: 250-751 fish (more at higher Fishing levels and with a
// rune-or-better rod or harpoon), with XP for each. That uses the school up.
// And at any spot, school or no school, about one catch in 20 (as often as a
// rock's whole seam, jackpot.js) nets a smaller whole school of the fish you
// hooked: 10-140 of them (WILD_STOCK).
//
// Built alongside the other fishing extras rather than over them: the tool
// tiers' "big catch" (two at once), the world event's rare shoal (worldevents.js)
// and gathering streaks and lucky finds (gathering.js) all carry on as before.
//
// Kept out of game.js: resolveFish (skilling.js) calls `onCatch` after each
// catch, the bus 'tick' brings schools and sends them off, and the renderer
// draws the one or two near you (render/fishschoolfx.js). Rolls use their own
// generator, so they never shift Math.random (the seeded tests depend on its
// sequence). Schools are not saved.

import { getItem } from '../data/items.js';
import { fishingPool } from '../data/fishingWaters.js';
import { fishCatchXp } from './skilling.js';
import { chebyshev } from '../core/utils.js';
import { TILE } from '../config.js';
import { recordFishHaul } from './fieldrecords.js';
import { mulberry32, PET_SEED } from './pets.js';
import { toolBonus } from './tools.js';
import { schoolJackpot, outlevelJackpotBonus, SEAM_MULT, tallyWhole } from './jackpot.js';
import { towardTop, LIFE_MAX_LEVEL } from '../data/xp.js';

// A switch for the test suite (tests/seed.mjs turns it off, so tests that pin
// exact catches aren't moved by a school; fish-school.test.mjs turns it on).
export const FISH_SCHOOL = { on: true };

export const SCHOOL_GAP = [200, 400];   // ticks between schools near you (2-4 minutes)
export const SCHOOL_STAY = [34, 66];    // ticks a school stays at its spot (20-40 seconds)
export const SCHOOL_NEAR = 14;          // a school only visits spots this close to you (on screen)
export const SCHOOL_SEEN = 16;          // ...and is announced in the chat this close
export const SCHOOL_MAX = 2;            // at most this many at once
export const SCHOOL_NET = 0.5;          // chance each catch at the spot nets the whole school (doubled from 1 in 4)
export const passingSchoolChance = (lvl, required) => SCHOOL_NET + outlevelJackpotBonus(lvl, required);
// A school is a real haul: fifty times the handful it used to be (the owner
// wanted netting one to feel huge). The bag has no slot limit, so it all fits.
export const SCHOOL_SCALE = 50;
export const SCHOOL_HAUL = [5 * SCHOOL_SCALE, 9 * SCHOOL_SCALE];   // 250-450 fish, before the bonuses below
export const SCHOOL_LEVEL_STEP = 50;    // +50 fish per 50 Fishing levels to +100 at level 100...
export const SCHOOL_LEVEL_TOP = 150;    // ...then a straight line on to +150 at level 9999 (+251 at 30,000)...
export const SCHOOL_TOOL_SPEED = 40;    // ...and +50 with a rune-or-better rod or harpoon
export const SCHOOL_HAUL_MAX = SCHOOL_HAUL[1] + haulBonus(LIFE_MAX_LEVEL, { speed: SCHOOL_TOOL_SPEED });   // 751 at most (650 at level 9999)
// The whole school a spot turns up with no school passing (1 catch in 20) is
// smaller, sized like a whole seam: ten times a stock of 1-14 fish (10-140,
// about 75 on average), as a whole seam pays ten times the ore left in a rock.
// The owner chose this over full-size schools at every spot, which made
// Fishing earn about ten times its XP an hour and far outpace the other
// gathering skills.
export const WILD_STOCK = [1, 14];
export const SCHOOL_AUTO = 10;          // auto gather moves to a school this close at a spot of the same kind
export const SCHOOL_SAME_KIND = 0.6;    // fishing already: this share of schools come to your kind of spot
const RETRY = 50;                       // no spot nearby: look again in 30 seconds

const fishName = (id) => getItem(id).name.replace(/^Raw /, '').toLowerCase();
// What the chat says you do to a school, by the spot's tool: only the net
// spots net one (a trout pool's school used to say "net" for a rod).
const HAUL_VERB = { net: 'net', rod: 'reel in', lobster_pot: 'haul up', harpoon: 'land' };

/** The extra fish a passing school holds for a player at `lvl` with tool tier `tb`. */
export function haulBonus(lvl, tb) {
  const L = Math.max(0, lvl);
  // Past level 100 the level part grows slowly on, a whole fish at a time (the
  // owner asked for life-skill bonuses all the way to 9999, and then on at the
  // same pace to 30,000).
  return SCHOOL_SCALE * Math.min(2, Math.floor(L / SCHOOL_LEVEL_STEP))
    + Math.floor((SCHOOL_LEVEL_TOP - 2 * SCHOOL_SCALE) * towardTop(L, 2 * SCHOOL_LEVEL_STEP))
    + ((tb?.speed || 0) >= SCHOOL_TOOL_SPEED ? SCHOOL_SCALE : 0);
}
/** How many fish a passing school rolled at `rolled` (SCHOOL_HAUL) holds for
 *  that player: grown by haulBonus, up to SCHOOL_HAUL_MAX. */
export const passingSchoolSize = (rolled, lvl, tb) => Math.min(SCHOOL_HAUL_MAX, rolled + haulBonus(lvl, tb));

export class FishSchools {
  constructor(game) {
    this.game = game;
    this.list = [];      // { obj, fishId, size, from, until } (not saved)
    this.nextAt = null;  // tick the next school is due
    this.netted = 0;     // schools netted this session
    // Its own dice, seeded from the clock in play (the tests pin the seed, as for pets: tests/seed.mjs).
    this.rand = mulberry32(((PET_SEED.value ?? Date.now()) ^ 0x2c1b3c6d) >>> 0);
    game.bus.on('tick', () => this.tick());
  }

  _between([a, b]) { return a + Math.floor(this.rand() * (b - a + 1)); }

  /** The school at fishing spot `obj`, if one is there now. */
  at(obj) {
    for (const s of this.list) if (s.obj === obj) return s;
    return null;
  }

  tick() {
    const g = this.game, t = g.tickCount || 0;
    // A change of tackle can also make a school unavailable. Don't let an
    // unreachable school pin auto gather at that spot.
    if (this.list.length) {
      for (const s of this.list.slice()) {
        if (t >= s.until) this.leave(s, true);
        else if (!fishingPool(g, s.obj.def).some((c) => c.id === s.fishId)) this.leave(s);
      }
    }
    if (!FISH_SCHOOL.on) return;
    if (this.nextAt === null) { this.nextAt = t + this._between(SCHOOL_GAP); return; }
    if (t < this.nextAt) return;
    this.nextAt = t + (this.list.length < SCHOOL_MAX && this.spawn() ? this._between(SCHOOL_GAP) : RETRY);
  }

  /** Fishing spots near you with an eligible catch for your current tackle. */
  _spots() {
    const g = this.game, p = g.playerTile(), out = [];
    const W = g.world, r = SCHOOL_NEAR;
    const near = [];
    if (W.objectsIn) W.objectsIn(p.x - r, p.y - r, p.x + r, p.y + r, near);
    else for (const o of W.objects) if (chebyshev(p.x, p.y, o.x, o.y) <= r) near.push(o);
    for (const o of near) {
      if (o.def?.type !== 'fishing' || !o.def.catches || this.at(o)) continue;
      if (!fishingPool(g, o.def).length) continue;
      out.push(o);
    }
    return out;
  }

  /** A school arrives at a spot near you (or at `obj`). Returns it, or null. */
  spawn(obj = null) {
    const g = this.game;
    if (!g.player?.alive) return null;
    if (!obj) {
      let spots = this._spots();
      if (!spots.length) return null;
      // Fishing already? Most schools come to your kind of spot, so they're worth the walk.
      const a = g.player.action;
      if (a?.type === 'fish' && a.obj && this.rand() < SCHOOL_SAME_KIND) {
        const same = spots.filter((o) => o.objId === a.obj.objId);
        if (same.length) spots = same;
      }
      obj = spots[Math.floor(this.rand() * spots.length)];
    }
    const list = fishingPool(g, obj.def);
    const existing = this.at(obj);
    if (existing && list.some((c) => c.id === existing.fishId)) return existing;
    if (existing) this.leave(existing);
    if (!list.length) return null;
    // One kind of fish to a school, rolled like a catch there (tuna more often than sharks).
    let r = this.rand() * list.reduce((n, c) => n + (c.weight || 1), 0);
    const fish = list.find((c) => (r -= c.weight || 1) < 0) || list[0];
    const t = g.tickCount || 0;
    const s = { obj, fishId: fish.id, from: t, until: t + this._between(SCHOOL_STAY), size: this._between(SCHOOL_HAUL) };
    this.list.push(s);
    const p = g.playerTile();
    if (chebyshev(p.x, p.y, obj.x, obj.y) <= SCHOOL_SEEN) {
      const where = g.world.zoneAt?.(obj.x, obj.y)?.name;
      g.msg(`A school of ${fishName(fish.id)} is passing the ${obj.def.name.toLowerCase()}${where ? ` in ${where}` : ''}!`, 'level');
    }
    this._autoFollow(s);
    g.bus.emit('fishschool');
    return s;
  }

  /** Auto gather fishing a spot of the same kind close by moves to the school. */
  _autoFollow(s) {
    const g = this.game, a = g.player.action;
    if (!g.autoGather || a?.type !== 'fish' || a.releaseCatch || !a.obj || a.obj === s.obj || a.obj.objId !== s.obj.objId) return;
    const p = g.playerTile();
    if (chebyshev(p.x, p.y, s.obj.x, s.obj.y) > SCHOOL_AUTO) return;
    if (g._gatherAt(s.obj)) g.msg('Auto gather follows the school.', 'system');
  }

  /** The school swims off (its time is up, or it was netted). */
  leave(s, timedOut = false) {
    const i = this.list.indexOf(s);
    if (i < 0) return;
    this.list.splice(i, 1);
    const g = this.game, p = g.playerTile();
    if (timedOut && chebyshev(p.x, p.y, s.obj.x, s.obj.y) <= SCHOOL_SEEN) g.msg(`The school of ${fishName(s.fishId)} swims off.`);
    g.bus.emit('fishschool');
  }

  /** A fish was just caught at `obj` (resolveFish). Use that cast's pool and
   *  each school's own XP, even if the cast spent the last piece of bait.
   *  Now and then the whole school comes up in the net: a school passing the
   *  spot, or (at any spot) a school of the fish just hooked. Returns how many
   *  fish it added (0 if none). */
  onCatch(obj, xpMult = 1, caughtId = null, pool = fishingPool(this.game, obj.def)) {
    const g = this.game;
    const s = FISH_SCHOOL.on ? this.at(obj) : null;
    const hooked = caughtId && pool.find((c) => c.id === caughtId);
    if (caughtId && !hooked) return 0;
    const passing = s && pool.find((c) => c.id === s.fishId);
    if (s && !passing) this.leave(s);
    const lvl = g.skills.level('fishing');
    const tb = toolBonus(g, obj.def.tool || 'rod');
    if (passing && this.rand() < passingSchoolChance(lvl, passing.level)) {
      const want = s.remaining ?? passingSchoolSize(s.size, lvl, tb);
      const n = this._net(obj, passing, want, xpMult, false);
      if (n) {
        s.remaining = want - n;
        if (s.remaining === 0) this.leave(s);
        return n;
      }
    }
    // And at any spot (a school passing or not): now and then a whole school, as
    // often as a whole seam or tree (the owner's ask), of the fish you hooked.
    if (!hooked || !schoolJackpot(tb.find, lvl, hooked.level)) return 0;
    return this._net(obj, hooked, SEAM_MULT * this._between(WILD_STOCK), xpMult, true);
  }

  /** Net up to `want` fish in a school of `fishId` at `obj`: into the bag,
   *  XP for each, and a splash. `wild`: no school
   *  was seen passing, it came up with the fish you hooked. Returns how many. */
  _net(obj, pick, want, xpMult, wild) {
    const g = this.game;
    const fishId = pick.id;
    const room = Math.min(want, g.inventory.canAdd(fishId, want));
    const n = room > 0 ? g.inventory.add(fishId, room) : 0;
    if (n <= 0) return 0;
    recordFishHaul(g, fishId, n);
    tallyWhole(fishId, n);   // never copied by an unlock double (skillunlocks.js)
    const xpEach = fishCatchXp(g, obj.def, pick) * xpMult;
    g.skills.addXp('fishing', xpEach * n, 'resource');
    if (wild || n === want) this.netted++;
    const name = getItem(fishId).name.replace(/^Raw /, '');
    const banner = n === want ? 'Whole school!' : 'School catch!';
    const verb = HAUL_VERB[obj.def.tool || 'net'] || 'land';
    const msg = n < want ? `You ${verb} ${n} ${fishName(fishId)} from the school!`
      : wild ? `It was a whole school of ${fishName(fishId)}: you ${verb} ${n} at once!`
        : `You ${verb} the whole school: ${n} ${fishName(fishId)}!`;
    g.msg(msg, 'level');
    g.banner?.(`<span class="big">${banner}</span>+${n} ${name}`);
    g.addHitsplat?.(g.player, 0, { text: `${banner} +${n} ${name}` });
    // A splash: spray off the water and a glint over you.
    const cx = (obj.x + 0.5) * TILE, cy = (obj.y + 0.5) * TILE;
    g.spawnPoof?.(cx, cy, '#bfe3ff'); g.spawnPoof?.(cx - 8, cy + 4, '#ffffff'); g.spawnPoof?.(cx + 8, cy - 3, '#8fd0ff');
    g.spawnSparkle?.(g.player, '#8fd0ff', 14);
    g.bus.emit('sfx', 'dropepic');
    return n;
  }
}
