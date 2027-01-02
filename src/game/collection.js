// The Collection log: a page for every source of loot (each boss, champions,
// Slayer, each clue tier, the Endless Gate and the life skills' rare finds)
// listing its unique drops. An item is ticked off when it actually drops or is
// gathered from that source, with a count; a pet (pets.js) is ticked off once
// owned. Finishing a page earns a title you can wear above your name.
//
// The lists are worked out from the loot tables themselves (npcs.js, clues.js,
// slayer.js, trades.js, objects.js, waves.js), so a new boss or reward appears
// here without anyone having to remember this file. Kept out of game.js: the
// game only calls `collection.onDrops / record / onGather` where loot lands.

import { CHRISTMAS_COLLECTIONS, CHRISTMAS_PAGE, CHRISTMAS_TITLE } from '../data/christmas.js';
import { PARADE_PAGE, PARADE_ROUTE, PARADE_TITLE } from '../data/parade.js';
import { ALL_MONSTER_IDS, ALL_BOSS_IDS, SIGNATURE_BOSS_IDS, FIELD_BOSS_IDS, RARE_DROP_TABLE, getNpc } from '../data/npcs.js';
import { ITEMS, getItem } from '../data/items.js';
import { CLUE_TIERS } from '../data/clues.js';
import { SLAYER_REWARDS } from '../data/slayer.js';
import { HUNT } from '../data/trades.js';
import { PEARL_GRADES } from '../data/diving.js';
import { MUSEUM_SETS, museumPage } from '../data/archaeology.js';
import { HYBRIDS, REGISTRY_PAGE, REGISTRY_TITLE } from '../data/orchids.js';
import { APIARIES } from '../data/beekeeping.js';
import { OBJECTS } from '../data/objects.js';
import { FARMS } from '../data/kampongkeeping.js';
import { RARE_BOSS_BONES } from '../data/bones.js';
import { encounterSignatureDrops, encounterClassEquipment } from '../data/fieldEncounters.js';
import { CHAMPION_GEAR } from '../data/championGear.js';
import { CLASS_EQUIPMENT } from '../data/classEquipment.js';
import { GEM_TABLE } from './skilling.js';
import { roundsForClass } from './rounds.js';
import { GATE_LOOT } from './waves.js';
import { BOSS_PETS, SKILL_PETS, PET_BY_ID, LEGACY_GARDEN_PET } from './pets.js';

const real = (id) => !!ITEMS[id];
const uniq = (ids) => [...new Set(ids.filter(real))];

// How many loot tables (monsters and bosses) each item turns up in: a boss's
// own uniques are the gear that one or two tables at most can give.
const TABLES = new Map();
for (const id of [...ALL_BOSS_IDS, ...ALL_MONSTER_IDS]) {
  for (const e of new Set((getNpc(id).dropTable || []).filter((x) => !x.nothing).map((x) => x.id))) TABLES.set(e, (TABLES.get(e) || 0) + 1);
}
const lowerThe = (name) => name.replace(/^The /, 'the ');

/** A boss's page: its own unique gear, the three most valuable things on its
 *  table, its signature weapon and rare bones (if it has them), and its pet. */
function bossItems(id) {
  const table = uniq((getNpc(id).dropTable || []).filter((e) => !e.nothing && e.collection !== false).map((e) => e.id));
  const gear = table.filter((x) => !getItem(x).stackable);
  const own = gear.filter((x) => getItem(x).equip && TABLES.get(x) <= 2);
  const top = [...gear].sort((a, b) => (getItem(b).value || 0) - (getItem(a).value || 0)).slice(0, 3);
  const def = getNpc(id);
  const out = uniq([...(def.trophyDrops || []).map((r) => r.id), ...(def.victoryDrops || []).map((r) => r.id), ...own, ...top]);
  for (const s of encounterSignatureDrops(id, def.fieldParent)) if (real(s.id)) out.push(s.id);
  if (RARE_BOSS_BONES[id]) out.push(RARE_BOSS_BONES[id]);
  return out;
}

