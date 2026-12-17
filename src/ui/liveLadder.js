// The ranked ladder panel in the Live PvP lobby. The lobby lazily imports
// this module and calls mountLadderPanel(slot) on its #live-ladder-slot.
//
// It shows your rating and tier in each format, the season countdown, the
// top 50, your last results and the cosmetics you've earned (equip a title,
// badge or frame; cosmetic only, saved on this device by liveLook.js), and
// holds the Ranked / Unranked switch for Quick match.
//
// Data: the signed-in 'liveLadder' action on /api/arena (your standing and
// the board). If that is not set up, the Worker's public /ladder/top still
// gives the board; if neither answers, the panel says "coming soon".
import {
  RANKED_FORMATS, PLACEMENT_MATCHES, TIERS, seasonOf, seasonEnd, seasonLabel, describeCosmetic,
  readRankedChoice, saveRankedChoice,
} from '../arena/liveRanked.js';
import { getEquippedLook, setEquippedLook } from '../arena/liveLook.js';
import { LIVE_HOST } from '../arena/liveProtocol.js';

const FORMAT_NAMES = { '1v1': '1 vs 1', '2v2': '2 vs 2', ffa4: 'Free-for-all' };
const OUTCOME = { win: 'Win', loss: 'Loss', draw: 'Draw' };
const KIND = { title: 'Title', badge: 'Badge', frame: 'Frame' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const tierName = id => TIERS.find(t => t.id === id)?.name || 'Unplaced';

/** "12d 4h", "5h 20m" or "12m" until the season ends. */
export function formatCountdown(ms) {
  const m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
  if (d) return d + 'd ' + h + 'h';
  if (h) return h + 'h ' + m % 60 + 'm';
  return Math.max(1, m) + 'm';
}

function tierPill(id) {
  return '<span class="ll-tier ll-tier-' + esc(id || 'none') + '">' + esc(tierName(id)) + '</span>';
}

/** The panel's markup for a view; pure, so tests can render it without a DOM.
 *  view: { status: 'loading'|'ready'|'public'|'soon', format, ranked, data, look, now } */
export function renderLadderHTML({ status, format, ranked, data, look = {}, now = Date.now() }) {
  const season = data?.season || seasonOf(now);
  const ends = data?.endsAt || seasonEnd(season);
  const parts = [];
  parts.push('<div class="ar-head ll-head"><div><h3>Ranked ladder</h3><b>' + esc(seasonLabel(season))
    + ' season · ends in <span data-countdown>' + formatCountdown(ends - now) + '</span></b></div></div>');
  parts.push('<div class="ll-row ll-switch" role="group" aria-label="Quick match">'
    + '<span>Quick match</span>'
    + '<button type="button" class="arena-btn quiet" data-act="ranked" data-v="1" aria-pressed="' + !!ranked + '">Ranked</button>'
    + '<button type="button" class="arena-btn quiet" data-act="ranked" data-v="0" aria-pressed="' + !ranked + '">Unranked</button></div>');
  parts.push('<div class="ll-row ll-formats" role="group" aria-label="Format">' + RANKED_FORMATS.map(f =>
    '<button type="button" class="arena-btn quiet" data-act="format" data-v="' + f + '" aria-pressed="' + (f === format) + '">'
    + FORMAT_NAMES[f] + '</button>').join('') + '</div>');
  if (status === 'loading') {
    parts.push('<p class="ll-note">Loading the ladder…</p>');
    return parts.join('');
  }
  if (status === 'soon') {
    parts.push('<div class="ll-card ll-soon"><strong>Coming soon</strong><p>The ranked ladder isn’t open yet. '
      + 'Matches still play as normal; ratings start when it opens.</p></div>');
    return parts.join('');
  }
  const mine = data?.formats?.[format];
  if (mine) {
    const placed = mine.played >= PLACEMENT_MATCHES;
    parts.push('<div class="ll-card ll-me"><div class="ll-me-top">' + tierPill(mine.tier)
      + '<strong class="ll-rating">' + esc(mine.rating) + '</strong>'
      + (mine.rank ? '<span class="ll-muted">#' + esc(mine.rank) + '</span>' : '') + '</div>'
      + '<p class="ll-muted">' + esc(mine.w) + ' wins · ' + esc(mine.l) + ' losses · ' + esc(mine.d) + ' draws'
      + (mine.streak > 1 ? ' · ' + esc(mine.streak) + ' in a row' : '') + '</p>'
      + (placed ? '' : '<p class="ll-muted">Placement: ' + esc(mine.placement ?? mine.played) + ' of ' + PLACEMENT_MATCHES + ' matches</p>')
      + '</div>');
  } else if (status === 'public') {
    parts.push('<p class="ll-note">Sign in to see your own rating.</p>');
  }
  const owned = data?.cosmetics || [];
  if (owned.length) {
    parts.push('<details class="ll-card ll-cosmetics" open><summary>Season rewards</summary><ul>' + owned.map(c => {
      const on = look[c.kind] === c.id;
      return '<li><span class="ll-kind">' + esc(KIND[c.kind] || c.kind) + '</span><strong>' + esc(c.name || describeCosmetic(c.id)?.name || c.id)
        + '</strong>' + tierPill(c.tier)
        + '<button type="button" class="arena-btn' + (on ? ' quiet' : '') + '" data-act="equip" data-slot="' + esc(c.kind)
        + '" data-v="' + (on ? '' : esc(c.id)) + '">' + (on ? 'Take off' : 'Equip') + '</button></li>';
    }).join('') + '</ul></details>');
  } else if (status === 'ready') {
    parts.push('<p class="ll-note">Finish the season placed (' + PLACEMENT_MATCHES + ' ranked matches) to earn a title, a badge and, from Gold up, a portrait frame.</p>');
  }
  const recent = (data?.recent || []).slice(0, 5);
  if (recent.length) {
    parts.push('<details class="ll-card ll-recent"><summary>Recent results</summary><ul>' + recent.map(r =>
      '<li><span class="ll-out ll-' + esc(r.outcome) + '">' + esc(OUTCOME[r.outcome] || r.outcome) + '</span>'
      + '<span>' + esc(FORMAT_NAMES[r.format] || r.format) + (r.auto ? ' · Auto' : '') + '</span>'
      + '<b>' + (r.delta >= 0 ? '+' : '') + esc(r.delta) + '</b></li>').join('') + '</ul></details>');
  }
  const board = (data?.board?.top || data?.top || []).slice(0, 50);
  parts.push('<div class="ll-card ll-board"><h4>Top players · ' + esc(FORMAT_NAMES[format]) + '</h4>');
  if (!board.length) parts.push('<p class="ll-muted">No ranked matches yet this season. Be the first!</p>');
  else {
    parts.push('<ol>' + board.map(p => '<li' + (p.user === data?.user ? ' class="ll-you"' : '') + '><span class="ll-rank">' + esc(p.rank)
      + '</span><strong>' + esc(p.user) + '</strong>' + (p.auto ? '<span class="ll-auto" title="Plays mostly on Auto">Auto</span>' : '')
      + tierPill(p.tier) + '<span class="ll-num">' + esc(p.rating) + '</span><span class="ll-muted ll-num">'
      + esc(p.w) + '–' + esc(p.l) + '</span></li>').join('') + '</ol>');
  }
  parts.push('</div>');
  return parts.join('');
}

const CSS = `
.ll-panel { display: grid; gap: 10px; color: var(--wk-ink, #14202b); }
.ll-panel .ll-head { padding: 10px 14px; border-radius: 14px; }
.ll-panel .ll-head h3 { margin: 0; }
.ll-panel .ll-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.ll-panel .ll-row > span { font-weight: 800; margin-right: 4px; }
.ll-panel .arena-btn { min-height: 44px; }
.ll-panel .ll-card { padding: 10px 12px; border: 2px solid var(--wk-ink, #14202b); border-radius: 14px;
  background: var(--wk-cream, #fbf0de); box-shadow: var(--wk-shadow, 0 3px 0 rgb(20 32 43 / 18%)); }
.ll-panel .ll-card summary { font-weight: 900; cursor: pointer; min-height: 32px; }
.ll-panel .ll-card ul, .ll-panel .ll-card ol { list-style: none; margin: 6px 0 0; padding: 0; }
.ll-panel .ll-card li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 6px 0;
  border-top: 1px solid var(--wk-line, rgb(20 32 43 / 16%)); }
.ll-panel .ll-card li:first-child { border-top: 0; }
.ll-panel .ll-card li strong { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-panel .ll-me-top { display: flex; align-items: center; gap: 10px; }
.ll-panel .ll-rating { font-size: var(--fs-lg, 20px); font-weight: 950; font-variant-numeric: tabular-nums; }
.ll-panel .ll-muted { color: var(--wk-muted, #56656b); font-weight: 650; margin: 4px 0 0; }
.ll-panel .ll-note { margin: 0; color: var(--wk-muted, #56656b); font-weight: 650; }
.ll-panel .ll-num, .ll-panel .ll-rank { font-variant-numeric: tabular-nums; font-weight: 800; }
.ll-panel .ll-rank { min-width: 2ch; text-align: right; color: var(--wk-petrol, #1f4a4f); }
.ll-panel .ll-you { background: var(--wk-mint-soft, #e4f3e9); border-radius: 8px; }
.ll-panel .ll-board h4 { margin: 0; font-weight: 900; color: var(--wk-petrol, #1f4a4f); }
.ll-panel .ll-tier, .ll-panel .ll-auto, .ll-panel .ll-kind, .ll-panel .ll-out { padding: 1px 8px; border-radius: 999px;
  border: 2px solid var(--wk-ink, #14202b); font-size: var(--fs-cap, 12px); font-weight: 900; white-space: nowrap; }
.ll-panel .ll-tier-none, .ll-panel .ll-kind { background: var(--wk-cream-hi, #fffaf0); }
.ll-panel .ll-tier-bronze { background: #f1c9a0; }
.ll-panel .ll-tier-silver { background: #dfe6ea; }
.ll-panel .ll-tier-gold { background: var(--wk-gold, #f5c451); color: #7a5200; }
.ll-panel .ll-tier-jade { background: var(--wk-mint, #8fdcac); }
.ll-panel .ll-tier-merlion { background: var(--wk-petrol, #1f4a4f); color: var(--wk-cream-hi, #fffaf0); }
.ll-panel .ll-auto { background: var(--wk-mint-soft, #e4f3e9); }
.ll-panel .ll-win { background: var(--wk-mint, #8fdcac); }
.ll-panel .ll-loss { background: #fbe1da; color: #9a3f33; }
.ll-panel .ll-draw { background: var(--wk-cream-hi, #fffaf0); }
`;

function injectStyle() {
  if (typeof document === 'undefined' || document.getElementById('live-ladder-css')) return;
  const style = document.createElement('style');
  style.id = 'live-ladder-css';
  style.textContent = CSS;
  document.head.append(style);
}

async function defaultCall(action, body) {
  const { arenaCall } = await import('../game/arena.js');
  return arenaCall(action, body);
}

async function defaultTop(format) {
  const response = await fetch('https://' + LIVE_HOST + '/ladder/top?format=' + format + '&n=50', { cache: 'no-store' });
  return response.ok ? response.json() : null;
}

/**
 * Fill `el` with the ladder panel. ctx (all optional, for the lobby and tests):
 *   format   the format to show first
 *   call     (action, body) => { ok, data } like arenaCall
 *   fetchTop (format) => public board or null
 *   storage  where the Ranked choice and the equipped look are kept
 *   now      () => ms
 *   onRanked (on) => void, told when the Ranked switch changes
 * Returns { refresh, destroy, get ranked }.
 */
export function mountLadderPanel(el, ctx = {}) {
  injectStyle();
  const call = ctx.call || defaultCall, fetchTop = ctx.fetchTop || defaultTop;
  const storage = ctx.storage, now = ctx.now || (() => Date.now());
  const view = { status: 'loading', format: RANKED_FORMATS.includes(ctx.format) ? ctx.format : '1v1',
    ranked: readRankedChoice(storage), data: null };
  let alive = true, ticket = 0;
  el.classList?.add('ll-panel');
  const draw = () => {
    if (!alive) return;
    el.innerHTML = renderLadderHTML({ ...view, look: getEquippedLook(storage), now: now() });
  };
  async function load() {
    const mine = ++ticket;
    view.status = 'loading';
    draw();
    let next = { status: 'soon', data: null };
    try {
      const r = await call('liveLadder', { format: view.format });
      if (r?.ok && r.data?.configured && r.data.available) next = { status: 'ready', data: { ...r.data, board: r.data.board } };
    } catch { /* fall through to the public board */ }
    if (next.status !== 'ready') {
      try {
        const board = await fetchTop(view.format);
        if (board?.top) next = { status: 'public', data: { season: board.season, endsAt: board.endsAt, board } };
      } catch { /* coming soon */ }
    }
    if (!alive || mine !== ticket) return;
    Object.assign(view, next);
    draw();
  }
  function onClick(event) {
    const button = event.target?.closest?.('[data-act]');
    if (!button || !el.contains?.(button)) return;
    const { act, v, slot } = button.dataset;
    if (act === 'ranked') {
      view.ranked = saveRankedChoice(v === '1', storage);
      ctx.onRanked?.(view.ranked);
      draw();
    } else if (act === 'format' && v !== view.format) {
      view.format = v;
      void load();
    } else if (act === 'equip') {
      setEquippedLook({ [slot]: v || null }, storage);
      draw();
    }
  }
  el.addEventListener?.('click', onClick);
  // Keep the countdown honest while the lobby is open.
  const clock = typeof setInterval === 'function' && ctx.clock !== false ? setInterval(() => {
    const node = el.querySelector?.('[data-countdown]');
    if (node) node.textContent = formatCountdown((view.data?.endsAt || seasonEnd(seasonOf(now()))) - now());
  }, 30000) : null;
  void load();
  return {
    refresh: load,
    destroy() {
      alive = false;
      clearInterval(clock);
      el.removeEventListener?.('click', onClick);
    },
    get ranked() { return view.ranked; },
  };
}
