// Wau Kite-making (src/data/wau.js): the kite fields, flying, the festival and
// the kite on its pole at home. Making kites is an ordinary station recipe
// (autoprocess.js tradeRecipes('wau'), at a kite-maker's bench).
//
// A field is a windsock ('kite_field', placed at run time, so world.js and its
// seeded layout are left alone), and beside the first and third a
// kite-maker's bench. Flying is the 'wau' player action (game.js hands its
// tick here): stand by the windsock and the kite goes up for FLIGHT_TICKS,
// however you tap; three gusts come during it, and a tug on the string in a
// gust's window (tug(), the window's big button) carries it higher. Auto fly
// (the auto gather switch) launches the next flight as one lands and catches
// two gusts of three, so an hour at a field is an honest hour of flights
// (tools/balance/wauxp.mjs measures it, as hawkerxp.mjs does the stall's).
//
// Saved as game.wau (save.js): the wear on each kite kind in hand, totals and
// the kite hung at home. Optional on load: an older save starts fresh.
import { WAU_KITES, KITE_BY_ID, WAU_FIELDS, FIELD_BY_ID, FLIGHT_TICKS, GUST_AT, gustTicks, FLY_BASE, FLY_GUST, AUTO_GUSTS,
  KITE_FLIGHTS, FESTIVAL_PRIZE, FESTIVAL_EVERY, WEATHER_WIND } from '../data/wau.js';
import { slotWeather, hash01, WEATHER_SLOT_MS } from '../render/weather.js';
import { DAY_CYCLE_MS } from '../config.js';
import { resourceTier } from '../data/resourcelevels.js';
import { TERRAIN } from '../data/world.js';
import { HOME_W, HOME_H } from './home.js';

const SKILL = 'wau';

// Flying pays each flight's listed XP times this multiple at your tier, eased
// between the listed tiers on a log scale and held past the last. Fitted with
// `node tools/balance/wauxp.mjs --fit` so an hour of auto fly at the best field
// and kite your level allows pays the gathering (and making) skills' hour.
export const WAU_FLY_MULT = [[1, 840], [10, 870], [30, 960], [45, 1800], [60, 1500], [99, 1500], [150, 1900], [200, 2500], [300, 3500], [500, 2500]];
export function wauFlyMult(level) {
  const lvl = resourceTier(level);
  const t = WAU_FLY_MULT;
  if (lvl <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    const [l1, m1] = t[i];
    if (lvl > l1) continue;
    const [l0, m0] = t[i - 1];
    return m0 * (m1 / m0) ** (Math.log(lvl / l0) / Math.log(l1 / l0));
  }
  return t[t.length - 1][1];
}

/** The island's day number (game time: one day/night cycle a day). */
export const islandDay = (game) => Math.floor((game.playMs || 0) / DAY_CYCLE_MS);
/** Is today kite festival day? And how many days until the next one (0 today). */
export const festivalIn = (game) => (FESTIVAL_EVERY - 1 - (islandDay(game) % FESTIVAL_EVERY));
export const isFestival = (game) => festivalIn(game) === 0;

/** The wind at a field now: its breeze plus the weather's share, or 0 in a storm (every kite grounded). */
export function windAt(field, ms = 0) {
  const slot = Math.floor(Math.max(0, ms) / WEATHER_SLOT_MS);
  if (slotWeather(slot) === 2) return 0;
  return field.breeze + WEATHER_WIND * hash01(slot * 4271 + 3);
}

const OPEN = new Set([TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.SAND, TERRAIN.PATH]);
/** The first free w x h patch of open ground (grass, sand or path: room to run
 *  with a kite) spiralling out from `anchor`, in its region and clear of
 *  `avoid`'s rectangles: { x, y } or null. Deterministic. */
