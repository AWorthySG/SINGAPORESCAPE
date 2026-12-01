// The Boss Finder window: every boss as a card (portrait, level, region, how
// far, alive or coming back, your kills, your signature weapon, how it suits
// you) with Go, Map, Codex and Practise, plus the boss alerts in the
// notification lane. The facts and the sorting are in src/game/bossfinder.js;
// this only draws them. Opened from the Monster Codex, the quick bar and the
// command search ("bosses", "boss finder").
//
// The list is built once when the window opens (and when a control changes);
// while it is open, a timer once a second updates only the status and
// distance lines, so nothing heavy runs per frame.
import { getNpc } from '../data/npcs.js';
import { getItem } from '../data/items.js';
import { formatNumber } from '../core/utils.js';
import { itemIconSVG } from '../render/icons.js';
import { portraitFor } from '../render/sprites.js';
import { hasWhiteMatte, loadCutoutPortraits } from '../render/worldcutout.js';
import { knownBossMove } from '../game/bosspractice.js';
import { openBossPractice } from './bosspracticeui.js';
import { openCodex } from './codexui.js';
import {
  BOSS_FINDER_IDS, FINDER_SORTS, DIFFICULTY, bossFinderList, refreshEntry, statusText, goToBoss, bossAlertCheck, bossEntry,
} from '../game/bossfinder.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** How the window opens (remembered on the UI between openings). */
export function defaultFinderState() {
  return { sort: 'suggested', search: '', sig: false, unbeaten: false };
}

/** The boss's painted portrait; an undiscovered one is a dark silhouette, as in the Codex. */
function portraitHTML(id, seen) {
  let pic = null;
  try { pic = portraitFor(id, getNpc(id)); } catch { pic = null; }
  if (!pic?.src) return '<span class="bf-pic cx-noart">?</span>';
  const tint = seen && pic.tint ? ` style="filter:${esc(pic.tint)}"` : '';
  return `<img class="bf-pic${seen ? '' : ' cx-silhouette'}" ${hasWhiteMatte(pic.src) ? 'data-cutout-src' : 'src'}="${esc(pic.src)}"${tint} alt="${seen ? esc(getNpc(id).name) : 'Unknown boss'}" loading="lazy" decoding="async" />`;
}

const statusClass = (s) => (s?.state === 'roaming' ? 'roam' : s?.state === 'alive' ? 'up' : 'down');
const distText = (e) => (Number.isFinite(e.dist) ? `${formatNumber(e.dist)} tiles away` : 'Lair unknown');

/** One boss's card (a plain string, so the tests render it headlessly). */
export function bossCardHTML(game, e) {
  const diff = DIFFICULTY[e.diff];
  const practise = e.discovered && knownBossMove(e.id)?.hazards?.length;
  const sig = e.sig ? `<span class="bf-tag bf-sig" title="${esc(getItem(e.sig).name)}">${itemIconSVG(e.sig, 16)} Your signature weapon</span>` : '';
  const kc = e.kills ? `${formatNumber(e.kills)} kill${e.kills === 1 ? '' : 's'}` : 'Not yet beaten';
  return `<div class="bf-card bf-${diff.tone}${e.roaming ? ' bf-roaming' : ''}" data-id="${esc(e.id)}">` +
    `<div class="bf-row">${portraitHTML(e.id, e.discovered)}<div class="bf-main">` +
    `<div class="bf-name"><b>${e.discovered ? esc(e.name) : '???'}</b> <span class="bf-lvl">Lvl ${formatNumber(e.level)}</span></div>` +
    `<div class="bf-sub">${esc(e.region)} · <span class="bf-dist">${distText(e)}</span></div>` +
    `<div class="bf-tags"><span class="bf-tag bf-status ${statusClass(e.status)}">${esc(statusText(e.status))}</span>` +
    `<span class="bf-tag bf-diff ${diff.tone}">${diff.label}</span><span class="bf-tag bf-kc">${kc}</span>${sig}</div>` +
    '</div></div><div class="bf-acts">' +
    `<button type="button" class="wm-go bf-go${e.diff === 'hard' ? ' danger' : ''}" data-act="go"${e.x == null ? ' disabled' : ''}>Go</button>` +
    `<button type="button" class="wm-go bf-alt" data-act="map"${e.x == null ? ' disabled' : ''}>Map</button>` +
    '<button type="button" class="wm-go bf-alt" data-act="codex">Codex</button>' +
    (practise ? '<button type="button" class="wm-go bf-alt" data-act="practise">Practise</button>' : '') +
    '</div></div>';
}

/** The list: a count, then every matching card. */
export function bossListHTML(game, list) {
  const total = BOSS_FINDER_IDS.length;
  const head = `<div class="cx-count">${list.length === total ? `All ${total} bosses` : `${list.length} of ${total} bosses`}</div>`;
  if (!list.length) return `${head}<div class="modal-hint">No bosses match. Try clearing a filter.</div>`;
  return `${head}<div class="bf-list">${list.map((e) => bossCardHTML(game, e)).join('')}</div>`;
}

