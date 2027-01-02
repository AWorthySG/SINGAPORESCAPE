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
import { SUMMIT_PHASES } from '../data/summitCombat.js';
import { getItem } from '../data/items.js';
import { formatNumber } from '../core/utils.js';
import { clearGameTimer, setGameInterval } from '../core/loop-controller.js';
import { itemIconSVG } from '../render/icons.js';
import { portraitFor } from '../render/sprites.js';
import { hasWhiteMatte, loadCutoutPortraits } from '../render/worldcutout.js';
import { knownBossMove } from '../game/bosspractice.js';
import { openBossPractice } from './bosspracticeui.js';
import { openCodex } from './codexui.js';
import { openCombatTool } from './combatWorkshop.js';
import { isDiscovered, killsOf } from '../game/codex.js';
import { badgeSprite } from '../render/minimapart.js';
import {
  bossFinderIds, FINDER_SORTS, DIFFICULTY, bossFinderList, refreshEntry, statusText, goToBoss, bossAlertCheck, bossEntry,
  SUMMIT_FINDER_IDS, mySigDrop,
  bestBossFor, trackInfo, stopTracking, bossLairs, lairsByRegion, bossDifficulty, ARRIVE,
} from '../game/bossfinder.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** How the window opens (remembered on the UI between openings). */
export function defaultFinderState() {
  return { sort: 'suggested', search: '', sig: false, unbeaten: false };
}

/** The boss's painted portrait; an undiscovered one is a dark silhouette, as in the Codex.
 *  It sits in a tile of its own (.bf-pic-tile), so the silhouette's filter darkens
 *  only the creature, not the tile behind it. */
function portraitHTML(id, seen) {
  let pic = null;
  try { pic = portraitFor(id, getNpc(id)); } catch { pic = null; }
  if (!pic?.src) return '<span class="bf-pic-tile"><span class="bf-pic cx-noart">?</span></span>';
  const tint = seen && pic.tint ? ` style="filter:${esc(pic.tint)}"` : '';
  return `<span class="bf-pic-tile"><img class="bf-pic${seen ? '' : ' cx-silhouette'}" ${hasWhiteMatte(pic.src) ? 'data-cutout-src' : 'src'}="${esc(pic.src)}"${tint} alt="${seen ? esc(getNpc(id).name) : 'Unknown boss'}" loading="lazy" decoding="async" /></span>`;
}

const statusClass = (s) => (s?.state === 'roaming' ? 'roam' : s?.state === 'alive' ? 'up' : 'down');
const distText = (e) => e.away ? e.country : (Number.isFinite(e.dist) ? `${formatNumber(e.dist)} tiles away` : 'Lair unknown');
function lootTag(id, label, chance) {
  if (!id) return '';
  const rate = chance == null ? '' : ' · ' + Math.round(chance * 1000) / 10 + '%';
  return `<span class="bf-tag bf-sig">${itemIconSVG(id, 18)} ${label} · ${esc(getItem(id).name)}${rate}</span>`;
}
const rematchText = (r) => r?.armed ? `Rematch Lv ${formatNumber(r.level)}` +
  (r.trophyClears > 1 ? ` · ${r.trophyClears}× progress` : '') : '';
const rematchLabel = (r) => r?.trophyClears > 1 && !r.armed ? `Scaled rematch · ${r.trophyClears}×` : 'Scaled rematch';
const rematchTip = (r) => r?.reason || (r?.armed ? 'Return to the standard lair fight.' : 'Scale the next fight to your current combat level.');

// The guide uses the same thresholds and tactics as the fight. Only build
// its rows when requested, so filtering the list stays light on phones.
function phaseRows(id) {
  return SUMMIT_PHASES[id].map(({ at, name, hint }, i) =>
    `<li><div class="bf-phase-head"><span>${esc(at)}% HP</span><b>${i + 1}. ${esc(name)}</b></div>` +
    `<div class="bf-phase-hint">${esc(hint)}</div></li>`
  ).join('');
}