export function findOpen(world, anchor, w, h, avoid = [], reach = 20) {
  const zone = world.zoneAt?.(anchor.x, anchor.y)?.name;
  const hit = (x, y) => avoid.some((r) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1);
  const free = (x0, y0) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      if (!world.inBounds(x, y) || world.isBlocked(x, y) || world.objectAt(x, y) || hit(x, y) || !OPEN.has(world.terrainAt(x, y))) return false;
      if (zone && world.zoneAt?.(x, y)?.name !== zone) return false;
    }
    return true;
  };
  for (let r = 0; r <= reach; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (free(anchor.x + dx, anchor.y + dy)) return { x: anchor.x + dx, y: anchor.y + dy };
    }
  }
  return null;
}

export class WauKites {
  constructor(game) {
    this.game = game;
    this.wear = {};        // kite id -> flights flown on the one in hand (saved)
    this.flights = 0;      // flights, ever (saved)
    this.prizes = 0;       // festival prize money, ever (saved)
    this.hung = null;      // the kite hung on its pole at home (saved)
    this.fields = [];      // the windsocks, each { obj, field }
    this.benches = [];
    const w = game.world;
    if (w?.addObject) {
      for (const f of WAU_FIELDS) {
        const at = findOpen(w, w.authoredTile?.(f.anchor) ?? f.anchor, 4, 3);
        if (!at) continue;
        this.fields.push(w.addObject('kite_field', at.x + 1, at.y + 1, { field: f.id }));
        if (f.bench) this.benches.push(w.addObject('wau_bench', at.x + 3, at.y + 1, { field: f.id }));
      }
    }
    // The kite pole at home: a tile just east of the home plot, worked out once.
    const home = game.home?.origin;
    this.poleAt = home && w?.addObject ? findOpen(w, { x: home.x + HOME_W + 1, y: home.y + 2 }, 1, 1,
      [{ x0: home.x - 1, y0: home.y - 1, x1: home.x + HOME_W, y1: home.y + HOME_H }], 8) : null;
  }

  get level() { return this.game.skills.level(SKILL); }
  fieldOf(obj) { return FIELD_BY_ID[obj?.field] || null; }
  wind(obj) { const f = this.fieldOf(obj); return f ? windAt(f, this.game.playMs) : 0; }
  /** XP a flight of `kite` with `caught` gusts pays (before the life-skill rates Skills.addXp adds). */
  flightXp(kite, caught, obj) {
    const k = KITE_BY_ID[kite], perk = k?.perk;
    const perfect = caught === GUST_AT.length ? perk?.perfectXp || 0 : 0;
    const local = perk?.field && perk.field === obj?.field ? perk.fieldXp : 0;
    return (k?.flyXp || 0) * wauFlyMult(this.level) * (FLY_BASE + FLY_GUST * caught) * (1 + perfect + local);
  }

  /** The kites you carry that your level can fly, best first. */
  kites() {
    const lvl = this.level, inv = this.game.inventory;
    return WAU_KITES.filter((k) => k.level <= lvl && inv.count(k.id) > 0).reverse();
  }
  /** The best kite you carry that this field's wind will lift now, or null. */
  bestKite(obj) {
    const wind = this.wind(obj);
    return this.kites().find((k) => k.wind <= wind) || null;
  }
  /** Is the wind all that stops you flying here (too light, or a storm)? */
  calm(obj, kite = null) {
    const f = this.fieldOf(obj), k = kite ? KITE_BY_ID[kite] : this.kites()[0];
    return !!f && this.level >= f.level && !!k && this.game.inventory.count(k.id) > 0 && this.level >= k.level && (!this.wind(obj) || k.wind > this.wind(obj));
  }
  /** Why you can't fly at this field now, or ''. */
  whyNot(obj, kite = null) {
    const g = this.game, f = this.fieldOf(obj);
    if (!f) return 'That is not a kite field.';
    if (this.level < f.level) return `You need a Wau Kite-making level of ${f.level} to fly at the ${f.name.toLowerCase()}.`;
    const mine = this.kites();
    if (!mine.length) return g.inventory && WAU_KITES.some((k) => g.inventory.count(k.id) > 0) ? 'You need a higher Wau Kite-making level to fly those kites.'
      : 'You have no kites to fly. Make one at a kite-maker\'s bench (logs, feathers and a knife).';
    const picked = kite ? KITE_BY_ID[kite] : null;
    if (kite && (!picked || g.inventory.count(kite) <= 0 || this.level < picked.level)) return picked
      ? `You can't fly ${aOrAn(picked.name.toLowerCase())}.` : 'That is not a kite.';
    const wind = this.wind(obj);
    if (!wind) return 'A storm is blowing: every kite is grounded until it passes.';
    const k = picked || this.bestKite(obj);
    if (!k || k.wind > wind) return `The wind here is too light for ${k ? `your ${k.name.toLowerCase()}` : 'your kites'} right now. Try a lighter kite, a windier field, or wait for a gust of weather.`;
    return '';
  }