// Small-share rolls on a thieving table (a stall, a chest or a mark): its rare finds.
function thievingFinds() {
  const tables = Object.values(OBJECTS).filter((o) => o.type === 'stall' && o.loot).map((o) => o.loot);
  for (const id of ['marina_high_roller', 'jade_merchant']) { try { const t = getNpc(id).thieving; if (t) tables.push(t.loot); } catch { /* not in this build */ } }
  const out = [];
  for (const loot of tables) {
    const total = loot.reduce((s, e) => s + (e.weight || 0), 0);
    for (const e of loot) if (e.id !== 'coins' && total && e.weight / total <= 0.05) out.push(e.id);
  }
  return out;
}

/** Each life skill's rare finds, by skill: the bird's nest from trees, gems in
 *  the rock, pearls from the sea, the trophies a trap seldom gives, a thief's
 *  rare hauls. Read from the same tables the skills roll on. */
export const RARE_FINDS = {
  woodcutting: uniq(['birds_nest']),
  mining: uniq(GEM_TABLE.map((g) => g.id)),
  fishing: uniq(['pearl']),
  hunter: uniq(Object.values(HUNT).flatMap((h) => h.gives.filter((g) => (g.chance ?? 1) <= 0.2).map((g) => g.id))),
  diving: uniq(PEARL_GRADES.filter((id) => id !== 'pearl')),   // (a plain pearl is Fishing's)
  thieving: uniq(thievingFinds()),
};
const FIND_SKILL = new Map();
for (const [skill, ids] of Object.entries(RARE_FINDS)) for (const id of ids) if (!FIND_SKILL.has(id)) FIND_SKILL.set(id, skill);
// What each gathering action trains, for onGather.
const ACTION_SKILL = { forage: 'foraging', garden: 'farming', reclaim: 'freeganism', woodcut: 'woodcutting', mine: 'mining', fish: 'fishing', hunt: 'hunter', dive: 'diving', excavate: 'archaeology', stall: 'thieving', thieve: 'thieving' };

const item = (id) => ({ kind: 'item', id });
const pet = (id) => ({ kind: 'pet', id });

/** Every page: { id, name, group, title, entries: [{ kind: 'item'|'pet', id }] }. */
export const PAGES = [];
for (const id of SIGNATURE_BOSS_IDS) {
  const d = getNpc(id);
  if (!d.attackable || !d.boss) continue;
  PAGES.push({ id: `boss:${id}`, npcId: id, name: d.name, group: 'Bosses', title: `Bane of ${lowerThe(d.name)}`,
    entries: [...bossItems(id).map(item), ...encounterClassEquipment(id, d.fieldParent).map((g) => ({ ...item(g.id), classId: g.classId })),
      ...(BOSS_PETS[id] ? [pet(BOSS_PETS[id].id)] : [])] });
}
const rareTable = uniq(RARE_DROP_TABLE.map((e) => e.id).filter((x) => x !== 'coins'));
PAGES.push(
  { id: 'champions', name: 'Champions', group: 'Other', title: 'Champion Hunter',
    entries: uniq(['champion_bones', 'upgrade_ward', 'refine_scroll', ...rareTable, ...CHAMPION_GEAR.map((gear) => gear.id)]).map(item)
      .concat(CLASS_EQUIPMENT.map((gear) => ({ ...item(gear.id), classId: gear.classId }))) },
  { id: 'slayer', name: 'Slayer', group: 'Other', title: 'Master Slayer',
    entries: uniq([...SLAYER_REWARDS.filter((r) => r.id !== 'coins' && getItem(r.id).equip).map((r) => r.id),
      ...rareTable.filter((x) => getItem(x).equip)]).map(item) },
  ...Object.entries(CLUE_TIERS).map(([tier, t]) => ({ id: `clue:${tier}`, name: `${tier[0].toUpperCase()}${tier.slice(1)} clues`, group: 'Other',
    title: { easy: 'Trail Seeker', medium: 'Trail Blazer', hard: 'Treasure Master' }[tier] || `${tier} Treasure Hunter`,
    entries: uniq(t.reward.map((e) => e.id).filter((x) => x !== 'coins')).map(item) })),
  { id: 'gate', name: 'The Endless Gate', group: 'Other', title: 'Gatekeeper', entries: uniq(GATE_LOOT).map(item) },
  { id: 'finds', name: 'Rare finds', group: 'Life skills', title: 'Lucky Hands',
    entries: uniq(Object.values(RARE_FINDS).flat()).map(item) },
  { id: 'pets', name: 'Pets', group: 'Life skills', title: 'Beastmaster',
    entries: [...Object.values(BOSS_PETS), ...Object.values(SKILL_PETS)].map((p) => pet(p.id)) },
);
// Kampong Keeping's farms (kampongkeeping.js): what each kind of animal gives,
// filled as you collect it (game/kampongkeeping.js collect).
PAGES.push({ id: 'kampong', name: 'Kampong farm', group: 'Life skills', title: 'Kampong Elder',
  entries: uniq(FARMS.map((f) => f.produce)).map(item) });
