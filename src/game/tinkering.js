// Tinkering's rules (the tables are in src/data/tinkering.js, the windows in
// src/ui/tinkerui.js): the tinker's benches, taking spare gear apart for parts,
// and the gadgets that help the life skills.
//
// Cogs, gadgets and repair kits are ordinary recipes at the bench (Game.startRecipe,
// skilling.js resolveRecipe), so batches, "Tinker all here", the skill unlocks
// and the level haul all work as they do for Construction. What is new here:
//
//   Gadgets   a gadget in your pack adds a small bonus to the life skill it
//             serves, on top of that skill's unlocks (skillunlocks.js asks
//             gadgetFx from unlockFx, so the skill guide's rates show it too).
//             Only the best one of a skill's kinds counts, and only while it
//             isn't worn out. Each use wears it (wearGadget, after a gather or a
//             make that worked); worn out, it patches itself up with a repair
//             kit from your pack if you carry one, else it waits for one.
//             Wear belongs to the gadget's item id (as refine stars do), so it
//             outlasts a bank trip.
//   Taking apart  spare gear at the bench becomes scrap, fine and boss parts,
//             with a little Tinkering XP (salvage.js's worth decides how much).
//
// Kept out of game.js: the game makes one Tinkering, like Home and HawkerStall.
import { getItem, ITEMS } from '../data/items.js';
import { BOSS_REWARDS } from '../data/bossRewards.js';
import { HOME_W, HOME_H } from './home.js';
import { gearWorth, isSalvageable, isUniqueGear, bulkPicks } from './salvage.js';
import { makeXp } from './skilling.js';
import {
  GADGET_KINDS, GRADES, GRADE_BY_ID, parseGadget, gadgetsFor, gadgetFxText, REPAIR_KIT, SCRAP, FINE, BOSS, DISASSEMBLE,
} from '../data/tinkering.js';
import { EQUIP_SLOTS } from './equipment.js';
import { aOrAn } from '../core/utils.js';
import { placementStep } from './bakedPlacements.js';

// ---------------- The benches ----------------
// Placed at run time beside each lumber yard's town (construction.js), on the
// first free patch near the anchor in its region: the seeded world is untouched.
export const BENCH_ANCHORS = [
  { name: 'Kampong Glam', zone: 'Kampong Glam', x: 54, y: 66 },
  { name: 'Kranji', zone: 'Kranji Farmlands', x: 436, y: 146 },
];
/** A 3 x 3 free patch for a bench near the anchor, inside its region, clear of
 *  the home plot, of every townsperson's spot (a tile to spare, so nobody's daily
 *  round is walled in) and of every aggressive monster's reach (`npcs`, as they
 *  spawn); or null. */
export function findBench(world, home, anchor, npcs = []) {
  const center = world.authoredTile?.(anchor) ?? anchor, plot = home?.origin;
  const folk = new Set();
  for (const n of npcs) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) folk.add(`${(n.spawnX ?? n.x) + dx},${(n.spawnY ?? n.y) + dy}`);
  const foes = npcs.filter((n) => n.attackable && n.def?.aggressive)
    .map((n) => ({ x: n.spawnX ?? n.x, y: n.spawnY ?? n.y, r: (n.wander || 0) + Math.max(n.def.aggroRange || 4, n.def.boss ? 8 : 0) + 2 }));
  const free = (x0, y0) => {
    if (plot && !(x0 + 3 < plot.x - 1 || x0 > plot.x + HOME_W || y0 + 3 < plot.y - 1 || y0 > plot.y + HOME_H)) return false;
    for (let y = y0; y < y0 + 3; y++) for (let x = x0; x < x0 + 3; x++) {
      if (!world.inBounds(x, y) || world.isBlocked(x, y) || world.objectAt(x, y)) return false;
      if (anchor.zone && world.zoneAt?.(x, y)?.name !== anchor.zone) return false;
      if (folk.has(`${x},${y}`) || foes.some((f) => Math.abs(f.x - x) <= f.r && Math.abs(f.y - y) <= f.r)) return false;
    }
    return true;
  };
  for (let r = 0; r <= 30; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (free(center.x + dx, center.y + dy)) return { x: center.x + dx, y: center.y + dy };
    }
  }
  return null;
}
export function placeTinkerBenches(game) {
  const w = game.world, out = [];
  if (!w?.addObject) return out;
  const step = placementStep(w, 'tinkerBenches');   // a prepared island knows the spots (bakedPlacements.js)
  for (const a of BENCH_ANCHORS) {
    const at = step.pick(() => findBench(w, game.home, a, game.npcs || []));
    if (!at) continue;
    w.addObject('tinker_bench', at.x + 1, at.y + 1);
    out.push({ name: a.name, zone: a.zone, x: at.x + 1, y: at.y + 1 });
  }
  return out;
}

