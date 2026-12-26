import { stopView } from './destinationModel.js';
import { formatNumber } from '../core/utils.js';
import { MRT_FARE, MRT_LINES, MRT_STATION_ART, MRT_STATION_SIGNS, stationArtSrc } from '../data/transport.js';
import { ENTRANCES } from '../render/rail/entrances.js';
import { MRT_BRANCHES, MRT_ROUTES } from '../data/mrtNetwork.js';
import { playIconHTML } from '../render/icons.js';
import { SHOPFRONTS } from '../render/shopfronts.js';
import { drawStreetPreview } from '../render/streetArt.js';
import { sportAt } from '../game/neighbourhoodGames.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PAGE = 12;

// The map, station sign and gates all use the same interchange badges.
export function mrtBadgesHTML(badges) {
  if (!badges?.length) return '';
  const codes = badges.map(({ code, colour, text, lineName, preview }) => {
    const label = esc(`${code}, ${lineName}${preview ? ', future service' : ''}`);
    return `<span class="mrt-code${preview ? ' mrt-planned' : ''}" role="img" aria-label="${label}" title="${label}"`
      + ` style="--mrt-code-background:${esc(colour)};--mrt-code-text:${esc(text)}">${esc(code)}</span>`;
  });
  return `<span class="mrt-badges">${codes.join('')}</span>`;
}

// Keep each branch in station order after its main line. Show a junction
// once per line, even where more than one branch shares the same platform.
export { MRT_BRANCHES };
const order = Object.fromEntries(Object.entries(MRT_BRANCHES).map(([key, routes]) => {
  const ids = new Set(routes.flatMap(r => MRT_ROUTES[r]));
  return [key, new Map([...ids].map((id, i) => [id, i]))];
}));
const normalise = s => s.toLowerCase().replace(/\b(?:mrt|station)\b|[^a-z0-9]/g, '');

function matchesMarket(branch, key) {
  if (!branch || key.length < 3) return false;
  const { name, chain, site } = branch;
  if (['supermarket', 'supermarkets', 'grocery', 'groceries'].includes(key)) return true;
  if (chain === 'fairprice' && 'ntucfairprice'.includes(key)) return true;
  if (chain === 'shengsiong' && 'shengshiong'.includes(key)) return true;
  return [chain, name, site].some(s => normalise(s).includes(key));
}

// Start with nearby stops. An exact station or code always wins a search,
// e.g. NS1 before NS10, and an interchange is reachable by any of its codes.
export function mrtMatches(stations, { query = '', line = '', unvisited = false, supermarkets = false, found, here, origin, legacy = false } = {}) {
  const key = normalise(query);
  const sequence = order[line];
  const results = [];
  for (const st of stations) {
    if (sequence && !sequence.has(st.id)) continue;
    if (line === 'links' && st.codes?.length) continue;
    if (supermarkets && !st.supermarket) continue;
    if (unvisited && (found?.has(st.id) || st.id === here)) continue;
    let rank = 0;
    if (key) {
      const sign = legacy && MRT_STATION_SIGNS[st.id];
      const names = [st.name, sign?.name, ...(st.codes || []), ...(st.aliases || []), ...(sign?.badges || []).map(b => b.code)]
        .filter(Boolean).map(normalise);
      const initials = st.name.split(/\s+/).map(s => s[0]).join('').toLowerCase();
      if (names.includes(key) || (key.length >= 3 && initials === key)) rank = 0;
      else if (names.some(n => n.startsWith(key))) rank = 1;
      else if (names.some(n => n.includes(key))) rank = 2;
      else if (!legacy && matchesMarket(st.supermarket, key)) rank = 3;
      else if (key.length >= 3 && st.codes && sportAt(st.id) && (['sports', 'games'].includes(key) ||
          normalise(sportAt(st.id).name).includes(key))) rank = 4;
      else continue;
    }
    const distance = origin ? Math.hypot(st.x - origin.x, st.y - origin.y) : 0;
    results.push({ st, rank, position: sequence?.get(st.id) ?? (st.id === here ? -1 : distance) });
  }
  return results.sort((a, b) => a.rank - b.rank || a.position - b.position).map(r => r.st);
}

function lineButton(id, label, { colour, name } = {}) {
  const title = name || label;
  return `<button type="button" data-mrt-line="${id}" title="${esc(title)}" aria-label="${esc(title)}" aria-pressed="${!id}"`
    + (colour ? ` class="mrt-line" style="--rail:${esc(colour)}"` : '') + `>${label}</button>`;
}