/** One boss's card (a plain string, so the tests render it headlessly). */
export function bossCardHTML(game, e, summit = false, expanded = false) {
  const diff = DIFFICULTY[e.diff];
  const guideId = summit && SUMMIT_PHASES[e.id]?.length ? 'bf-guide-' + esc(e.id) : '';
  const practise = e.discovered && knownBossMove(e.id)?.hazards?.length;
  const rematch = game.bossRematchState?.(e.lair);
  const rank = e.summitRank ? '<span class="bf-tag bf-rank">Summit ' + e.summitRank + '</span>' : '';
  const sig = lootTag(e.sig, 'Signature drop', e.sigChance) + lootTag(e.gear, 'Class gear', e.gearChance);
  const travel = game.world?.country ? 'Travel map' : 'Departures';
  const kc = e.kills ? `${formatNumber(e.kills)} kill${e.kills === 1 ? '' : 's'}` : 'Not yet beaten';
  return `<div class="bf-card bf-${diff.tone}${e.roaming ? ' bf-roaming' : ''}${guideId ? ' bf-has-guide' : ''}" data-id="${esc(e.id)}">` +
    `<div class="bf-row">${portraitHTML(e.id, e.discovered)}<div class="bf-main">` +
    `<div class="bf-name"><b>${e.discovered ? esc(e.name) : '???'}</b> <span class="bf-lvl">Lvl ${formatNumber(e.level)}</span></div>` +
    `<div class="bf-sub"><span class="bf-region">${esc(e.region)}</span> · <span class="bf-dist">${esc(distText(e))}</span></div>` +
    `<div class="bf-tags">${rank}<span class="bf-tag bf-status ${statusClass(e.status)}">${e.away ? 'Travel required' : esc(statusText(e.status))}</span>` +
    `<span class="bf-tag bf-diff ${diff.tone}">${diff.label}</span><span class="bf-tag bf-kc">${kc}</span>${sig}` +
    `<span class="bf-tag bf-rematch-status${rematch?.armed ? '' : ' hidden'}">${esc(rematchText(rematch))}</span></div>` +
    '</div></div><div class="bf-acts">' +
    (e.away ? `<button type="button" class="wm-go bf-go" data-act="travel">${travel}</button>` :
      `<button type="button" class="wm-go bf-go${e.diff === 'hard' ? ' danger' : ''}" data-act="go"${e.x == null ? ' disabled' : ''}>Go</button>` +
      `<button type="button" class="wm-go bf-alt" data-act="map"${e.x == null ? ' disabled' : ''}>Map</button>`) +
    '<button type="button" class="wm-go bf-alt" data-act="codex">Codex</button>' +
    (guideId ? `<button type="button" class="wm-go bf-alt" data-act="guide" aria-expanded="${expanded}" aria-controls="${guideId}">Phase guide</button>` : '') +
    (practise ? '<button type="button" class="wm-go bf-alt" data-act="practise">Practise</button>' : '') +
    (e.lair ? `<button type="button" class="wm-go bf-alt${rematch ? '' : ' hidden'}" data-act="rematch" aria-pressed="${!!rematch?.armed}" title="${esc(rematchTip(rematch))}"${!rematch || rematch.reason ? ' disabled' : ''}>${rematchLabel(rematch)}</button>` : '') +
    '<span class="bf-travel-status" role="status"></span>' +
    '</div>' +
    (guideId ? `<ol class="bf-phases" id="${guideId}" aria-label="Summit ${e.summitRank} phases by boss HP"${expanded ? '' : ' hidden'}>${expanded ? phaseRows(e.id) : ''}</ol>` : '') +
    '</div>';
}

/** The list: a count, then every matching card. */
export function bossListHTML(game, list, summit = false, openGuides, worldwide = false) {
  const total = bossFinderIds(game, { summit, worldwide }).length;
  const scope = worldwide && !summit ? ' · All countries' : '';
  const head = `<div class="cx-count">${list.length === total ? 'All' : list.length + ' of'} ${total} ${summit ? 'Summit bosses' : 'bosses'}${scope}</div>`;
  if (!list.length) return `${head}<div class="modal-hint">No bosses match. Try clearing a filter.</div>`;
  return `${head}<div class="bf-list">${list.map((e) => bossCardHTML(game, e, summit, openGuides?.has(e.id))).join('')}</div>`;
}

/** The finder's top line: the best boss for you now, with Go and Map; or,
 *  when every boss is above you, the first one and when it becomes fair. */