// Boss gear: a boss unique, a signature weapon or a boss's reward drop.
const BOSS_GEAR = new Set(Object.values(BOSS_REWARDS).flat().map((r) => r.id));
export const isBossGear = (id) => isUniqueGear(id) || BOSS_GEAR.has(id) || !!ITEMS[id]?.signature;

/** What taking a copy of `id` (quality `q`) apart gives: { scrap, fine, boss: [lo, hi], xp } (XP as listed). */
export function partsOf(id, q = 'plain') {
  if (!isSalvageable(id)) return null;
  const w = gearWorth(id, q), it = getItem(id), lvl = Math.max(1, ...Object.values(it.equip?.req || {}));
  const D = DISASSEMBLE, good = lvl >= D.fineLevel || D.fineQuality.includes(q);
  return { scrap: Math.max(1, Math.round(w * D.scrapPerWorth)), fine: good ? Math.max(1, Math.round(w * D.finePerWorth)) : 0,
    boss: isBossGear(id) ? D.boss : null, xp: Math.round(D.xpPerWorth * w * 10) / 10 };
}

export class Tinkering {
  constructor(game) {
    this.game = game;
    this.wear = {};        // gadget item id -> uses left before it needs a repair (absent: as good as new)
    this.takenApart = 0;   // pieces taken apart in all (the guide's count)
    this.benches = placeTinkerBenches(game);
  }

  // ---------------- Gadgets ----------------
  /** Uses left on gadget `id` before it needs a repair. */
  usesLeft(id) { const g = parseGadget(id); return g ? (this.wear[id] ?? g.grade.uses) : 0; }
  /** Does gadget `id` wear with use? (The island gadgets don't: their orders are few.) */
  wears(id) { const g = parseGadget(id); return !!g && !GADGET_KINDS[g.kind].noWear; }

  /** The gadget working for `skill` now: the best grade of its kinds in your pack
   *  that isn't worn out ({ id, kind, grade }), or null. */
  gadgetFor(skill) {
    const kinds = gadgetsFor(skill);
    if (!kinds.length) return null;
    let best = null;
    for (const s of this.game.inventory.slots) {
      const g = s && parseGadget(s.id);
      if (!g || !kinds.includes(g.kind) || this.usesLeft(s.id) <= 0) continue;
      if (!best || g.grade.level > best.grade.level) best = { id: s.id, ...g };
    }
    return best;
  }

  /** Add the working gadget's bonus for `skill` to unlock effects `fx` (skillunlocks.js unlockFx). */
  addFx(skill, fx) {
    const g = this.gadgetFor(skill);
    if (!g) return fx;
    const k = GADGET_KINDS[g.kind].fx;
    fx[k] = (fx[k] || 0) + g.grade.fx[k];
    return fx;
  }

  /** One use of `skill`'s working gadget (after a gather or a make that worked).
   *  Worn out, it takes a repair kit from your pack if there is one. */
  wearGadget(skill) {
    const g = this.gadgetFor(skill);
    if (!g || !this.wears(g.id)) return;
    const left = this.usesLeft(g.id) - 1;
    this.wear[g.id] = left;
    if (left > 0) return;
    const name = getItem(g.id).name.toLowerCase();
    if (this.game.inventory.count(REPAIR_KIT) > 0) {
      this.game.inventory.remove(REPAIR_KIT, 1);
      delete this.wear[g.id];
      this.game.msg(`Your ${name} is worn out: you patch it up with a repair kit, good as new.`);
    } else {
      this.game.msg(`Your ${name} is worn out. Carry a repair kit (Tinkering) and it will patch itself up.`, 'system');
    }
    this.game.saveSoon = true;
  }

  /** Your gadgets in the pack: [{ id, kind, grade, left, skills, text }] (the bench window). */
  carried() {
    const out = [], seen = new Set();
    for (const s of this.game.inventory.slots) {
      const g = s && parseGadget(s.id);
      if (!g || seen.has(s.id)) continue;
      seen.add(s.id);
      const K = GADGET_KINDS[g.kind];
      out.push({ id: s.id, ...g, left: this.usesLeft(s.id), wears: !K.noWear, skills: K.skills, text: gadgetFxText(K.fx, g.grade.fx[K.fx], K.skills[0]) });
    }
    return out;
  }

