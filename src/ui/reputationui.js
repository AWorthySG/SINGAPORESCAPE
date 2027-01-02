// The bits of UI for region reputation (src/game/reputation.js) and the
// consequences of your choices (src/game/consequences.js): a "Regions" view in
// the Journal tab (each region's badge, rank, progress, rewards and what your
// choices changed there, with a button to wear an earned title), and a small
// pill that shows your standing as you walk into a region. ui.js only calls
// installReputationUI; regionsPanelHTML returns a plain string so the tests
// can render it headlessly.
import { clearGameTimer, setGameTimeout } from '../core/loop-controller.js';
import { REP_REGIONS, repPoints, rankFor, repProgress, rankPerkText, repTitleText, setRepTitle } from '../game/reputation.js';
import { consequencesIn } from '../game/consequences.js';
import { badgeKey } from '../render/fxart.js';
import { lazyIcon, uiIconHTML } from '../render/icons.js';
import { DISTRICT_STORIES, REGION_GIVERS } from '../data/regionQuests.js';
import { districtVisited, openDistrictGuide, storyPortrait, storyScene } from './districtguide.js';
import { patchParts } from './slotgrid.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const badgeSrc = (region) => `assets/fx/${badgeKey(region)}.webp`;

function contact(game, line, here) {
  const state = game.quests?.[line.id]?.state;
  const giver = REGION_GIVERS[line.giver].name;
  const status = state === 'done' ? 'Complete' : state === 'active' ? 'In progress'
    : game.fightLevel?.() < line.level ? `Fight level ${line.level} needed` : 'Ready to start';
  const face = storyPortrait(line.giver, here ? 66 : 46);
  return `<button type="button" class="ds-contact" data-story="${esc(line.region)}" aria-haspopup="dialog" data-focus="story-${line.id}"${here ? ` style="${storyScene(line.region)}"` : ''}>
    <span class="ds-mini">${here ? face : lazyIcon(face)}</span>
    <span class="ds-label"><b>${esc(line.name)}</b><span>${esc(giver)} · ${status}</span></span>
    <span class="ds-arrow" aria-hidden="true">›</span>
  </button>`;
}

function regionsParts(game, filter) {
  const here = game.world?.country ? null : game.currentZoneName;
  const visited = new Set(REP_REGIONS.filter(region => districtVisited(game, region)));
  const worn = game.rep?.title;
  const choices = [['all', 'All', REP_REGIONS.length], ['seen', 'Visited', visited.size], ['new', 'To visit', REP_REGIONS.length - visited.size]];
  const parts = [`<div class="ds-filters" role="group" aria-label="Show regions">${choices.map(([key, label, n]) =>
    `<button type="button" data-show="${key}" data-focus="filter-${key}" aria-pressed="${filter === key}">${label} <span>${n}</span></button>`).join('')}</div>`];
  // Keep the current place and visited districts at the top in story order.
  const order = name => name === here ? 0 : visited.has(name) ? 1 : 2;
  const regions = [...REP_REGIONS].sort((a, b) => order(a) - order(b));
  for (const region of regions) {
    const seen = visited.has(region), current = here === region;
    if ((filter === 'seen' && !seen) || (filter === 'new' && seen)) continue;
    const pts = repPoints(game, region), r = rankFor(pts), prog = repProgress(pts);
    const changes = consequencesIn(game, region), line = DISTRICT_STORIES.get(region);
    const percent = prog ? Math.round(prog.frac * 100) : 100;
    const badge = `<img class="rep-badge" src="${badgeSrc(region)}" alt="" width="46" height="46" loading="lazy">`;
    const on = worn === region;
    const known = seen || pts !== 0;
    const zone = !game.world?.country && !seen && game.world?.zones?.find(z => z.name === region && !z.instance);
    let html = `<article class="rep-row rank-${r.id}${seen ? '' : ' dim'}${current ? ' here' : ''}" style="--rk:${r.colour}">
      ${r.id === 'legend' ? `<span class="rep-badge-wrap">${badge}${uiIconHTML('legend-ribbon', 46, 'rep-ribbon')}</span>` : badge}
      <div class="rep-main"><div class="rep-top"><b>${esc(region)}</b>
        ${current ? '<span class="rep-here">You are here</span>' : ''}
        ${!seen ? `<span class="ds-unseen">Fight level ${line.level} for the story</span>` : ''}
      </div></div>
      ${zone ? `<button class="ds-map" type="button" data-map="${esc(region)}" data-focus="map-${line.id}" aria-label="Map of ${esc(region)}">Map</button>` : ''}
      ${seen && !game.world?.country ? contact(game, line, current) : ''}`;
    if (known) {
      html += `<div class="ds-rank"><span class="rep-chip">${esc(r.name)}</span>
        <div class="rep-bar" role="progressbar" aria-label="Reputation in ${esc(region)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><i style="width:${percent}%"></i></div>
        <span>${prog ? `${prog.need.toLocaleString('en-SG')} to ${esc(prog.next.name)}` : 'Highest rank'}</span></div>`;
      if (r.id !== 'stranger') html += `<div class="rep-next">${esc(rankPerkText(r))}</div>`;
    }
    if (changes.length) html += `<ul class="rep-changes">${changes.map((c) => `<li class="${c.mood < 0 || c.leaves || c.price?.buy > 1 ? 'bad' : 'good'}">${esc(c.text)}</li>`).join('')}</ul>`;
    if (r.title) {
      html += `<button type="button" class="rep-title-btn${on ? ' on' : ''}" data-focus="title-${line.id}" data-region="${on ? '' : esc(region)}">${on ? 'Take off title' : `Wear title · ${esc(r.title)} ${esc(region)}`}</button>`;
    }
    parts.push(html + '</article>');
  }
  if (parts.length === 1) parts.push(`<p class="ds-empty">${filter === 'seen' ? 'Visit a district to meet the people who live there.' : 'You’ve visited every district.'}</p>`);
  const t = repTitleText(game);
  if (t) parts.push(`<p class="modal-hint">Wearing ${esc(t)}.</p>`);
  parts.push(`<details class="ds-rules"><summary>How reputation works</summary><p>Help people with quests, events and bounties to earn a name here. Slayer tasks and clearing monsters count too. Some choices lower your standing.</p>
    <p>Locals recognise you at Known. Shops give you 5% off at Friend, 10% at Hero and 15% at Legend. You can wear a title once you reach Hero.</p></details>`);
  return parts;
}