// Archaeology's museum sets (archaeology.js): a page each, filled by giving the
// curator its restored pieces (game/archaeology.js donateAll), with its own title.
PAGES.push(...MUSEUM_SETS.map((m) => ({ id: museumPage(m.id), name: m.name, group: 'Museum', title: m.title, entries: m.items.map(item) })));
// Orchid Breeding's registry (orchids.js): every hybrid's spray, ticked off by its first cut.
PAGES.push({ id: REGISTRY_PAGE, name: 'Orchid Registry', group: 'Life skills', title: REGISTRY_TITLE, entries: HYBRIDS.map((h) => item(h.spray)) });
// Beekeeping's honeys (beekeeping.js): one from every apiary, and the hive's two
// rare gifts, filled as you harvest them (game/beekeeping.js harvest).
PAGES.push({ id: 'apiaries', name: 'Honeys of the island', group: 'Life skills', title: 'Keeper of the Bees',
  entries: uniq([...APIARIES.map((a) => a.honey), 'propolis', 'royal_jelly']).map(item) });
// Decorations stay in the log after their owner sets them into gear.
PAGES.push({ id: CHRISTMAS_PAGE, name: 'Christmas on Orchard', group: 'Life skills', title: CHRISTMAS_TITLE,
  entries: CHRISTMAS_COLLECTIONS.map(c => item(c.ornament)) });
PAGES.push({ id: PARADE_PAGE, name: 'Orchard Night Parade', group: 'Other', title: PARADE_TITLE,
  entries: PARADE_ROUTE.map(h => item(h.light)) });
// The archived pages are read-only. Their saved finds and titles stay with
// the original boss, and their unavailable drops do not add new objectives.
const pastHunts = FIELD_BOSS_IDS.map((id) => {
  const d = getNpc(id), companion = PET_BY_ID[`pet_${id}`];
  return { id: `boss:${id}`, npcId: id, name: d.name, group: 'Past hunts', title: `Bane of ${lowerThe(d.name)}`,
    retired: true, entries: companion ? [pet(companion.id)] : [] };
});
export const PAGE_BY_ID = Object.fromEntries([...PAGES, ...pastHunts].map((p) => [p.id, p]));
// Quick "is this item on that page?" lookups.
const PAGE_ITEMS = new Map(PAGES.map((p) => [p.id, new Set(p.entries.filter((e) => e.kind === 'item').map((e) => e.id))]));
const formerBossGear = (pageId, id) => pageId.startsWith('boss:') && ITEMS[id]?.equip;

export class Collection {
  constructor(game) {
    this.game = game;
    this.log = {};          // { pageId: { itemId: count } } (saved)
    this.done = new Set();  // pages finished (saved: the title is announced once)
    this.title = null;      // the page whose title you wear (saved)
  }

