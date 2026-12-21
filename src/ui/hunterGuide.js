// A manual combat planner. No auto-battle target or trap settings change
// when a player selects a species, switches goals or looks at the map.
import { getNpc } from '../data/npcs.js';
import { getItem } from '../data/items.js';
import { xpText } from '../game/skillset.js';
import { masteryCount, MASTERY_TIERS } from '../game/culling.js';
import {
  hunterSites, hunterSpot, hunterKillXp, hunterExtras, sameSite, setHunterGoal, HUNT_SIZES,
} from '../game/hunterGuide.js';
import { portraitFor } from '../render/sprites.js';
import { hasWhiteMatte, loadCutoutPortraits } from '../render/worldcutout.js';
import { clearGameTimer, setGameInterval } from '../core/loop-controller.js';
import { loadTrackerSelection, saveTrackerSelection } from './hudease.js';

const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PAGE = 8;
const art = id => {
  const pic = id && portraitFor(id, getNpc(id));
  const src = pic?.src || 'assets/icons/skill-hunter.webp';
  const attr = pic && hasWhiteMatte(src) ? 'data-cutout-src' : 'src';
  const tint = pic?.tint ? ` style="filter:${esc(pic.tint)}"` : '';
  return `<span class="hg-art"><img ${attr}="${esc(src)}"${tint} alt="" decoding="async"></span>`;
};

function pin(ui, goal) {
  const chosen = new Set(ui._trkChoices ?? loadTrackerSelection());
  if (!chosen.size) for (const row of ui._trkVisible || []) chosen.add(row.id);
  for (const id of chosen) if (id.startsWith('hunter:')) chosen.delete(id);
  if (goal) chosen.add('hunter:' + goal.id);
  ui._trkChoices = chosen;
  saveTrackerSelection(chosen);
  ui.renderTracker();
}

// Go finds a free route to the creature's current tile or its habitat.
// The map is available for a route preview, including paid transport.
function visit(ui, site, button) {
  const game = ui.game;
  const spot = site && hunterSpot(game, site);
  if (!spot) return 'Habitat unavailable. Choose another location.';
  const tile = { x: spot.x, y: spot.y, label: site.name + ' · ' + site.region };
  if (button?.dataset.do === 'map') {
    ui.openWorldMap(tile, { back: ui.rememberModal(button) });
    return '';
  }
  if (!game.player.alive) return 'You can travel after you respawn.';
  if (site.wilderness || game._farAbove(site.spawns[0])) {
    if (!button) { openHunterGuide(ui); return ''; }
    if (!button.dataset.armed) {
      button.dataset.armed = 'true';
      button.textContent = 'Go anyway?';
      return site.wilderness ? 'This spot is in the Wilderness.' : 'Well above your fight level.';
    }
  }
  const modal = ui.modal;
  if (!game.walkToFar(tile, 0)) return 'No free route right now. Try Map to plan your trip.';
  if (button && modal && ui.modal === modal) ui.closeModal();
  return '';
}

export function installHunterGuide(ui) {
  ui.openHunterGuide = () => openHunterGuide(ui);
  let bound = false;
  ui.addHunterGoal = add => {
    const goal = ui.game.hunterGoal;
    if (!goal) return;
    if (!bound && ui.el.tracker) {
      ui.el.tracker.addEventListener('click', e => {
        if (e.target.closest?.('.hg-open')) openHunterGuide(ui);
      });
      bound = true;
    }
    const name = getNpc(goal.id).name;
    const done = goal.count === goal.target;
    const progress = () => goal.count + '/' + goal.target;
    const go = () => {
      const site = hunterSites(ui.game, goal.id).find(s => sameSite(goal, s));
      const error = visit(ui, site);
      if (error) ui.game.msg(error, 'system');
    };
    add('hunter:' + goal.id, 'Hunter · ' + name,
      () => `<button type="button" class="trk-row hg-open" aria-label="Open Hunter goal for ${esc(name)}">
        <img src="assets/icons/skill-hunter.webp" width="21" height="21" alt="">
        <b>${esc(name)}</b> <span class="trk-prog">${done ? 'Done' : progress()}</span>
      </button>`, done ? null : go, progress);
  };
  ui.bus.on('huntergoal', () => ui._trackerSoon());
  if (ui.el.tracker) ui.renderTracker();
}

const travelButtons = `<button type="button" data-do="map">Map</button><button type="button" data-do="go">Go</button>`;

