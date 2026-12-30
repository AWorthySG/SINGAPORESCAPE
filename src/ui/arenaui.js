// Live and computer matches share the same controls. The rated ladder is
// separate, with ghost opponents fought in the player's own world.
import { mobileBattleEnabled } from '../render/mobileBattle.js';
import { mountLiveLobby } from './liveLobby.js';
import { openPvpScene } from './pvpScene.js';
import { buildCarryLook } from '../arena/liveLook.js';
import { PROFILES, VALID_CLASSES } from '../arena/rules.js';
import { arenaCall, fighterCard, duelBlocker, startDuel, finishDuel, DUEL_TICKS } from '../game/arena.js';
import { cloud } from '../game/cloud.js';
import { browserEdition } from '../core/privateEdition.js';
import { requireAccount } from './accountui.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { ITEMS, getItem } from '../data/items.js';
import { TICK_MS } from '../config.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const className = (id) => CLASS_BY_ID[id]?.name || 'Adventurer';
const fmt = (n) => Number(n || 0).toLocaleString('en-GB');

let lastOutcome = null;   // the last duel's result, shown at the top until the next one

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

// `notice` is shown in the lobby on opening and `kept` carries the last
// lobby's choices (both when coming back from a match).
export function openArena(ui, tab = 'live', notice = '', kept = null, invitation = '') {
  if (browserEdition) tab = 'practice';
  const game = ui.game;
  const c = cloud();
  const picks = kept || { cls: VALID_CLASSES.has(game.jobClass) ? game.jobClass : 'hawker' };
  picks.rival ||= picks.cls === 'bus_captain' ? 'delivery_rider' : 'bus_captain';
  let generation = 0;
  let clean;
  const leave = () => {
    generation++;
    clean?.();
    clean = null;
  };
  const render = (body, message = '') => {
    message ||= notice;
    notice = '';
    leave();
    const mine = generation;
    const modal = ui.modal;
    modal.kind = 'arena';
    modal.offerInvite = null;
    modal.leaveArena = leave;
    const stale = () => mine !== generation || ui.modal !== modal;
    const root = el('div', 'arena-view');
    body.replaceChildren(root);
    body.scrollTop = 0;
    if (game.arenaDuel) return inDuel(root, ui);
    const tabs = el('div', 'arena-tabs');
    for (const [key, label] of [['live', 'Live PvP'], ['practice', 'Practice vs computer'], ['fight', 'Rated ghosts'], ['ladder', 'Ghost ladder']]) {
      if (browserEdition && key !== 'practice') continue;
      const t = button(label, 'arena-tab', () => { tab = key; render(body); });
      t.setAttribute('aria-pressed', String(tab === key));
      tabs.appendChild(t);
    }
    root.appendChild(tabs);
    const signIn = async () => {
      await requireAccount();
      if (!stale()) render(body);
    };
    if ((tab === 'fight' || tab === 'ladder') && !c.account?.token) return signedOut(root, c, signIn);
    if (tab === 'fight' && lastOutcome) root.appendChild(resultCard(lastOutcome));
    const box = el('div', 'arena-box');
    root.appendChild(box);
    const redraw = msg => render(body, typeof msg === 'string' ? msg : '');
    if (tab === 'live' || tab === 'practice') {
      // A match leaves this window for its own battleground scene; coming
      // back to the lobby reopens the window on the same tab.
      const lobbyTab = tab;
      const scene = {
        open: (info) => openPvpScene(ui, info),
        bindSkillHover: (button, read) => ui.bindSkillHover(button, read),
        hideSkillHover: () => ui.hideTooltip(),
        closeWindow: () => { if (ui.modal === modal) ui.closeModal(); },
        back: (text) => openArena(ui, lobbyTab, text, picks),
      };
      if (tab === 'live' && invitation && c.account?.token) {
        picks.invitation = invitation;
        invitation = '';
      }
      clean = mountLiveLobby(box, { mobile: mobileBattleEnabled(game), arena3D: () => game.camera?.view3d?.arena, tabs, picks, practice: tab === 'practice', account: c.account, signIn, redraw, message,
        matchCameraButton: ui.matchCameraButton, thumbControls: () => game.touchControls,
        priority: game.player.targetPriority,
        setInviteHandler: fn => { modal.offerInvite = fn; },
        look: buildCarryLook(game), scene });
      return;
    }
    box.appendChild(el('p', 'arena-note', 'Stepping into the Arena…'));
    if (tab === 'ladder') showLadder(box, stale, signIn);
    else showOpponents(box, stale, ui, redraw, signIn);
  };
  ui.openModal('Arena', render);
}

function signedOut(root, c, signIn) {
  root.appendChild(el('p', 'arena-intro', 'Challenge another player’s ghost in town to earn coins, gear and a place on the ghost ladder.'));
  root.appendChild(el('p', 'arena-note', c.available === false
    ? 'Online play is unavailable here. You can still try any match-up in Practice.'
    : 'Sign in for online play, or choose Practice to play solo.'));
  if (c.available !== false) root.appendChild(button('Sign in or create an account', '', signIn));
}

