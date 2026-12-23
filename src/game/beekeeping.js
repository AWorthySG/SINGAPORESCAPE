import { awardFieldFind } from './fieldwork.js';
// Beekeeping in the world (src/data/beekeeping.js holds the tables): the
// apiaries' hives, stocking and harvesting them, the bees' own clock, the
// home hives' foraging, and pollination for Farming. Kept out of game.js: the
// game sends a tap on a hive here (`tend`), runs the 'hive' action through
// `tickAction`, asks `pollinated` when a crop is harvested, and auto gather
// asks `nextHive` for the hive that needs you.
//
// Like the lumber yards and the hawker stall, the hives are placed at run time
// on the first free patch of open ground near each apiary's MRT station
// (inside its region, clear of the home plot), so world.js and its seeded
// layout (and the world hash in tests/fasterstart.test.mjs) are left alone.
// The search is deterministic: an apiary stands in the same place every boot.
// The home's hives stand in a row just south of the plot, once built
// (home.js, the Garden's apiary line).
//
// Each hive holds { frame, fillLeft, fillTotal, honey } on its object; saved
// as game.bees (save.js) by the hive's key ('kampong:3', 'home:0'), optional on
// load: older saves start with every hive empty.
import { APIARIES, APIARY_BY_ID, HOME_HIVE, FRAME, SMOKER, STOCK_TICKS, HARVEST_TICKS, FORAGE_RANGE, POLLEN_RANGE,
  HONEY_YIELD, honeyExtraChance, WAX_EXTRA, PROPOLIS_CHANCE, JELLY_CHANCE, pollinationChance } from '../data/beekeeping.js';
import { getItem } from '../data/items.js';
import { gatherCycleTicks, unlockFx, unlockRand } from './skillunlocks.js';
import { honeyFlow } from './jackpot.js';
import { awardStewardship } from './culling.js';
import { HOME_W, HOME_H } from './home.js';
import { TICK_MS } from '../config.js';
import { chebyshev, randInt } from '../core/utils.js';
import { placementStep } from './bakedPlacements.js';

const COLS = 3, ROWS = 2;              // an apiary's hives: three across, two deep...
const PATCH_W = 2 * COLS - 1, PATCH_H = 2 * ROWS - 1;   // ...a free tile between each
// The home hives, as [dx, dy] from the plot's top-left corner: two rows just
// south of it (the plot is HOME_H deep), a free tile between each.
const HOME_SPOTS = [[1, HOME_H + 1], [3, HOME_H + 1], [5, HOME_H + 1], [7, HOME_H + 1], [2, HOME_H + 3], [6, HOME_H + 3]];

/** The top-left tile of the first patch of open ground round `anchor` with
 *  room for an apiary and a free ring round it (unless `tight`), inside `zone` ('' for ground
 *  no region claims; null for anywhere) and clear of the home plot and the rows
 *  round it its hives (south) and Kampong Keeping's pens (north) use; or null.
 *  Kampong Keeping's farms are the same shape and use it too (kampongkeeping.js). */
export function findApiarySpot(world, anchor, zone, plot, tight = false) {
  const posts = new Set((world.npcSpawns || []).map(({ x, y }) => world.idx(x, y)));
  const clearOfHome = (x0, y0) => !plot || x0 + PATCH_W < plot.x - 1 || x0 > plot.x + HOME_W || y0 + PATCH_H < plot.y - 6 || y0 > plot.y + HOME_H + 4;
  const free = (x0, y0) => {
    if (!clearOfHome(x0, y0)) return false;
    const m = tight ? 0 : 1;
    for (let y = y0 - m; y < y0 + PATCH_H + m; y++) for (let x = x0 - m; x < x0 + PATCH_W + m; x++) {
      if (!world.inBounds(x, y) || world.isBlocked(x, y) || world.objectAt(x, y)) return false;
      if (zone != null && (world.zoneAt?.(x, y)?.name ?? '') !== zone) return false;
      if (posts.size && posts.has(world.idx(x, y))) return false;
    }
    return true;
  };
  for (let r = 0; r <= 30; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (free(anchor.x + dx, anchor.y + dy)) return { x: anchor.x + dx, y: anchor.y + dy };
    }
  }
  return null;
}

