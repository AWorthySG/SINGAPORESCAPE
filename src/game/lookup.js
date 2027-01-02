// One search index over everything the game can tell you about: items,
// monsters, places, skills, quests, shops, spells, blessings, abilities and
// the Codex window's own sections. Both search boxes read it (the Codex
// window's Search section through encyclopedia.js searchAll, and the command
// search through cmdindex.js), so one finds what the other does.
//
// The owner plays on a phone, where a typo is one wrong tap away, so a word
// that matches nothing is corrected to the nearest name the game knows
// ("woodcuttimg" -> woodcutting, "toamn" -> toman). And a result's grey line
// tries to answer the question you searched for: an item says where it comes
// from ("Gather: Oak tree · Woodcutting 15"), a skill what it unlocks next, a
// shop who runs it. Every fact is read from the game's own tables.
//
// Cheap by design: the index is built on the first search (places once per
// world) and each word's normal form is kept, so a keystroke only scores
// strings; the answer lines are worked out only for the rows on screen. No DOM.
import { ITEMS, getItem } from '../data/items.js';
import { getNpc, NPCS } from '../data/npcs.js';
import { SKILLS, SKILL_BY_ID } from '../data/skills.js';
import { QUESTS, questKeywords, questLevelNeeded } from '../data/quests.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { REGION_LINES, REGION_SHOPS, REGION_GIVERS } from '../data/regionQuests.js';
import { SHOPS } from '../data/shops.js';
import { SPELLS } from '../data/magic.js';
import { PRAYERS } from '../data/prayers.js';
import { ABILITIES } from '../data/abilities.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { CODEX_IDS, CHAMPION_STYLE_NAME, codexHabitats, chanceText, dropPercent } from './codex.js';
import { regionalMonster } from './regionalLevels.js';
import { itemSources, guideEntries, combatExtras, fishRequirement } from './skillguide.js';
import { matchScore, norm, SKILL_WORDS } from './cmdindex.js';
import { itemKind } from './encyclopedia.js';

const skillName = (id) => SKILL_BY_ID[id]?.name || (id ? id[0].toUpperCase() + id.slice(1) : '');
const fmt = (n) => Number(n || 0).toLocaleString('en-GB');

// ---------------- Typo-tolerant matching ----------------

/** Edit distance with swaps counting once ("toamn" is one from "toman"),
 *  giving up (returning max + 1) as soon as it must be more than `max`. */
export function editDistance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = null, prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let low = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < low) low = v;
    }
    if (low > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[b.length];
}

/** How many slips a word of this length may have: none under 4 letters
 *  ("axe" vs "ale" is a different word), one up to 7, two from 8. */
export const typoAllowance = (w) => (w.length < 4 ? 0 : w.length < 8 ? 1 : 2);

// ---------------- The index ----------------

// The Codex window's own sections, for searches about what to do rather than a name.
export const PAGES = [
  { id: 'foryou', label: 'For you', sub: 'What to train, hunt and wear next at your levels', words: 'next upgrade gear better recommend suggest train hunt what to do best' },
  { id: 'items', label: 'All items', sub: 'Every item, found ones in colour', words: 'items encyclopedia list collection' },
  { id: 'places', label: 'All places', sub: 'Every region and what lives there', words: 'regions places map areas' },
  { id: 'monsters', label: 'All monsters', sub: 'The Monster Codex: every creature and boss', words: 'monsters bestiary bosses creatures codex' },
  { id: 'compendium', label: 'Compendium', sub: 'How every system works', words: 'guide help how rules manual' },
];

let INDEX = null;
/** Every fixed entry, built once: [{ kind, id, label, words, key, wkey }].
 *  `key` and `wkey` are the label and the extra words already normalised. */
