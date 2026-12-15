// The item encyclopedia, and the names the game's text can link to. Kept free
// of the DOM: src/ui/encyclopediaui.js draws it, and the tests check it
// headlessly (tests/encyclopedia.test.mjs).
//
// An item's page reuses the skill guide's facts (skillguide.js itemEntry: who
// drops it, which nodes give it, which recipes make it and what it goes
// into), so the Resources index and the encyclopedia never disagree. This
// file adds what the Resources index leaves out: every item (gear, food,
// keys, rewards, not only materials), what it is for at a glance, and the
// nearest place to get one, for the page's Go button.
import { ITEMS, getItem } from '../data/items.js';
import { getNpc } from '../data/npcs.js';
import { SKILLS } from '../data/skills.js';
import { gearRequirementText } from './gear.js';
import { chebyshev } from '../core/utils.js';
import { CODEX_IDS, championSpawn } from './codex.js';
import { RESOURCE_CATS, resourceCat, itemSources, fishRequirement } from './skillguide.js';
import { searchArticles } from '../data/compendium.js';
import { SHOPS } from '../data/shops.js';
import { GLYPH_KINDS, parseGlyph, parseCharm } from '../data/enchanting.js';
import { searchLookup, lookupSub } from './lookup.js';

/** Every item the encyclopedia lists (coins aside), by name. */
let _all = null;
export function allItemIds() {
  if (_all) return _all;
  _all = Object.keys(ITEMS).filter((id) => id !== 'coins').sort((a, b) => getItem(a).name.localeCompare(getItem(b).name) || a.localeCompare(b));
  return _all;
}

/** The item list's shelves: All, then the skill guide's resource kinds. Made
 *  when asked for: skillguide.js sits in an import loop with this file
 *  (through game.js), so RESOURCE_CATS may not be set yet on load. */
export const itemShelves = () => [{ id: 'all', name: 'All' }, ...RESOURCE_CATS];

/** The list's ids for a search, a shelf and a found filter ('all' | 'seen' | 'unseen'),
 *  found ones first.
 *  An item you haven't found is still searchable by name, as in the Monster
 *  Codex: players often know what they are looking for. */
const searchNames = new Map();
export function searchItems(game, { search = '', cat = 'all', disc = 'all' } = {}) {
  const t = String(search).trim().toLowerCase();
  const d = game?.discovery;
  const found = [], missing = [];
  for (const id of allItemIds()) {
    if (cat !== 'all' && resourceCat(id) !== cat) continue;
    if (t) {
      if (!searchNames.has(id)) searchNames.set(id, getItem(id).name.toLowerCase());
      if (!searchNames.get(id).includes(t)) continue;
    }
    if (d?.items.has(id)) {
      if (disc !== 'unseen') found.push(id);
    } else if (disc !== 'seen') missing.push(id);
  }
  return found.concat(missing);
}

/** What an item is, in a few words: "Two-handed sword · Melee 40" or "Food · heals 12". */
export function itemKind(id) {
  const it = getItem(id), eq = it.equip;
  if (it.tool === 'rod') return 'Fishing tool';
  if (eq) {
    const req = gearRequirementText(eq);
    const what = eq.weaponType === 'casting_rod' ? 'Fisher combat weapon'
      : eq.slot === 'weapon' ? (eq.weaponType || 'weapon').replace(/_/g, ' ') : eq.tackleBox ? 'tackle box slot' : `${eq.slot} slot`;
    return `${what[0].toUpperCase()}${what.slice(1)}${req ? ` · ${req}` : ''}`;
  }
  if (it.healPct) return `Food · heals ${Math.round(it.healPct * 100)}% of your life`;
  if (it.heal) return `Food · heals ${it.heal}`;
  if (it.tool) return 'Tool';
  // Glyphs and charms sat on the "Other" shelf, which told you nothing.
  const gl = parseGlyph(id);
  if (gl) return `Glyph · ${GLYPH_KINDS[gl.kind].side === 'offence' ? 'weapons and jewellery' : 'armour'} · bind onto gear`;
  if (parseCharm(id)) return 'Charm · snap it for a glyph\'s power';
  return RESOURCE_CATS.find((c) => c.id === resourceCat(id))?.name || 'Item';
}