  /** Has this page's entry been collected? Pets count once owned. */
  has(pageId, e) { return this.count(pageId, e) > 0; }
  count(pageId, e) { return e.kind === 'pet' ? (this.game.pets?.owned[e.id] || 0) : (this.log[pageId]?.[e.logId ?? e.id] || 0); }
  entries(pageId) {
    const page = PAGE_BY_ID[pageId];
    const current = page?.entries || [];
    // Keep one clue credit per reward and preserve old saves. Only the
    // displayed name and sticker change to match the player's ammo.
    if (page?.id.startsWith('clue:')) return current.map(e => {
      const id = roundsForClass(e.id, this.game.jobClass);
      return id === e.id ? e : { ...e, id, logId: e.id };
    });
    // Taugeh counts on an owner's page without becoming a requirement for new players.
    if (pageId === 'pets' && this.game.pets?.owned[LEGACY_GARDEN_PET.id]) return [...current, pet(LEGACY_GARDEN_PET.id)];
    if (page?.retired) return [...Object.keys(this.log[pageId] || {}).map(item), ...current.filter((e) => this.has(pageId, e))];
    // Keep finds earned under earlier drop tables on the boss that paid them.
    // Only the current table can add new entries through record().
    const past = Object.keys(this.log[pageId] || {}).filter((id) =>
      formerBossGear(pageId, id) && !PAGE_ITEMS.get(pageId)?.has(id));
    const historical = past.map((id) => ({ ...item(id), classId: ITEMS[id].classEquipment ? ITEMS[id].equip.classId : undefined }));
    return [...current, ...historical].filter((e) => !e.classId || e.classId === this.game.jobClass);
  }
  /** { got, total } for a page. */
  progress(pageId) {
    const entries = this.entries(pageId);
    return { got: entries.filter((e) => this.has(pageId, e)).length, total: entries.length };
  }
  isComplete(pageId) {
    if (PAGE_BY_ID[pageId]?.retired) return false;
    const { got, total } = this.progress(pageId);
    return total > 0 && got >= total;
  }
  visiblePages() {
    const earned = pastHunts.filter((p) => (this.game.kills?.[p.npcId] || 0) > 0
      || this.log[p.id] || this.done.has(p.id) || p.entries.some((e) => this.has(p.id, e)));
    return [...PAGES, ...earned];
  }
  /** Every entry on every page: { got, total }. */
  totals() {
    let got = 0, total = 0;
    for (const p of PAGES) { const r = this.progress(p.id); got += r.got; total += r.total; }
    return { got, total };
  }
  pagesDone() { return PAGES.filter((p) => this.done.has(p.id)).length; }

  /** Note `qty` of item `id` from a source. Only items on that page count. */
  record(pageId, id, qty = 1) {
    if (pageId?.startsWith('clue:')) id = roundsForClass(id);
    if (!PAGE_ITEMS.get(pageId)?.has(id) || !(qty > 0)) return false;
    const pg = (this.log[pageId] ||= {});
    const first = !pg[id];
    pg[id] = (pg[id] || 0) + qty;
    if (first) {
      if (pageId === PARADE_PAGE) {
        const { got, total } = this.progress(pageId);
        this.game.msg?.(`${getItem(id).name} lit! Orchard Night Parade · ${got} / ${total}. Trade lights for presents in your backpack.`, 'level');
        if (got < total && this.game.player) this.game.spawnSparkle?.(this.game.player, '#ffdc73', 8);
      } else {
        const displayId = pageId.startsWith('clue:') ? roundsForClass(id, this.game.jobClass) : id;
        this.game.msg?.(`New collection log item: ${getItem(displayId).name} (${PAGE_BY_ID[pageId].name}).`, 'level');
      }
      this.check(pageId);
    }
    this.game.saveSoon = true;
    this.game.bus?.emit('collection');
    return first;
  }