function stationRow(game, st, current, legacy, ride, warning, shopping) {
  const sign = MRT_STATION_SIGNS[st.id];
  const badges = !st.localLink && mrtBadgesHTML(sign?.badges);
  const link = sign?.service || 'Link';
  const sub = legacy && sign?.name !== st.name ? sign?.name : st.blurb;
  const market = st.supermarket;
  const sport = !shopping && st.codes && sportAt(st.id);
  const entrance = !shopping && ENTRANCES[st.id];
  const image = entrance ? `<img class="mrt-entrance" width="72" height="47" loading="lazy" decoding="async" alt="" title="${esc(entrance[6])}" src="${esc(stationArtSrc(MRT_STATION_ART[st.id]))}">` : '';
  const caution = !current && warning?.(st);
  const row = document.createElement(current ? 'div' : 'button');
  row.className = 'dialogue-option mrt-row' + (current ? ' current' : '');
  row.dataset.mrtStation = st.id;
  row.innerHTML = (badges || `<span class="mrt-service">${esc(link)}</span>`)
    + `<span class="mrt-destination">${image}<b>${esc(st.name)}</b>`
    + (game.stationsFound.has(st.id) && !current ? ' <span class="mrt-visited" role="img" aria-label="Visited" title="Visited">✓</span>' : '')
    + (st.preview ? ` <span class="mrt-preview">${st.workingName ? 'Future stop · Working name' : 'Future stop'}</span>` : '')
    + (sub && !shopping ? `<small title="${esc(sub)}">${sport ? 'Games · ' + esc(sport.name) + ' · ' : ''}${esc(sub)}</small>` : '')
    + (market ? `<small class="mrt-branch">${esc(market.name)} · ${esc(market.site)}</small>` : '') + '</span>'
    + (caution ? `<span class="mrt-caution">${esc(caution)}</span>` : '')
    + (current ? '<span class="mrt-here">You are here</span>' : '');
  if (shopping && market) {
    const icon = document.createElement('canvas');
    icon.className = 'mrt-shopfront';
    icon.setAttribute('aria-hidden', 'true');
    icon.width = 116;
    icon.height = 84;
    drawStreetPreview(icon, SHOPFRONTS[market.chain], 116, 84);
    row.append(icon);
  }
  if (current) row.tabIndex = -1;
  else {
    row.type = 'button';
    const warm = () => game.previewMrt(st);
    row.addEventListener('pointerenter', warm);
    row.addEventListener('pointerdown', warm);
    row.addEventListener('focus', warm);
    row.addEventListener('click', () => ride(st));
  }
  return row;
}

export function mountMrtDirectory(body, game, here, ride, warning) {
  const { stations } = game.world;
  const origin = stations.find(s => s.id === here) || game.player;
  const found = game.stationsFound;
  const rail = stations.filter(s => s.codes?.length);
  const legacy = game.world.layout === 'legacy' || !rail.length;
  const heading = here ? `From ${origin.name}` : 'Choose your destination';
  const lines = legacy ? '' : lineButton('', 'All') + Object.entries(MRT_BRANCHES)
    .map(([id, [key]]) => lineButton(id, id, MRT_LINES[key])).join('') + lineButton('links', 'Links');
  body.innerHTML = `<div class="feature-intro">${playIconHTML('ui-mrt', 64, 'feature-intro-art')}
    <div class="feature-intro-copy"><b>${esc(heading)}</b>
      <div>${MRT_FARE} coins per ride · ${formatNumber(game.inventory.count('coins'))} on hand</div>
      ${legacy ? '' : `<div>${rail.filter(s => found.has(s.id)).length} / ${rail.length} MRT stations visited · Future stops are playable</div>`}
    </div></div>
    <div class="mrt-controls">
      <input class="mrt-search" type="search" placeholder="${legacy ? 'Station or code' : 'Station, code or shop'}" aria-label="${legacy ? 'Search by station name or code' : 'Search by station name, code or supermarket'}" autocomplete="off" spellcheck="false">
      <button type="button" class="mrt-unvisited" aria-pressed="false">Unvisited</button>
      ${lines ? `<div class="mrt-lines" role="group" aria-label="Filter by train line">${lines}</div>` : ''}
      <div class="mrt-count"><span role="status"></span>${legacy ? '' : '<button type="button" class="mrt-markets" aria-pressed="false">Supermarkets</button>'}</div>
    </div>
    <div class="mrt-list"></div>
    <button type="button" class="wm-go mrt-more"></button>`;
  const input = body.querySelector('.mrt-search'), toggle = body.querySelector('.mrt-unvisited');
  const count = body.querySelector('.mrt-count [role="status"]'), list = body.querySelector('.mrt-list');
  const buttons = body.querySelectorAll('[data-mrt-line]'), more = body.querySelector('.mrt-more');
  const markets = body.querySelector('.mrt-markets');
  let line = '', unvisited = false, supermarkets = false, matches;
  function append() {
    const start = list.childElementCount;
    const page = matches.slice(start, start + PAGE);
    const key = normalise(input.value);
    for (const st of page) {
      const shopping = supermarkets || matchesMarket(st.supermarket, key);
      const row = stationRow(game, st, st.id === here, legacy, ride, warning, shopping);
      list.appendChild(stopView(game, row, st, shopping));
    }
    const left = matches.length - list.childElementCount;
    more.hidden = !left;
    more.textContent = `Show ${Math.min(PAGE, left)} more`;
    if (start) (list.children[start].querySelector('.mrt-row') || list.children[start]).focus();
  }
  function filter() {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.mrtLine === line));
    toggle.setAttribute('aria-pressed', String(unvisited));
    markets?.setAttribute('aria-pressed', String(supermarkets));
    matches = mrtMatches(stations, { query: input.value, line, unvisited, supermarkets, found, here, origin, legacy });
    const active = [...buttons].find(b => b.dataset.mrtLine === line);
    const label = line ? active.title : input.value.trim() ? 'Matches' : 'Nearest first';
    count.textContent = `${label} · ${matches.length} ${matches.length === 1 ? 'stop' : 'stops'}`;
    list.replaceChildren();
    list.classList.toggle('mrt-short', matches.length <= 4);
    append();
    if (!matches.length) {
      list.innerHTML = '<button type="button" class="wm-go">No stops found. Reset filters</button>';
      list.firstChild.onclick = () => {
        input.value = '';
        unvisited = false;
        supermarkets = false;
        line = '';
        filter();
        input.focus();
      };
    }
  }
  for (const b of buttons) b.onclick = () => {
    line = b.dataset.mrtLine;
    filter();
  };
  toggle.onclick = () => {
    unvisited = !unvisited;
    filter();
  };
  if (markets) markets.onclick = () => {
    supermarkets = !supermarkets;
    filter();
  };
  input.oninput = filter;
  input.onkeydown = e => {
    if (!e.isComposing && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      e.preventDefault();
      list.querySelector('button')?.focus();
    }
  };
  more.onclick = append;
  filter();
}