export function bestBossHTML(game, best) {
  if (!best) return '';
  const e = best.entry, name = e.discovered ? esc(e.name) : 'an unknown boss';
  const fight = game.fightLevel?.() || game.skills?.combatLevel?.() || 1;
  const acts = `<div class="bf-acts"><button type="button" class="wm-go bf-go${best.fair ? '' : ' danger'}" data-act="go">Go</button>`
    + '<button type="button" class="wm-go bf-alt" data-act="map">Map</button><span class="bf-travel-status" role="status"></span></div>';
  const text = best.fair
    ? `<b>Best for you now:</b> ${name} <span class="bf-lvl">Lvl ${formatNumber(e.level)}</span> · ${esc(e.region)}, ${distText(e)}`
    : `<b>Every boss is above you for now</b> (your fight level: ${formatNumber(fight)}). The first is ${name} <span class="bf-lvl">Lvl ${formatNumber(e.level)}</span> in ${esc(e.region)}: a fair fight from about fight level ${formatNumber(best.fairAt)}.`;
  // The boss's portrait leads the banner, a silhouette until it is met (styles/codexwindows.css).
  return `<div class="bf-best${best.fair ? '' : ' bf-best-far'}" data-id="${esc(e.id)}">${portraitHTML(e.id, e.discovered)}<p>${text}</p>${acts}</div>`;
}

export function bossTrackStatus(t) {
  return t.status && t.status.state !== 'alive' ? statusText(t.status) : `Lvl ${formatNumber(t.level)}`;
}

/** The objective tracker's row while a boss is tracked (Go): its name, alive
 *  or back in Ns, an arrow and how far, and Stop. Tapping the row sets off
 *  again (after you wandered or a trip gave up). Plain strings, for the tests. */
export function bossTrackRows(ui, t = trackInfo(ui.game)) {
  if (!t) return [];
  // Alive: its level; otherwise when it is back (the line is short on a phone).
  const st = bossTrackStatus(t);
  const ptr = t.dist <= ARRIVE ? '<span class="bt-dist here">here</span>'
    : `<span class="trk-arrow bt-arrow" style="transform:rotate(${t.deg}deg)">&#10148;</span><span class="bt-dist">${formatNumber(t.dist)}m</span>`;
  // Its name up to the comma ("Kenyalang", not "Kenyalang, the Hornbill of Ubin"):
  // the row is short on a phone, and the whole name cut to "Kenyala..." read worse.
  const short = t.name.split(',')[0];
  return [`<div class="trk-row trk-boss" role="button" tabindex="0" aria-label="Tracking ${esc(t.name)}: tap to set off again">`
    + `<span class="trk-ic trk-bossic" aria-hidden="true">&#9819;</span><span class="bt-main" title="${esc(t.name)}"><b>${esc(short)}</b> <span class="trk-prog">${esc(st)}</span></span>`
    + `${ptr}<button type="button" class="bt-stop" aria-label="Stop tracking ${esc(t.name)}">Stop</button></div>`];
}

/** On the minimap (once per minimap frame, so cheap: ~80 lairs): a dead
 *  boss's lair as a faded crown where it comes back (a live boss already wears
 *  the crown badge), and the tracked boss as a pulsing ring, or an arrow on
 *  the rim pointing the way when it is off the edge. */
