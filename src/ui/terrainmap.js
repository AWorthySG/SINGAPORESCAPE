import { reliefMap } from './reliefMap.js';
import { MRT_FARE, MRT_LINES, MRT_STATION_SIGNS } from '../data/transport.js';
import { mrtBadgesHTML } from './mrtDirectory.js';
import { trainingBand } from '../data/trainingBands.js';
import { zoneLevel } from '../data/world.js';
import { SKILLS } from '../data/skills.js';
import { ITEMS } from '../data/items.js';
import { TACKLE, fishingPool, siteLevel } from '../data/fishingWaters.js';
import { chebyshev } from '../core/utils.js';
import { gatherAccess } from '../game/gatheraccess.js';
import { dropPercent } from '../game/codex.js';
import { heritageTownAt } from '../game/destinations.js';
import { nodeLevel } from '../game/gathering.js';
import { bestSpotsFor, fishRequirement, gatherSources, TOOL_NAMES } from '../game/skillguide.js';
import { itemIconSVG, playIconHTML, skillIconSVG } from '../render/icons.js';
import { drawTravelDestination, drawWalkingRoute, walkingRoute } from '../render/maproute.js';
import { badgeSprite } from '../render/minimapart.js';
import { MapViewport, placeMapLabel } from './mapviewport.js';
import { clearMapTravelPreview, showMapTravelPreview, showRouteRequest } from './destinationui.js';
import { motionOff } from './motion.js';
import { eventDestination } from './worldeventsui.js';
import { bossLairs, lairStatus, statusText, worldBossOf, bossDifficulty, DIFFICULTY } from '../game/bossfinder.js';

const FILTERS = [
  { id: 'mrt', name: 'MRT', badge: 'mrt' },
  { id: 'ferry', name: 'Ferries', badge: 'ferry' },
  { id: 'bank', name: 'Banks', badge: 'bank', types: ['bank'] },
  { id: 'shop', name: 'Shops', badge: 'shop', types: ['foodcounter'] },
  { id: 'monument', name: 'Monuments', badge: 'shrine', keywords: 'shrine offerings prayer faith bones items blessings donate' },
  { id: 'boss', name: 'Bosses', badge: 'boss' },
  // Not a layer of its own: with it on, the boss pins too strong for you are hidden.
  { id: 'bossfit', name: 'For my level', badge: 'boss', only: 'boss' },
  { id: 'tree', name: 'Trees', colour: '#95cd72', types: ['tree'] },
  { id: 'rock', name: 'Rocks', colour: '#c6ccd2', types: ['rock'] },
  { id: 'fishing', name: 'Fishing', colour: '#79caec', types: ['fishing'] },
  { id: 'dive', name: 'Diving', colour: '#50dbcf', types: ['dive'] },
  { id: 'forage', name: 'Foraging', colour: '#8aba91', types: ['forage'] },
  { id: 'reclaim', name: 'Freeganism', colour: '#57eeb3', types: ['reclaim'] },
  { id: 'farm', name: 'Community Gardening', colour: '#aada84', types: ['farm', 'garden'] },
  { id: 'dig', name: 'Excavation', colour: '#c3976b', types: ['dig'] },
  { id: 'hunt', name: 'Traps', colour: '#dcac79', types: ['hunt'] },
  { id: 'station', name: 'Workshops', colour: '#eab77a', types: ['furnace', 'anvil', 'range', 'craft', 'fletch', 'herblore', 'restore', 'saw', 'kiln', 'build', 'homebench', 'islandworkshop'] },
];
const filterByType = new Map(FILTERS.flatMap((f) => (f.types || []).map((type) => [type, f.id])));
const markerStyle = Object.fromEntries(FILTERS.map((f) => [f.id, f]));
const skillNames = Object.fromEntries(SKILLS.map((s) => [s.id, s.name]));
const reclaimTags = {
  tray: 'surplus food hawker snacks',
  donation: 'donation second hand secondhand reuse',
  recycling: 'blue bins recycling recyclables',
  salvage: 'garbage dump waste salvage scrap',
};
const INK = '#22304a';
const OVERVIEW_ZONES = new Set(['Kampong Glam', 'Bukit Timah', 'MacRitchie Reservoir', 'Marina Bay',
  'Chinatown', 'Jurong East', 'Changi Coast', 'Sentosa Beach', 'Pulau Ubin', 'Sungei Buloh Wetlands']);

// A filter chip's badge as a picture. badgeSprite keeps each badge's canvas
// for good, so its data URL is made once, not at every map opening.
const chipIcons = new WeakMap();
function chipIcon(canvas) {
  let url = chipIcons.get(canvas);
  if (!url) chipIcons.set(canvas, url = canvas.toDataURL());
  return url;
}

const ferryMarker = (point, crossing) => ({ f: 'ferry', x: point.x, y: point.y, label: point.name, crossing });
const tooHigh = (rec, you) => rec > 0 && rec > you * 1.25 + 5;
function requiredLevel(d, game) {
  if (d?.type === 'fishing' && d.water) {
    const level = siteLevel(d, game.fishingTackle || 'grub');
    return Number.isFinite(level) ? level : d.level;
  }
  return d?.skill && (d.level || d.catches?.length) ? nodeLevel(d) : null;
}

/** The same destination warning applies in the atlas and the terrain view. */
export function mapTravelWarning(game, { x, y }) {
  const region = game.world.zoneAt(x, y);
  if (region?.wilderness) return 'Wilderness';
  const rec = zoneLevel(region), level = game.fightLevel();
  if (!tooHigh(rec, level)) return '';
  return `Monsters Lv ${trainingBand(region)?.label || rec + '+'} · Your fight level ${level}`;
}

// On request only. A region centre can be in a town or even offshore. Give
// the route planner an actual home tile in the guide's recommended region.
export function mapTrainingTarget(game) {
  const [spot] = bestSpotsFor(game, game.fightLevel(), 1);
  if (!spot) return null;
  const ids = new Set(spot.near);
  let best, closest = Infinity, ready = false;
  for (const n of game.npcs) {
    if (!ids.has(n.npcId) || n.temporary || n.wave || n.ally || n.def.boss || n.def.fixed || n.rqFoe || n.loreGuard) continue;
    // Prefer an ordinary live pack over a champion or an empty spawn.
    const ordinary = n.alive && !n.champion;
    if (ready && !ordinary) continue;
    const x = n.spawnX, y = n.spawnY;
    const distance = chebyshev(game.player.x, game.player.y, x, y);
    if (ordinary === ready && distance >= closest) continue;
    if (game.world.zoneAt(x, y)?.name !== spot.region) continue;
    if (game.world.isBlocked(x, y)) continue;
    ready = ordinary;
    closest = distance;
    best = { x, y, f: 'training', label: spot.region };
  }
  return best || null;
}