export function lookupIndex() {
  if (INDEX) return INDEX;
  const out = [];
  const add = (e) => out.push({ ...e, key: norm(e.label), wkey: norm(e.words || '') });
  for (const id of Object.keys(ITEMS)) if (id !== 'coins') add({ kind: 'item', id, label: getItem(id).name });
  for (const id of CODEX_IDS) { const d = getNpc(id); add({ kind: 'monster', id, label: d.name, words: d.boss ? 'boss' : '', boss: !!d.boss, level: d.level || 1 }); }
  for (const s of SKILLS) if (!s.hidden) add({ kind: 'skill', id: s.id, label: s.name, words: `${SKILL_WORDS[s.id] || ''} skill train unlock` });
  for (const q of QUESTS) add({ kind: 'quest', id: q.id, label: q.name, words: questKeywords(q), region: q.region });
  for (const a of ACHIEVEMENTS) add({ kind: 'achievement', id: a.id, label: a.name, words: `award achievement ${a.cat} ${a.desc}` });
  const story = new Set(QUESTS.map((q) => q.id));   // the region quests are mostly in QUESTS already
  for (const l of REGION_LINES) if (!story.has(l.id)) add({ kind: 'quest', id: l.id, label: l.name, words: `quest ${l.region}`, region: l.region });
  for (const [id, sh] of Object.entries({ ...SHOPS, ...REGION_SHOPS })) {
    if (!sh?.name) continue;
    const keeper = shopKeeper(id);
    add({ kind: 'shop', id, label: sh.name, words: `shop store buy sell ${keeper?.name || ''}` });
  }
  for (const s of SPELLS) add({ kind: 'spell', id: s.id, label: s.name, words: `spell magic cast ${s.element || ''}` });
  for (const p of PRAYERS) add({ kind: 'prayer', id: p.id, label: p.name, words: 'blessing prayer' });
  for (const a of ABILITIES) add({ kind: 'ability', id: a.id, label: a.name, words: `ability ${a.cls ? CLASS_BY_ID[a.cls]?.name || '' : ''}` });
  for (const p of PAGES) add({ kind: 'page', ...p });
  INDEX = out;
  return out;
}

/** The places of this world (once per world). */
export function lookupPlaces(game) {
  if (game?._lookupPlaces?.world === game.world) return game._lookupPlaces.list;
  const list = (game?.world?.zones || []).filter((z) => !z.instance && z.name)
    .map((z) => {
      const st = z.stationId && game.world.station(z.stationId);
      const terms = st ? norm(['mrt', ...st.codes, ...(st.aliases || [])].join(' ')) : '';
      return { kind: 'place', id: z.name, label: z.name, key: norm(z.name), wkey: 'region place travel ' + terms };
    });
  if (game) game._lookupPlaces = { world: game.world, list };
  return list;
}

let VOCAB = null;
/** Every word of every name and synonym (once; places added as worlds come). */
function vocab(game) {
  if (!VOCAB) {
    VOCAB = new Set();
    for (const e of lookupIndex()) for (const w of `${e.key} ${e.wkey}`.split(' ')) if (w.length >= 3) VOCAB.add(w);
  }
  for (const e of lookupPlaces(game)) for (const w of e.key.split(' ')) if (w.length >= 3) VOCAB.add(w);
  return VOCAB;
}

/** The query with each word the game doesn't know swapped for the nearest
 *  one it does, or null when every word is fine (or nothing is close).
 *  A word that starts a known word is fine: you're still typing it. */
export function correctQuery(game, query) {
  const words = norm(query).split(' ').filter(Boolean);
  if (!words.length) return null;
  const V = vocab(game);
  let changed = false;
  const out = words.map((w) => {
    const max = typoAllowance(w);
    if (!max || V.has(w)) return w;
    for (const v of V) if (v.startsWith(w)) return w;
    let best = null, bd = max + 1;
    for (const v of V) {
      if (Math.abs(v.length - w.length) > max) continue;
      const d = editDistance(w, v, max);
      if (d < bd || (d === bd && best && nearer(w, v, best))) { bd = d; best = v; }
    }
    if (!best) return w;
    changed = true;
    return best;
  });
  return changed ? out.join(' ') : null;
}

// Of two words as many slips away, the one that holds every typed letter in
// order wins: "smlt" is "smelt" with a letter left out, not "salt" (from the
// salt-glaze jar) with one changed. Then the shorter.
function nearer(w, v, best) {
  const holds = (word) => { let i = 0; for (const c of word) if (c === w[i]) i++; return i === w.length; };
  const a = holds(v), b = holds(best);
  return a !== b ? a : v.length < best.length;
}

// What each kind adds to a match, so the likelier look-ups come first when
// two names match as well: a boss over its namesake critter, a skill over an
// item that happens to share its name.
const KIND_BONUS = { page: 20, skill: 25, place: 10, quest: 10, shop: 10, monster: 0, item: 0, spell: 0, prayer: 0, ability: -5 };

