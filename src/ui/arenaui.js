// The Arena window: opt-in duels against other players' ghosts (game/arena.js,
// api/_lib/arena.js). Loaded the first time it opens (ui.js openArena).
//  - Signed out: what the Arena is, and a way to log in (accounts keep your
//    rating and your ghost).
//  - Signed in: opening it sends your fighter card (so your ghost matches you
//    as you are now), then lists opponents near your rating to challenge,
//    with your record and today's paid wins. A Ladder tab shows the top 20.
//  - In a duel: who you face, the time left, and a way to give up.
// When a duel ends the window opens again on its result.
import { arenaCall, fighterCard, duelBlocker, startDuel, finishDuel, DUEL_TICKS } from '../game/arena.js';
import { cloud } from '../game/cloud.js';
import { openAccount } from './accountui.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { ITEMS, getItem } from '../data/items.js';
import { TICK_MS } from '../config.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const className = (id) => CLASS_BY_ID[id]?.name || 'Adventurer';
const fmt = (n) => Number(n || 0).toLocaleString('en-GB');

let lastOutcome = null;   // the last duel's result, shown at the top until the next one
let tab = 'fight';

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

function button(label, cls, onClick) {
  const b = el('button', `arena-btn ${cls || ''}`.trim());
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', onClick);
  return b;
}

export function openArena(ui) {
  const game = ui.game;
  let gen = 0;   // each draw's number: a late answer for an older one is dropped
  const open = () => ui.modal?.kind === 'arena';

  const render = (body) => {
    const mine = ++gen;
    const stale = () => mine !== gen || !open();
    body.innerHTML = '';
    const root = el('div', 'arena-view');
    body.appendChild(root);
    const c = cloud();
    if (!c.account?.token) return signedOut(root, c);
    if (game.arenaDuel) return inDuel(root, ui);
    if (lastOutcome) root.appendChild(resultCard(lastOutcome));
    const tabs = el('div', 'arena-tabs');
    for (const [key, label] of [['fight', 'Challenge'], ['ladder', 'Ladder']]) {
      const t = button(label, 'arena-tab', () => { tab = key; render(body); });
      t.setAttribute('aria-pressed', String(tab === key));
      tabs.appendChild(t);
    }
    root.appendChild(tabs);
    const box = el('div', 'arena-box', '<p class="arena-note">Stepping into the Arena…</p>');
    root.appendChild(box);
    if (tab === 'ladder') showLadder(box, stale);
    else showOpponents(box, stale, ui, () => render(body));
  };

  ui.openModal('Arena', render);
  if (ui.modal) ui.modal.kind = 'arena';
}

function signedOut(root, c) {
  root.appendChild(el('p', 'arena-intro',
    'Duel the ghosts of other players. Your ghost fights for you too, while you are away. '
    + 'Win to climb the ladder and earn coins and gear; lose and you are simply healed, with nothing lost.'));
  if (c.available === false) {
    root.appendChild(el('p', 'arena-note', 'Accounts aren\'t available on this copy of the game, so the Arena is closed here.'));
    return;
  }
  root.appendChild(el('p', 'arena-note', 'The Arena needs an account, which keeps your rating and your ghost.'));
  root.appendChild(button('Log in or sign up', '', () => openAccount()));
}

function inDuel(root, ui) {
  const d = ui.game.arenaDuel;
  const left = Math.max(0, Math.ceil((d.endTick - ui.game.tickCount) * TICK_MS / 1000));
  root.appendChild(el('p', 'arena-intro',
    `You are duelling <b>${esc(d.card.user)}'s ghost</b>, a level ${fmt(d.card.lvl)} ${esc(className(d.card.cls))}. `
    + `${left}s left. Beat it before time runs out; stay within the duel's ground.`));
  root.appendChild(button('Give up this duel', 'quiet', () => { finishDuel(ui.game, false, 'left'); ui.closeModal(); }));
}

function resultCard(o) {
  const card = el('div', `arena-result ${o.won ? 'won' : 'lost'}`);
  const d = o.data || {};
  const lines = [`<b>${o.won ? 'Victory' : 'Defeat'}</b> against ${esc(o.opponent)}'s ghost.`];
  if (d.rating) lines.push(`Rating ${fmt(d.rating)} (${d.delta >= 0 ? '+' : ''}${d.delta}).`);
  if (o.prize) {
    const parts = [o.prize.coins ? `${fmt(o.prize.coins)} coins` : null, o.prize.gear ? esc(getItem(o.prize.gear).name) : null].filter(Boolean);
    if (parts.length) lines.push(`Prize: ${parts.join(' and ')}.`);
  } else if (d.capped) lines.push('Today\'s paid wins are used up; the win still counts for your rating.');
  if (o.error) lines.push(`Not recorded: ${esc(o.error)}`);
  card.innerHTML = lines.map((l) => `<span>${l}</span>`).join(' ');
  return card;
}

