// Kampong Keeping in the world (src/data/kampongkeeping.js holds the tables):
// the farms' pens, feeding and collecting, the animals' own clock, the home's
// pens and the animal you choose for each. Kept out of game.js: the game sends
// a tap on a pen here (`tend`), runs the 'pen' action through `tickAction`,
// and auto gather asks `nextPen` for the pen that needs you.
//
// Like the lumber yards and the hawker stall, the farms are placed at run time
// on the first free patch of open ground near each farm's MRT station (inside
// its region, clear of the home plot), so world.js and its seeded layout (and
// the world hash in tests/fasterstart.test.mjs) are left alone. The search is
// deterministic: a farm stands in the same place every boot. The home's pens
// stand in a row just north of the plot, once built (home.js, the yard).
//
// Each pen holds { fed, readyLeft, readyTotal, treat, animal } on its object
// (`animal` only for a home pen: a farm's pens keep their farm's kind). Saved
// as game.keeping (save.js) by the pen's key ('hens:3', 'home:0'), optional on
// load: older saves start with every pen unfed.
import { FARMS, FARM_BY_ID, FEED, FEED_TICKS, COLLECT_TICKS, HOME_PEN, PRODUCE_YIELD, produceExtraChance, TREAT_BONUS } from '../data/kampongkeeping.js';
import { getItem } from '../data/items.js';
import { unlockFx, unlockRand } from './skillunlocks.js';
import { kampongBounty } from './jackpot.js';
import { HOME_W, HOME_H } from './home.js';
import { TICK_MS } from '../config.js';
import { chebyshev, randInt } from '../core/utils.js';

const COLS = 3, ROWS = 2;              // a farm's pens: three across, two deep...
const PATCH_W = 2 * COLS - 1, PATCH_H = 2 * ROWS - 1;   // ...a free tile between each
// The home's pens, as [dx, dy] from the plot's top-left corner: two rows just
// north of it, a free tile between each.
const HOME_SPOTS = [[1, -2], [3, -2], [5, -2], [7, -2], [2, -4], [6, -4]];

/** The top-left tile of the first patch of open ground round `anchor` with
 *  room for a farm and a free ring round it, inside `zone` and clear of the
 *  home plot (and the rows round it its hives and pens use); or null. */