/** Where to buy it, cheapest first: [{ shopId, name, price }]. */
export const shopsFor = (id, game) => itemSources(id, game).filter((s) => s.kind === 'shop').sort((a, b) => a.price - b.price);

/** The nearest world spawn of one NPC kind (in a region, if named): { x, y, dist } or null. */
export function nearestNpcSpawn(game, npcId, region = null) {
  return nearestNpcOf(game, (n) => n.npcId === npcId && (!region || game.world?.zoneAt?.(n.spawnX ?? n.x, n.spawnY ?? n.y)?.name === region));
}

/** Food outlets are fixed counters. All other shops still use their keeper's spawn. */
export function nearestShopkeeper(game, shopId) {
  if (!shopId?.startsWith('counter_')) return nearestNpcOf(game, (n) => n.def?.shop === shopId);
  if (!game?.player) return null;
  let best = null;
  for (const obj of game.foodCounters || []) {
    if (obj.def.shop !== shopId) continue;
    const { x, y } = obj, dist = chebyshev(game.player.x, game.player.y, x, y);
    if (!best || dist < best.dist) best = { x, y, dist, obj };
  }
  return best;
}

/** A nearest NPC spawn of this kind: { x, y, dist } or null. */
function nearestNpcOf(game, pred) {
  const p = game?.player;
  if (!p) return null;
  let best = null;
  for (const n of game.npcs || []) {
    if (n.temporary || n.wave || !pred(n)) continue;
    const x = n.spawnX ?? n.x, y = n.spawnY ?? n.y, d = chebyshev(p.x, p.y, x, y);
    if (!best || d < best.dist) best = { x, y, dist: d, npcId: n.npcId };
  }
  return best;
}

/** The nearest place you can get this item now, for the Go button:
 *  { kind: 'node'|'shop'|'drop', label, x, y, dist, objIds? } or null.
 *  A node needs your skill level; a monster drop counts if it comes at least
 *  1 kill in 100 (conditional for a champion) from a monster no more than 20 levels above your fight
 *  level (so Go never sends a beginner to a boss for its rare). */
export function nearestSource(game, id, { includeLocked = false } = {}) {
  const p = game?.player;
  if (!p) return null;
  const level = (s) => game.skills?.level?.(s) || 1;
  const fight = game.fightLevel?.() || game.skills?.combatLevel?.() || 1;
  const cands = [];
  const srcs = itemSources(id, game);
  const nodeObjs = new Set();
  for (const s of srcs) {
    if (s.kind !== 'node' || !s.source.objIds) continue;
    if (!includeLocked) {
      if (level(s.source.skill) < s.source.level) continue;
      if (s.fish && (!game.hasTool?.('rod') || !fishRequirement(game, s.source, s.fish)?.active)) continue;
    }
    for (const o of s.source.objIds) nodeObjs.add(o);
  }
  if (nodeObjs.size) {
    let best = null;
    for (const o of game.world?.objects || []) {
      if (!nodeObjs.has(o.objId)) continue;
      const d = chebyshev(p.x, p.y, o.x, o.y);
      if (!best || d < best.dist) best = { kind: 'node', label: o.def?.name || 'a gathering spot', x: o.x, y: o.y, dist: d, objIds: [...nodeObjs] };
    }
    if (best) cands.push(best);
  }
  const shopIds = new Set(srcs.filter((s) => s.kind === 'shop').map((s) => s.shopId));
  if (shopIds.size) {
    for (const shopId of shopIds) if (shopId.startsWith('counter_')) {
      const counter = nearestShopkeeper(game, shopId);
      if (counter) cands.push({ kind: 'shop', label: SHOPS[shopId].name, ...counter });
    }
    const s = nearestNpcOf(game, (n) => shopIds.has(n.def?.shop));
    // The shop's own name, with who serves you there ("Kampong General Store (Shopkeeper)").
    const shop = s && SHOPS[getNpc(s.npcId).shop];
    if (s) cands.push({ kind: 'shop', label: shop ? `${shop.name} (${getNpc(s.npcId).name})` : getNpc(s.npcId).name, x: s.x, y: s.y, dist: s.dist });
  }
  // A signature's class restriction applies to equipping it. Any class can find one.
  const drops = new Map();
  for (const s of srcs) {
    if (s.kind !== 'drop' || (!s.signature && s.classId && s.classId !== game.jobClass)) continue;
    if (!includeLocked && (s.chance < 0.01 || s.level > fight + 20)) continue;
    if (!drops.has(s.npcId)) drops.set(s.npcId, new Map());
    drops.get(s.npcId).set(s.region, s);
  }
  if (drops.size) {
    // Compare the spawn's home, not its current tile on a chase.
    const dropAt = n => {
      const homes = drops.get(n.npcId);
      return homes && (homes.get(undefined) || homes.get(game.world?.zoneAt?.(n.spawnX ?? n.x, n.spawnY ?? n.y)?.name));
    };
    const s = nearestNpcOf(game, (n) => {
      const drop = dropAt(n);
      return drop && (!(drop.championStyle || drop.champion) || championSpawn(n));
    });
    if (s) {
      const name = getNpc(s.npcId).name;
      const drop = dropAt(s);
      const champion = !!(drop.championStyle || drop.champion);
      const label = champion ? `Champion ${name} habitat` : name;
      cands.push({ kind: 'drop', label: drop.region ? `${label} · ${drop.region} (lvl ${drop.level})` : label, ...s });
    }
  }
  // Hunting for a drop takes a few kills, so a node or shop wins unless the
  // monster is much nearer.
  const cost = (c) => c.dist * (c.kind === 'drop' ? 2 : 1);
  return cands.sort((a, b) => cost(a) - cost(b))[0] || null;
}

