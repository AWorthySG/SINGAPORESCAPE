// The Search section of the Codex window: one box over everything (monsters,
// items, places, skills, quests, shops, spells, blessings, abilities and the
// Compendium; the index is game/lookup.js, shared with the command search),
// a shop's page, and your recent pages (kept in this browser only: a
// per-viewer convenience, never in the save).
import { getItem, ITEMS } from '../data/items.js';
import { questLevelNeeded } from '../data/quests.js';
import { getNpc } from '../data/npcs.js';
import { ARTICLE_BY_ID } from '../data/compendium.js';
import { searchAll, itemKind, nearestShopkeeper, nearestNpcSpawn } from '../game/encyclopedia.js';
import { districtShop, shopInfo, shopKeeper } from '../game/lookup.js';
import { chebyshev, formatNumber } from '../core/utils.js';
import { giverPosition, regionInfo } from '../game/regioninfo.js';
import { storyPortrait, storyScene } from './storyart.js';
import { itemIconSVG } from '../render/icons.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const RECENT_MAX = 8;
const RECENT_KEY = 'aw-ency-recent';

/** The recent pages, newest first: [{ kind, id }]. Read from this browser once. */
export function recentPages(ui) {
  if (!ui._encyRecent) {
    let list = [];
    try { list = JSON.parse(globalThis.localStorage?.getItem(RECENT_KEY) || '[]'); } catch { list = []; }
    ui._encyRecent = Array.isArray(list) ? list.filter((r) => r && typeof r.kind === 'string' && typeof r.id === 'string').slice(0, RECENT_MAX) : [];
  }
  return ui._encyRecent;
}

/** Note a page you opened (moves it to the front). */
export function noteRecent(ui, kind, id) {
  if (!ui || !id) return;
  const list = recentPages(ui).filter((r) => !(r.kind === kind && r.id === id));
  list.unshift({ kind, id });
  ui._encyRecent = list.slice(0, RECENT_MAX);
  try { globalThis.localStorage?.setItem(RECENT_KEY, JSON.stringify(ui._encyRecent)); } catch { /* private mode: keep it for this visit */ }
}

/** A chip that opens an entry, by kind (the attribute the window's click handler reads). */
export function entryChip(game, kind, id) {
  const ATTR = { item: 'data-item', region: 'data-region', monster: 'data-monster', article: 'data-article', shop: 'data-shop' };
  let label = id;
  if (kind === 'item') label = ITEMS[id] ? getItem(id).name : id;
  else if (kind === 'monster') label = game?.kills?.[id] > 0 ? getNpc(id).name : '???';
  else if (kind === 'article') label = ARTICLE_BY_ID[id]?.title || id;
  else if (kind === 'shop') label = shopInfo(id)?.name || id;
  const icon = { item: '🎒', region: '🗺️', monster: '🐾', article: '📖', shop: '🛒' }[kind] || '•';
  return `<button type="button" class="cp-chip ency-chip" ${ATTR[kind] || 'data-x'}="${esc(id)}">${icon} ${esc(label)}</button>`;
}

// How many of each kind the results show before "See all".
export const SEARCH_SHOW = 6;
// Each group: its title, and per row the attribute the window's click handler
// reads (a spell opens the Magic guide's spell list, a blessing or an ability
// the Compendium article that covers it).
const GROUPS = [
  { key: 'pages', title: '📚 Sections', attr: (e) => `data-view="${esc(e.id)}"` },
  { key: 'skills', title: '⭐ Skills', attr: (e) => `data-skill="${esc(e.id)}"` },
  { key: 'monsters', title: '🐾 Monsters', attr: (e) => `data-monster="${esc(e.id)}"`, all: 'monsters' },
  { key: 'items', title: '🎒 Items', attr: (e) => `data-item="${esc(e.id)}"`, all: 'items' },
  { key: 'regions', title: '🗺️ Places', attr: (e) => `data-region="${esc(e.id)}"` },
  { key: 'quests', title: '📜 Quests', attr: (e) => `data-quest="${esc(e.id)}"` },
  { key: 'awards', title: '🏆 Achievements', attr: (e) => `data-achievement="${esc(e.id)}"` },
  { key: 'shops', title: '🛒 Shops', attr: (e) => `data-shop="${esc(e.id)}"` },
  { key: 'powers', title: '✨ Spells, blessings and abilities', attr: (e) => (e.kind === 'spell' ? 'data-skill="magic"' : `data-article="${e.kind === 'prayer' ? 'prayers' : 'abilities'}"`) },
  { key: 'articles', title: '📖 Compendium', attr: (e) => `data-article="${esc(e.id)}"`, all: 'compendium' },
];