export function findFarmSpot(world, anchor, zone, plot) {
  const clearOfHome = (x0, y0) => !plot || x0 + PATCH_W < plot.x - 1 || x0 > plot.x + HOME_W || y0 + PATCH_H < plot.y - 6 || y0 > plot.y + HOME_H + 4;
  const free = (x0, y0) => {
    if (!clearOfHome(x0, y0)) return false;
    for (let y = y0 - 1; y <= y0 + PATCH_H; y++) for (let x = x0 - 1; x <= x0 + PATCH_W; x++) {
      if (!world.inBounds(x, y) || world.isBlocked(x, y) || world.objectAt(x, y)) return false;
      if (zone && world.zoneAt?.(x, y)?.name !== zone) return false;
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

export class KampongKeeping {
  constructor(game) {
    this.game = game;
    this.farms = [];   // [{ id, x, y, pens: [obj] }]: where each farm stands
    this.home = [];    // the home's pens, as built
    this._place();
    game.bus?.on?.('tick', () => this.tick());
  }

  get level() { return this.game.skills.level('kampong_keeping'); }
  /** Every pen in the world, the home's too. */
  get pens() { return this._all ||= [...this.farms.flatMap((f) => f.pens), ...this.home]; }

  _place() {
    const w = this.game.world;
    if (!w?.addObject) return;
    for (const f of FARMS) {
      const st = w.station?.(f.station);
      if (!st) continue;
      const zone = w.zoneAt?.(st.x, st.y)?.name || f.region;
      const at = findFarmSpot(w, { x: st.x + f.offset[0], y: st.y + f.offset[1] }, zone, this.game.home?.origin);
      if (!at) continue;
      const pens = [];
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
        pens.push(w.addObject(f.pen, at.x + 2 * i, at.y + 2 * j, { penKey: `${f.id}:${pens.length}`, fed: false, readyLeft: 0 }));
      }
      this.farms.push({ id: f.id, x: at.x, y: at.y, pens });
    }
  }

  /** Put up the home's pens its yard tier calls for (home.js refresh; tiers only rise). */
  refreshHome() {
    const h = this.game.home, w = this.game.world;
    if (!h?.owned || !h.origin || !w?.addObject) return;
    const n = h.penCount?.() || 0;
    for (let i = this.home.length; i < Math.min(n, HOME_SPOTS.length); i++) {
      const at = this._homeSpot(h.origin, HOME_SPOTS[i]);
      if (!at) continue;
      const there = w.objectAt(at.x, at.y);
      this.home.push(there?.objId === HOME_PEN ? there : w.addObject(HOME_PEN, at.x, at.y, { penKey: `home:${i}`, fed: false, readyLeft: 0, home: true, animal: 'hens' }));
    }
    this._all = null;
  }

  /** A home pen's tile: its spot north of the plot, or the nearest free tile to
   *  it (outside the plot, not beside another pen) where something stands there. */
  _homeSpot(origin, [dx, dy]) {
    const w = this.game.world, x0 = origin.x + dx, y0 = origin.y + dy;
    if (w.objectAt(x0, y0)?.objId === HOME_PEN) return { x: x0, y: y0 };
    const inPlot = (x, y) => x >= origin.x && x < origin.x + HOME_W && y >= origin.y && y < origin.y + HOME_H;
    const ok = (x, y) => w.inBounds(x, y) && !w.isBlocked(x, y) && !w.objectAt(x, y) && !inPlot(x, y)
      && ![[-1, 0], [1, 0], [0, -1], [0, 1]].some(([ax, ay]) => w.objectAt(x + ax, y + ay)?.def?.type === 'pen');
    for (let r = 0; r <= 4; r++) {
      for (let ddy = -r; ddy <= r; ddy++) for (let ddx = -r; ddx <= r; ddx++) {
        if (Math.max(Math.abs(ddx), Math.abs(ddy)) === r && ok(x0 + ddx, y0 + ddy)) return { x: x0 + ddx, y: y0 + ddy };
      }
    }
    return null;
  }

  // ---------------- A pen's state ----------------
  /** The farm (animal) a pen keeps: a farm's pen its own, a home pen the one you chose. */
  farmOf(o) { return FARM_BY_ID[o.def.farm || o.animal] || FARMS[0]; }
  /** 'hungry', 'content' (fed, waiting) or 'ready'. */
  state(o) { return !o.fed ? 'hungry' : o.readyLeft > 0 ? 'content' : 'ready'; }
  /** How far a content animal has come, 0..1. */
  progress(o) { return !o.fed ? 0 : o.readyTotal ? Math.max(0, Math.min(1, 1 - o.readyLeft / o.readyTotal)) : 1; }
  /** The animals a home pen can keep: every kind your level allows. */
  homeChoices() { return FARMS.filter((f) => f.level <= this.level); }

  /** Ticks an animal takes to be ready, after the Kampong Keeping unlocks (`grow`, as Farming's). */
  cycleTicks(f) { return Math.max(1, Math.round(f.cycle * (1 - Math.min(0.5, unlockFx(this.game, 'kampong_keeping').grow || 0)))); }
  /** What you'd feed a pen now: its animal's treat if you carry one, else kampong feed, else null. */
  feedFor(o) {
    const f = this.farmOf(o), inv = this.game.inventory;
    return inv.has(f.treat) ? f.treat : inv.has(FEED) ? FEED : null;
  }

  // ---------------- Tending ----------------
  /** A tap on a pen: walk to it and feed, collect or check on it. A home pen
   *  that's hungry asks which animal it should keep first (the window). */
  tend(o, chosen = false) {
    return this.game.beginAction({ type: 'pen', obj: o, chosen, target: { x: o.x, y: o.y } }, { x: o.x, y: o.y }, true);
  }

  /** Choose the animal for a home pen (the window, or a test): any your level allows, while it's hungry. */
  choose(o, farmId) {
    const f = FARM_BY_ID[farmId];
    if (!o?.home || !f || f.level > this.level || o.fed) return false;
    o.animal = f.id;
    this.game.msg(`${f.animal} move into your pen. They look very at home.`);
    this.game.saveSoon = true;
    return true;
  }

  /** Why this pen can't be worked now, or '' when it can. */
  whyNot(o) {
    const g = this.game, s = this.state(o), f = this.farmOf(o);
    if (s === 'content') {
      return `The ${f.animal.toLowerCase()} are content (${Math.round(100 * this.progress(o))}%). Come back in about ${Math.ceil(o.readyLeft * TICK_MS / 1000)}s.`;
    }
    if (this.level < f.level) return `You need a Kampong Keeping level of ${f.level} to look after these animals.`;
    if (s === 'hungry' && !this.feedFor(o)) return 'You need kampong feed (or a treat they love) for the animals. The farm shops sell feed.';
    return '';
  }

  /** The 'pen' action, a tick at a time: walk up, then a few ticks' work. */
  tickAction(act) {
    const g = this.game, o = act.obj;
    if (!g._isReached({ x: o.x, y: o.y }, true)) { if (!g.player.isMoving) g.player.clearAction(); return; }
    g.player.stop();
    if (!act.mode) {
      // A hungry home pen asks which animal it keeps (by hand, with more than one to choose from).
      if (o.home && this.state(o) === 'hungry' && !act.chosen && !g.autoGather && this.homeChoices().length > 1 && g.ui?.openPenMenu) {
        g.player.clearAction();
        g.ui.openPenMenu(o, this.homeChoices());
        return;
      }
      const why = this.whyNot(o);
      if (why) { g.msg(why); g.player.clearAction(); this._autoNext(o); return; }
      act.mode = this.state(o) === 'ready' ? 'collect' : 'feed';
      act.left = act.mode === 'collect' ? COLLECT_TICKS : FEED_TICKS;
      g.bus.emit('skillpose', { id: act.mode === 'collect' ? 'farm_harvest' : 'farm_plant', prop: act.mode === 'collect' ? this.farmOf(o).produce : this.feedFor(o), target: o });
    }
    if (--act.left > 0) return;
    const done = act.mode === 'collect' ? this.collect(o) : this.feed(o);
    g.player.clearAction();
    if (done) this._autoNext(o);
  }

  /** With auto gather on, carry on with the next pen of the same farm that
   *  needs you (game.js _autoLifeTick): one farm's six, as a farm's patches. */
  _autoNext(o) {
    const g = this.game;
    if (g.autoGather) { g._autoLife = { kind: 'pen', objId: o.objId }; g.autoGatherBest = null; }
  }

  feed(o) {
    const g = this.game, f = this.farmOf(o), food = this.feedFor(o);
    if (!food || o.fed) return false;
    g.inventory.remove(food, 1);
    o.fed = true; o.treat = food !== FEED;
    o.readyTotal = o.readyLeft = this.cycleTicks(f);
    g.skills.addXp('kampong_keeping', f.feedXp);
    g.msg(o.treat ? `The ${f.animal.toLowerCase()} gobble up the ${getItem(food).name.toLowerCase()}: a treat! Back in about ${Math.ceil(o.readyLeft * TICK_MS / 1000)}s.`
      : `You fill the trough. The ${f.animal.toLowerCase()} tuck in happily: back in about ${Math.ceil(o.readyLeft * TICK_MS / 1000)}s.`);
    g.bus.emit('sfx', 'interact:plant');
    g.saveSoon = true;
    return true;
  }

  collect(o) {
    const g = this.game, f = this.farmOf(o);
    if (this.state(o) !== 'ready') return false;
    const fx = unlockFx(g, 'kampong_keeping');
    const rolled = randInt(PRODUCE_YIELD[0], PRODUCE_YIELD[1]);
    const n = rolled + (Math.random() < produceExtraChance(this.level, f.level) ? 1 : 0) + (unlockRand(g) < (fx.double || 0) ? 1 : 0) + (o.treat ? TREAT_BONUS : 0);
    g.inventory.add(f.produce, n);
    const got = [`${n} ${getItem(f.produce).name.toLowerCase()}`];
    if (f.extra && Math.random() < f.extra.chance) { g.inventory.add(f.extra.id, 2); got.push(`2 ${getItem(f.extra.id).name.toLowerCase()}s`); }
    g.collection?.record('kampong', f.produce, n);   // the Collection log's farm page
    g.skills.addXp('kampong_keeping', f.collectXp * n);
    o.fed = false; o.readyLeft = 0; o.readyTotal = undefined; o.treat = false;
    g.spawnSparkle?.({ x: o.x, y: o.y }, f.color, 10);
    g.msg(`The ${f.animal.toLowerCase()} give you ${got.join(' and ')}. They look very pleased with themselves.`);
    kampongBounty(g, o, f, rolled);   // now and then a bumper day (jackpot.js)
    g.bus.emit('sfx', 'gather:farming');
    g.saveSoon = true;
    return true;
  }

  /** Each game tick: the animals eat, rest and get ready. */
  tick() {
    const g = this.game;
    for (const o of this.pens) {
      if (!o.fed || !(o.readyLeft > 0)) continue;
      if (--o.readyLeft === 0 && g.player && chebyshev(o.x, o.y, g.player.x, g.player.y) < 40) {
        g.msg(`Your ${this.farmOf(o).animal.toLowerCase()} have something for you.`, 'level');
      }
    }
  }

  // ---------------- Auto gather and the shortcuts ----------------
  /** The nearest pen (within `range`, of kind `objId` when given) that needs
   *  you: one ready to collect, or a hungry one when you carry feed; one your
   *  level allows. Or null. */
  nextPen(range = 20, objId = null) {
    const g = this.game, here = g.playerTile(), lvl = this.level;
    let best = null, bd = Infinity;
    for (const o of this.pens) {
      const s = this.state(o);
      if (s === 'content' || (s === 'hungry' && !this.feedFor(o))) continue;
      if (this.farmOf(o).level > lvl || (objId && o.objId !== objId)) continue;
      const d = chebyshev(here.x, here.y, o.x, o.y);
      if (d <= range && d < bd) { bd = d; best = o; }
    }
    return best;
  }

  /** For the Life skills shortcut: the pen that needs you anywhere on the
   *  island (ready first, then hungry with feed; the best your level allows,
   *  nearest), or null. */
  penToTend() {
    const g = this.game, here = g.playerTile(), lvl = this.level;
    let best = null, key = null;
    for (const o of this.pens) {
      const s = this.state(o), L = this.farmOf(o).level;
      if (L > lvl || s === 'content' || (s === 'hungry' && !this.feedFor(o))) continue;
      const k = [s === 'ready' ? 0 : 1, -L, chebyshev(here.x, here.y, o.x, o.y)];
      if (!key || k[0] < key[0] || (k[0] === key[0] && (k[1] < key[1] || (k[1] === key[1] && k[2] < key[2])))) { best = o; key = k; }
    }
    return best;
  }

  // ---------------- Saving ----------------
  serialize() {
    const pens = {};
    for (const o of this.pens) {
      if (o.fed || (o.home && o.animal !== 'hens')) pens[o.penKey] = { fed: !!o.fed, left: o.readyLeft || 0, total: o.readyTotal || 0, treat: !!o.treat, animal: o.home ? o.animal : undefined };
    }
    return { pens };
  }

  /** Older saves have none: every pen unfed. (The home's pens go up first: home.js loads before this.) */
  load(data) {
    this.refreshHome();
    const saved = data && typeof data.pens === 'object' && data.pens ? data.pens : {};
    for (const o of this.pens) {
      const p = saved[o.penKey];
      const ok = !!p && typeof p === 'object';
      o.fed = ok && p.fed === true;
      o.readyLeft = o.fed && Number.isFinite(p.left) && p.left > 0 ? Math.floor(p.left) : 0;
      o.readyTotal = o.fed && Number.isFinite(p.total) && p.total >= o.readyLeft && p.total > 0 ? Math.floor(p.total) : undefined;
      o.treat = o.fed && p.treat === true;
      if (o.home) o.animal = ok && FARM_BY_ID[p.animal] ? p.animal : 'hens';
    }
  }
}