/** One entry's score for a normalised query, 0 for no match. */
export function entryScore(q, e) {
  const s = Math.max(matchScore(q, e.key), e.wkey ? Math.round(matchScore(q, e.wkey) * 0.85) : 0);
  return s > 0 ? s + (KIND_BONUS[e.kind] || 0) + (e.boss ? 15 : 0) : 0;
}

/** Search everything: { hits: [{ ...entry, score }] best first, corrected }.
 *  `corrected` is the typo-fixed query when one was used ("Showing results for …"). */
export function searchLookup(game, query) {
  const q = norm(query);
  if (!q) return { hits: [], corrected: null };
  const all = [...lookupIndex(), ...lookupPlaces(game)];
  const best = new Map();
  const run = (qq, mul) => {
    for (const e of all) {
      const s = Math.round(entryScore(qq, e) * mul);
      if (s > 0 && !(best.get(e)?.score >= s)) best.set(e, { ...e, score: s });
    }
  };
  run(q, 1);
  // A word the game doesn't know: search its nearest known word too (a little
  // lower, so a real match of what you typed still comes first).
  const fixed = correctQuery(game, q);
  if (fixed) run(fixed, 0.95);
  const hits = [...best.values()];
  // Strays are noise: keep the letters-in-order matches only when nothing better turned up.
  const strong = hits.filter((h) => h.score >= 300);
  const list = strong.length >= 3 ? strong : hits;
  list.sort(compareHits);
  return { hits: list, corrected: fixed && !hits.some((h) => entryScore(q, h) >= 600) ? fixed : null };
}

/** Best first. Near-equal scores (a name a letter or two longer) of one
 *  item's tiers read in tier order: "Ember glyph I, II, III", not "I, V, II". */
export function compareHits(a, b) {
  const band = (h) => Math.floor(h.score / 10);
  return (band(b) - band(a) || (sameStem(a.label, b.label) ? naturalCompare(a.label, b.label) : 0))
    || b.score - a.score || a.label.length - b.label.length || a.label.localeCompare(b.label);
}

// Tier numerals in names ("Ember glyph IV") in their real order, not A to Z.
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 };
const tierSplit = (s) => { const m = /^(.*?)[\s-]+([ivx]+|\d+)$/i.exec(s); const n = m && (ROMAN[m[2].toLowerCase()] || +m[2]); return n ? [m[1], n] : [s, 0]; };
const sameStem = (a, b) => tierSplit(a)[0] === tierSplit(b)[0];
/** Compare two names, reading a trailing tier ("II", "3") as a number. */
export function naturalCompare(a, b) {
  const [sa, na] = tierSplit(a), [sb, nb] = tierSplit(b);
  return sa.localeCompare(sb) || na - nb;
}

// ---------------- The answer lines ----------------

/** Who runs a shop: { id, name } of the NPC behind its counter, or null. */
export function shopKeeper(shopId) {
  if (Object.hasOwn(REGION_SHOPS, shopId)) {
    const line = REGION_LINES.find(l => l.unlock?.shop === shopId);
    if (line && REGION_GIVERS[line.giver]) return { id: line.giver, name: REGION_GIVERS[line.giver].name, quest: line.name, questId: line.id, region: line.region };
  }
  for (const [id, d] of Object.entries(NPCS)) if (d.shop === shopId) return { id, name: d.name };
  return null;
}

/** Only story shops have a quest to show before a visit makes sense. */
export function districtShop(game, shopId) {
  if (!Object.hasOwn(REGION_SHOPS, shopId)) return null;
  const keeper = shopKeeper(shopId);
  if (!keeper?.questId) return null;
  return { ...keeper, open: game?.quests?.[keeper.questId]?.state === 'done' };
}

/** Where to get an item, in a few words, the best way at your levels first:
 *  "Gather: Oak tree · Woodcutting 15", "Buy: Kampong General Store · 300 gp",
 *  "Make: Smithing 20", "Drop: Monitor lizard (lvl 14) · 1 in 109". A way you
 *  can use now (your skill level, a monster no more than 20 levels above your
 *  fight level, as the item page's Go judges it) beats one you can't yet; then
 *  gathering, a shop, making, a drop. '' when nothing gives it. */