  // ---------------- Taking gear apart ----------------
  /** Why bag slot `index` can't be taken apart, or ''. */
  whyNotApart(index) {
    const s = this.game.inventory.slotAt(index);
    if (!s || !isSalvageable(s.id)) return 'Only gear with stats can be taken apart.';
    if (getItem(s.id).gadget) return 'That is one of your gadgets.';
    return '';
  }

  /** Take the copy in bag slot `index` apart. Returns the parts given ({ scrap, fine, boss }) or null. */
  takeApart(index, { quiet = false, rand = Math.random } = {}) {
    if (this.whyNotApart(index)) { if (!quiet) this.game.msg(this.whyNotApart(index), 'system'); return null; }
    const g = this.game, s = g.inventory.slotAt(index), id = s.id, q = s.q || 'plain';
    const p = partsOf(id, q);
    g.inventory.removeAt(index, 1);
    const got = { scrap: p.scrap, fine: p.fine, boss: p.boss ? p.boss[0] + Math.floor(rand() * (p.boss[1] - p.boss[0] + 1)) : 0 };
    g.inventory.add(SCRAP, got.scrap);
    if (got.fine) g.inventory.add(FINE, got.fine);
    if (got.boss) g.inventory.add(BOSS, got.boss);
    g.skills.addXp('tinkering', makeXp(g, 'tinkering', p.xp), 'resource');
    this.takenApart++;
    if (!quiet) {
      const bits = [`${got.scrap} scrap`, got.fine ? `${got.fine} fine` : '', got.boss ? `${got.boss} boss` : ''].filter(Boolean);
      g.msg(`You take ${aOrAn(getItem(id).name.toLowerCase())} apart: ${bits.join(', ')} parts.`);
      g.spawnSparkle?.(g.player, '#c8d0dc', 6);
      g.bus?.emit('sfx', 'make:tinkering');
    }
    g.saveSoon = true;
    return got;
  }

  /** The spare pieces "Take apart all spare" would take: what bulk dismantle takes
   *  (another class's gear, or below what you wear in its slot; never a copy you'd
   *  wear, never boss gear: salvage.js bulkPicks), and never anything you wear. */
  spareSlots() {
    const picks = new Map(bulkPicks(this.game, { offClass: true, belowTier: true }).map((p) => [p.id, new Set(p.qualities)]));
    const worn = new Set(EQUIP_SLOTS.map((s) => this.game.equipment.get(s)));
    const out = [];
    this.game.inventory.slots.forEach((s, i) => {
      if (s && picks.get(s.id)?.has(s.q || 'plain') && !getItem(s.id).gadget && !(worn.has(s.id) && this.game.inventory.count(s.id) <= 1)) out.push(i);
    });
    return out;
  }

  /** Take every spare piece apart. Returns { pieces, scrap, fine, boss }. */
  takeApartAll(opts = {}) {
    const total = { pieces: 0, scrap: 0, fine: 0, boss: 0 };
    for (const i of this.spareSlots().reverse()) {
      const got = this.takeApart(i, { ...opts, quiet: true });
      if (!got) continue;
      total.pieces++; total.scrap += got.scrap; total.fine += got.fine; total.boss += got.boss;
    }
    if (total.pieces) {
      this.game.msg(`You take ${total.pieces} spare piece${total.pieces === 1 ? '' : 's'} apart: ${total.scrap} scrap${total.fine ? `, ${total.fine} fine` : ''}${total.boss ? `, ${total.boss} boss` : ''} parts.`);
      this.game.bus?.emit('sfx', 'make:tinkering');
    } else this.game.msg('You have no spare gear to take apart.', 'system');
    return total;
  }

  // ---------------- Saves ----------------
  serialize() { return { wear: { ...this.wear }, takenApart: this.takenApart }; }
  /** Older saves have none: every gadget as good as new. */
  load(d) {
    this.wear = {};
    for (const [id, n] of Object.entries(d?.wear || {})) {
      const g = parseGadget(id);
      if (g && typeof n === 'number' && n >= 0) this.wear[id] = Math.min(g.grade.uses, Math.floor(n));
    }
    this.takenApart = typeof d?.takenApart === 'number' && d.takenApart > 0 ? Math.floor(d.takenApart) : 0;
  }
}

/** A gadget's grade by id (GRADE_BY_ID re-exported for the windows). */
export { GRADE_BY_ID, GRADES };