  // ---------------- Flying (the 'wau' action, game.js) ----------------
  /** Walk to a field's windsock and fly (`kite`, or your best for its wind). */
  fly(obj, kite = null) {
    const g = this.game, why = this.whyNot(obj, kite);
    // Too little wind (or a storm) is only for now: auto fly waits for it at the windsock.
    if (why && !(g.autoGather && this.calm(obj, kite))) { g.msg(why); return false; }
    const cur = g.player.action;
    if (cur?.type === 'wau' && cur.obj === obj && cur.t > 0) return true;   // already flying here
    return g.beginAction({ type: 'wau', obj, kite: kite || (this.bestKite(obj) || this.kites()[0]).id, pick: !!kite, t: 0, caught: 0, tugged: [] }, { x: obj.x, y: obj.y }, true);
  }
  /** The gust whose window is open now in a flight (its index), or -1. */
  gustOpen(a) {
    const duration = gustTicks(a.kite);
    return GUST_AT.findIndex((at) => a.t >= at && a.t < at + duration);
  }
  /** Tug the string: catches the open gust once. Returns whether it caught one. */
  tug() {
    const a = this.game.player.action;
    if (a?.type !== 'wau' || !(a.t > 0)) return false;
    const i = this.gustOpen(a);
    if (i < 0 || a.tugged.includes(i)) return false;
    a.tugged.push(i); a.caught++;
    this.game.bus.emit('wau', 'gust');
    return true;
  }

  tickAction(a) {
    const g = this.game, obj = a.obj;
    if (!g._isReached({ x: obj.x, y: obj.y }, true)) { if (!g.player.isMoving) g.player.clearAction(); return; }
    if (a.t === 0) {
      // A new flight: the kite chosen, else the best this wind lifts now.
      if (!a.pick) a.kite = (this.bestKite(obj) || this.kites()[0])?.id || null;
      const why = this.whyNot(obj, a.kite);
      if (why) {
        if (!g.autoGather || !this.calm(obj, a.kite)) { g.msg(why); g.player.clearAction(); return; }
        if (a.said !== why) { g.msg(why); a.said = why; }   // auto fly waits for the wind (or the storm to pass)
        return;
      }
      a.said = null;
      g.player.stop();
      g.bus.emit('skillpose', { id: 'wau_launch', action: a, duringWork: true, prop: a.kite, target: obj });
    }
    a.t++;
    // Auto fly tugs at the first AUTO_GUSTS gusts as they come.
    if (g.autoGather) { const i = this.gustOpen(a); if (i >= 0 && i < AUTO_GUSTS && !a.tugged.includes(i)) this.tug(); }
    g.bus.emit('wau', GUST_AT.includes(a.t) ? 'gustin' : 'tick');   // (the window's bar and Tug button follow the flight)
    if (a.t < FLIGHT_TICKS) return;
    this._land(a);
    if (g.autoGather && this.kites().length) Object.assign(a, { t: 0, caught: 0, tugged: [] });
    else g.player.clearAction();
    g.bus.emit('wau');
  }