async function showOpponents(box, stale, ui, redraw) {
  const game = ui.game;
  const entered = await arenaCall('enter', { card: fighterCard(game) });
  if (stale()) return;
  if (!entered.ok) return failed(box, entered, redraw);
  const list = await arenaCall('opponents');
  if (stale()) return;
  if (!list.ok) return failed(box, list, redraw);
  const { rating, rec, paidLeft } = entered.data;
  box.innerHTML = '';
  const stats = el('div', 'arena-stats');
  for (const text of [
    `Rating ${fmt(rating)}`, `${fmt(rec.w)} won · ${fmt(rec.l)} lost`, rec.best ? `Best streak ${fmt(rec.best)}` : null,
    `Your ghost: ${fmt(rec.dw)} defended · ${fmt(rec.dl)} fell`, `Paid wins left today: ${fmt(paidLeft)}`,
  ].filter(Boolean)) stats.appendChild(el('span', 'arena-chip', esc(text)));
  box.appendChild(stats);
  box.appendChild(el('p', 'arena-note',
    `Your ghost now fights as you are: level ${fmt(game.fightLevel())} ${esc(className(game.jobClass))}. `
    + `A duel lasts up to ${Math.round(DUEL_TICKS * TICK_MS / 60000 * 10) / 10} minutes and is fought where you stand, in town.`));
  const status = el('p', 'arena-status');
  status.setAttribute('role', 'status');
  const opponents = list.data.opponents || [];
  const rows = el('div', 'arena-list');
  if (!opponents.length) rows.appendChild(el('p', 'arena-note', 'No one else is in the Arena yet. Check back soon, or invite a friend to make an account.'));
  for (const o of opponents) {
    const row = el('div', 'arena-row');
    row.appendChild(el('div', 'arena-who',
      `<b>${esc(o.user)}</b><small>Level ${fmt(o.lvl)} ${esc(className(o.cls))}${ITEMS[o.weapon] ? ` · ${esc(ITEMS[o.weapon].name)}` : ''} · rating ${fmt(o.rating)}</small>`));
    row.appendChild(button('Challenge', '', async (ev) => {
      const why = duelBlocker(game);
      if (why) { status.textContent = why; return; }
      const b = ev.currentTarget;
      b.disabled = true; b.textContent = 'Summoning…';
      const t = await arenaCall('challenge', { opponent: o.user });
      if (!t.ok) { b.disabled = false; b.textContent = 'Challenge'; status.textContent = t.error || 'The Arena did not answer.'; return; }
      ui.closeModal();
      startDuel(game, t.data, (outcome) => { lastOutcome = outcome; tab = 'fight'; openArena(ui); });
    }));
    rows.appendChild(row);
  }
  box.appendChild(rows);
  box.appendChild(status);
  box.appendChild(button('Other opponents', 'quiet', redraw));
}

async function showLadder(box, stale) {
  const r = await arenaCall('ladder');
  if (stale()) return;
  if (!r.ok) return failed(box, r);
  box.innerHTML = '';
  const { top = [], me } = r.data;
  if (me) box.appendChild(el('p', 'arena-note', `You are ranked ${fmt(me.rank)} with a rating of ${fmt(me.rating)}.`));
  const list = el('ol', 'arena-ladder');
  for (const e of top) {
    list.appendChild(el('li', '', `<b>${esc(e.user)}</b> <span>${fmt(e.rating)}</span><small>${e.cls ? `Level ${fmt(e.lvl)} ${esc(className(e.cls))}` : ''}</small>`));
  }
  if (!top.length) list.appendChild(el('li', '', 'No one has entered yet.'));
  box.appendChild(list);
}

function failed(box, r, retry) {
  box.innerHTML = '';
  const msg = r.signedOut ? 'Please log in again to enter the Arena.'
    : r.unavailable ? 'The Arena isn\'t available here.'
      : r.offline ? 'You seem to be offline. The Arena needs a connection.'
        : r.error || 'The Arena did not answer.';
  box.appendChild(el('p', 'arena-note', esc(msg)));
  if (r.signedOut) box.appendChild(button('Log in', '', () => openAccount()));
  else if (retry) box.appendChild(button('Try again', 'quiet', retry));
}