  /** A monster's loot, as rollDrops is about to hand it out: [[id, qty, ...]].
   *  A boss fills its own page; a champion the Champions page; a monster on
   *  your Slayer task the Slayer page. */
  onDrops(npc, loot) {
    const pages = [];
    if (npc.def?.parade && !npc.temporary && !npc.wave) pages.push(PARADE_PAGE);
    if (npc.def?.boss && PAGE_ITEMS.has(`boss:${npc.npcId}`)) pages.push(`boss:${npc.npcId}`);
    if (npc.champion && !npc.def?.boss) pages.push('champions');
    if (this.game.onSlayerTask?.(npc)) pages.push('slayer');
    for (const pg of pages) for (const l of loot) this.record(pg, l[0], l[1]);
  }

  /** Something a life-skill action brought in (`action` is the action type). */
  onGather(action, id, qty = 1) {
    const skill = ACTION_SKILL[action];
    // The net gain for this action includes secondary finds and bonuses. A shop
    // purchase or a bank withdrawal should never count as a gathered item.
    if (skill && id !== 'coins') this.game.bus?.emit('skill-yield', { skill, id, qty });
    if (skill && RARE_FINDS[skill]?.includes(id)) this.record('finds', id, qty);
  }

  /** Award a page's title the first time it is complete. Called when something
   *  new lands on it (and for the Pets page, when a pet does). */
  check(pageId) {
    if (this.done.has(pageId) || !this.isComplete(pageId)) return false;
    this.done.add(pageId);
    const g = this.game, p = PAGE_BY_ID[pageId];
    g.msg?.(`Collection log page complete: ${p.name}! You earn the title "${p.title}".`, 'level');
    g.banner?.(`<span class="big">Collection complete!</span>${p.name} · title "${p.title}"`);
    if (g.player) g.spawnSparkle?.(g.player, '#ffd24a', 18);
    if (!this.title && !g.learning?.title) this.title = pageId;   // wear your first one straight away
    g.checkAchievements?.();
    g.bus?.emit('collection');
    return true;
  }

  /** Titles you've earned: [{ id, title }]. */
  titles() { return Object.values(PAGE_BY_ID).filter((p) => this.done.has(p.id)).map((p) => ({ id: p.id, title: p.title })); }
  /** Wear an earned title (page id) or none. Wearing one takes off a Codex title. */
  setTitle(pageId) {
    if (pageId && !this.done.has(pageId)) return false;
    this.title = pageId || null;
    if (pageId && this.game.learning) this.game.learning.title = null;
    this.game.bus?.emit('collection');
    this.game.bus?.emit('learning');
    return true;
  }
  titleText() { return this.title && this.done.has(this.title) ? PAGE_BY_ID[this.title]?.title || null : null; }

  serialize() { return { log: this.log, done: [...this.done], title: this.title }; }
  /** Restore from a save; anything odd or unknown is dropped. */
  load(d) {
    this.log = {}; this.done = new Set(); this.title = null;
    if (!d || typeof d !== 'object') return;
    if (d.log && typeof d.log === 'object') {
      for (const [pg, items] of Object.entries(d.log)) {
        const archived = PAGE_BY_ID[pg]?.retired, current = PAGE_ITEMS.get(pg);
        if ((!current && !archived) || !items || typeof items !== 'object') continue;
        for (const [id, n] of Object.entries(items)) {
          const valid = archived ? real(id) : current.has(id) || formerBossGear(pg, id);
          if (valid && Number.isFinite(n) && n >= 1) (this.log[pg] ||= {})[id] = Math.floor(n);
        }
      }
    }
    if (Array.isArray(d.done)) for (const pg of d.done) if (PAGE_BY_ID[pg]) this.done.add(pg);
    if (typeof d.title === 'string' && this.done.has(d.title)) this.title = d.title;
  }
}

export { PET_BY_ID };