function terrainMarkers(game) {
  const buckets = Object.fromEntries(FILTERS.map((f) => [f.id, []]));
  // Player pins are always visible, independently of resource layers.
  buckets.landmark = (game.personalLandmarks || []).map((pin) => ({ ...pin, f: 'landmark' }));
  buckets.town = (game.world.heritageTowns || []).map(({ x, y, name }) => ({ x, y, label: name, f: 'town' }));
  for (const station of game.world.stations) {
    buckets.mrt.push({ f: 'mrt', x: station.x, y: station.y, station, label: station.name + (station.localLink ? ' link' : ' MRT') });
  }
  for (const { from, to } of game.world.ferryLinks || []) {
    buckets.ferry.push(ferryMarker(from, to), ferryMarker(to, from));
  }
  for (const n of game.npcs) {
    if (!n.temporary && n.def.shop) {
      buckets.shop.push({ f: 'shop', x: n.spawnX ?? n.x, y: n.spawnY ?? n.y, label: n.name });
    }
  }
  // Every boss's lair (bossfinder.js), not only the ones up right now: a live
  // boss bright where it stands, a dead one greyed on its lair with the time
  // it comes back; and a roaming World Boss. The live ones go first, so where
  // two pins would overlap the bright one is drawn.
  // Each pin knows how the boss suits you (the finder's own measure, once a
  // boss per map opening): a green or amber ring round the fair ones.
  const lairs = bossLairs(game), fits = new Map();
  const fit = (id) => fits.get(id) ?? fits.set(id, bossDifficulty(game, id)).get(id);
  for (const n of [...lairs.filter((x) => x.alive), ...lairs.filter((x) => !x.alive)]) {
    const f = fit(n.npcId), name = `${n.name} (level ${n.def.level}${f === 'hard' ? '' : `, ${DIFFICULTY[f].label.toLowerCase()}`})`;
    if (n.alive) buckets.boss.push({ f: 'boss', x: n.x, y: n.y, label: name, boss: n.npcId, fit: f });
    else {
      const s = lairStatus(game, n);
      buckets.boss.push({ f: 'boss', x: n.spawnX ?? n.x, y: n.spawnY ?? n.y, dead: true, label: `${name}: ${statusText(s).toLowerCase()}`, boss: n.npcId, fit: f });
    }
  }
  const wb = worldBossOf(game);
  if (wb) buckets.boss.unshift({ f: 'boss', x: wb.x, y: wb.y, label: `${wb.name} (roaming)`, boss: wb.npcId, fit: fit(wb.npcId) });
  for (const obj of game.world.objects) {
    // Only the public Monuments take items. Home altars share their type.
    const d = obj.def, f = obj.objId === 'shrine' ? 'monument' : filterByType.get(d.type);
    if (!f || obj.worldEvent) continue;
    const level = requiredLevel(d, game);
    buckets[f].push({ f, x: obj.x, y: obj.y, obj, locked: d.water && d.type === 'fishing' ? !fishingPool(game, d).length : !!level && game.skills.level(d.skill) < level,
      label: level ? `${d.name} (${skillNames[d.skill] || d.skill} ${level})` : d.name });
  }
  return buckets;
}

const distanceTo = (player, m) => Math.round(chebyshev(player.x, player.y, m.x, m.y));
const tileText = (n) => `${n} tile${n === 1 ? '' : 's'}`;
const districtAt = (world, m, region = world.zoneAt(m.x, m.y)?.name) => m.f === 'town' ? 'Neighbourhood'
  : heritageTownAt(world, m)?.name || region || 'Open ground';
const markerName = (m) => m.crossing ? `${m.label} → ${m.crossing.name}` : m.label;
const lineOf = (code) => MRT_LINES[code.slice(0, 2)];
const stationBadges = (st) => st.localLink ? '' : mrtBadgesHTML(MRT_STATION_SIGNS[st.id]?.badges);
function stationWords(st) {
  if (!st?.codes) return '';
  const codes = [...st.codes, ...(st.aliases || [])];
  return ['station', ...codes.flatMap(code => [code, code.replace(/(\d)/, ' $1'), lineOf(code)?.name])].join(' ');
}
const zonePoint = (z) => ({ x: z.cx ?? Math.floor((z.x0 + z.x1) / 2), y: z.cy ?? Math.floor((z.y0 + z.y1) / 2), label: z.name });
const searchText = (s) => s.toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

// The guide knows the actual yields and required tools. In particular, traps
// need a snare, but a dig site can be worked without its optional trowel.
let resources;
function resourceOf(obj) {
  if (!obj) return;
  if (!resources) {
    resources = new Map();
    for (const source of gatherSources()) {
      for (const id of source.objIds || []) {
        if (!resources.has(id)) resources.set(id, { key: id, tool: source.tool, items: [], fish: source.water ? source.gives.filter((g) => !g.rare) : null });
        const items = resources.get(id).items;
        for (const g of source.gives) if (!g.rare && ITEMS[g.id]) items.push(g.id);
      }
    }
  }
  return resources.get(obj.objId);
}