/** Send the player to an item's nearest source. A node is walked to and
 *  started on (the skill guide's Go); a shop or a monster is travelled to. */
export function goToSource(game, id) {
  const s = nearestSource(game, id);
  if (!s) {
    const fish = itemSources(id, game).filter((n) => n.fish).map((n) => ({ water: n.source.name, ...fishRequirement(game, n.source, n.fish) }))
      .filter((f) => f.name).sort((a, b) => Number(b.ready) - Number(a.ready) || a.level - b.level)[0];
    game?.msg?.(fish ? `Bring a rod and select ${fish.name} at ${fish.water} (Fishing ${fish.level}).`
      : "I don't know anywhere near to get one of those yet.", 'system');
    return false;
  }
  if (s.kind === 'node') return game.goToNearest(s.objIds);
  if (s.kind === 'shop' && s.obj) return game.goToObject(s.obj);
  game.msg?.(`You head for ${s.kind === 'shop' ? s.label : `the nearest ${s.label.toLowerCase()}`}.`, 'system');
  return game.travelToTile({ x: s.x, y: s.y });
}

// ---------------- Names the game's text can link to ----------------
// Chat lines, quest text and encyclopedia pages mention monsters, items,
// skills and regions by name; links.js turns those names into taps that open
// the entry. Names are matched as whole words, ignoring case and punctuation,
// longest first ("Elder macaque" before "Macaque").

/** A name broken into lower-case words: "St John's Island" -> "st john's island". */
export const nameKey = (s) => (String(s).toLowerCase().match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/g) || []).join(' ');

// Everyday words that happen to be item names: linking every "logs" or "bones"
// in the chat would bury the useful links.
const TOO_COMMON = new Set(['coins', 'logs', 'bones', 'feather', 'feathers', 'ashes', 'fire', 'water', 'arrows', 'rune', 'bread', 'gold', 'silver', 'bronze', 'iron', 'steel', 'clay', 'coal', 'fish', 'rat', 'chicken', 'cow', 'goat']);

let _names = null;
/** Map nameKey -> { kind, id }, and the longest name's word count. Built once
 *  (again only if a region name it hasn't seen turns up). */