/** Open the Boss Finder. */
export function openBossFinder(ui) {
  const game = ui.game;
  const st = ui._bossFinder || (ui._bossFinder = defaultFinderState());
  let list = [], listEl = null, timer = 0;

  const draw = () => {
    list = bossFinderList(game, st);
    listEl.innerHTML = bossListHTML(game, list);
    loadCutoutPortraits(listEl);
  };
  // Once a second, only the moving parts: alive or back in Ns, and how far.
  const tick = () => {
    if (ui.modal?.kind !== 'bossfinder' || !listEl?.isConnected) { clearInterval(timer); return; }
    for (const e of list) {
      refreshEntry(game, e);
      const card = listEl.querySelector(`.bf-card[data-id="${e.id}"]`);
      if (!card) continue;
      const s = card.querySelector('.bf-status');
      const txt = statusText(e.status);
      if (s && s.textContent !== txt) { s.textContent = txt; s.className = `bf-tag bf-status ${statusClass(e.status)}`; }
      const d = card.querySelector('.bf-dist');
      if (d) d.textContent = distText(e);
    }
  };

  const act = (btn) => {
    const id = btn.closest('.bf-card')?.dataset.id;
    const e = list.find((x) => x.id === id) || (id && bossEntry(game, id));
    if (!e) return;
    const label = e.discovered ? e.name : 'An undiscovered boss';
    switch (btn.dataset.act) {
      case 'go':
        // Far too strong: say so on the button first; a second tap goes anyway
        // (a manual trip is the player's own choice).
        if (e.diff === 'hard' && !btn.dataset.armed) {
          btn.dataset.armed = '1';
          btn.textContent = 'Too strong! Go anyway?';
          return;
        }
        ui.closeModal();
        game.msg(`You set off for ${label}${e.region ? ` in ${e.region}` : ''}.`, 'system');
        goToBoss(game, id);
        return;
      case 'map': return ui.openWorldMap({ x: e.x, y: e.y, label });
      case 'codex': return openCodex(ui, id);
      case 'practise': return openBossPractice(ui, id);
      default:
    }
  };

  const render = (body) => {
    clearInterval(timer);
    body.innerHTML = '';
    const intro = document.createElement('p');
    intro.className = 'modal-hint bf-intro';
    intro.textContent = 'Every boss, where it lives and how it suits you. Go takes you there.';
    body.appendChild(intro);
    const search = Object.assign(document.createElement('input'), { type: 'search', className: 'bank-search cx-search', placeholder: 'Search bosses or regions…', value: st.search });
    search.setAttribute('aria-label', 'Search bosses');
    search.addEventListener('input', () => { st.search = search.value; draw(); });
    body.appendChild(search);
    const tools = document.createElement('div');
    tools.className = 'bf-tools';
    const sort = document.createElement('select');
    sort.className = 'cx-select';
    sort.setAttribute('aria-label', 'Sort');
    sort.innerHTML = FINDER_SORTS.map((s) => `<option value="${s.id}"${st.sort === s.id ? ' selected' : ''}>Sort: ${esc(s.name)}</option>`).join('');
    sort.addEventListener('change', () => { st.sort = sort.value; draw(); });
    tools.appendChild(sort);
    // Two on/off filters as chips, so a phone needs no menu to reach them.
    for (const [key, name] of [['sig', 'Drops my signature weapon'], ['unbeaten', 'Not yet beaten']]) {
      const chip = Object.assign(document.createElement('button'), { type: 'button', className: 'cx-filter-chip bf-chip', textContent: name });
      chip.setAttribute('aria-pressed', String(!!st[key]));
      chip.addEventListener('click', () => { st[key] = !st[key]; chip.setAttribute('aria-pressed', String(st[key])); draw(); });
      tools.appendChild(chip);
    }
    // The alert switch (saved; on unless turned off).
    const alerts = Object.assign(document.createElement('button'), { type: 'button', className: 'cx-filter-chip bf-chip bf-alerts' });
    const showAlerts = () => {
      alerts.textContent = `Boss alerts: ${game.bossAlerts === false ? 'off' : 'on'}`;
      alerts.setAttribute('aria-pressed', String(game.bossAlerts !== false));
    };
    alerts.title = 'A short note when a boss you could beat comes back, or a World Boss rises';
    alerts.addEventListener('click', () => { game.bossAlerts = game.bossAlerts === false; game.saveSoon = true; showAlerts(); });
    showAlerts();
    tools.appendChild(alerts);
    body.appendChild(tools);
    listEl = document.createElement('div');
    listEl.className = 'bf-results';
    listEl.addEventListener('click', (ev) => { const b = ev.target.closest?.('button[data-act]'); if (b && !b.disabled) act(b); });
    body.appendChild(listEl);
    draw();
    timer = setInterval(tick, 1000);
  };
  ui.openModal('Boss Finder', render);
  if (ui.modal) ui.modal.kind = 'bossfinder';
}

/** Wire the Boss Finder into the UI: ui.openBossFinder (the quick bar's and
 *  command search's action, the Codex's button) and the boss alerts, posted to
 *  the notification lane with a Go button. */
export function installBossFinder(ui) {
  ui.openBossFinder ??= () => openBossFinder(ui);
  const previous = ui.noticeAct;
  ui.noticeAct = (action) => {
    if (action.startsWith('bossgo:')) {
      const id = action.slice(7);
      const name = ui.game.kills?.[id] ? getNpc(id).name : 'the boss';
      if (ui.game.player?.alive && goToBoss(ui.game, id)) ui.game.msg(`You set off for ${name}.`, 'system');
    } else if (action === 'bossfinder') openBossFinder(ui);
    else previous?.call(ui, action);
  };
  ui.game.bus.on('tick', () => {
    const a = bossAlertCheck(ui.game);
    if (!a) return;
    ui.lane?.push({ kind: 'note', key: `bossalert:${a.id}`, tag: 'bossalert', priority: 2, ttl: 12000,
      html: `<b>${esc(a.text)}</b> <button type="button" class="nl-act" data-act="bossgo:${esc(a.id)}">Go</button>` });
  });
}