function markerRequirements(game, m, access, terms = []) {
  const d = m.obj?.def, source = resourceOf(m.obj);
  const issue = source && access(m.obj);
  const skill = d?.skill && (skillNames[d.skill] || d.skill);
  const level = requiredLevel(d, game), current = level && game.skills.level(d.skill);
  const tool = source ? source.tool : d?.tool;
  const toolName = TOOL_NAMES[tool] || tool;
  const missing = !source && tool && !game.hasTool(tool);
  let plot = '';
  let fishIssue = '';
  if (source?.fish) {
    const tackle = game.fishingTackle || 'grub', pool = fishingPool(game, d);
    const matches = terms.length ? source.fish.filter(({ id }) => {
      const words = ' ' + searchText(ITEMS[id].name);
      return terms.every((term) => words.includes(term));
    }) : [];
    const mix = pool.map(({ id }) => ITEMS[id].name.replace(/^Raw /, '')).join(', ');
    plot = [d.water, TACKLE[tackle].name, mix].filter(Boolean).join(' · ');
    if (matches.length && !matches.some((g) => pool.some(({ id }) => id === g.id))) {
      const target = matches[0], choice = fishRequirement(game, source, target);
      const reason = [choice?.level > current && 'Fishing ' + choice.level,
        choice && choice.key !== tackle && choice.name].filter(Boolean);
      if (reason.length) fishIssue = ITEMS[target.id].name + ' needs ' + reason.join(' and ');
    }
  }
  if (d?.type === 'garden') plot = 'Shared bed · No seed needed';
  if (d?.type === 'reclaim') plot = d.offers ? 'Guaranteed pair · Possible extra · No tools needed' : 'Both items · No tools needed';
  if (d?.type === 'farm') {
    const { crop, growLeft } = m.obj;
    const status = growLeft > 0 ? `Growing · ${Math.ceil(growLeft * 0.6)}s left` : 'Ready to harvest';
    plot = crop ? `${ITEMS[crop]?.name || 'Crop'} · ${status}` : 'Plant a seed';
  }
  const needs = [level ? `${current < level ? 'Needs ' : ''}${skill} ${level} · your level ${current}` : skill, plot,
    tool && !missing && issue?.code !== 'tool' && toolName].filter(Boolean).join(' · ');
  const blocked = fishIssue || (missing ? `Needs ${toolName}` : issue?.code === 'level' ? '' : issue?.message);
  return { needs, blocked, unavailable: !!(fishIssue || issue || missing || (level && current < level) || m.dead || m.fit === 'hard') };
}

/** Search the whole terrain, independently of visible pins and the short
 *  nearby picker. Index words once per map, but recheck bag, skill, distance
 *  and depleted nodes on each search. Keep the original target for routing. */
export function createTerrainSearch(game, markers = terrainMarkers(game)) {
  const { world } = game;
  // Station districts already have a marker with a ride action. Avoid also
  // offering the same location as an unmarked patch of ground.
  const areas = [...world.zones, ...(world.resourceZones || []), ...(world.groves || [])].filter((z) => !z.instance && !z.mrt).map(zonePoint);
  const index = [...Object.values(markers).flat(), ...areas].map((marker) => {
    const region = world.zoneAt(marker.x, marker.y)?.name || '';
    const district = districtAt(world, marker, region), d = marker.obj?.def;
    const items = resourceOf(marker.obj)?.items || [];
    const category = marker.f === 'landmark' ? 'My landmarks' : marker.f === 'town' ? 'Neighbourhoods' : markerStyle[marker.f]?.name;
    const gardening = d?.type === 'farm' ? 'farms farming seed plots' : d?.type === 'garden' ? 'gardens farming shared beds' : '';
    const reclaim = d?.type === 'reclaim' ? reclaimTags[d.variant] : '';
    const words = ' ' + searchText([markerName(marker), marker.f, category, markerStyle[marker.f]?.keywords, district, region === district ? '' : region, skillNames[d?.skill], gardening, reclaim, d?.water,
      stationWords(marker.station), ...items.map((id) => ITEMS[id].name), ...(d?.offers || []).map(({ id }) => ITEMS[id].name)].join(' '));
    return { marker, district, words, items };
  });
  return (query) => {
    const text = searchText(query);
    if (!text) return [];
    // Match word starts so “ore” finds “Iron ore”, without every forest.
    const terms = text.split(' ').map((word) => ' ' + word), access = gatherAccess(game);
    const matches = [];
    for (const { words, marker, district, items } of index) {
      const crop = marker.obj?.def?.type === 'farm' && ITEMS[marker.obj.crop];
      const tags = crop ? words + ' ' + searchText(crop.name) : words;
      if (!terms.every((term) => tags.includes(term))) continue;
      matches.push({ marker, district, items, distance: distanceTo(game.player, marker), ...markerRequirements(game, marker, access, terms) });
    }
    // A place name should lead to the open square before shops inside it.
    const stationName = text.replace(/\b(mrt|station)\b/g, '').trim();
    const code = stationName.replaceAll(' ', '').toUpperCase();
    const exact = (m) => {
      if (m.f === 'town' && searchText(m.label) === text) return 2;
      if (!m.station) return 0;
      // A code such as TE1 is also a prefix of TE10 through TE19.
      return Number(m.station.codes?.includes(code) || m.station.aliases?.includes(code) || searchText(m.station.name) === stationName);
    };
    return matches.sort((a, b) => exact(b.marker) - exact(a.marker)
      || Number(a.unavailable) - Number(b.unavailable) || a.distance - b.distance);
  };
}

/** Both map views offer the same search. Only the chosen destination opens
 *  on the terrain, where the usual travel, favourite and trip actions live. */