function summary(game, site) {
  const goal = game.hunterGoal;
  if (!goal) return `<div class="hg-pair">${art()}<div>
    <h3>Choose a species</h3>
    <p>These creatures never attack first. They can fight back. Defeat one to gain Hunter XP alongside combat XP.</p>
  </div></div>`;
  const done = goal.count === goal.target;
  const tally = masteryCount(game, goal.id);
  const next = MASTERY_TIERS.find(t => t.kills > tally);
  return `<div class="hg-pair">${art(goal.id)}<div>
    <strong>${done ? 'Goal complete' : 'Tracking'} · ${goal.count} / ${goal.target}</strong>
    <h3>${esc(getNpc(goal.id).name)}</h3>
    <p>${esc(goal.region)} · Lv ${goal.level}${site?.wilderness ? ' · Wilderness' : ''}</p>
    <progress aria-label="Species goal" value="${goal.count}" max="${goal.target}"></progress>
  </div></div>
  <p><strong>${xpText(goal.xp)} Hunter XP</strong> earned · ${goal.items} extra item${goal.items === 1 ? '' : 's'} collected</p>
  <p>${next ? `${next.kills - tally} more mastery credit to ${next.name}` : 'Gold mastery'} · ${done ? 'Rewards already received.' : 'All eligible habitats count.'}</p>
  ${!done && !site ? '<p>Habitat unavailable. Search by species for another spot.</p>' : ''}
  <div class="hg-actions">${!done && site ? travelButtons : ''}
    <button type="button" data-do="clear">${done ? 'Finish' : 'End goal'}</button>
    ${done && site ? `<button type="button" data-do="repeat" class="hg-primary">Repeat × ${goal.target}</button>` : ''}
  </div><p role="status"></p>`;
}

function status(spot) {
  if (!spot) return 'Habitat unavailable';
  const nearest = spot.champion ? ' · Nearest is a champion' : '';
  return `${spot.live ? spot.live + ' alive' : 'Awaiting respawn'} · ${spot.distance} tiles away${nearest}`;
}

function card(site, i, size, fight) {
  const extras = hunterExtras(site).map(g => {
    const odds = (g.chance * 100).toLocaleString('en-GB', { maximumSignificantDigits: 3 });
    return `${esc(getItem(g.id).name)}${g.max ? ` × ${g.min}–${g.max}` : ''} (${odds}%)`;
  }).join(' · ');
  return `<article data-site="${i}">
    <div class="hg-pair">${art(site.id)}<div>
      <h4>${esc(site.name)}</h4>
      <p>Lv ${site.level} · ${esc(site.region)}</p>
      <b class="hg-reward" data-xp>${xpText(site.xp)} Hunter XP each</b>
    </div></div>
    ${site.wilderness || site.level > fight ? `<b class="hg-warning">${[site.wilderness && 'Wilderness', site.level > fight && 'Above your fight level'].filter(Boolean).join(' · ')}</b>` : ''}
    <p data-spot>${status(site.spot)}</p>
    ${extras ? `<p class="hg-extra">Extra catch · ${extras}</p>` : ''}
    <div class="hg-actions">${travelButtons}
      <button type="button" data-do="track" class="hg-primary">Track × ${size}</button>
    </div>
    <p role="status"></p>
  </article>`;
}

