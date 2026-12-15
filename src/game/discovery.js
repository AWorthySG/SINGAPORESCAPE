// Discovery: which encyclopedia entries you have found, and the small rewards
// for finding everything in a category. The Codex window draws it
// (src/ui/encyclopediaui.js); entries you haven't found show as silhouettes.
//
//  - Creatures and bosses: found once you defeat one (game.kills, which the
//    save already keeps: the Monster Codex works the same way).
//  - Items: found once one has been in your pack or bank. This file keeps that
//    list (game.discovery.items), filled as the pack and bank change.
//  - Regions: found once visited (game.zonesVisited, already saved).
//  - Resource zones: found once you walk in (game.discovery.places).
//  - Lore pages: found once picked up (game.story.pages, already saved).
//
// Rewards are claimed from the window (a button on a finished category), never
// handed out mid-tick, so nothing here moves the seeded test suite's rolls or
// bags. Saved as an optional field: an older save starts with what its bag,
// bank, worn gear and Collection log already hold.
import { ITEMS, getItem } from '../data/items.js';
import { ALL_MONSTER_IDS, ALL_BOSS_IDS, getNpc } from '../data/npcs.js';
import { LORE } from '../data/lore.js';
import { RESOURCE_CATS, resourceCat, itemSources, warmDropIndex } from './skillguide.js';

// What finishing a category pays: coins per entry in it (at least the floor),
// and forager's lamps (rub one for XP in a gathering skill, culling.js).
export const REWARD_COINS_EACH = 250;
export const REWARD_COINS_MIN = 2000;
export const REWARD_COINS_MAX = 250000;
export const REWARD_LAMPS = 2;

// Items the encyclopedia counts: every real item that something in the game
// gives (a node, a recipe, a drop, a shop, a reward...). Developer-only and
// retired items with no source are listed but never needed for 100%.
// Follow the same placement map as the drop index. A species that lives
// in two districts can supply two different tiers of equipment.
const scans = new WeakMap();
function scanFor(game) {
  const world = game?.regionalMonsters || ITEMS;
  if (!scans.has(world)) scans.set(world, { ids: Object.keys(ITEMS), next: 0, out: [] });
  return scans.get(world);
}
function scanItems(game, more) {
  const scan = scanFor(game);
  for (let n = 0; scan.next < scan.ids.length && (!more || n < 200 || more()); n++) {
    const id = scan.ids[scan.next++];
    if (id !== 'coins' && itemSources(id, game).length) scan.out.push(id);
  }
  return scan;
}
export function obtainableItems(game) {
  // Finish whatever warmDiscovery left, in the same item order.
  return scanItems(game).out;
}

/** Work out what the Encyclopedia's first opening reads (every monster's drop
 *  table, then which items can be had at all) a little at a time while the
 *  page is idle; main.js asks once the title is up. Done cold at that opening,
 *  it froze a slow phone for seconds. Each step stops once the idle moment
 *  runs low; asking for the lists early just finishes the rest there and then. */
export function warmDiscovery(idle = globalThis.requestIdleCallback?.bind(globalThis), game) {
  if (typeof idle !== 'function') return;
  const step = (deadline) => {
    const more = () => (deadline?.timeRemaining?.() ?? 0) > 4;
    if (!warmDropIndex(more, game)) { idle(step, { timeout: 5000 }); return; }
    // Items are quick once the drop index is made: a few hundred a step.
    const scan = scanItems(game, more);
    if (scan.next < scan.ids.length) idle(step, { timeout: 5000 });
  };
  idle(step, { timeout: 5000 });
}
export const isObtainable = (id, game) => (scanFor(game).set ||= new Set(obtainableItems(game))).has(id);

const attackable = (id) => getNpc(id).attackable;
const MONSTERS = [...new Set(ALL_MONSTER_IDS)].filter((id) => attackable(id) && !getNpc(id).boss);
const BOSSES = [...new Set(ALL_BOSS_IDS)].filter(attackable);

export class Discovery {
  constructor(game) {
    this.game = game;
    this.items = new Set();    // item ids that have been in your pack or bank (saved)
    this.places = new Set();   // resource zone ids walked into (saved)
    this.claimed = new Set();  // category ids whose reward is paid (saved)
    const bus = game.bus;
    bus?.on('inventory', (_, added) => {
      if (added === undefined) this.noteSlots(game.inventory?.slots);
      else for (const id of added) this.noteItem(id);
    });
    bus?.on('bank', () => this.noteSlots(game.bank?.items));
    bus?.on('tick', () => this.tick());
  }

  noteItem(id) {
    if (id && id !== 'coins' && ITEMS[id]) this.items.add(id);
  }

  /** Full refresh for loads, bank updates and events without a change list. */
  noteSlots(slots) {
    for (const s of slots || []) this.noteItem(s?.id);
  }

  /** Resource zones: the gathering module already watches which one you stand in. */
  tick() {
    if (!this._filled) { this._filled = true; this.backfill(); }   // a new character's starting kit
    const z = this.game.gathering?.zones?.current;
    if (z) this.places.add(z);
  }

  hasItem(id) { return this.items.has(id); }