export function itemWhere(id, game = null) {
  const srcs = itemSources(id, game);
  const lv = (s) => game?.skills?.level?.(s) || 1;
  const fight = game?.fightLevel?.() || game?.skills?.combatLevel?.() || 1;
  const node = srcs.filter((s) => s.kind === 'node').map((s) => {
    const tackle = s.fish && fishRequirement(game, s.source, s.fish);
    return { ...s, tackle, level: tackle?.level || s.source.level };
  }).sort((a, b) => Number(!!b.tackle?.active) - Number(!!a.tackle?.active) || a.level - b.level)[0];
  const gear = node?.tackle ? ' · ' + (node.tackle.active ? '' : 'Select ') + node.tackle.name : '';
  const shop = srcs.filter((s) => s.kind === 'shop').sort((a, b) => a.price - b.price)[0];
  const rec = srcs.filter((s) => s.kind === 'recipe').sort((a, b) => a.recipe.level - b.recipe.level)[0];
  // The easiest monster that drops it at a fair rate, else the likeliest.
  const drops = srcs.filter((s) => s.kind === 'drop');
  const drop = drops.filter((s) => s.chance >= 0.01).sort((a, b) => a.level - b.level)[0] || drops[0];
  const dropLabel = drop?.championStyle || drop?.champion ? 'Champion drop' : 'Drop';
  const dropCondition = drop?.championStyle ? ` with ${CHAMPION_STYLE_NAME[drop.championStyle]}` : drop?.signature ? ' per boss loot payout' : '';
  const describeChance = drop?.signature ? dropPercent : chanceText;
  // `gap`: how many levels short you are (0 when you can now).
  const ways = [
    node && { gap: node.level - lv(node.source.skill), text: `Gather: ${node.source.name} · ${skillName(node.source.skill)} ${fmt(node.level)}${gear}` },
    shop && { gap: 0, text: `Buy: ${shop.name} · ${fmt(shop.price)} gp` },
    rec && { gap: rec.recipe.level - lv(rec.recipe.skill), text: `Make: ${skillName(rec.recipe.skill)} ${fmt(rec.recipe.level)}` },
    drop && { gap: drop.level - fight - 20 + (drop.chance >= 0.01 ? 0 : 50), text: `${dropLabel}: ${drop.name} (lvl ${fmt(drop.level)})${drop.region ? ' · ' + drop.region : ''} · ${describeChance(drop.chance)}${dropCondition}${drops.length > 1 ? ` · +${fmt(drops.length - 1)} more` : ''}` },
  ].filter(Boolean);
  const way = ways.find((w) => w.gap <= 0) || ways.slice().sort((a, b) => a.gap - b.gap)[0];
  // Gathering is how most players think of a material: name it too when it isn't the pick.
  if (way && node && way !== ways[0]) return `${way.text} · or ${skillName(node.source.skill)} ${fmt(node.level)}${gear}`;
  if (way) return way.text;
  const other = srcs[0];
  if (!other) return '';
  return {
    raredrop: 'Rare drop table', textileOrder: `Textile order: ${other.name}`, hive: 'Beehive harvests', nest: "Birds' nests",
    casket: 'Reward caskets', cull: 'Culling', token: 'Token shop', slayer: 'Slayer rewards',
  }[other.kind] || '';
}

/** A skill's next unlock at your level: "next: Oak tree at 15", or ''. */
export function skillNext(game, id) {
  const lv = game?.skills?.level?.(id) || 1;
  const next = guideEntries(id).find((e) => e.level > lv);
  return next ? `next: ${next.label} at ${fmt(next.level)}` : '';
}

/** A spell's, blessing's or ability's facts in a line. */
function powerText(e) {
  if (e.kind === 'spell') {
    const i = SPELLS.findIndex((s) => s.id === e.id), s = SPELLS[i];
    const row = combatExtras('magic')?.rows[i];
    return `Spell · Magic ${fmt(s.level)}${s.cls ? ` · ${CLASS_BY_ID[s.cls]?.name || s.cls} only` : ''}${row ? ` · ${row.text}` : ''}`;
  }
  if (e.kind === 'prayer') {
    const i = PRAYERS.findIndex((p) => p.id === e.id), p = PRAYERS[i];
    return `Blessing · Prayer ${fmt(p.level)} · ${combatExtras('prayer')?.rows[i]?.text || ''}`;
  }
  const a = ABILITIES.find((x) => x.id === e.id);
  return `${a.cls ? `${CLASS_BY_ID[a.cls]?.name || a.cls} ability` : `${a.mode ? a.mode[0].toUpperCase() + a.mode.slice(1) : 'Combat'} ability`} · ${a.desc || ''}`;
}