export function drawBossLairs(ctx, game, W, H, px, py, radius, scale, rim, dpr = 1, pulse = 0.5) {
  const inView = (dx, dy) => dx * dx + dy * dy <= (radius - 1) * (radius - 1);
  const sp = badgeSprite('boss', 6, dpr);
  if (sp) {
    ctx.globalAlpha = 0.45;
    for (const n of bossLairs(game)) {
      if (n.alive) continue;
      const x = n.spawnX ?? n.x, y = n.spawnY ?? n.y;
      if (!inView(x - px, y - py)) continue;
      ctx.drawImage(sp, W / 2 + (x - px) * scale - sp.width / dpr / 2, H / 2 + (y - py) * scale - sp.height / dpr / 2, sp.width / dpr, sp.height / dpr);
    }
    ctx.globalAlpha = 1;
  }
  // Follow the live district defender or the selected building. Keep the
  // last standing objective visible without replacing a saved boss hunt.
  const raid = game.townRaid;
  const foe = raid && game.player.target?.townRaid && game.player.target.alive && game.player.target.hp > 0 ? game.player.target
    : raid?.buildingTarget?.alive && (raid.guardDown || raid.priority === 1 || game.worldSelection?.ref === raid.buildingTarget)
      ? raid.buildingTarget : raid?.guardDown ? raid.watch.find(n => n.reinforcement && n.alive && n.hp > 0) : raid?.foe;
  const raiding = foe?.alive && foe.hp > 0;
  const t = raiding ? foe : !raid && game.bossTrack && trackInfo(game);
  if (!t) return;
  const dx = t.x - px, dy = t.y - py;
  ctx.save();
  if (inView(dx, dy)) {
    const x = W / 2 + dx * scale, y = H / 2 + dy * scale;
    ctx.strokeStyle = '#22304a'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(x, y, 8 + pulse * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    const a = Math.atan2(dy, dx), r = rim - pulse * 1.5;
    ctx.translate(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r);
    ctx.rotate(a);
    ctx.fillStyle = raiding ? '#ffd24a' : '#E2574C'; ctx.strokeStyle = '#22304a'; ctx.lineWidth = 1.5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4.5, -6); ctx.lineTo(-1.5, 0); ctx.lineTo(-4.5, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

/** The note when you walk into a region with a boss lair (once a region per
 *  play session): "Boss lair here: Goblin Warchief (level 81)", with a Show
 *  button that opens the finder on that region. Null if it has none. */
export function regionLairNote(game, region) {
  const lairs = lairsByRegion(game).get(region);
  if (!lairs?.length) return null;
  const ids = [...new Set(lairs.map((n) => n.npcId))];
  const named = ids.slice(0, 2).map((id) => {
    const d = getNpc(id), seen = isDiscovered(game, id);
    const fit = bossDifficulty(game, id);
    return `${seen ? esc(d.name) : 'an unknown boss'} (level ${formatNumber(d.level)}${fit === 'hard' ? ', too strong' : fit === 'good' ? ', good match' : ''})`;
  });
  const more = ids.length > 2 ? ` and ${ids.length - 2} more` : '';
  return `<b>Boss lair${ids.length > 1 ? 's' : ''} here:</b> ${named.join(', ')}${more} `
    + `<button type="button" class="nl-act" data-act="bossregion:${esc(region)}">Show</button>`;
}

/** Open the Boss Finder (`search`: start filtered to a region or name). */
export function openBossFinder(ui, search = null, { back, backLabel, signatureOnly = false } = {}) {
  const game = ui.game;
  const all = ui._bossFinder ||= defaultFinderState();
  const summit = ui._summitFinder ||= { ...defaultFinderState(), summit: true, sort: 'level' };
  if (search != null || signatureOnly) ui._findSummit = false;
  let st = ui._findSummit ? summit : all;
  if (search != null) st.search = search;
  if (signatureOnly) Object.assign(st, { search: '', sig: true, gear: false, unbeaten: false });
  let list = [], listEl = null, best = null, timer = 0;
  const openGuides = new Set();

  const draw = () => {
    const worldwide = !!(st.sig || st.gear);
    best.hidden = worldwide || !!st.summit;
    list = bossFinderList(game, { ...st, worldwide });
    listEl.innerHTML = bossListHTML(game, list, st.summit, openGuides, worldwide);
    loadCutoutPortraits(listEl);
  };
  // Once a second, only the moving parts: alive or back in Ns, and how far.
  const tick = () => {
    if (ui.modal?.kind !== 'bossfinder' || !listEl?.isConnected) { clearGameTimer(timer); return; }
    for (const e of list) {
      if (e.away) continue;
      const located = e.x != null;
      refreshEntry(game, e);
      const card = listEl.querySelector(`.bf-card[data-id="${e.id}"]`);
      if (!card) continue;
      const s = card.querySelector('.bf-status');
      const txt = statusText(e.status);
      if (s && s.textContent !== txt) { s.textContent = txt; s.className = `bf-tag bf-status ${statusClass(e.status)}`; }
      const d = card.querySelector('.bf-dist');
      if (d) d.textContent = distText(e);
      const region = card.querySelector('.bf-region');
      if (region && region.textContent !== e.region) region.textContent = e.region;
      const rematch = card.querySelector('[data-act="rematch"]');
      if (rematch) {
        const state = game.bossRematchState?.(e.lair);
        rematch.classList.toggle('hidden', !state);
        rematch.disabled = !state || !!state.reason;
        rematch.setAttribute('aria-pressed', String(!!state?.armed));
        rematch.title = rematchTip(state);
        const label = rematchLabel(state);
        if (rematch.textContent !== label) rematch.textContent = label;
        const tag = card.querySelector('.bf-rematch-status');
        tag.classList.toggle('hidden', !state?.armed);
        tag.textContent = rematchText(state);
      }
      if (located !== (e.x != null)) {
        for (const btn of card.querySelectorAll('[data-act="go"], [data-act="map"]')) btn.disabled = e.x == null;
      }
    }
  };

  const act = (btn) => {
    const id = btn.closest('[data-id]')?.dataset.id;
    const e = list.find((x) => x.id === id) || (id && bossEntry(game, id));
    if (!e) return;
    const label = e.discovered ? e.name : 'An undiscovered boss';
    switch (btn.dataset.act) {
      case 'travel': {
        const back = ui.rememberModal?.(btn);
        return game.world?.country ? ui.openWorldMap(null, { back }) : openCombatTool(ui, 'overseas', back);
      }
      case 'guide': {
        const guide = btn.closest('.bf-card').querySelector('.bf-phases');
        const show = guide.hidden;
        if (show) {
          if (!guide.childElementCount) guide.innerHTML = phaseRows(id);
          openGuides.add(id);
        } else openGuides.delete(id);
        guide.hidden = !show;
        btn.setAttribute('aria-expanded', String(show));
        return;
      }
      case 'go': {
        // Far too strong: say so on the button first; a second tap goes anyway
        // (a manual trip is the player's own choice).
        if (e.diff === 'hard' && !btn.dataset.armed) {
          btn.dataset.armed = '1';
          btn.textContent = 'Too strong! Go anyway?';
          return;
        }
        const modal = ui.modal;
        if (goToBoss(game, id)) {
          if (ui.modal === modal) ui.closeModal();
          game.msg(`You set off for ${label}${e.region ? ` in ${e.region}` : ''}.`, 'system');
        } else {
          const status = btn.parentElement.querySelector('.bf-travel-status');
          status.textContent = game.player.alive ? 'No route to this boss right now.' : 'You can travel after you respawn.';
        }
        return;
      }
      case 'rematch': {
        const state = game.bossRematchState?.(e.lair);
        if (!state || !game.setBossRematch(e.lair, !state.armed)) return;
        btn.parentElement.querySelector('.bf-travel-status').textContent = '';
        tick();
        return;
      }
      case 'map': {
        refreshEntry(game, e);
        if (e.x != null) return ui.openWorldMap({ x: e.x, y: e.y, label }, { back: ui.rememberModal?.(btn) });
        return;
      }
      case 'codex': return openCodex(ui, id, { back: ui.rememberModal?.(btn), backLabel: 'Boss Finder' });
      case 'practise': return openBossPractice(ui, id);
      default:
    }
  };

  const render = (body) => {
    clearGameTimer(timer);
    body.innerHTML = '';
    const scope = document.createElement('div');
    scope.className = 'bf-scope';
    scope.setAttribute('role', 'group');
    scope.setAttribute('aria-label', 'Boss list');
    const cleared = SUMMIT_FINDER_IDS.filter(id => killsOf(game, id) > 0).length;
    const progress = `Summit hunts · ${cleared}/${SUMMIT_FINDER_IDS.length}`;
    for (const [state, label] of [[all, 'All bosses'], [summit, progress]]) {
      const tab = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
      tab.setAttribute('aria-pressed', String(state === st));
      tab.addEventListener('click', () => {
        if (state === st) return;
        st = state;
        ui._findSummit = !!st.summit;
        render(body);
        body.scrollTop = 0;
        body.querySelector('.bf-scope [aria-pressed="true"]').focus({ preventScroll: true });
      });
      scope.appendChild(tab);
    }
    body.appendChild(scope);
    const intro = document.createElement('p');
    intro.className = 'modal-hint bf-intro';
    intro.textContent = st.summit
      ? 'Levels 10,000–120,000. Ranks 31–42 have four phases. Open Phase guide to see the HP thresholds, then choose Go to reach the lair.'
      : 'Select a drop filter to search all countries. Select both for either item. Percentages show the base chance per roll. A scaled rematch at twice the listed level counts as three trophy clears.';
    body.appendChild(intro);
    // One tap to the boss that suits you best (or, for a new hero, the first
    // one and the level it becomes a fair fight at).
    best = document.createElement('div');
    if (!st.summit) best.innerHTML = bestBossHTML(game, bestBossFor(game));
    loadCutoutPortraits(best);
    best.addEventListener('click', (ev) => { const b = ev.target.closest?.('button[data-act]'); if (b && !b.disabled) act(b); });
    body.appendChild(best);
    const search = Object.assign(document.createElement('input'), { type: 'search', className: 'bank-search cx-search', placeholder: 'Boss, region, level or class item…', value: st.search });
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
    for (const [key, name] of [['sig', 'Drops my signature weapon'], ['gear', 'Drops my class gear'], ['unbeaten', 'Not yet beaten']]) {
      if (key === 'gear' && st.summit) continue;
      if (key === 'sig' && st.summit && !SUMMIT_FINDER_IDS.some(id => mySigDrop(game, id))) continue;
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
    timer = setGameInterval(tick, 1000);
  };
  ui.openModal('Boss Finder', render, { back, backLabel });
  if (ui.modal) {
    ui.modal.kind = 'bossfinder';
    ui.modal.resume = () => { clearGameTimer(timer); tick(); timer = setGameInterval(tick, 1000); };
  }
}

/** Wire the Boss Finder into the UI: ui.openBossFinder (the quick bar's and
 *  command search's action, the Codex's button) and the boss alerts, posted to
 *  the notification lane with a Go button. */
export function installBossFinder(ui) {
  ui.openBossFinder ??= (options) => openBossFinder(ui, null, options);
  const previous = ui.noticeAct;
  ui.noticeAct = (action) => {
    if (action.startsWith('bossgo:')) {
      const id = action.slice(7);
      const name = ui.game.kills?.[id] ? getNpc(id).name : 'the boss';
      if (ui.game.player?.alive && goToBoss(ui.game, id)) ui.game.msg(`You set off for ${name}.`, 'system');
    } else if (action === 'bossfinder') openBossFinder(ui);
    else if (action.startsWith('bossregion:')) openBossFinder(ui, action.slice(11));
    else previous?.call(ui, action);
  };
  // The tracker's boss row: Stop ends tracking, a tap anywhere else sets off again.
  ui.el?.tracker?.addEventListener?.('click', (ev) => {
    const row = ev.target.closest?.('.trk-boss');
    if (!row) return;
    const g = ui.game, id = g.bossTrack?.id;
    if (ev.target.closest('.bt-stop') || !id) stopTracking(g);
    else if (g.player?.alive) goToBoss(g, id);
    ui.renderTracker?.();
  });
  ui.game.bus.on('bosstrack', ({ kind, id }) => {
    const g = ui.game;
    if (kind === 'arrived') {
      const e = bossEntry(g, id);
      const name = e.discovered ? e.name : 'the boss';
      g.msg(e.status?.state === 'respawning' ? `You reach ${name}'s lair. ${statusText(e.status)}.` : `You reach ${name}'s lair.`, 'system');
    } else if (kind === 'resumed') g.msg('Back on the way to the boss.', 'system');
  });
  const seenRegions = new Set();
  ui.game.bus.on('tick', () => {
    const g = ui.game;
    // A region with a lair says so as you walk in (once a region a session).
    const zone = g.currentZoneName;
    // Keep the welcome and the route back from a defeat clear. Mark the
    // region as seen only once the player can use the recommendation.
    const busy = g.firstJourney?.phase === 'offer' || g.play?.grave || !g.player?.alive || !g.jobClass
      || ui._battleCardFoe || ui._combatHud || g.story?.scene;
    if (!busy && zone && zone !== ui._bossZone) {
      ui._bossZone = zone;
      const html = !seenRegions.has(zone) && g.bossAlerts !== false && g.jobClass && regionLairNote(g, zone);
      seenRegions.add(zone);
      if (html) ui.lane?.push({ kind: 'note', key: `bosszone:${zone}`, tag: 'bosszone', priority: 2, ttl: 9000, html });
    }
    const a = bossAlertCheck(g);
    if (!a) return;
    ui.lane?.push({ kind: 'boss-warning', key: `bossalert:${a.id}`, tag: 'bossalert', priority: 5, ttl: 12000,
      html: `<b>${esc(a.text)}</b> <button type="button" class="nl-act" data-act="bossgo:${esc(a.id)}">Go</button>` });
  });
}