/** The same pieces join into one view for readers without the DOM. */
export function regionsPanelHTML(game, filter = 'all') {
  return regionsParts(game, filter).join('');
}

/** Add the Regions view to the Journal tab, and the region pill. */
export function installReputationUI(ui, PANEL_TABS) {
  if (typeof document === 'undefined' || ui._repUI) return;
  ui._repUI = true;
  const game = ui.game;
  // The view sits beside Quests and Awards in the Journal tab.
  if (PANEL_TABS?.quests && !PANEL_TABS.quests.includes('regions')) PANEL_TABS.quests.push('regions');
  const body = document.getElementById('panel-body');
  let view = document.querySelector('#panel-body .panel-view[data-view="regions"]');
  if (body && !view) {
    view = document.createElement('section');
    view.className = 'panel-view hidden';
    view.dataset.view = 'regions';
    view.id = 'panel-view-regions';
    view.setAttribute('role', 'tabpanel');
    view.setAttribute('aria-labelledby', 'journal-tab-regions');
    view.innerHTML = '<div id="region-panel"></div>';
    body.appendChild(view);
  }
  const panel = document.getElementById('region-panel');
  ui.openDistrictGuide = (region, nav) => openDistrictGuide(ui, region, nav);
  let filter = 'all', kept;
  const render = () => {
    if (!panel || view?.classList.contains('hidden')) return;
    const active = document.activeElement;
    const focus = panel.contains(active) && active.dataset.focus;
    const scroller = panel.closest('.dw-scroll, #panel-body') || body;
    const y = scroller?.scrollTop || 0;
    // Reputation ticks while you fight. Retain unaffected cards, focus,
    // the disclosure and scroll position when one rank changes.
    kept = patchParts(panel, regionsParts(game, filter), kept, html => {
      const box = document.createElement('div');
      box.innerHTML = html;
      return [...box.childNodes];
    }).kept;
    if (scroller) scroller.scrollTop = y;
    if (focus && !panel.contains(active)) panel.querySelector(`[data-focus="${focus}"]`)?.focus({ preventScroll: true });
  };
  panel?.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (!b) return;
    const { show, region, story, map } = b.dataset;
    if (show) {
      filter = show;
      render();
      const scroller = panel.closest('.dw-scroll, #panel-body');
      if (scroller) scroller.scrollTop = 0;
      panel.querySelector(`[data-show="${filter}"]`)?.focus({ preventScroll: true });
    } else if (story) ui.openDistrictGuide(story);
    else if (map && !game.world?.country) {
      const zone = game.world?.zones?.find(z => z.name === map && !z.instance);
      if (zone) ui.openWorldMap({ x: Math.floor((zone.x0 + zone.x1) / 2), y: Math.floor((zone.y0 + zone.y1) / 2), label: map });
    } else if (region !== undefined) {
      setRepTitle(game, region || null);
      render();
    }
  });
  // A fresh draw whenever the view is shown.
  const show = ui._showPanelView.bind(ui);
  ui._showPanelView = (v) => { show(v); if (v === 'regions') render(); };
  for (const event of ['rep', 'quest', 'levelup']) ui.bus.on(event, () => {
    if (panel && !view?.classList.contains('hidden')) ui._soon('rep', render, 400);
  });

  // The pill: your standing, for a few seconds, as you walk into a region.
  const root = document.getElementById('game-root') || document.body;
  const pill = document.createElement('div');
  pill.id = 'rep-pill';
  pill.className = 'hidden';
  pill.setAttribute('aria-live', 'polite');
  root.appendChild(pill);
  let last = null, timer = null;
  const setRegion = ui.setRegion.bind(ui);
  ui.setRegion = (name, wild) => {
    setRegion(name, wild);
    if (name === last) return;
    const first = last === null;
    last = name;
    if (game.firstJourney?.phase === 'done') {
      ui._wnTrack = null;
      ui._trackerSoon?.();
      if (!ui._panelHidden?.(ui.el?.questPanel)) ui._soon('whatNext', () => ui.renderQuestPanel(), 400);
      else ui._questStale = true;
    }
    render();   // "You are here" moves with you
    if (first || !REP_REGIONS.includes(name)) return;   // not on the first frame, nor between regions
    const r = rankFor(repPoints(game, name));
    pill.style.setProperty('--rk', r.colour);
    pill.innerHTML = `<img src="${badgeSrc(name)}" alt=""><span><b>${esc(name)}</b> &middot; ${esc(r.name)}</span>`;
    pill.classList.remove('hidden', 'out');
    clearGameTimer(timer);
    timer = setGameTimeout(() => { pill.classList.add('out'); timer = setGameTimeout(() => pill.classList.add('hidden'), 400); }, 3600);
  };
}