export function linkNames(regionNames = []) {
  if (_names && regionNames.every((r) => _names.regions.has(r))) return _names;
  const regions = new Set([...(_names?.regions || []), ...regionNames]);
  regionNames = [...regions];
  const map = new Map();
  const put = (name, kind, id) => {
    const k = nameKey(name);
    if (!k || k.length < 4 || TOO_COMMON.has(k) || map.has(k)) return;
    map.set(k, { kind, id });
  };
  // Regions and skills first (they win a tie), then creatures, then items.
  for (const r of regionNames) put(r, 'region', r);
  for (const s of SKILLS) if (!s.hidden) put(s.name, 'skill', s.id);
  for (const id of CODEX_IDS) put(getNpc(id).name, 'monster', id);
  for (const id of allItemIds()) put(getItem(id).name, 'item', id);
  // Each name's first word, with the most words a name starting with it has:
  // most words in a line start no name at all, so findLinks moves straight on.
  let longest = 1;
  const firsts = new Map();
  for (const k of map.keys()) {
    const w = k.split(' ');
    longest = Math.max(longest, w.length);
    if (!(firsts.get(w[0]) >= w.length)) firsts.set(w[0], w.length);
  }
  _names = { map, longest: Math.min(longest, 7), regions, firsts };
  return _names;
}

/** Split text into plain runs and linked names: [{ text, link? }]. */
export function findLinks(text, regionNames = []) {
  const { map, longest, firsts } = linkNames(regionNames);
  const s = String(text ?? '');
  const words = [...s.matchAll(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)];
  const low = words.map((m) => m[0].toLowerCase());
  const out = [];
  let at = 0;
  for (let i = 0; i < words.length;) {
    let hit = null;
    // Longest name first, and only as long as the names this word starts
    // (none at all for most words: the chat sends twenty-odd lines a second).
    for (let n = Math.min(longest, firsts.get(low[i]) || 0, words.length - i); n >= 1 && !hit; n--) {
      let k = low[i];
      for (let j = 1; j < n; j++) k += ' ' + low[i + j];
      const e = map.get(k);
      if (e) hit = { n, e };
    }
    if (!hit) { i++; continue; }
    const from = words[i].index, last = words[i + hit.n - 1], to = last.index + last[0].length;
    if (from > at) out.push({ text: s.slice(at, from) });
    out.push({ text: s.slice(from, to), link: hit.e });
    at = to;
    i += hit.n;
  }
  if (at < s.length) out.push({ text: s.slice(at) });
  return out;
}

// ---------------- One search over everything ----------------

// The groups the Search section shows, as searchAll returns them, each fed by
// some kinds of the shared index (lookup.js).
export const SEARCH_GROUPS = {
  pages: ['page'], skills: ['skill'], monsters: ['monster'], items: ['item'], regions: ['place'],
  quests: ['quest'], awards: ['achievement'], shops: ['shop'], powers: ['spell', 'prayer', 'ability'],
};

/** Search everything at once: { monsters, items, regions, articles, skills,
 *  quests, shops, powers, pages, corrected }, each list [{ id, kind, title,
 *  sub, score }], best first (all matches; the page shows the first few of
 *  each). `sub` answers the likely question: where an item comes from, what a
 *  skill unlocks next. A word the game doesn't know is read as its nearest
 *  known word ("woodcuttimg"), and `corrected` says so. Names you haven't
 *  found yet still match: you typed them, so you know them. */
export function searchAll(game, query) {
  const empty = { monsters: [], items: [], regions: [], articles: [], skills: [], quests: [], awards: [], shops: [], powers: [], pages: [], corrected: null };
  if (!String(query || '').trim()) return empty;
  const { hits, corrected } = searchLookup(game, query);
  const out = { ...empty, corrected };
  for (const [key, kinds] of Object.entries(SEARCH_GROUPS)) {
    // The answer line is worked out lazily: only the rows on screen ask for it.
    out[key] = hits.filter((h) => kinds.includes(h.kind)).map((h) => ({
      id: h.id, kind: h.kind, title: h.label, score: h.score,
      get sub() { return lookupSub(game, h); },
    }));
  }
  const q = corrected || String(query).trim();
  out.articles = searchArticles(q).map((h, i) => ({ id: h.article.id, kind: 'article', title: h.article.title, score: (h.inTitle ? 700 : 300) - i,
    sub: h.inTitle ? h.article.summary : h.snippet || h.article.summary }));
  return out;
}