export function openHunterGuide(ui) {
  const game = ui.game;
  const sites = hunterSites(game);
  const regions = [...new Set(sites.map(site => site.region))].sort();
  ui.openModal('Hunter field guide', body => {
    const modal = ui.modal;
    const guide = document.createElement('div');
    guide.className = 'hg-guide';
    guide.innerHTML = `<section class="hg-summary" aria-live="polite"></section>
      <details>
        <summary>How hunting works</summary>
        <p>Go walks to the closest live target at that site or to a respawn spot. It can interrupt Auto. Tap the creature to fight. Use Map to plan a route with transport.</p>
        <p>Track saves one species goal. Defeats at any level or location count once, even with a Codex quill. Traps, aggressive or tamed creatures, guards, bosses, waves and summons do not count.</p>
        <p>Higher levels usually pay more per defeat but take longer to beat. Champions can be tougher at the same level. Damage dealt and trap bait do not increase this Hunter reward.</p>
        <p>XP estimates include current bonuses and the Hunter cap. Extra catches require bag space. Goals record what you earn as you go, with no extra payout at the end.</p>
      </details>
      <div class="hg-filters">
        <label>Species<input type="search" placeholder="Find a creature" autocomplete="off"></label>
        <label>Habitat<select data-region><option value="">All regions</option>
          ${regions.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
        <label>Sort by<select data-sort>
          <option value="near">Nearest</option><option value="xp">Highest XP</option>
          <option value="level">Lowest level</option><option value="fit">Near my level</option>
        </select></label>
        <label>Goal<select data-size>${HUNT_SIZES.map(n => `<option value="${n}">${n} defeats</option>`).join('')}</select></label>
      </div>
      <div class="hg-tools"><span aria-live="polite"></span><button type="button" data-do="refresh">Refresh</button></div>
      <div class="hg-grid"></div><nav class="hg-actions" aria-label="Hunter results"></nav>`;
    body.replaceChildren(guide);
    const select = s => guide.querySelector(s);
    const hero = select('.hg-summary'), list = select('.hg-grid'), nav = select('nav');
    const query = select('input'), region = select('[data-region]'), order = select('[data-sort]'), size = select('[data-size]');
    let page = 0, visible = [], selected = null, last = '', timer;
    function updateGoal() {
      const goal = game.hunterGoal;
      const stamp = goal ? [goal.id, goal.region, goal.level, goal.count, goal.target].join(':') : '-';
      if (last === stamp) return;
      last = stamp;
      selected = goal && sites.find(site => sameSite(goal, site));
      hero.innerHTML = summary(game, selected);
      loadCutoutPortraits(hero);
    }
    function draw(reset = true) {
      const fight = game.fightLevel();
      const name = query.value.trim().toLowerCase();
      const rows = sites.filter(s => (!region.value || s.region === region.value) && s.name.toLowerCase().includes(name));
      const rates = new Map();
      for (const row of rows) {
        if (!rates.has(row.level)) rates.set(row.level, hunterKillXp(game, row.level));
        row.xp = rates.get(row.level);
        row.spot = hunterSpot(game, row);
      }
      const by = order.value;
      const score = s => by === 'fit' ? Math.abs(s.level - fight) : by === 'level' ? s.level : by === 'xp' ? -s.xp : 0;
      const results = rows.filter(row => row.spot).sort((a, b) => score(a) - score(b)
        || a.spot.distance - b.spot.distance || b.spot.live - a.spot.live || a.level - b.level);
      const pages = Math.ceil(results.length / PAGE);
      page = reset ? 0 : Math.max(0, Math.min(page, pages - 1));
      visible = results.slice(page * PAGE, page * PAGE + PAGE);
      select('.hg-tools span').textContent = `${results.length} sites · Fight Lv ${fight}`;
      list.innerHTML = visible.map((site, i) => card(site, i, size.value, fight)).join('') ||
        '<p>No matching habitats. Try another species or region.</p>';
      loadCutoutPortraits(list);
      nav.hidden = pages < 2;
      nav.innerHTML = `<button type="button" data-do="prev" ${page ? '' : 'disabled'}>Previous</button>
        <b>${page + 1} / ${pages}</b><button type="button" data-do="next" ${page + 1 < pages ? '' : 'disabled'}>Next</button>`;
    }

    // Keep buttons stationary under a finger while the player moves.
    // Re-sort the whole list only on explicit filter, page or refresh.
    const update = () => {
      if (ui.modal !== modal) { clearGameTimer(timer); return; }
      updateGoal();
      for (const node of list.children) {
        const site = visible[node.dataset.site];
        if (!site) continue;
        const xp = node.querySelector('[data-xp]'), spot = node.querySelector('[data-spot]');
        const rate = xpText(hunterKillXp(game, site.level)) + ' Hunter XP each';
        const location = status(hunterSpot(game, site));
        if (xp.textContent !== rate) xp.textContent = rate;
        if (spot.textContent !== location) spot.textContent = location;
      }
    };
    query.oninput = () => draw();
    region.onchange = order.onchange = () => draw();
    size.onchange = () => draw(false);
    guide.onclick = e => {
      const btn = e.target.closest('button[data-do]');
      if (!btn || btn.disabled) return;
      const act = btn.dataset.do;
      if (act === 'refresh') return draw();
      if (act === 'next' || act === 'prev') {
        page += act === 'next' ? 1 : -1;
        draw(false);
        list.querySelector('button')?.focus({ preventScroll: true });
        list.scrollIntoView({ block: 'start' });
        return;
      }
      const box = btn.closest('article, .hg-summary');
      const site = box === hero ? selected : visible[box.dataset.site];
      const message = box.querySelector('[role=status]');
      if (act === 'go' || act === 'map') {
        message.textContent = visit(ui, site, btn);
        return;
      }
      const goal = game.hunterGoal;
      if (goal && goal.count < goal.target && !btn.dataset.armed) {
        btn.dataset.armed = 'true';
        btn.textContent = act === 'clear' ? 'Confirm end' : 'Replace goal?';
        message.textContent = 'Tap again to reset your count. Earned XP and items stay yours.';
        return;
      }
      const target = act === 'repeat' ? goal.target : Number(size.value);
      if (!setHunterGoal(game, act === 'clear' ? null : site, target)) {
        message.textContent = 'This site is no longer available. Reopen the guide to update habitats.';
        return;
      }
      pin(ui, game.hunterGoal);
      last = '';
      updateGoal();
      draw(false);
      body.scrollTop = 0;
      hero.querySelector('button')?.focus({ preventScroll: true });
    };
    modal.kind = 'hunterGuide';
    modal.leaveArena = () => clearGameTimer(timer);
    modal.resume = () => {
      clearGameTimer(timer);
      update();
      timer = setGameInterval(update, 1000);
    };
    draw();
    modal.resume();
  }, { back: ui.openPhone, backLabel: 'Phone' });
}