/** The grey line under a result: what it is, and the answer you were likely after. */
export function lookupSub(game, e) {
  switch (e.kind) {
    case 'item': {
      const bag = game?.inventory?.count?.(e.id) || 0, bank = game?.bank?.count?.(e.id) || 0;
      const it = getItem(e.id), where = itemWhere(e.id, game);
      // Gear says what it is first ("Whip · Agility 10"); anything else, where it comes from.
      return [it.equip || !where ? itemKind(e.id) : '', where, bag + bank ? `you have ${fmt(bag + bank)}` : ''].filter(Boolean).join(' · ');
    }
    case 'monster': {
      const zs = codexHabitats(game).get(e.id) || [];
      const k = game?.kills?.[e.id] || 0;
      const level = regionalMonster(game, e.id, zs[0]).level;
      return [`${e.boss ? 'Boss' : 'Creature'} · level ${fmt(level)}`, zs.length ? `${zs[0]}${zs.length > 1 ? ` +${zs.length - 1}` : ''}` : '', k ? `${fmt(k)} killed` : 'not met yet'].filter(Boolean).join(' · ');
    }
    case 'skill': return [`Skill · your level ${fmt(game?.skills?.level?.(e.id) || 1)}`, skillNext(game, e.id)].filter(Boolean).join(' · ');
    case 'achievement': {
      const award = ACHIEVEMENTS.find((a) => a.id === e.id);
      return `Award · ${game?.achievements?.has(e.id) ? 'Unlocked' : 'Locked'} · ${award?.desc || e.label}`;
    }
    case 'quest': {
      const st = game?.quests?.[e.id]?.state;
      const q = QUESTS.find((x) => x.id === e.id) || REGION_LINES.find((x) => x.id === e.id);
      // Its first sentence: the rest (level, reward) is on the quest's own page.
      const intro = String(q?.desc || '');
      const line = e.region && intro.startsWith(e.region) ? intro.slice(e.region.length).replace(/^[.:]\s*/, '') : intro;
      const level = questLevelNeeded(game, e.id);
      const status = level ? `Fight level ${level} needed` : st === 'done' ? 'done' : st === 'active' ? 'in progress' : 'not started';
      return [e.region ? `Quest in ${e.region}` : 'Quest', q?.giverName, status, line.split(/(?<=[.!?])\s/)[0]].filter(Boolean).join(' · ');
    }
    case 'shop': {
      const sh = SHOPS[e.id] || REGION_SHOPS[e.id], shop = districtShop(game, e.id), k = shop || shopKeeper(e.id);
      return [`Shop${k ? ` · ${k.name}` : ''}`, `${fmt(sh.stock?.length || 0)} goods`, sh.buysAnything ? 'buys anything' : '', shop?.open ? 'unlocked' : shop ? `opens after ${shop.quest}` : ''].filter(Boolean).join(' · ');
    }
    case 'spell': case 'prayer': case 'ability': return powerText(e);
    case 'place': return game?.zonesVisited?.has?.(e.id) ? 'Region · visited' : 'Region';
    case 'page': return e.sub;
    default: return '';
  }
}

// ---------------- Shops ----------------

/** A shop's page facts: { id, name, keeper, stock: [{ id, price }], buysAnything, sellPct }. */
export function shopInfo(id) {
  const sh = SHOPS[id] || REGION_SHOPS[id];
  if (!sh) return null;
  const stock = (sh.stock || []).filter((s) => ITEMS[s.id]).map((s) => ({ id: s.id, price: Math.max(1, Math.round((getItem(s.id).value || 0) * (sh.buyMul ?? 1))) }));
  return { id, name: sh.name, keeper: shopKeeper(id), stock, buysAnything: !!sh.buysAnything, sellPct: Math.round((sh.sellMul ?? 0.4) * 100) };
}