  /** Everything already in reach on an older save (or a fresh load): the bag,
   *  bank and worn gear, and every Collection log entry. */
  backfill() {
    const g = this.game;
    this.noteSlots(g.inventory?.slots);
    this.noteSlots(g.bank?.items);
    for (const id of Object.values(g.equipment?.slots || {})) if (id && ITEMS[id]) this.items.add(id);
    for (const page of Object.values(g.collection?.log || {})) for (const [id, n] of Object.entries(page || {})) if (n > 0 && ITEMS[id]) this.items.add(id);
  }

  // Sorted, so the same discoveries always save the same way (however they were found).
  serialize() {
    this.backfill();   // what you hold and wear counts even before the first tick
    return { items: this._sorted('items'), places: this._sorted('places'), claimed: this._sorted('claimed') };
  }

  /** A sorted copy of one of the sets. The sets only ever grow (or are swapped
   *  for new ones on a load), so a sort is kept until its set grows: a busy
   *  fight saves every second or two, and sorting a late game's thousand items
   *  each time was most of the save's work. */
  _sorted(key) {
    const set = this[key], c = (this._sorts ||= {})[key];
    if (c && c.set === set && c.n === set.size) return c.out.slice();
    const out = [...set].sort();
    this._sorts[key] = { set, n: set.size, out };
    return out.slice();
  }

  load(d) {
    const arr = (x) => (Array.isArray(x) ? x.filter((v) => typeof v === 'string') : []);
    this.items = new Set(arr(d?.items).filter((id) => ITEMS[id]));
    this.places = new Set(arr(d?.places));
    this.claimed = new Set(arr(d?.claimed));
    this.backfill();
  }
}

/** Every discovery category, worked out from the game: [{ id, name, icon, group,
 *  seen, total, done, claimed, reward: { coins, lamps } }]. Shelves of items
 *  are their own categories, so each has a reachable goal. */
export function discoveryCategories(game) {
  const d = game?.discovery;
  const kills = game?.kills || {};
  const out = [];
  const add = (id, name, icon, group, seenN, total) => {
    const coins = Math.min(REWARD_COINS_MAX, Math.max(REWARD_COINS_MIN, total * REWARD_COINS_EACH));
    out.push({ id, name, icon, group, seen: seenN, total, done: total > 0 && seenN >= total, claimed: !!d?.claimed.has(id), reward: { coins, lamps: REWARD_LAMPS } });
  };
  add('creatures', 'Creatures', '🐾', 'Codex', MONSTERS.filter((id) => kills[id] > 0).length, MONSTERS.length);
  add('bosses', 'Bosses', '👑', 'Codex', BOSSES.filter((id) => kills[id] > 0).length, BOSSES.length);
  const shelves = new Map(RESOURCE_CATS.map((c) => [c.id, { seen: 0, total: 0 }]));
  for (const id of obtainableItems(game)) {
    const s = shelves.get(resourceCat(id)) || shelves.get('other');
    s.total++;
    if (d?.items.has(id)) s.seen++;
  }
  for (const c of RESOURCE_CATS) { const s = shelves.get(c.id); if (s.total) add(`items:${c.id}`, c.name, '🎒', 'Items', s.seen, s.total); }
  // Existing explorers keep their original target. The rail journey has a
  // separate reward and counts each interchange once, regardless of line.
  const regions = (game?.world?.zones || []).filter((z) => !z.instance && !z.mrt).map((z) => z.name);
  add('regions', 'Regions', '🗺️', 'Places', regions.filter((n) => game.zonesVisited?.has(n)).length, regions.length);
  const rail = game?.world?.stations?.filter(s => s.codes) || [];
  if (rail.length) add('mrt', 'MRT stations', '🚇', 'Places', rail.filter(s => game.stationsFound?.has(s.id)).length, rail.length);
  const rz = game?.world?.resourceZones || [];
  if (rz.length) add('zones', 'Resource zones', '⛏️', 'Places', rz.filter((z) => d?.places.has(z.id)).length, rz.length);
  const pages = game?.story?.pages || new Set();
  add('lore', 'Lore pages', '📜', 'Story', LORE.filter((p) => pages.has(p.id)).length, LORE.length);
  return out;
}

/** Overall discovery: { seen, total } across every category. */
export function discoveryTotals(game) {
  let seen = 0, total = 0;
  for (const c of discoveryCategories(game)) { seen += Math.min(c.seen, c.total); total += c.total; }
  return { seen, total };
}

/** Finished categories whose reward is still waiting. */
export const unclaimed = (game) => discoveryCategories(game).filter((c) => c.done && !c.claimed);

/** Pay a finished category's reward once. Returns true if it paid. */
export function claimDiscovery(game, id) {
  const d = game?.discovery;
  const c = discoveryCategories(game).find((x) => x.id === id);
  if (!d || !c || !c.done || d.claimed.has(id)) return false;
  d.claimed.add(id);
  game.inventory.add('coins', c.reward.coins);
  if (c.reward.lamps) game.inventory.add('forager_lamp', c.reward.lamps);
  game.msg?.(`Discovery complete: ${c.name}! You receive ${c.reward.coins.toLocaleString('en-GB')} coins and ${c.reward.lamps} ${getItem('forager_lamp').name.toLowerCase()}s.`, 'level');
  game.saveSoon = true;
  return true;
}