/** A result's own Go, when it has a place to go: a region, a quest's next
 *  step, a shop's counter. Monsters and items go from their pages (finding
 *  the nearest one of each would cost every keystroke a world scan). */
function goButton(game, g, e) {
  const go = (xy, label) => `<button type="button" class="wm-go ency-hit-go" ${xy} aria-label="Go: ${esc(label)}">Go</button>`;
  if (g.key === 'regions') { const r = regionInfo(game, e.id); return r?.go ? go(`data-goxy="${r.go.x},${r.go.y}"`, e.title) : ''; }
  if (g.key === 'quests') return game?.quests?.[e.id]?.state === 'done' || questLevelNeeded(game, e.id) ? '' : go(`data-questgo="${esc(e.id)}"`, e.title);
  if (g.key === 'shops') {
    const keeper = districtShop(game, e.id);
    if (keeper && !keeper.open) return questButton(keeper);
    if (keeper) return giverPosition(game, keeper.id) ? go(`data-visit-giver="${esc(keeper.id)}"`, e.title) : '';
    const k = shopCounter(game, e.id);
    return k ? go(`data-goxy="${k.x},${k.y}"`, e.title) : '';
  }
  return '';
}

const questButton = keeper => `<button type="button" class="wm-go ency-hit-go" data-quest="${esc(keeper.questId)}" aria-label="Quest to unlock this shop: ${esc(keeper.quest)}">Quest</button>`;

// Shop directions must use the same person as the actual visit.
function shopCounter(game, id, keeper = null) {
  if (!keeper) return nearestShopkeeper(game, id) || (shopKeeper(id) && nearestNpcSpawn(game, shopKeeper(id).id));
  const at = giverPosition(game, keeper.id);
  return at && game.player ? { ...at, dist: chebyshev(game.player.x, game.player.y, at.x, at.y) } : null;
}

/** An item's small icon, a silhouette until it is found. */
const smallIcon = (game, id) => `<span class="ency-hit-ic${game?.discovery?.items.has(id) ? '' : ' ency-sil'}">${itemIconSVG(id, 30)}</span>`;

/** One result: its name over the line that answers your question, with a Go beside it when there is one. */
function hitHTML(game, g, e) {
  return `<div class="ency-hit"><button type="button" class="cp-row ency-hit-row" ${g.attr(e)}>${g.key === 'items' ? smallIcon(game, e.id) : ''}` +
    `<span class="ency-hit-text"><b>${esc(e.title)}</b><span>${esc(e.sub)}</span></span></button>${goButton(game, g, e)}</div>`;
}

/** The results of one search over everything, the group with the best match first. */
export function searchResultsHTML(ui, query) {
  if (!String(query || '').trim()) return '';
  const r = searchAll(ui.game, query);
  const groups = GROUPS.filter((g) => r[g.key].length);
  if (!groups.length) return '<div class="modal-hint">Nothing matches. Try another word, or fewer letters.</div>';
  // The group holding the best match comes first (ties keep the order above),
  // so "woodcutting" opens on the skill and "toman" on the monsters.
  const best = (g) => r[g.key][0].score || 0;
  groups.sort((a, b) => best(b) - best(a) || GROUPS.indexOf(a) - GROUPS.indexOf(b));
  return (r.corrected ? `<div class="cp-intro ency-fixed">Showing results for <b>${esc(r.corrected)}</b></div>` : '') + groups.map((g) => {
    const list = r[g.key];
    return `<section class="ency-hits"><h4 class="ency-h4">${g.title} <small>(${list.length.toLocaleString('en-GB')})</small></h4><div class="ency-hit-list">` +
      list.slice(0, SEARCH_SHOW).map((e) => hitHTML(ui.game, g, e)).join('') + '</div>' +
      (list.length > SEARCH_SHOW && g.all ? `<button type="button" class="cx-more" data-seeall="${g.all}">See all ${list.length.toLocaleString('en-GB')}</button>` : '') + '</section>';
  }).join('');
}

