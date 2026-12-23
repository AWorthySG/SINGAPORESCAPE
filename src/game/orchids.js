import { awardFieldFind } from './fieldwork.js';
// Orchid Breeding (src/data/orchids.js): the orchid houses, their pots, and the
// work done at them.
//
// A pot is an ordinary world object ('orchid_pot', placed at run time, so
// world.js and its seeded layout are left alone) holding the orchid growing in
// it: `kind` (an orchid id, or null), `growLeft` and `growTotal` (ticks), as a
// farm patch holds its crop. Every game tick each potted orchid grows a tick;
// at none left it blooms, and stays in bloom until you cut it.
//
// The work is the 'orchid' player action (game.js hands its tick here): walk to
// a pot, then a job of a few ticks (ORCHID_TICKS) before it pays: pot a
// seedling, cut a bloom, or cross two blooms. With auto gather on, a finished
// job moves straight on to the next in the same house (a bloom to cut, then an
// empty pot to fill with your best seedling) and waits there while they grow,
// so an hour at an orchid house is an honest hour: walking, working and
// waiting (tools/balance/orchidxp.mjs measures it, as hawkerxp.mjs does the
// stall's).
//
// Saved as game.orchids (save.js): the pots, the registry, the shade-house tier
// and totals. Optional on load: an older save starts at level 1 with empty pots.
import { getItem } from '../data/items.js';
import { resourceTier } from '../data/resourcelevels.js';
import { ORCHIDS, ORCHID_BY_ID, hybridOf, ORCHID_TICKS, POT_SHARE, CROSS_SEEDLINGS, KEIKI_CHANCE,
  REGISTER_XP, REGISTER_COINS, NURSERY_MARKUP, BOTANIC_ANCHOR, BOTANIC_SIZE, BOTANIC_POTS, BOTANIC_BOARD,
  SHADE_SIZE, SHADE_POTS, SHADE_BOARD, SHADE_TIERS, REGISTRY_PAGE } from '../data/orchids.js';
import { HOME_W, HOME_H } from './home.js';
import { gatherCycleTicks, unlockFx } from './skillunlocks.js';
import { specialtyRate } from './lifespecialties.js';
import { makeXp } from './skilling.js';
import { TICK_MS } from '../config.js';
import { TERRAIN } from '../data/world.js';

const SKILL = 'orchids';
const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

// Orchid Breeding pays each job's listed XP times this multiple at your tier,
// eased between the listed tiers on a log scale (as Hawkering's is) and held
// past the last. Fitted with `node tools/balance/orchidxp.mjs --fit` so an hour
// at the Botanic orchid house at your level, auto gather on and your best
// seedlings in the pack, pays the gathering skills' hour (Mining, Woodcutting
// and Fishing at their best).
export const ORCHID_XP_MULT = [[1, 140], [10, 160], [30, 220], [45, 430], [60, 400], [99, 320], [150, 470], [200, 830], [300, 1500], [500, 930], [700, 740]];
export function orchidXpMult(level) {
  const lvl = resourceTier(level);
  const t = ORCHID_XP_MULT;
  if (lvl <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    const [l1, m1] = t[i];
    if (lvl > l1) continue;
    const [l0, m0] = t[i - 1];
    return m0 * (m1 / m0) ** (Math.log(lvl / l0) / Math.log(l1 / l0));
  }
  return t[t.length - 1][1];
}

const GRASSY = new Set([TERRAIN.GRASS, TERRAIN.DARKGRASS]);
/** The first free w x h patch of open ground found spiralling out from `anchor`
 *  (none of `avoid`'s rectangles touched; with `grassy`, all of it grass, not a
 *  quarry's sand or a road): { x, y } or null. Deterministic. */