function inDuel(root, ui) {
  const d = ui.game.arenaDuel;
  const left = Math.max(0, Math.ceil((d.endTick - ui.game.tickCount) * TICK_MS / 1000));
  root.appendChild(el('p', 'arena-intro',
    `You are duelling <b>${esc(d.card.user)}'s ghost</b>, a level ${fmt(d.card.lvl)} ${esc(className(d.card.cls))}. `
    + `${left}s left. Stay inside the duel area and beat the ghost before time runs out.`));
  root.appendChild(button('Give up this duel', 'quiet', () => { finishDuel(ui.game, false, 'left'); ui.closeModal(); }));
}

function resultCard(o) {
  const card = el('div', `arena-result ${o.won ? 'won' : 'lost'}`);
  const d = o.data || {};
  const lines = [`<b>${o.won ? 'Victory' : 'Defeat'}</b> against ${esc(o.opponent)}'s ghost.`];
  if (d.rating) lines.push(`Rating ${fmt(d.rating)} (${d.delta >= 0 ? '+' : ''}${d.delta}).`);
  if (o.prize) {
    const parts = [o.prize.coins ? `${fmt(o.prize.coins)} coins` : null, o.prize.gear ? esc(getItem(o.prize.gear).name) : null].filter(Boolean);
    if (parts.length) lines.push(`You won ${parts.join(' and ')}.`);
  } else if (d.capped) lines.push('You’ve earned all of today’s prizes. Your win still counts towards your rating.');
  if (o.error) lines.push(`Couldn’t record this result. ${esc(o.error)}`);
  card.innerHTML = lines.map((l) => `<span>${l}</span>`).join(' ');
  return card;
}

async function showOpponents(box, stale, ui, redraw, signIn) {
  const game = ui.game;
  const entered = await arenaCall('enter', { card: fighterCard(game) });
  if (stale()) return;
  if (!entered.ok) return failed(box, entered, signIn, redraw);
  const list = await arenaCall('opponents');
  if (stale()) return;
  if (!list.ok) return failed(box, list, signIn, redraw);
  const { rating, rec, paidLeft } = entered.data;
  box.innerHTML = '';
  const stats = el('div', 'arena-stats');
  for (const text of [
    `Rating ${fmt(rating)}`, `${fmt(rec.w)} won · ${fmt(rec.l)} lost`, rec.best ? `Best streak ${fmt(rec.best)}` : null,
    `Your ghost · ${fmt(rec.dw)} defended · ${fmt(rec.dl)} fell`, `${fmt(paidLeft)} paid wins left today`,
  ].filter(Boolean)) stats.appendChild(el('span', 'arena-chip', esc(text)));
  box.appendChild(stats);
  box.appendChild(el('p', 'arena-note',
    `Your ghost fights as a level ${fmt(game.fightLevel())} ${esc(className(game.jobClass))}. `
    + `A duel lasts up to ${Math.round(DUEL_TICKS * TICK_MS / 60000 * 10) / 10} minutes and is fought where you stand, in town. Interrupt a wind-up with a stun or move out of reach. Move at least two tiles to dodge an ultimate.`));
  const status = el('p', 'arena-status');
  status.setAttribute('role', 'status');
  const opponents = list.data.opponents || [];
  const rows = el('div', 'arena-list');
  if (!opponents.length) rows.appendChild(el('p', 'arena-note', 'No other ghosts are available yet. Try again later.'));
  for (const o of opponents) {
    const row = el('div', 'arena-row');
    row.appendChild(el('div', 'arena-who',
      `<b>${esc(o.user)}</b><small>Level ${fmt(o.lvl)} ${esc(className(o.cls))}${ITEMS[o.weapon] ? ` · ${esc(ITEMS[o.weapon].name)}` : ''} · rating ${fmt(o.rating)}</small>`));
    if (VALID_CLASSES.has(o.cls)) {
      const rival = PROFILES[o.cls];
      row.firstChild.appendChild(el('small', 'arena-tell', esc(rival.role)));
    }
    row.appendChild(button('Fight ghost', '', async (ev) => {
      const why = duelBlocker(game);
      if (why) { status.textContent = why; return; }
      const b = ev.currentTarget;
      b.disabled = true; b.textContent = 'Summoning…';
      const t = await arenaCall('challenge', { opponent: o.user });
      if (stale()) return;
      if (!t.ok) { b.disabled = false; b.textContent = 'Fight ghost'; status.textContent = t.error || 'The Arena did not answer.'; return; }
      ui.closeModal();
      startDuel(game, t.data, (outcome) => { lastOutcome = outcome; openArena(ui, 'fight'); });
    }));
    rows.appendChild(row);
  }
  box.appendChild(rows);
  box.appendChild(status);
  box.appendChild(button('Other ghosts', 'quiet', redraw));
}

async function showLadder(box, stale, signIn) {
  const r = await arenaCall('ladder');
  if (stale()) return;
  if (!r.ok) return failed(box, r, signIn);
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

function failed(box, r, signIn, retry) {
  box.innerHTML = '';
  const msg = r.signedOut ? 'Please log in again to enter the Arena.'
    : r.unavailable ? 'The Arena isn\'t available here.'
      : r.offline ? 'You seem to be offline. The Arena needs a connection.'
        : r.error || 'The Arena did not answer.';
  box.appendChild(el('p', 'arena-note', esc(msg)));
  if (r.signedOut) box.appendChild(button('Sign in', '', signIn));
  else if (retry) box.appendChild(button('Try again', 'quiet', retry));
}
