// The bits of UI for world events and weekly region challenges
// (src/game/worldevents.js): a card in the quest journal (the running event
// with Go and Map buttons, and the week's three tasks), a row in the objectives
// tracker, and the marker on the minimap. ui.js only calls in here; the
// HTML builders return plain strings so the tests can render them headlessly.
import { gameNow } from '../core/loop-controller.js';
import { EVENT_KINDS } from '../data/worldevents.js';
import { playIconHTML, EVENT_ICON } from '../render/icons.js';
import { chebyshev } from '../core/utils.js';
import { hudFlag } from './hudflags.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pctOf = (a, b) => (b ? Math.max(0, Math.min(100, Math.floor((a / b) * 100))) : 0);
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const gatherLabel = { meteor: 'Mine', shoal: 'Fish', grove: 'Chop' };

/** One live, exact destination for all event controls. */
export function eventDestination(game, id) {
  const ev = game.worldEvents?.current(id);
  return ev ? { x: ev.x, y: ev.y, label: ev.name, eventId: ev.id } : null;
}

export function eventHudState(game) {
  const we = game.worldEvents, ev = we?.current();
  if (!ev) return null;
  const place = game.world.zoneAt(ev.x, ev.y)?.name || ev.place;
  const distance = chebyshev(game.player.x, game.player.y, ev.x, ev.y);
  const travelling = we.ownsTravel(ev);
  const gathering = ev.objs.includes(game.player.action?.obj) && !game.player.isMoving;
  const verb = gatherLabel[ev.kind];
  const label = gathering ? 'Gathering' : travelling ? 'On the way' : verb || 'Go';
  const at = travelling ? 'En route' : distance <= 1 ? 'Here' : `${distance} tiles`;
  const disabled = !game.player.alive || travelling || gathering;
  return { ev, place, detail: `${at} · ${clock(we.secondsLeft())} left`, verb, label, disabled };
}

/** Keep the buttons mounted while the countdown and distance change. */
export function renderEventHud(ui) {
  const card = ui.el.worldEventHud;
  if (!card) return;
  const state = eventHudState(ui.game);
  const id = state?.ev.id;
  if (id !== ui._eventHudId) {
    ui._eventHudId = id;
    const hadFocus = card.contains(card.ownerDocument.activeElement);
    card.hidden = !state;
    hudFlag('world-event-on', !!state);   // the rows under the map make room (hudflags.js)
    if (!state) {
      card.replaceChildren();
      if (hadFocus) (ui.el.mapBtn?.getClientRects().length ? ui.el.mapBtn
        : card.ownerDocument.getElementById('minimap-collapse'))?.focus({ preventScroll: true });
      return;
    }
    const { ev, verb } = state, name = esc(ev.name);
    card.innerHTML = `<div class="we-hud-title">${playIconHTML(EVENT_ICON[ev.kind], 18)} <strong>${name}</strong></div>`
      + '<div class="we-hud-place"></div><small class="we-hud-detail"></small>'
      + `<div class="we-hud-actions"><button type="button" class="we-hud-go" data-act="${verb ? 'eventjoin' : 'eventgo'}:${ev.id}"`
      + ` aria-label="${verb ? `${verb} at` : 'Go to'} ${name}"></button>`
      + `<button type="button" data-act="eventmap:${ev.id}" aria-label="Show ${name} on the map">Map</button></div>`;
  }
  if (!state) return;
  const text = (el, value) => { if (el.textContent !== value) el.textContent = value; };
  text(card.querySelector('.we-hud-place'), state.place);
  text(card.querySelector('.we-hud-detail'), state.detail);
  const go = card.querySelector('.we-hud-go');
  if (state.disabled && !go.disabled && card.ownerDocument.activeElement === go) go.nextElementSibling.focus({ preventScroll: true });
  go.disabled = state.disabled;
  text(go, state.label);
}