export function findPatch(world, anchor, w, h, avoid = [], reach = 24, grassy = false) {
  const hit = (x, y) => avoid.some((r) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1);
  const zone = world.zoneAt?.(anchor.x, anchor.y)?.name;
  const free = (x0, y0) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      if (!world.inBounds(x, y) || world.isBlocked(x, y) || world.objectAt(x, y) || hit(x, y)) return false;
      if (grassy && !GRASSY.has(world.terrainAt(x, y))) return false;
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

export class OrchidHouse {
  constructor(game) {
    this.game = game;
    this.registry = {};     // hybrid id -> sprays cut of it, once registered (saved)
    this.shade = 0;         // the shade-house's tier (SHADE_TIERS), built with Construction (saved)
    this.potted = 0; this.cut = 0; this.crossed = 0;   // totals, ever (saved)
    this.today = { cut: 0, sprays: 0 };   // this session (not saved)
    this.pots = { botanic: [], home: [] };
    const w = game.world;
    this.origin = w?.addObject ? findPatch(w, w.authoredTile?.(BOTANIC_ANCHOR) ?? BOTANIC_ANCHOR, ...BOTANIC_SIZE, [], 24, true) : null;
    if (this.origin) {
      this.board = w.addObject('orchid_board', this.origin.x + BOTANIC_BOARD[0], this.origin.y + BOTANIC_BOARD[1], { house: 'botanic' });
      this.pots.botanic = BOTANIC_POTS.map(([dx, dy], slot) => w.addObject('orchid_pot', this.origin.x + dx, this.origin.y + dy, { house: 'botanic', slot, kind: null, growLeft: 0 }));
    }
    // The shade-house's strip: beside the home plot, never on it (the plot is
    // open ground until it's built on), worked out once so it never moves.
    const home = game.home?.origin;
    this.shadeOrigin = home && w?.addObject ? findPatch(w, { x: home.x, y: home.y + HOME_H + 1 }, ...SHADE_SIZE,
      [{ x0: home.x - 1, y0: home.y - 1, x1: home.x + HOME_W, y1: home.y + HOME_H }], 16) : null;
    game.bus?.on?.('tick', () => this.tick());
  }

  get level() { return this.game.skills.level(SKILL); }
  /** Every pot, both houses. */
  allPots() { return [...this.pots.botanic, ...this.pots.home]; }
  /** A pot's state: 'empty', 'growing' or 'bloom'. */
  stateOf(pot) { return !pot?.kind ? 'empty' : pot.growLeft > 0 ? 'growing' : 'bloom'; }
  /** How far a potted orchid has grown, 0..1. */
  progress(pot) { return !pot?.kind ? 0 : pot.growTotal ? Math.max(0, Math.min(1, 1 - pot.growLeft / pot.growTotal)) : 1; }

  // ---------------- XP ----------------
  /** XP potting one of `kind` pays (before the life-skill rates Skills.addXp adds). */
  potXp(kind) { return (ORCHID_BY_ID[kind]?.xp || 0) * POT_SHARE * orchidXpMult(this.level) * specialtyRate(this.game, 'tend-orchids'); }
  /** XP cutting a bloom of `kind` pays (a cross pays a cut of its hybrid's). */
  cutXp(kind) { return (ORCHID_BY_ID[kind]?.xp || 0) * (1 - POT_SHARE) * orchidXpMult(this.level) * specialtyRate(this.game, 'tend-orchids'); }
  /** A pot's whole cycle at your level, as Skills.addXp adds it: for the window and the guide. */
  cycleXp(kind) { return this.game.skills.xpAtLevel(SKILL, this.potXp(kind) + this.cutXp(kind), 'resource'); }

  /** Ticks a `kind` takes to bloom in a house: Orchid Breeding's unlocks and a misted shade-house grow it faster. */
  growTicks(kind, house) {
    const o = ORCHID_BY_ID[kind];
    if (!o) return 0;
    const faster = (unlockFx(this.game, SKILL).grow || 0) + (house === 'home' ? SHADE_TIERS[this.shade]?.grow || 0 : 0);
    return gatherCycleTicks(o.grow, faster);
  }

  /** The seedlings you carry that your level can pot, best first: [orchid]. */
  seedlings() {
    const lvl = this.level, inv = this.game.inventory;
    return ORCHIDS.filter((o) => o.level <= lvl && inv.count(o.seedling) > 0).reverse();
  }

  // ---------------- Starting work ----------------
  /** Tapped a pot: cut a bloom, pot your best seedling in an empty one, or see how it's growing. */
  tend(pot, kind = null) {
    const g = this.game, st = this.stateOf(pot);
    if (st === 'bloom') return this.start(pot, 'cut');
    if (st === 'growing') {
      const o = ORCHID_BY_ID[pot.kind];
      g.msg(`The ${o.name.toLowerCase()} is growing (${Math.round(100 * this.progress(pot))}%). About ${Math.ceil(pot.growLeft * TICK_MS / 1000)}s until it blooms.`);
      return false;
    }
    const pick = kind ? ORCHID_BY_ID[kind] : this.seedlings()[0];
    if (!pick) {
      g.msg(this.ownSeedlings().length ? 'You need a higher Orchid Breeding level to pot those seedlings.'
        : 'You have no orchid seedlings to pot. The farm shops sell them, and the orchid house board sells registered hybrids.');
      return false;
    }
    return this.start(pot, 'pot', pick.id);
  }
  /** Every orchid seedling you carry, whatever its level. */
  ownSeedlings() { return ORCHIDS.filter((o) => this.game.inventory.count(o.seedling) > 0); }

  /** Walk to `pot` and do a job there ('pot' with `kind`, 'cut', or 'cross' with the father pot). */
  start(pot, job, kind = null, father = null) {
    const g = this.game, why = this.whyNot(pot, job, kind, father);
    if (why) { g.msg(why); return false; }
    // Tapping the pot again mid-job carries on with it (neither faster nor from the start).
    const cur = g.player.action;
    if (cur?.type === 'orchid' && cur.obj === pot && cur.job === job && cur.kind === kind && cur.father === father) return true;
    return g.beginAction({ type: 'orchid', obj: pot, job, kind, father, t: 0 }, { x: pot.x, y: pot.y }, true);
  }

  /** Why a job can't be done now, or ''. */
  whyNot(pot, job, kind, father) {
    const g = this.game, st = this.stateOf(pot);
    if (!pot) return 'There is no pot there.';
    if (job === 'pot') {
      const o = ORCHID_BY_ID[kind];
      if (st !== 'empty') return 'That pot already has an orchid in it.';
      if (!o) return 'Pot what?';
      if (this.level < o.level) return `You need an Orchid Breeding level of ${o.level} to pot ${aOrAn(o.name.toLowerCase())}.`;
      if (g.inventory.count(o.seedling) <= 0) return `You have no ${o.name.toLowerCase()} seedlings.`;
      return '';
    }
    if (job === 'cut') return st === 'bloom' ? '' : 'That orchid is not in bloom yet.';
    if (job === 'cross') {
      if (st !== 'bloom' || this.stateOf(father) !== 'bloom' || father === pot) return 'Crossing needs two orchids in bloom.';
      if (father.house !== pot.house) return 'Both orchids must bloom in the same orchid house.';
      const h = hybridOf(pot.kind, father.kind);
      if (!h) return `A ${ORCHID_BY_ID[pot.kind].name.toLowerCase()} and a ${ORCHID_BY_ID[father.kind].name.toLowerCase()} make no hybrid.`;
      if (this.level < h.level) return `You need an Orchid Breeding level of ${h.level} to breed ${h.name}.`;
      return '';
    }
    return '';
  }

  /** The crosses you could make now in `house`: [{ mother, father, hybrid }] (one per hybrid). */
  crosses(house) {
    const bloom = (this.pots[house] || []).filter((p) => this.stateOf(p) === 'bloom'), out = [], seen = new Set();
    for (const a of bloom) for (const b of bloom) {
      if (a === b) continue;
      const h = hybridOf(a.kind, b.kind);
      if (!h || seen.has(h.id) || h.level > this.level) continue;
      seen.add(h.id);
      out.push({ mother: a, father: b, hybrid: h });
    }
    return out;
  }

  // ---------------- The 'orchid' action (game.js) ----------------
  tickAction(a) {
    const g = this.game, pot = a.obj;
    if (!g._isReached({ x: pot.x, y: pot.y }, true)) { if (!g.player.isMoving) g.player.clearAction(); return; }
    if (a.job === 'wait') {
      // Auto gather, with every pot growing: wait here for the next bloom.
      if (!g.autoGather) { g.player.clearAction(); return; }
      const next = this.nextJob(pot.house);
      if (next) this.start(next.pot, next.job, next.kind);
      return;
    }
    if (this.whyNot(pot, a.job, a.kind, a.father)) { this._after(a); return; }   // (someone else's cut, a seedling gone)
    g.player.stop();
    a.t = (a.t || 0) + 1;
    if (a.t === 1) g.bus.emit('skillpose', { action: a, duringWork: true, target: pot });
    if (a.t < ORCHID_TICKS[a.job]) return;
    if (a.job === 'pot') this._pot(pot, a.kind);
    else if (a.job === 'cut') this._cut(pot);
    else if (a.job === 'cross') this._cross(pot, a.father);
    this._after(a);
  }

  /** After a job: with auto gather on, straight on to the next in the house (or wait there); else stop. */
  _after(a) {
    const g = this.game;
    // A Fieldwork order chooses its own flower, including when to stop.
    if (!g.autoGather || g._autoLife?.fieldTend) { g.player.clearAction(); return; }
    const next = this.nextJob(a.obj.house);
    if (next) this.start(next.pot, next.job, next.kind);
    else g.player.setAction({ type: 'orchid', obj: a.obj, job: 'wait', t: 0 });
  }

  /** Auto gather's next job in a house: the nearest bloom to cut, else the nearest
   *  empty pot to fill with your best seedling; null while everything grows. */
  nextJob(house) {
    const here = this.game.playerTile(), pots = this.pots[house] || [];
    const near = (list) => list.reduce((b, p) => (!b || cheb(p, here) < cheb(b, here) ? p : b), null);
    const bloom = near(pots.filter((p) => this.stateOf(p) === 'bloom'));
    if (bloom) return { pot: bloom, job: 'cut' };
    const seed = this.seedlings()[0];
    const empty = seed && near(pots.filter((p) => this.stateOf(p) === 'empty'));
    return empty ? { pot: empty, job: 'pot', kind: seed.id } : null;
  }

  // ---------------- The jobs themselves ----------------
  _pot(pot, kind) {
    const g = this.game, o = ORCHID_BY_ID[kind];
    g.inventory.remove(o.seedling, 1);
    pot.kind = o.id; pot.growTotal = pot.growLeft = this.growTicks(o.id, pot.house);
    g.skills.addXp(SKILL, this.potXp(o.id), 'resource');
    this.potted++;
    g.msg(`You pot the ${o.name.toLowerCase()}. It will bloom in about ${Math.ceil(pot.growLeft * TICK_MS / 1000)}s.`);
    g.bus.emit('sfx', 'interact:plant');
    g.bus.emit('orchids');
    g.saveSoon = true;
  }

  _cut(pot) {
    const g = this.game, o = ORCHID_BY_ID[pot.kind], fx = unlockFx(g, SKILL);
    let n = o.sprays[0] + Math.floor(Math.random() * (o.sprays[1] - o.sprays[0] + 1));
    if (fx.spray && Math.random() < fx.spray) n++;
    g.inventory.add(o.spray, n);
    g.bus?.emit('skill-yield', { skill: SKILL, id: o.spray, qty: n });
    awardFieldFind(g, o.spray, 1);
    g.skills.addXp(SKILL, this.cutXp(o.id), 'resource');
    this.cut++; this.today.cut++; this.today.sprays += n;
    pot.kind = null; pot.growLeft = 0; pot.growTotal = undefined;
    g.spawnSparkle?.({ x: pot.x, y: pot.y }, o.petal, 10);
    g.msg(`You cut ${n} ${o.name.toLowerCase()} spray${n > 1 ? 's' : ''}.`);
    // A keiki: a baby plant on the old stem, to pot again.
    if (Math.random() < KEIKI_CHANCE + (fx.keiki || 0)) { g.inventory.add(o.seedling, 1); g.msg(`A keiki grows on the old stem: ${aOrAn(o.name.toLowerCase())} seedling.`); }
    if (o.hybrid) this._register(o, n);
    g.bus.emit('sfx', 'gather:farming');
    g.bus.emit('orchids');
    g.saveSoon = true;
  }

  /** A hybrid's cut: the first registers it (XP, coins, the Collection log); every one counts. */
  _register(o, n) {
    const g = this.game, first = !this.registry[o.id];
    this.registry[o.id] = (this.registry[o.id] || 0) + n;
    g.collection?.record(REGISTRY_PAGE, o.spray, n);
    if (!first) return;
    const coins = o.value * REGISTER_COINS;
    g.inventory.add('coins', coins);
    g.skills.addXp(SKILL, (this.potXp(o.id) + this.cutXp(o.id)) * REGISTER_XP);
    g.banner?.(`<span class="big">Orchid registered!</span>${o.name} joins the Orchid Registry`);
    g.msg(`${o.name} is registered: the first of its kind in the Orchid Registry. The orchid house gives you ${coins.toLocaleString('en-GB')} coins, and its nursery now sells its seedlings.`, 'level');
    if (g.player) g.spawnSparkle?.(g.player, '#f8d0f0', 16);
  }

  _cross(mother, father) {
    const g = this.game, h = hybridOf(mother.kind, father.kind);
    g.inventory.add(h.seedling, CROSS_SEEDLINGS);
    g.skills.addXp(SKILL, this.cutXp(h.id), 'resource');
    this.crossed++;
    // The pollinated flower sets its seed pod: its bloom is spent, and the pot is ready for one of the seedlings.
    mother.kind = null; mother.growLeft = 0; mother.growTotal = undefined;
    g.spawnSparkle?.({ x: mother.x, y: mother.y }, h.petal, 12);
    g.msg(`You cross the ${ORCHID_BY_ID[father.kind].name.toLowerCase()}'s pollen onto the flower. Its seed pod gives ${CROSS_SEEDLINGS} ${h.name} seedlings.${this.registry[h.id] ? '' : ' Grow one to bloom to register it!'}`, 'level');
    g.bus.emit('sfx', 'interact:plant');
    g.bus.emit('orchids');
    g.saveSoon = true;
  }

  /** Every game tick: each potted orchid grows a tick, and says when it blooms nearby. */
  tick() {
    const g = this.game;
    for (const p of this.allPots()) {
      if (!p.kind || !(p.growLeft > 0)) continue;
      if (--p.growLeft === 0) {
        if (g.player && cheb(p, g.player) < 30) g.msg(`Your ${ORCHID_BY_ID[p.kind].name.toLowerCase()} is in bloom.`, 'level');
        g.bus.emit('orchids');
      }
    }
  }
  // ---------------- The Life skills shortcut (quickbar.js) ----------------
  /** The pot that needs you most: the nearest bloom, else the nearest empty pot
   *  while you carry a seedling you can pot; null when everything grows. */
  potToTend() {
    const here = this.game.playerTile(), seed = this.seedlings().length > 0;
    let best = null, rank = 2, bd = Infinity;
    for (const p of this.allPots()) {
      const st = this.stateOf(p), r = st === 'bloom' ? 0 : st === 'empty' && seed ? 1 : 2;
      const d = cheb(p, here);
      if (r < rank || (r === rank && r < 2 && d < bd)) { best = p; rank = r; bd = d; }
    }
    return rank < 2 ? best : null;
  }
  /** The shortcut's one-line note. */
  hint() {
    const bloom = this.allPots().filter((p) => this.stateOf(p) === 'bloom').length;
    return bloom ? `${bloom} in bloom to cut` : this.seedlings().length ? 'Pot your seedlings' : 'Buy seedlings at a farm shop';
  }
  /** Go to the pot that needs you, auto gather on, and tend it there. */
  goTend() {
    const g = this.game, pot = this.potToTend();
    if (!pot) {
      g.msg(this.seedlings().length ? 'Every pot is busy growing: come back when an orchid blooms.'
        : 'Nothing is in bloom and you have no seedlings to pot. Farmer Lim sells species seedlings; the orchid house board sells registered hybrids.', 'system');
      if (this.board && !this.seedlings().length) g.goToObject?.(this.board);
      return false;
    }
    if (!g.autoGather) g.toggleAutoGather(true);
    return g.goToObject(pot);
  }

  /** Is anything in bloom at the Botanic orchid house? (Photography's orchid assignment.) */
  inBloom(house = 'botanic') { return (this.pots[house] || []).some((p) => this.stateOf(p) === 'bloom'); }

  // ---------------- The nursery ----------------
  /** What a registered hybrid's seedling costs at the nursery. */
  nurseryPrice(id) { return Math.round((ORCHID_BY_ID[id]?.value || 0) * NURSERY_MARKUP); }
  nurseryLimit(id) {
    const o = ORCHID_BY_ID[id], bag = this.game.inventory;
    if (!o?.hybrid || !this.registry[id]) return 0;
    // Pay from the pack only. Both the total and the resulting stack have
    // to fit in an exact integer, even for a character with a large fortune.
    const affordable = Math.floor(Math.min(Number.MAX_SAFE_INTEGER, bag.count('coins')) / this.nurseryPrice(id));
    const room = Number.MAX_SAFE_INTEGER - bag.count(o.seedling);
    return Math.max(0, Math.min(affordable, room, bag.canAdd(o.seedling, affordable)));
  }
  /** Buy `n` of a registered hybrid's seedlings. */
  buySeedlings(id, n = 1) {
    if (!Number.isSafeInteger(n) || n < 1) return false;
    const g = this.game, o = ORCHID_BY_ID[id], cost = this.nurseryPrice(id) * n;
    if (!o?.hybrid || !this.registry[id]) { g.msg('The nursery sells only hybrids in the Orchid Registry.'); return false; }
    if (!Number.isSafeInteger(cost) || cost < 1) return false;
    if (g.inventory.count('coins') < cost) { g.msg(`That costs ${cost.toLocaleString('en-GB')} coins.`); return false; }
    if (n > this.nurseryLimit(id)) { g.msg('Make room for the seedlings first.'); return false; }
    const held = g.inventory.hold();
    try {
      g.inventory.remove('coins', cost);
      g.inventory.add(o.seedling, n);
    } finally { if (held) g.inventory.release(); }
    g.saveSoon = true;
    g.msg(`You buy ${n} ${o.name} seedling${n > 1 ? 's' : ''}.`);
    g.bus.emit('sfx', 'interact:buy');
    g.bus.emit('orchids');
    return true;
  }

  // ---------------- The shade-house (Construction) ----------------
  nextShade() { return SHADE_TIERS[this.shade + 1] || null; }
  /** Why the next shade-house tier can't be built now, or ''. */
  whyNotShade() {
    const g = this.game, next = this.nextShade(), home = g.home;
    if (!home?.owned) return 'Buy the kampong plot in Kranji first: the shade-house goes beside your home.';
    if (!this.shadeOrigin) return 'There is no room beside your home for a shade-house.';
    if (!next) return 'Your orchid conservatory is as good as it gets.';
    if (g.skills.level('construction') < next.level) return `You need a Construction level of ${next.level} to build that.`;
    if (!g.hasTool?.('hammer')) return 'You need a hammer to build.';
    if (!home.canPay(next.cost)) return 'You need more materials (your pack and bank are counted).';
    return '';
  }
  buildShade() {
    const g = this.game, next = this.nextShade(), why = this.whyNotShade();
    if (why) { g.msg(why); return false; }
    g.home._pay(next.cost);
    this.shade++;
    this.placeHome();
    const xp = makeXp(g, 'construction', next.xp || 0);
    if (xp > 0) g.skills.addXp('construction', xp, 'resource');
    g.bus.emit('sfx', 'make:construction');
    g.msg(`You build: ${next.name}. ${next.desc}.`, 'level');
    g.bus.emit('orchids');
    g.saveSoon = true;
    return true;
  }
  /** Put up the shade-house's pots and board for its tier (never takes any down). */
  placeHome() {
    const g = this.game, w = g.world, o = this.shadeOrigin;
    if (!o || !g.home?.owned || !this.shade) return;
    const put = (id, dx, dy, extra) => {
      const there = w.objectAt(o.x + dx, o.y + dy);
      if (there) return there.objId === id ? there : null;
      return w.addObject(id, o.x + dx, o.y + dy, extra);
    };
    if (!this.homeBoard) this.homeBoard = put('orchid_board', ...SHADE_BOARD, { house: 'home' });
    const n = SHADE_TIERS[this.shade].pots;
    for (let slot = this.pots.home.length; slot < n; slot++) {
      const pot = put('orchid_pot', ...SHADE_POTS[slot], { house: 'home', slot, kind: null, growLeft: 0 });
      if (pot) this.pots.home.push(pot);
    }
  }

  // ---------------- Saving ----------------
  serialize() {
    const pots = (list) => list.map((p) => (p.kind ? { kind: p.kind, left: p.growLeft, total: p.growTotal } : null));
    return { registry: { ...this.registry }, shade: this.shade, potted: this.potted, cut: this.cut, crossed: this.crossed,
      botanic: pots(this.pots.botanic), home: pots(this.pots.home) };
  }
  /** Load saved orchids (older saves have none: empty pots, no shade-house). After the home has loaded. */
  load(data) {
    if (!data || typeof data !== 'object') return;
    const num = (v, hi = Infinity) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(hi, Math.floor(v))) : 0);
    this.registry = {};
    if (data.registry && typeof data.registry === 'object') {
      for (const [id, n] of Object.entries(data.registry)) if (ORCHID_BY_ID[id]?.hybrid && n > 0) this.registry[id] = num(n);
    }
    this.shade = num(data.shade, SHADE_TIERS.length - 1);
    this.potted = num(data.potted); this.cut = num(data.cut); this.crossed = num(data.crossed);
    this.placeHome();
    for (const house of ['botanic', 'home']) {
      const saved = Array.isArray(data[house]) ? data[house] : [];
      this.pots[house].forEach((p, i) => {
        const s = saved[i];
        if (!s || !ORCHID_BY_ID[s.kind]) { p.kind = null; p.growLeft = 0; p.growTotal = undefined; return; }
        p.kind = s.kind;
        p.growLeft = num(s.left);
        p.growTotal = Number.isFinite(s.total) && s.total > 0 && s.total >= p.growLeft ? s.total : undefined;
      });
    }
  }
}

const aOrAn = (w) => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