// ---------------- A shop's page ----------------

/** A shop's page: who runs it and where (with Go and Map), what it buys
 *  back, and what it sells at what price (each a tap to its item page). */
export function shopPageHTML(game, id) {
  const sh = shopInfo(id);
  if (!sh) return '<div class="modal-hint">No such shop.</div>';
  const k = sh.keeper, keeper = districtShop(game, id), at = shopCounter(game, id, keeper);
  const visit = keeper ? `data-visit-giver="${esc(k.id)}"` : '';
  const task = keeper && !keeper.open ? questButton(keeper) : '';
  const route = at && `data-goxy="${at.x},${at.y}"`;
  const where = keeper?.region || (at ? game.world?.zoneAt?.(at.x, at.y)?.name : '');
  const title = `<div class="cx-entry-name">${keeper ? '' : '🛒 '}${esc(sh.name)}</div>` +
    `<div class="cx-entry-lvl">${k ? `Run by ${esc(k.name)}` : 'A shop'}${where ? ` · ${esc(where)}` : ''}</div>`;
  const banner = keeper ? `<div class="ds-shop" style="${keeper.open ? storyScene(where) : ''}">` +
    `<span aria-hidden="true">${storyPortrait(k.id, 62)}</span><div>${title}</div></div>` : title;
  const terms = `<div class="cx-note">${sh.buysAnything ? `Buys anything you sell, at ${sh.sellPct}% of its worth.` : `Buys back what it sells, at ${sh.sellPct}% of its worth.`}</div>`;
  let html = `<div class="cx-entry ency-entry">${banner}` +
    (keeper?.open ? `<div class="cx-note"><b>Unlocked</b> · Talk to ${esc(k.name)} to see what’s for sale.</div>`
      : k?.quest ? `<div class="cx-note">Opens once you finish the region quest <b>${esc(k.quest)}</b>.</div>` : '');
  const directions = '<div class="cx-go-row ency-go-row">' + (at
    ? `<span class="cx-dist">${formatNumber(at.dist)} ${at.dist === 1 ? 'tile' : 'tiles'} away</span>` +
      `<button type="button" class="wm-go cx-map" data-mapxy="${at.x},${at.y}"${keeper ? ` data-map-giver="${esc(k.id)}"` : ''} data-label="${esc(sh.name)}">Map</button>` +
      (task || `<button type="button" class="wm-go" ${visit || route}>Go</button>`)
    : '<span class="cx-dist">Not open in your world yet.</span>') + '</div>';
  // Put the action immediately under the story it belongs to. Keep the
  // usual price-first layout for the island's ordinary counters.
  html += keeper ? directions + terms : terms + directions;
  html += `<h4 class="ency-h4">Sells <small>(${sh.stock.length.toLocaleString('en-GB')})</small></h4><div class="ency-hit-list">` +
    sh.stock.map((s) => `<div class="ency-hit"><button type="button" class="cp-row ency-hit-row" data-item="${esc(s.id)}">${smallIcon(game, s.id)}` +
      `<span class="ency-hit-text"><b>${esc(getItem(s.id).name)}</b><span>${formatNumber(s.price)} gp · ${esc(itemKind(s.id))}</span></span></button></div>`).join('') + '</div>';
  return html + '</div>';
}

/** The Search page's top: one box over everything, its results, and the recent pages. */
export function searchHTML(ui, st = {}) {
  const rec = recentPages(ui);
  return '<div class="cp-intro">Find quests, achievements, monsters, items, places, skills, shops, spells and guides.</div>' +
    `<input type="search" class="bank-search cx-search cp-search ency-all-search" data-search="all" placeholder="Try oak logs, toman, thick skin…" aria-label="Search everything" autocomplete="off" spellcheck="false" value="${esc(st.query || '')}">` +
    `<div class="ency-search-results">${searchResultsHTML(ui, st.query)}</div>` +
    (rec.length ? `<section class="ency-recent"><h3 class="ency-h3">Recent pages</h3><div class="cp-chips">${rec.map((r) => entryChip(ui.game, r.kind, r.id)).join('')}</div></section>` : '');
}