/** The quest journal's world event and weekly challenge cards (a string). */
export function eventsPanelHTML(game) {
  const we = game.worldEvents;
  if (!we) return '';
  we.ensureWeek();
  let html = '';
  const ev = we.active;
  if (ev) {
    const k = EVENT_KINDS[ev.kind];
    const id = esc(ev.id), name = esc(ev.name);
    html += `<div class="quest-head">World event &middot; ${clock(we.secondsLeft())} left</div>`
      + `<div class="quest-row we-row" style="--we-col:${k.colour}"><div class="q-top"><b>${playIconHTML(EVENT_ICON[ev.kind], 20)} ${name}</b>`
      + `<span class="q-chip active">${esc(we.progressText())}</span></div>`
      + `<span class="q-desc">${esc(k.blurb(ev))}</span>`
      + `<div class="q-foot"><span class="q-next">&#10148; ${esc(ev.place)}</span>`
      + `<button type="button" class="q-go we-map" data-act="eventmap:${id}" data-journal-focus="event-map" aria-label="Show ${name} on the map">Map</button>`
      + `<button type="button" class="q-go we-go" data-act="eventgo:${id}" data-journal-focus="event-go" aria-label="Go to ${name}">Go</button></div></div>`;
  }
  const tasks = we.weeklyTasks();
  if (tasks.length) {
    const w = we.weekly;
    html += `<div class="quest-head">${playIconHTML('event-weekly_crate', 18)} Weekly challenge &middot; ${esc(w.region)}${w.claimed ? ' &middot; complete' : ''}</div>`;
    for (const t of tasks) {
      html += `<div class="quest-row bounty-row we-task${t.done ? ' done' : ''}"><div class="q-top"><b>${esc(t.text)}</b>`
        + `<span class="q-chip ${t.done ? 'done' : t.have > 0 ? 'active' : 'todo'}">${t.done ? 'Done' : `${t.have}/${t.need}`}</span></div>`
        + `<div class="bounty-bar"><i style="width:${pctOf(t.have, t.need)}%"></i></div></div>`;
    }
    html += `<div class="modal-hint">A new region every week. Finish all three tasks for a reward crate.${we.done ? ` World events finished: ${we.done}.` : ''}</div>`;
  }
  return html;
}

/** Shared by the journal, tracker and notice lane. An old control never points to the next event. */
export function runWorldEventNotice(ui, action) {
  const match = /^(eventgo|eventmap|eventjoin):(\d+)$/.exec(action);
  if (!match) return false;
  const we = ui.game.worldEvents, id = Number(match[2]);
  const ev = we?.current(id);
  if (!ev) ui.game.msg('That world event has ended.', 'system');
  else if (match[1] === 'eventmap') {
    const backLabel = ui.modal?.title;
    const back = ui.rememberModal?.();
    ui.openWorldMap({ x: ev.x, y: ev.y, label: ev.name, eventId: ev.id }, { back });
    if (back) ui.setModalBack?.(back, backLabel);
  } else we.travel(id, { interact: match[1] === 'eventjoin' });
  return true;
}

/** Hook up the journal card's action buttons after its HTML is in. */
export function wireEventsPanel(ui, root) {
  const row = root?.querySelector?.('.we-row');
  row?.addEventListener('click', (e) => {
    const button = e.target.closest?.('button[data-act]');
    if (button && runWorldEventNotice(ui, button.dataset.act)) e.stopPropagation();
  });
}

/** Tracker rows: the running event, its progress and time left, and a pointer to it. */
export function eventTrackerRows(ui) {
  const g = ui.game, we = g.worldEvents, rows = [];
  const ev = we?.active;
  if (ev) {
    const k = EVENT_KINDS[ev.kind], p = g.player, name = esc(ev.name);
    const d = Math.hypot(ev.x - p.x, ev.y - p.y);
    const deg = Math.round(Math.atan2(ev.y - p.y, ev.x - p.x) * 180 / Math.PI);
    const ptr = d <= 6 ? '<span class="trk-dist here">here</span>'
      : `<span class="trk-arrow" style="transform:rotate(${deg}deg)">&#10148;</span><span class="trk-dist">${Math.round(d)}m</span>`;
    rows.push(`<div class="trk-row trk-event"><span class="trk-ic" aria-hidden="true" style="color:${k.colour}">${playIconHTML(EVENT_ICON[ev.kind], 16)}</span>`
      + `<div class="trk-event-copy"><b>${name}</b><span class="trk-prog trk-event-status">`
      + `<span class="trk-event-progress">${esc(we.progressText())}</span><span class="trk-event-clock">${clock(we.secondsLeft())} left</span></span></div>`
      + `<span class="trk-event-where" aria-hidden="true">${ptr}</span>`
      + `<button type="button" class="trk-go trk-event-go" data-act="eventgo:${esc(ev.id)}" aria-label="Go to ${name}">Go</button></div>`);
  }
  return rows;
}

/** The event's marker on the minimap: a pulsing ring where it is, or a small
 *  arrow on the rim (`rim` from the middle) pointing the way when it's off the edge. */
export function drawEventMarker(ctx, game, W, H, px, py, radius, scale, rim = W / 2 - 7) {
  const ev = game.worldEvents?.current();
  if (!ev) return;
  const col = EVENT_KINDS[ev.kind].colour;
  const dx = ev.x - px, dy = ev.y - py;
  const pulse = game.reduceMotion ? 0.5 : (Math.sin((typeof performance !== 'undefined' ? gameNow() : 0) / 220) + 1) / 2;
  ctx.save();
  if (Math.hypot(dx, dy) <= radius - 2) {
    const x = W / 2 + dx * scale, y = H / 2 + dy * scale;
    ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 7 + pulse * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = col; ctx.strokeStyle = '#22304a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 5, y); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else {
    const a = Math.atan2(dy, dx), r = rim;
    ctx.translate(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r);
    ctx.rotate(a);
    ctx.fillStyle = col; ctx.strokeStyle = '#22304a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -5); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