export function mountMapSearch(header, game, onChoose, markers) {
  const bar = document.createElement('div');
  bar.className = 'wm-map-search wm-route-actions';
  const input = document.createElement('input');
  input.type = 'search';
  input.className = 'wm-search';
  input.placeholder = 'Search map or MRT code';
  input.setAttribute('aria-label', 'Search resources, districts, stations, MRT codes and landmarks');
  input.autocomplete = 'off';
  input.spellcheck = false;
  const panel = document.createElement('div');
  panel.className = 'wm-search-panel';
  panel.hidden = true;
  panel.innerHTML = `<p role="status"></p><div class="wm-results"></div>`;
  const train = document.createElement('button');
  train.type = 'button';
  train.className = 'wm-go';
  train.textContent = 'Find training';
  train.title = 'Show a hunting spot for your fight level';
  train.addEventListener('click', () => {
    const target = mapTrainingTarget(game);
    if (target) return choose(target);
    reset();
    panel.hidden = false;
    status.textContent = 'No training spot found for your fight level.';
  });
  bar.append(input, train);
  header.append(bar, panel);
  const status = panel.querySelector('p'), list = panel.querySelector('.wm-results');
  let find, rows, shown;
  function reset() {
    panel.hidden = true;
    input.value = '';
    list.replaceChildren();
    rows = [];
  }
  function choose(marker) {
    reset();
    onChoose(marker);
  }
  // Even a very common resource can be browsed to the last spot without
  // making the phone lay out hundreds of buttons on every keystroke.
  function more() {
    const start = shown;
    const end = Math.min(start + 12, rows.length);
    for (; shown < end; shown++) {
      const { marker: m, distance, district, items, needs, blocked, unavailable } = rows[shown];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wm-result';
      const icon = document.createElement('span');
      icon.className = 'wm-result-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = items.length ? itemIconSVG(items[0], 32)
        : m.obj?.def?.skill ? skillIconSVG(m.obj.def.skill, 32)
          : playIconHTML(m.boss ? 'ui-target' : m.station ? 'ui-mrt' : 'ui-compass', 32);
      const copy = document.createElement('span');
      const line = (text, cls = '') => {
        const el = document.createElement('span');
        el.textContent = text;
        el.className = cls;
        copy.appendChild(el);
      };
      line(m.f === 'landmark' ? `⚑ ${m.label}` : m.obj?.def?.name || markerName(m), 'wm-result-name');
      if (m.station?.codes) copy.insertAdjacentHTML('beforeend', stationBadges(m.station));
      const danger = mapTravelWarning(game, m);
      const band = trainingBand(game.world.zoneAt(m.x, m.y));
      line([district !== m.station?.name && district, m.station?.preview && 'Future stop', band && !m.boss && !danger && `Monsters Lv ${band.label}`, tileText(distance)].filter(Boolean).join(' · '));
      if (needs) line(needs, unavailable ? 'wm-result-warning' : 'wm-result-skill');
      if (blocked) line(blocked, 'wm-result-warning');
      if (danger) line(danger, 'wm-result-warning');
      b.append(icon, copy);
      b.addEventListener('click', () => choose(m));
      list.appendChild(b);
    }
    if (shown < rows.length) {
      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'wm-more';
      next.textContent = 'Show more';
      next.addEventListener('click', () => { next.remove(); more(); });
      list.appendChild(next);
    }
    status.textContent = rows.length ? `${shown} of ${rows.length} · Nearest usable first` : 'No matches. Try “oak”, “iron ore” or “Changi”.';
    if (start) list.children[start].focus();
  }
  input.addEventListener('input', () => {
    if (!input.value.trim()) { reset(); return; }
    find ||= createTerrainSearch(game, markers);
    rows = find(input.value);
    shown = 0;
    panel.hidden = false;
    list.replaceChildren();
    list.scrollTop = 0;
    more();
  });
  header.addEventListener('keydown', (e) => {
    if (panel.hidden || e.isComposing) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      reset();
      input.focus();
    } else if (e.target === input && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'ArrowDown') list.firstElementChild?.focus();
      else if (rows.length && !e.repeat) choose(rows[0].marker);
    }
  });
}