  _land(a) {
    const g = this.game, k = KITE_BY_ID[a.kite];
    g.skills.addXp(SKILL, this.flightXp(k.id, a.caught, a.obj));
    this.flights++;
    const word = ['low', 'steady', 'high', 'sky-high'][a.caught] || 'steady';
    let note = `Your ${k.name.toLowerCase()} flies ${word} and lands softly.`;
    if (isFestival(g)) {
      const prize = Math.max(1, Math.round(k.value * FESTIVAL_PRIZE * (1 + a.caught / GUST_AT.length) * (1 + (k.perk?.prize || 0))));
      g.inventory.add('coins', prize);
      this.prizes += prize;
      note += ` Kite festival prize: ${prize.toLocaleString('en-GB')} coins!`;
    }
    // Wear: a kite lasts KITE_FLIGHTS flights.
    this.wear[k.id] = (this.wear[k.id] || 0) + 1;
    if (this.wear[k.id] >= KITE_FLIGHTS) {
      this.wear[k.id] = 0;
      g.inventory.remove(k.id, 1);
      note += ` It has flown its last: its paper is worn through.`;
    }
    g.msg(note);
    g.bus.emit('sfx', 'gather:wau');
    g.saveSoon = true;
  }

  kiteName(id) { return KITE_BY_ID[id]?.name.toLowerCase() || 'kite'; }
  /** The Life skills shortcut: to the windiest field your level may use where
   *  one of your kites flies now (else the first field), auto fly on. */
  goFly({ openWindow = true } = {}) {
    const g = this.game, ok = this.fields.filter((o) => this.level >= (this.fieldOf(o)?.level || 1));
    const pick = [...ok].reverse().find((o) => this.bestKite(o)) || ok[0];
    if (!pick) return false;
    if (!g.autoGather) g.toggleAutoGather(true);
    return g.goToObject(pick, openWindow ? null : () => this.fly(pick));
  }

  // ---------------- The kite at home ----------------
  /** Hang a kite you carry on the pole beside your home (it stays there; the kite is used). */
  hang(kite) {
    const g = this.game, k = KITE_BY_ID[kite];
    if (!g.home?.owned) { g.msg('Buy the kampong plot in Kranji first: the kite pole goes beside your home.'); return false; }
    if (!this.poleAt) { g.msg('There is no room beside your home for a kite pole.'); return false; }
    if (!k || g.inventory.count(k.id) <= 0) { g.msg('You have no such kite to hang.'); return false; }
    g.inventory.remove(k.id, 1);
    this.hung = k.id;
    this.placePole();
    g.msg(`You hang your ${k.name.toLowerCase()} on the pole beside your home. It turns gently in the breeze.`, 'level');
    g.bus.emit('wau');
    g.saveSoon = true;
    return true;
  }
  placePole() {
    const w = this.game.world, at = this.poleAt;
    if (!this.hung || !at || !this.game.home?.owned) return;
    const there = w.objectAt(at.x, at.y);
    if (there && there.objId !== 'wau_pole') return;
    this.pole = there || w.addObject('wau_pole', at.x, at.y);
    this.pole.kite = this.hung;
  }

  // ---------------- Saving ----------------
  serialize() { return { wear: { ...this.wear }, flights: this.flights, prizes: this.prizes, hung: this.hung }; }
  load(data) {
    if (!data || typeof data !== 'object') return;
    const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
    this.wear = {};
    if (data.wear && typeof data.wear === 'object') for (const [id, n] of Object.entries(data.wear)) if (KITE_BY_ID[id]) this.wear[id] = Math.min(KITE_FLIGHTS - 1, num(n));
    this.flights = num(data.flights); this.prizes = num(data.prizes);
    this.hung = KITE_BY_ID[data.hung] ? data.hung : null;
    this.placePole();
  }
}

const aOrAn = (w) => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