export class Beekeeping {
  constructor(game) {
    this.game = game;
    this.apiaries = [];   // [{ id, x, y, hives: [obj] }]: where each apiary stands
    this.home = [];       // the home's hives, as built
    this._place();
    game.bus?.on?.('tick', () => this.tick());
  }

  get level() { return this.game.skills.level('beekeeping'); }
  /** Every hive in the world, the home's too. */
  get hives() { return this._all ||= [...this.apiaries.flatMap((a) => a.hives), ...this.home]; }

  _place() {
    const w = this.game.world;
    if (!w?.addObject) return;
    const step = placementStep(w, 'apiaries');   // a prepared island knows the spots (bakedPlacements.js)
    for (const a of APIARIES) {
      const st = w.station?.(a.station);
      if (!st) continue;
      const anchor = a.offset.spot ? w.authoredTile?.({ x: a.offset.spot[0], y: a.offset.spot[1] }) ?? { x: a.offset.spot[0], y: a.offset.spot[1] }
        : { x: st.x + a.offset[0], y: st.y + a.offset[1] };
      // Inside its station's region; one with a spot of its own, inside the
      // anchor's region (or on ground no region claims, as the anchor is).
      const zone = a.offset.spot ? w.zoneAt?.(anchor.x, anchor.y)?.name ?? '' : w.zoneAt?.(st.x, st.y)?.name || a.region;
      // A crowded strip (MacRitchie's forest edge, full of trees since the
      // wild woods spread) may have no room for the free ring: pack the hives
      // without it there rather than leave the apiary out of the world.
      const at = step.pick(() => findApiarySpot(w, anchor, zone, this.game.home?.origin, !!a.offset.tight)
        ?? (a.offset.tight ? null : findApiarySpot(w, anchor, zone, this.game.home?.origin, true)));
      if (!at) continue;
      const hives = [];
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
        hives.push(w.addObject(a.hive, at.x + 2 * i, at.y + 2 * j, { hiveKey: `${a.id}:${hives.length}`, frame: false, fillLeft: 0, wasWalkable: true }));
      }
      this.apiaries.push({ id: a.id, x: at.x, y: at.y, hives });
    }
  }

  /** Put up the home's hives its apiary tier calls for (home.js refresh; tiers only rise). */
  refreshHome() {
    const h = this.game.home, w = this.game.world;
    if (!h?.owned || !h.origin || !w?.addObject) return;
    const n = h.hiveCount?.() || 0;
    for (let i = this.home.length; i < Math.min(n, HOME_SPOTS.length); i++) {
      const at = this._homeSpot(h.origin, HOME_SPOTS[i]);
      if (!at) continue;
      const there = w.objectAt(at.x, at.y);
      this.home.push(there?.objId === HOME_HIVE ? there : w.addObject(HOME_HIVE, at.x, at.y, { hiveKey: `home:${i}`, frame: false, fillLeft: 0, home: true }));
    }
    this._all = null;
  }

  /** A home hive's tile: its spot south of the plot, or the nearest free tile
   *  to it (outside the plot, not beside another hive) where something stands there. */
  _homeSpot(origin, [dx, dy]) {
    const w = this.game.world, x0 = origin.x + dx, y0 = origin.y + dy;
    if (w.objectAt(x0, y0)?.objId === HOME_HIVE) return { x: x0, y: y0 };
    const inPlot = (x, y) => x >= origin.x && x < origin.x + HOME_W && y >= origin.y && y < origin.y + HOME_H;
    const ok = (x, y) => w.inBounds(x, y) && !w.isBlocked(x, y) && !w.objectAt(x, y) && !inPlot(x, y)
      && ![[-1, 0], [1, 0], [0, -1], [0, 1]].some(([ax, ay]) => w.objectAt(x + ax, y + ay)?.def?.type === 'hive');
    for (let r = 0; r <= 4; r++) {
      for (let ddy = -r; ddy <= r; ddy++) for (let ddx = -r; ddx <= r; ddx++) {
        if (Math.max(Math.abs(ddx), Math.abs(ddy)) === r && ok(x0 + ddx, y0 + ddy)) return { x: x0 + ddx, y: y0 + ddy };
      }
    }
    return null;
  }

  // ---------------- A hive's state ----------------
  /** 'empty', 'filling' or 'full'. */
  state(o) { return !o.frame ? 'empty' : o.fillLeft > 0 ? 'filling' : 'full'; }
  /** How far a filling hive has come, 0..1. */
  progress(o) { return !o.frame ? 0 : o.fillTotal ? Math.max(0, Math.min(1, 1 - o.fillLeft / o.fillTotal)) : 1; }

  /** The apiary (honey) a hive works now: a wild hive its own; a home hive the
   *  best honey your level allows whose flower grows in a farm patch nearby
   *  (wildflower honey with none in flower). */
  honeyFor(o) {
    if (o.def.apiary) return APIARY_BY_ID[o.def.apiary];
    const lvl = this.level;
    const growing = new Set();
    for (const p of this.game._farms ||= this.game.world.objects.filter((x) => x.def.type === 'farm')) {
      if (!p.crop || chebyshev(p.x, p.y, o.x, o.y) > FORAGE_RANGE) continue;
      // Every durian variety blooms for the home orchard, including golden durian.
      growing.add(p.crop.endsWith('_durian') ? 'durian' : p.crop);
    }
    let best = APIARIES[0];
    for (const a of APIARIES) if (a.flower && a.level <= lvl && growing.has(a.flower) && a.level > best.level) best = a;
    return best;
  }

  /** Ticks a hive takes to fill, after the Beekeeping unlocks (`grow`, as Farming's). */
  fillTicks(a) { return gatherCycleTicks(a.fill, unlockFx(this.game, 'beekeeping').grow); }

  // ---------------- Tending ----------------
  /** A tap on a hive: walk to it and stock, harvest or check on it. */
  tend(o) {
    return this.game.beginAction({ type: 'hive', obj: o, target: { x: o.x, y: o.y } }, { x: o.x, y: o.y }, true);
  }

  /** Why this hive can't be worked now, or '' when it can (with what working it means). */
  whyNot(o) {
    const g = this.game, s = this.state(o), a = this.honeyFor(o);
    if (s === 'filling') {
      return `The bees are busy filling the frame with ${a.honeyName.toLowerCase()} (${Math.round(100 * this.progress(o))}%). About ${Math.ceil(o.fillLeft * TICK_MS / 1000)}s to go.`;
    }
    if (this.level < a.level) return `You need a Beekeeping level of ${a.level} to keep these bees.`;
    if (s === 'empty' && !g.inventory.has(FRAME)) return 'You need a hive frame to stock the hive. Farmer Lim (in Kampong Glam and Kranji) sells them, or build them at a workbench.';
    if (s === 'full' && !g.hasTool(SMOKER)) return 'You need a bee smoker to calm the bees first. Farmer Lim (in Kampong Glam and Kranji) sells them.';
    return '';
  }

  /** The 'hive' action, a tick at a time: walk up, then a few ticks' work. Returns nothing (as the hawker stall's). */
  tickAction(act) {
    const g = this.game, o = act.obj;
    if (!g._isReached({ x: o.x, y: o.y }, true)) { if (!g.player.isMoving) g.player.clearAction(); return; }
    g.player.stop();
    if (!act.mode) {
      const why = this.whyNot(o);
      if (why) { g.msg(why); g.player.clearAction(); this._autoNext(o); return; }
      act.mode = this.state(o) === 'full' ? 'harvest' : 'stock';
      act.left = act.mode === 'harvest' ? HARVEST_TICKS : STOCK_TICKS;
      g.bus.emit('skillpose', { action: act, duringWork: true, prop: act.mode === 'harvest' ? 'bee_smoker' : FRAME, target: o });
      if (act.mode === 'harvest') g.spawnPoof?.(o.x * 32 + 16, o.y * 32 + 8, '#d8d8d0');   // a puff of the smoker
    }
    if (--act.left > 0) return;
    const done = act.mode === 'harvest' ? this.harvest(o) : this.stock(o);
    g.player.clearAction();
    if (done) this._autoNext(o);
  }

  /** With auto gather on, carry on with the next hive of the same apiary that
   *  needs you (game.js _autoLifeTick): one apiary's six, as a farm's patches,
   *  not wandering off to another apiary's nearby. */
  _autoNext(o) {
    const g = this.game;
    if (g._autoLife?.fieldTend) return;
    if (g.autoGather) { g._autoLife = { kind: 'hive', objId: o.objId }; g.autoGatherBest = null; }
  }

  stock(o) {
    const g = this.game, a = this.honeyFor(o);
    if (!g.inventory.has(FRAME) || o.frame) return false;
    g.inventory.remove(FRAME, 1);
    o.frame = true; o.honey = a.id;
    o.fillTotal = o.fillLeft = this.fillTicks(a);
    g.skills.addXp('beekeeping', a.stockXp, 'resource');
    awardStewardship(g, 'hive');
    g.msg(`You slide a frame into the hive. The bees set to work on ${a.honeyName.toLowerCase()}: about ${Math.ceil(o.fillLeft * TICK_MS / 1000)}s.`);
    g.bus.emit('sfx', 'interact:plant');
    g.saveSoon = true;
    return true;
  }

  harvest(o) {
    const g = this.game, a = APIARY_BY_ID[o.honey] || this.honeyFor(o), lvl = this.level;
    if (this.state(o) !== 'full') return false;
    const fx = unlockFx(g, 'beekeeping');
    const rolled = randInt(HONEY_YIELD[0], HONEY_YIELD[1]);
    const n = rolled + (Math.random() < honeyExtraChance(lvl, a.level) ? 1 : 0) + (unlockRand(g) < (fx.double || 0) ? 1 : 0);
    g.inventory.add(a.honey, n);
    awardFieldFind(g, a.honey, 1);
    const got = [`${n} ${getItem(a.honey).name.toLowerCase()}`];
    const wax = 1 + (Math.random() < WAX_EXTRA ? 1 : 0);
    g.inventory.add('beeswax', wax);
    awardFieldFind(g, 'beeswax'); got.push(`${wax} beeswax`);
    if (Math.random() < PROPOLIS_CHANCE) { g.inventory.add('propolis', 1); awardFieldFind(g, 'propolis', 1); got.push('some propolis'); g.collection?.record('apiaries', 'propolis'); g.bus.emit('skill-yield', { skill: 'beekeeping', id: 'propolis', qty: 1 }); }
    if (Math.random() < JELLY_CHANCE) { g.inventory.add('royal_jelly', 1); awardFieldFind(g, 'royal_jelly', 1); got.push('a dab of royal jelly'); g.collection?.record('apiaries', 'royal_jelly'); g.bus.emit('skill-yield', { skill: 'beekeeping', id: 'royal_jelly', qty: 1 }); }
    g.collection?.record('apiaries', a.honey, n);   // the Collection log's honeys page
    g.skills.addXp('beekeeping', a.harvestXp * n, 'resource');
    g.tinkering?.wearGadget('beekeeping');   // one use of a carried pollinator drone (tinkering.js)
    o.frame = false; o.fillLeft = 0; o.fillTotal = undefined; o.honey = undefined;
    g.spawnSparkle?.({ x: o.x, y: o.y }, a.color, 10);
    g.msg(`The bees hum calmly as you lift out the frame: ${got.join(', ')}.`);
    const extraHoney = honeyFlow(g, o, a, rolled);
    g.bus.emit('skill-yield', { skill: 'beekeeping', id: 'beeswax', qty: wax });
    g.bus.emit('skill-yield', { skill: 'beekeeping', id: a.honey, qty: n + extraHoney });   // now and then the frame holds its honey many times over (jackpot.js)
    g.bus.emit('sfx', 'gather:farming');
    g.saveSoon = true;
    return true;
  }

  /** Each game tick: the bees fill their frames. */
  tick() {
    const g = this.game;
    for (const o of this.hives) {
      if (!o.frame || !(o.fillLeft > 0)) continue;
      if (--o.fillLeft === 0 && g.player && chebyshev(o.x, o.y, g.player.x, g.player.y) < 40) {
        g.msg(`A hive is full of ${(APIARY_BY_ID[o.honey] || this.honeyFor(o)).honeyName.toLowerCase()}: time to harvest.`, 'level');
      }
    }
  }

  // ---------------- Auto gather and the shortcuts ----------------
  /** The nearest hive (within `range`, of kind `objId` when given) that needs
   *  you: a full one, or an empty one when you carry a frame; one your level
   *  allows. Or null. */
  nextHive(range = 20, objId = null) {
    const g = this.game, here = g.playerTile(), lvl = this.level, frames = g.inventory.has(FRAME), smoker = g.hasTool(SMOKER);
    let best = null, bd = Infinity;
    for (const o of this.hives) {
      const s = this.state(o);
      if (s === 'filling' || (s === 'empty' && !frames) || (s === 'full' && !smoker)) continue;
      if ((o.def.level || 1) > lvl || (objId && o.objId !== objId)) continue;
      const d = chebyshev(here.x, here.y, o.x, o.y);
      if (d <= range && d < bd) { bd = d; best = o; }
    }
    return best;
  }

  /** For the Life skills shortcut: the hive that needs you anywhere on the
   *  island (full first, then empty with a frame, the best your level allows,
   *  nearest), or null. */
  hiveToTend() {
    const g = this.game, here = g.playerTile(), lvl = this.level, frames = g.inventory.has(FRAME), smoker = g.hasTool(SMOKER);
    let best = null, key = null;
    for (const o of this.hives) {
      const s = this.state(o), L = o.def.level || 1;
      if (L > lvl || s === 'filling' || (s === 'empty' && !frames) || (s === 'full' && !smoker)) continue;
      const k = [s === 'full' ? 0 : 1, -L, chebyshev(here.x, here.y, o.x, o.y)];
      if (!key || k[0] < key[0] || (k[0] === key[0] && (k[1] < key[1] || (k[1] === key[1] && k[2] < key[2])))) { best = o; key = k; }
    }
    return best;
  }

  // ---------------- Farming ----------------
  /** Pollination: 1 when a crop harvested from `patch` gets an extra crop from
   *  a working hive nearby (one stocked and filling or full), else 0. */
  pollinated(patch) {
    if (!this.hives.some((o) => o.frame && chebyshev(o.x, o.y, patch.x, patch.y) <= POLLEN_RANGE)) return 0;
    return Math.random() < pollinationChance(this.level) ? 1 : 0;
  }

  // ---------------- Saving ----------------
  serialize() {
    const hives = {};
    for (const o of this.hives) if (o.frame) hives[o.hiveKey] = { left: o.fillLeft || 0, total: o.fillTotal || 0, honey: o.honey };
    return { hives };
  }

  /** Older saves have none: every hive starts empty. (The home's hives go up first: home.js loads before this.) */
  load(data) {
    this.refreshHome();
    const saved = data && typeof data.hives === 'object' && data.hives ? data.hives : {};
    for (const o of this.hives) {
      const h = saved[o.hiveKey];
      o.frame = !!h && typeof h === 'object';
      o.fillLeft = o.frame && Number.isFinite(h.left) && h.left > 0 ? Math.floor(h.left) : 0;
      o.fillTotal = o.frame && Number.isFinite(h.total) && h.total >= o.fillLeft && h.total > 0 ? Math.floor(h.total) : undefined;
      o.honey = o.frame && APIARY_BY_ID[h.honey] ? h.honey : undefined;
    }
  }
}