export function renderTerrainMap(parent, { game, filters, terrain, selected, local, onSelect, onTravel, onAddStop, makeFavourite, landmarkControls }) {
  const { world, player } = game;
  const width = world.width, height = world.mapHeight || world.height;
  const map = document.createElement('section');
  map.className = 'wm-terrain';
  map.innerHTML = `
    <div class="wm-map-stage">
      <div class="map-viewport wm-viewport" tabindex="0" role="region" aria-label="Playable terrain. Arrow keys pan, plus or minus zoom, Enter starts travel to the selected point.">
        <canvas class="worldmap-canvas" aria-hidden="true"></canvas>
        <span class="map-north" aria-hidden="true">N</span>
      </div>
    </div>
    <div class="wm-map-side">
      <div class="wm-info" tabindex="-1"></div>
      <label class="wm-find">Find a landmark <select></select></label>
      <details class="wm-filters"><summary>Landmark filters</summary><div class="wm-chips" role="group" aria-label="Map landmarks"></div></details>
      <details class="wm-filters"><summary>Gathering &amp; crafting</summary><div class="wm-chips"></div></details>
    </div>`;
  parent.appendChild(map);
  const stage = map.querySelector('.wm-viewport');
  stage.style.setProperty('--map-aspect', width / height);
  // Read at the first painting, once the page is laid out anyway: read here,
  // half built, it restyled the whole window an extra time.
  let labelExtra;
  const readLabelExtra = () => typeof getComputedStyle === 'function'
    ? parseFloat(getComputedStyle(stage).getPropertyValue('--terrain-label-extra')) || 0 : 0;
  const canvas = map.querySelector('canvas'), c = canvas.getContext('2d');
  const [primary, secondary] = map.querySelectorAll('.wm-filters .wm-chips');
  const choose = map.querySelector('select'), info = map.querySelector('.wm-info');
  const markers = terrainMarkers(game);
  const rail = markers.mrt.filter(m => m.station.codes).sort((a, b) => b.station.codes.length - a.station.codes.length);
  const priority = (z) => z.name === game.currentZoneName ? 2 : Number(OVERVIEW_ZONES.has(z.name));
  const zones = world.zones.filter(z => !z.mrt).sort((a, b) => priority(b) - priority(a))
    .map(z => ({ point: zonePoint(z), band: trainingBand(z), wilderness: z.wilderness }));
  const localAreas = [...(world.resourceZones || []), ...(world.groves || [])];
  let sel = selected, visible, choices, view, relief;
  const hits = [], labels = [];
  const paintedPath = [];
  let paintedX, paintedY, paintedGoal = '', paintedEvent = '';
  const goalKey = (point) => point ? `${point.x},${point.y}:${point.label}` : '';
  const eventKey = (point) => point ? `${point.eventId}:${goalKey(point)}` : '';

  function showSelection() {
    const previousStatus = info.querySelector('[data-map-route-status]');
    if (previousStatus) clearMapTravelPreview(previousStatus);
    info.replaceChildren();
    if (!sel) {
      info.textContent = 'Choose a landmark or tap the map to plan a route.';
      // "For my level" with nothing to show: say why the boss pins went.
      if (filters.has('bossfit') && filters.has('boss') && !markers.boss.some((m) => m.fit !== 'hard')) {
        info.textContent += ' No boss is a fair fight for you yet: the Boss Finder shows the first one and when.';
      }
      return;
    }
    const heading = document.createElement('strong');
    heading.textContent = sel.obj?.def?.name || sel.label || world.zoneAt(sel.x, sel.y)?.name || 'Selected location';
    info.appendChild(heading);
    if (sel.station?.codes) info.insertAdjacentHTML('beforeend', stationBadges(sel.station));
    if (sel.f === 'landmark') {
      const pin = document.createElement('p');
      pin.className = 'wm-personal-pin';
      pin.textContent = `⚑ My landmark · ${sel.x}, ${sel.y}`;
      info.appendChild(pin);
    }
    const detail = document.createElement('p');
    const dist = distanceTo(player, sel);
    const caution = mapTravelWarning(game, sel);
    const region = world.zoneAt(sel.x, sel.y), band = trainingBand(region);
    const district = districtAt(world, sel, region?.name);
    detail.textContent = [district !== heading.textContent && district !== sel.station?.name && district,
      sel.station?.preview && 'Future stop · Open in game', sel.station?.blurb,
      sel.f === 'training' && `Training for fight level ${game.fightLevel()}`,
      band && !sel.boss && (!caution || region.wilderness) && `Monsters Lv ${band.label}`,
      `${tileText(dist)} away`, sel.crossing && `Boards for ${sel.crossing.name}`].filter(Boolean).join(' · ');
    info.appendChild(detail);
    const yields = resourceOf(sel.obj)?.items || [];
    if (yields.length || sel.f === 'monument') {
      const description = document.createElement('p');
      description.textContent = sel.f === 'monument' ? sel.obj.def.examine : (sel.f === 'fishing' ? 'All species · ' : '') + yields.map((id) => ITEMS[id].name).join(' · ');
      info.appendChild(description);
      if (sel.obj?.def.offers) {
        const extra = document.createElement('p');
        extra.textContent = 'Possible offers · ' + sel.obj.def.offers.map(({ id, chance }) => `${ITEMS[id].name} (${dropPercent(chance)})`).join(' · ');
        info.appendChild(extra);
      }
    }
    const { needs, blocked, unavailable } = markerRequirements(game, sel, gatherAccess(game));
    if (needs) {
      const requirements = document.createElement('p');
      requirements.textContent = needs;
      if (unavailable) requirements.className = 'wm-warn';
      info.appendChild(requirements);
    }
    for (const text of [blocked, caution].filter(Boolean)) {
      const warning = document.createElement('p');
      warning.className = 'wm-warn';
      warning.textContent = text;
      info.appendChild(warning);
    }
    const actions = document.createElement('div');
    actions.className = 'wm-route-actions';
    const status = document.createElement('p');
    status.dataset.mapRouteStatus = '';
    status.className = 'wm-warn'; status.setAttribute('role', 'status'); status.hidden = true;
    let travelButton;
    const go = (ride = false) => {
      const target = sel;
      if (ride || target.obj || target.boss || target.eventId != null) {
        clearMapTravelPreview(status);
        showRouteRequest(status, () => onTravel(target, ride));
      }
      else showMapTravelPreview(status, game, { ...target, label: heading.textContent },
        (fare) => onTravel(target, false, fare), travelButton);
    };
    const button = (text, action, extra = '') => {
      const b = document.createElement('button'); b.type = 'button'; b.className = `wm-go ${extra}`;
      b.textContent = text; b.addEventListener('click', action); actions.appendChild(b);
      return b;
    };
    if (sel.station && !sel.station.access) button(`Ride MRT${caution ? ' anyway' : ''} (${MRT_FARE} coins)`,
      () => go(true), caution ? 'ride danger' : 'ride');
    if (sel.ferry) button(`Show ${sel.ferry.from.name}`, () => {
      select(ferryMarker(sel.ferry.from, sel.ferry.to), true);
      info.querySelector('button')?.focus({ preventScroll: true });
    });
    const temporary = sel.eventId != null;
    travelButton = button(sel.obj || sel.boss || temporary ? 'Go' : sel.crossing ? 'Go to landing' : 'Travel here', () => go(),
      sel.boss && sel.fit === 'hard' ? 'danger' : '');
    if (onAddStop && !temporary) {
      const at = sel;
      const b = button('Add stop', () => {
        const added = onAddStop({ x: at.x, y: at.y, label: at.label || heading.textContent });
        b.textContent = added ? 'Stop added' : 'Already queued or full';
        b.disabled = true;
        view?.refresh();
        relief?.refresh(false);
      });
    }
    if (makeFavourite && !temporary) actions.append(makeFavourite({ ...sel, label: sel.label || heading.textContent }));
    if (landmarkControls && sel.f === 'landmark') {
      button('Rename', () => landmarkControls.edit(sel), 'wm-pin-action');
      button('Remove landmark', () => landmarkControls.remove(sel), 'wm-pin-action');
    }
    info.append(actions, status);
    stageTravel = go;
  }

  let stageTravel;
  stage.addEventListener('keydown', (e) => {
    if (e.target !== stage || e.key !== 'Enter' || !sel || e.repeat) return;
    e.preventDefault();
    stageTravel?.();
  });

  function pick(marker) {
    sel = marker;
    onSelect(marker);
    const i = choices.findIndex((m) => m === marker || m.f === marker?.f && m.x === marker.x && m.y === marker.y
      && m.crossing?.name === marker.crossing?.name);
    choose.value = i < 0 ? '' : String(i);
    showSelection();
  }
  function select(marker, centre = false) {
    pick(marker);
    if (centre && marker) relief?.centre(marker);
    relief?.refresh(false);
    if (centre && marker) view.centre({ x: marker.x + 0.5, y: marker.y + 0.5 }, Math.max(2.25, view.target.zoom));
    else view.refresh();
  }

  function updateFilters() {
    const fair = (m) => m.f !== 'boss' || !filters.has('bossfit') || m.fit !== 'hard';
    // Give shops, bosses and ferry landings their usual space before fitting
    // the much denser network of colour-coded station marks around them.
    visible = FILTERS.flatMap((f) => filters.has(f.id) ? markers[f.id].filter(m => fair(m) && !m.station?.codes) : []);
    choices = [];
    choose.replaceChildren(new Option('Choose a landmark', ''));
    for (const [pins, name] of [[markers.landmark, 'My landmarks'], [markers.town, 'Neighbourhoods']]) {
      if (!pins.length) continue;
      const group = document.createElement('optgroup');
      group.label = name;
      for (const m of pins) {
        group.appendChild(new Option(m.label, String(choices.length)));
        choices.push(m);
      }
      choose.appendChild(group);
    }
    for (const f of FILTERS) {
      if (!filters.has(f.id) || !markers[f.id].length) continue;
      const group = document.createElement('optgroup');
      group.label = f.badge ? f.name : `Nearby · ${f.name}`;
      const listed = f.badge ? markers[f.id].filter(fair) : [...markers[f.id]].sort((a, b) => distanceTo(player, a) - distanceTo(player, b)).slice(0, 16);
      for (const m of [...listed].sort((a, b) => a.label.localeCompare(b.label))) {
        const label = m.station?.codes ? `${m.label} · ${m.station.codes.join(' ')}`
          : m.f === 'monument' ? `${m.label} · ${districtAt(world, m)}` : markerName(m);
        group.appendChild(new Option(label, String(choices.length)));
        choices.push(m);
      }
      choose.appendChild(group);
    }
  }

  for (const f of FILTERS) {
    const b = document.createElement('button');
    b.className = 'wm-chip';
    b.type = 'button';
    b.dataset.filter = f.id;
    b.setAttribute('aria-pressed', String(filters.has(f.id)));
    if (f.badge) {
      const icon = badgeSprite(f.badge, 8, 2);
      if (icon) {
        const image = document.createElement('img');
        image.src = chipIcon(icon); image.alt = ''; image.width = image.height = 20;
        b.appendChild(image);
      }
    } else {
      const dot = document.createElement('i');
      dot.style.background = f.colour; b.appendChild(dot);
    }
    b.append(f.name);
    b.addEventListener('click', () => {
      if (filters.has(f.id)) filters.delete(f.id); else filters.add(f.id);
      // "For my level" needs the boss pins on to show anything.
      if (f.only && filters.has(f.id) && !filters.has(f.only)) {
        filters.add(f.only);
        primary.querySelector(`[data-filter="${f.only}"]`)?.setAttribute('aria-pressed', 'true');
      }
      b.setAttribute('aria-pressed', String(filters.has(f.id)));
      updateFilters();
      relief?.refresh();
      select(sel?.f === f.id && !filters.has(sel.f) ? null : sel);
    });
    (f.badge ? primary : secondary).appendChild(b);
  }
  choose.addEventListener('change', () => { if (choose.value !== '') select(choices[Number(choose.value)], true); });
  updateFilters();
  // The whole page is built (the selection's card too) before the viewport
  // first measures and paints, already where it opens: at the selection, at
  // you for the local map, or the whole island. Building it, then selecting,
  // then centring laid the window out and painted the map three times.
  pick(sel);
  const opening = sel ? { x: sel.x + 0.5, y: sel.y + 0.5, zoom: 2.25 }
    : local ? { x: player.x + 0.5, y: player.y + 0.5, zoom: 2.25 } : null;

  view = new MapViewport(stage, width, height, {
    draw, still: () => motionOff(game, true), start: opening,
    focusLabel: 'My position', focus: () => ({ x: player.x + 0.5, y: player.y + 0.5 }),
    select: (p, f) => {
      if (!f) return;
      const x = Math.floor((p.x - f.left) / f.scale), y = Math.floor((p.y - f.top) / f.scale);
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      const title = labels.find((l) => p.x >= l.left && p.x <= l.right && p.y >= l.top && p.y <= l.bottom);
      if (title) { select(title.marker); return; }
      let best = null, reach = 15;
      for (const hit of hits) {
        const d = Math.hypot(hit.x - p.x, hit.y - p.y);
        if (d < reach) { best = hit.marker; reach = d; }
      }
      select(best || { x, y, label: districtAt(world, { x, y }) });
    },
  });
  relief = reliefMap(game, stage, {
    selected: () => sel, local, rail, filters, read: () => [
      ...markers.landmark, ...markers.town, ...visible, ...(filters.has('mrt') ? rail : []),
    ],
    choose: select, selectTile: ({ x, y }) => select({ x, y, label: districtAt(world, { x, y }) }),
    goal: () => game.travelDestination(), event: () => eventDestination(game),
    enter: () => { if (sel) stageTravel?.(); }, onFlat: () => view.refresh(),
  });
  if (relief) {
    const leave = view.destroy.bind(view), resume = view.resume.bind(view);
    view.destroy = () => { relief.destroy(); leave(); };
    view.resume = () => { resume(); relief.resume(); };
  }
  view.refreshRoute = () => {
    const event = eventDestination(game);
    if (sel?.eventId != null) {
      if (sel.eventId !== event?.eventId) select(null);
      else if (sel.x !== event.x || sel.y !== event.y) select(event);
    }
    if (relief?.active) { relief.travel(); return; }
    if (eventKey(event) !== paintedEvent) { view.refresh(); return; }
    const destination = game.travelDestination();
    const path = walkingRoute(player, destination);
    if (goalKey(destination) !== paintedGoal) { view.refresh(); return; }
    // Walking consumes the live path in place, so compare the last painted coordinates.
    if (!path) {
      if (paintedPath.length) view.refresh();
    } else if (paintedX !== (player.fx ?? player.x) || paintedY !== (player.fy ?? player.y)
      || paintedPath.length !== path.length * 2
      || path.some(({ x, y }, i) => x !== paintedPath[2 * i] || y !== paintedPath[2 * i + 1])) {
      view.refresh();
    }
  };
  view.showDestination = (point) => {
    relief?.centre(point);
    view.centre({ x: point.x + 0.5, y: point.y + 0.5 }, Math.max(2.25, view.target.zoom));
  };
  view.markers = markers;
  view.showMarker = view.showEvent = (point) => select(point, true);
  return view;

  function draw(f) {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    const pw = Math.round(f.width * dpr), ph = Math.round(f.height * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#76b4c4'; c.fillRect(0, 0, f.width, f.height);
    const ground = typeof terrain === 'function' ? terrain() : terrain;
    if (ground) {
      // The low-resolution underlay can include the sea below the country.
      // Crop it to the same tile extent as the worker's finished picture.
      const sourceH = Math.min(ground.height, ground.width * height / width);
      c.drawImage(ground, 0, 0, ground.width, sourceH, f.left, f.top, width * f.scale, height * f.scale);
    }
    c.fillStyle = '#fff2d41f'; c.fillRect(0, 0, f.width, f.height);
    const X = (x) => f.left + (x + 0.5) * f.scale, Y = (y) => f.top + (y + 0.5) * f.scale;
    const inside = (x, y, pad = 0) => x >= pad && y >= pad && x < f.width - pad && y < f.height - pad;

    if (filters.has('ferry')) {
      c.save();
      c.setLineDash([4, 4]); c.lineWidth = 1.5; c.strokeStyle = '#fff6d8dc'; c.beginPath();
      for (const { from, to } of world.ferryLinks || []) { c.moveTo(X(from.x), Y(from.y)); c.lineTo(X(to.x), Y(to.y)); }
      c.stroke(); c.restore();
    }

    const tidal = world.tidalRoute;
    if (tidal) {
      c.save(); c.setLineDash(tidal.open ? [] : [3, 3]); c.lineWidth = 3;
      c.strokeStyle = tidal.open ? '#e9d398' : '#385b74';
      c.beginPath(); c.moveTo(X(tidal.start.x), Y(tidal.start.y)); c.lineTo(X(tidal.end.x), Y(tidal.end.y)); c.stroke();
      c.restore();
    }
    const destination = game.travelDestination();
    const path = walkingRoute(player, destination);
    paintedX = path ? player.fx ?? player.x : player.x;
    paintedY = path ? player.fy ?? player.y : player.y;
    paintedPath.length = 0;
    if (path) {
      for (const { x, y } of path) paintedPath.push(x, y);
      drawWalkingRoute(c, player, X, Y, 3, destination);
    }

    hits.length = labels.length = 0;
    const used = [{ left: 4, top: 4, right: 34, bottom: 42 }];
    const blocked = new Set();
    const px = X(paintedX), py = Y(paintedY);
    // Keep the player and the selection above the surrounding landmark pins.
    if (inside(px, py)) used.push({ left: px - 9, top: py - 9, right: px + 9, bottom: py + 9 });
    // A flag rises from the exact tile so it stays visible behind the
    // player's dot. Give both the tile and the flag a touch target.
    for (const marker of markers.landmark) {
      const x = X(marker.x), y = Y(marker.y);
      if (!inside(x, y)) continue;
      const dx = x + 16 < f.width ? 1 : -1, dy = y < 24 ? 1 : -1;
      used.push({ left: x - (dx < 0 ? 16 : 3), right: x + (dx > 0 ? 16 : 3),
        top: y - (dy < 0 ? 23 : 3), bottom: y + (dy > 0 ? 23 : 3) });
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 21 * dy);
      c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.moveTo(x, y + 21 * dy); c.lineTo(x + 14 * dx, y + 16 * dy); c.lineTo(x, y + 11 * dy); c.closePath();
      c.fillStyle = '#a9f3ba'; c.fill(); c.lineWidth = 2; c.stroke();
      hits.push({ x, y, marker }, { x: x + 6 * dx, y: y + 16 * dy, marker });
    }
    function label(marker, colour, paper, baseSize, gap, band = null) {
      const x = X(marker.x), y = Y(marker.y);
      if (!inside(x, y)) return;
      const size = baseSize + (labelExtra ??= readLabelExtra());
      const font = `850 ${size}px Nunito, "Trebuchet MS", sans-serif`;
      c.font = font;
      const levels = band && `Lv ${band.label}`;
      const measured = Math.ceil(Math.max(c.measureText(marker.label).width, levels ? c.measureText(levels).width : 0)) + 10;
      const w = marker.f === 'landmark' ? Math.min(measured, f.width - 8) : measured;
      const line = levels ? size + 2 : 0;
      const h = size + 6 + line, p = placeMapLabel(used, f, x, y, w, h, gap);
      if (p) labels.push({ ...p, marker, font, colour, paper, levels, line });
    }
    paintedGoal = goalKey(destination);
    const event = eventDestination(game);
    paintedEvent = eventKey(event);
    if (event && inside(X(event.x), Y(event.y))) {
      const x = X(event.x), y = Y(event.y);
      used.push({ left: x - 10, top: y - 11, right: x + 10, bottom: y + 10 });
      label(event, INK, '#ffd690', 12, 13);
    }
    if (destination && inside(X(destination.x), Y(destination.y))) {
      const x = X(destination.x), y = Y(destination.y);
      used.push({ left: x - 9, top: y - 10, right: x + 9, bottom: y + 7 });
      if (destination.x !== event?.x || destination.y !== event?.y) label({ ...destination, label: `Destination · ${destination.label}` }, INK, '#ffdb88', 12, 13);
    }
    if (sel?.label && sel.eventId == null && (sel.x !== destination?.x || sel.y !== destination?.y)) {
      const region = world.zoneAt(sel.x, sel.y);
      const band = sel.f === 'town' || sel.label === region?.name ? trainingBand(region) : null;
      label(sel, '#fff6df', '#244943', 12, sel.f === 'landmark' ? 26 : 14, band);
    }
    for (const pin of markers.landmark) {
      if (sel?.f === 'landmark' && pin.x === sel.x && pin.y === sel.y) continue;
      if (destination?.x === pin.x && destination.y === pin.y) continue;
      label(pin, INK, '#c2f6d8', 12, 26);
    }
    // "For my level": the few fair boss pins outrank the region names, which
    // would otherwise hide a lair standing under its region's label.
    const reserved = new Set();
    if (filters.has('bossfit')) {
      for (const m of visible) {
        const x = X(m.x), y = Y(m.y);
        if (m.f !== 'boss' || !inside(x, y, 5)) continue;
        reserved.add(m);
        used.push({ left: x - 9, top: y - 9, right: x + 9, bottom: y + 9 });
      }
    }
    const labelBudget = f.zoom < 1.35 ? Math.max(6, Math.floor(f.width * f.height / 11500)) : Infinity;
    if (f.zoom >= 1.35) for (const town of markers.town) {
      if ((sel?.x === town.x && sel.y === town.y) || (destination?.x === town.x && destination.y === town.y)) continue;
      label(town, '#173e3a', '#e4f3e9', 12, 9, trainingBand(world.zoneAt(town.x, town.y)));
    }
    for (const { point, wilderness, band } of zones) {
      if (labels.length >= labelBudget) break;
      if (point.label === sel?.label && labels.some(l => l.marker === sel)) continue;
      label(point, wilderness ? '#702d33' : '#173e3a', '#fff5d9f5', 12, 9, band);
    }
    if (f.zoom >= 1.6) {
      for (const a of localAreas) label(zonePoint(a), '#204b3d', '#eef3dbe8', 11, 7);
    }

    for (const m of visible) {
      const x = X(m.x), y = Y(m.y), style = markerStyle[m.f];
      if (!inside(x, y, 5)) continue;
      const pad = style.badge ? 8 : 3;
      if (!reserved.has(m) && used.some((p) => x + pad > p.left && x - pad < p.right && y + pad > p.top && y - pad < p.bottom)) continue;
      if (style.badge) {
        const gap = f.zoom < 1.35 && m.f === 'boss' ? 22 : 16;
        if (hits.some((hit) => Math.hypot(hit.x - x, hit.y - y) < gap)) continue;
        const b = badgeSprite(style.badge, 7.5, dpr), size = b.width / dpr;
        c.globalAlpha = m.dead ? 0.4 : 1;   // a dead boss's lair, greyed until it is back
        if (m.fit === 'good' || m.fit === 'tough') {   // a fight for your level: ringed green, or amber when tough
          c.beginPath(); c.arc(x, y, size / 2 + 2, 0, Math.PI * 2);
          c.lineWidth = 3; c.strokeStyle = m.fit === 'good' ? '#3f9a5a' : '#e0a030'; c.stroke();
        }
        c.drawImage(b, x - size / 2, y - size / 2, size, size);
        c.globalAlpha = 1;
        blocked.add(Math.floor(x / 8) + (Math.floor(y / 8) << 12));
      } else {
        const key = Math.floor(x / 8) + (Math.floor(y / 8) << 12);
        if (blocked.has(key)) continue;
        blocked.add(key);
        c.globalAlpha = m.locked ? 0.46 : 0.95;
        c.fillStyle = INK; c.fillRect(x - 2.5, y - 2.5, 5, 5);
        c.fillStyle = style.colour; c.fillRect(x - 1.5, y - 1.5, 3, 3);
        c.globalAlpha = 1;
      }
      hits.push({ x, y, marker: m });
    }

    if (filters.has('mrt')) {
      const names = [];
      // Names are added last, so reserve the already painted service icons.
      if (f.zoom >= 2) for (const { x, y, marker } of hits) {
        if (markerStyle[marker.f]?.badge) used.push({ left: x - 8, top: y - 8, right: x + 8, bottom: y + 8 });
      }
      for (const m of rail) {
        const codes = m.station.codes, x = X(m.x), y = Y(m.y);
        if (!inside(x, y, 7) || (f.zoom < 1.35 && codes.length === 1)) continue;
        if (used.some(p => x + 6 > p.left && x - 6 < p.right && y + 6 > p.top && y - 6 < p.bottom)) continue;
        if (hits.some(hit => Math.hypot(hit.x - x, hit.y - y) < (f.zoom < 1.35 ? 24 : 16))) continue;
        // Split an interchange ring into its lines, leaving the middle clear.
        c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2);
        c.fillStyle = '#fffaf0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
        const arc = Math.PI * 2 / codes.length;
        codes.forEach((code, i) => {
          c.beginPath(); c.arc(x, y, 4, i * arc, (i + 1) * arc);
          c.strokeStyle = lineOf(code)?.colour || INK; c.lineWidth = 3; c.stroke();
        });
        hits.push({ x, y, marker: m });
        used.push({ left: x - 6, top: y - 6, right: x + 6, bottom: y + 6 });
        if (f.zoom >= 2 && sel?.station !== m.station) names.push(m);
      }
      for (const m of names) label(m, INK, '#fffaf0ef', 11, 10);
    }

    for (const [i, stop] of (game.tripStops || []).entries()) {
      const x = X(stop.x), y = Y(stop.y);
      if (!inside(x, y, 9)) continue;
      c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2);
      c.fillStyle = stop.done ? '#3c6a58' : '#e9bd76'; c.fill();
      c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
      c.fillStyle = stop.done ? '#fff7e6' : INK;
      c.font = '900 12px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(stop.done ? '✓' : String(i + 1), x, y);
    }

    if (sel && inside(X(sel.x), Y(sel.y))) {
      const x = X(sel.x), y = Y(sel.y);
      c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.arc(x, y, 11, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 2; c.strokeStyle = '#ffe09a'; c.stroke();
    }
    if (inside(px, py)) {
      c.beginPath(); c.arc(px, py, 6, 0, Math.PI * 2);
      c.fillStyle = '#245f57'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fffaf0'; c.stroke();
    }
    if (destination && inside(X(destination.x), Y(destination.y))) drawTravelDestination(c, X(destination.x), Y(destination.y));
    if (event && inside(X(event.x), Y(event.y))) {
      const x = X(event.x), y = Y(event.y);
      c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x + 8, y); c.lineTo(x, y + 10); c.lineTo(x - 8, y); c.closePath();
      c.fillStyle = '#ffbd64'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
      c.fillStyle = INK; c.fillRect(x - 1, y - 5, 2, 6); c.fillRect(x - 1, y + 3, 2, 2);
      hits.unshift({ x, y, marker: event });
    }
    c.textBaseline = 'middle'; c.textAlign = 'center';
    for (const l of labels) {
      const w = l.right - l.left, h = l.bottom - l.top;
      c.fillStyle = l.paper;
      c.beginPath();
      if (c.roundRect) c.roundRect(l.left, l.top, w, h, 5); else c.rect(l.left, l.top, w, h);
      c.fill();
      c.font = l.font; c.fillStyle = l.colour;
      const y = l.top + (h - l.line) / 2 + 0.5;
      c.fillText(l.marker.label, l.left + w / 2, y, w - 10);
      if (l.levels) c.fillText(l.levels, l.left + w / 2, y + l.line, w - 10);
    }
  }
}
