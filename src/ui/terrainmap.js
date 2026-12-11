import { MRT_FARE } from '../data/transport.js';
import { zoneLevel } from '../data/world.js';
import { SKILLS } from '../data/skills.js';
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
  { id: 'shop', name: 'Shops', badge: 'shop' },
  { id: 'boss', name: 'Bosses', badge: 'boss' },
  // Not a layer of its own: with it on, the boss pins too strong for you are hidden.
  { id: 'bossfit', name: 'For my level', badge: 'boss', only: 'boss' },
  { id: 'tree', name: 'Trees', colour: '#95cd72', types: ['tree'] },
  { id: 'rock', name: 'Rocks', colour: '#c6ccd2', types: ['rock'] },
  { id: 'fishing', name: 'Fishing', colour: '#79caec', types: ['fishing'] },
  { id: 'forage', name: 'Foraging', colour: '#8aba91', types: ['forage'] },
  { id: 'dig', name: 'Excavation', colour: '#c3976b', types: ['dig'] },
  { id: 'hunt', name: 'Traps', colour: '#dcac79', types: ['hunt'] },
  { id: 'farm', name: 'Farms', colour: '#c5db80', types: ['farm'] },
  { id: 'station', name: 'Workshops', colour: '#eab77a', types: ['furnace', 'anvil', 'range', 'craft', 'fletch', 'herblore', 'restore', 'saw', 'kiln', 'build', 'homebench', 'islandworkshop'] },
];
const filterByType = new Map(FILTERS.flatMap((f) => (f.types || []).map((type) => [type, f.id])));
const markerStyle = Object.fromEntries(FILTERS.map((f) => [f.id, f]));
const skillNames = Object.fromEntries(SKILLS.map((s) => [s.id, s.name]));
const INK = '#22304a';
const OVERVIEW_ZONES = new Set(['Kampong Glam', 'Bukit Timah', 'MacRitchie Reservoir', 'Marina Bay',
  'Chinatown', 'Jurong East', 'Changi Coast', 'Sentosa Beach', 'Pulau Ubin', 'Sungei Buloh Wetlands']);

const ferryMarker = (point, crossing) => ({ f: 'ferry', x: point.x, y: point.y, label: point.name, crossing });
const tooHigh = (rec, you) => rec > 0 && rec > you * 1.25 + 5;

/** The same destination warning applies in the atlas and the terrain view. */
export function mapTravelWarning(game, { x, y }) {
  const region = game.world.zoneAt(x, y);
  if (region?.wilderness) return 'Wilderness';
  const rec = zoneLevel(region);
  return tooHigh(rec, game.fightLevel()) ? `Monsters ${rec}+ · you: combat ${game.skills.combatLevel()}` : '';
}

function terrainMarkers(game) {
  const buckets = Object.fromEntries(FILTERS.map((f) => [f.id, []]));
  for (const station of game.world.stations) {
    buckets.mrt.push({ f: 'mrt', x: station.x, y: station.y, station, label: `${station.name} MRT` });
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
    const d = obj.def, f = filterByType.get(d.type);
    if (!f || obj.worldEvent) continue;
    const rated = d.skill && d.level;
    buckets[f].push({ f, x: obj.x, y: obj.y, obj, locked: rated && game.skills.level(d.skill) < d.level,
      label: rated ? `${d.name} (${skillNames[d.skill] || d.skill} ${d.level})` : d.name });
  }
  return buckets;
}

export function renderTerrainMap(parent, { game, filters, terrain, selected, local, onSelect, onTravel, onAddStop, makeFavourite }) {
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
      <div class="wm-info"></div>
      <label class="wm-find">Find a landmark <select></select></label>
      <details class="wm-filters"><summary>Landmark filters</summary><div class="wm-chips" role="group" aria-label="Map landmarks"></div></details>
      <details class="wm-filters"><summary>Gathering &amp; crafting</summary><div class="wm-chips"></div></details>
    </div>`;
  parent.appendChild(map);
  const stage = map.querySelector('.wm-viewport');
  stage.style.setProperty('--map-aspect', width / height);
  const labelExtra = typeof getComputedStyle === 'function'
    ? parseFloat(getComputedStyle(stage).getPropertyValue('--terrain-label-extra')) || 0 : 0;
  const canvas = map.querySelector('canvas'), c = canvas.getContext('2d');
  const [primary, secondary] = map.querySelectorAll('.wm-filters .wm-chips');
  const choose = map.querySelector('select'), info = map.querySelector('.wm-info');
  const markers = terrainMarkers(game);
  const priority = (z) => z.name === game.currentZoneName ? 2 : Number(OVERVIEW_ZONES.has(z.name));
  const zones = [...world.zones].sort((a, b) => priority(b) - priority(a));
  const localAreas = [...(world.resourceZones || []), ...(world.groves || [])];
  let sel = selected, visible, choices, view;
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
    heading.textContent = sel.label || world.zoneAt(sel.x, sel.y)?.name || 'Selected location';
    info.appendChild(heading);
    const detail = document.createElement('p');
    const dist = Math.round(Math.max(Math.abs(sel.x - player.x), Math.abs(sel.y - player.y)));
    const caution = mapTravelWarning(game, sel);
    const eventRegion = sel.eventId != null && world.zoneAt(sel.x, sel.y)?.name;
    detail.textContent = [eventRegion, `${dist} tiles away`, sel.crossing && `Boards for ${sel.crossing.name}`].filter(Boolean).join(' · ');
    info.appendChild(detail);
    if (caution) {
      const warning = document.createElement('p');
      warning.className = 'wm-warn';
      warning.textContent = caution;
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
      button('Add stop', () => {
        const added = onAddStop({ x: at.x, y: at.y, label: heading.textContent });
        const b = actions.lastElementChild;
        b.textContent = added ? 'Stop added' : 'Already queued or full';
        b.disabled = true;
        view?.refresh();
      });
    }
    if (makeFavourite && !temporary) actions.append(makeFavourite({ ...sel, label: heading.textContent }));
    info.append(actions, status);
    stageTravel = go;
  }

  let stageTravel;
  stage.addEventListener('keydown', (e) => {
    if (e.target !== stage || e.key !== 'Enter' || !sel || e.repeat) return;
    e.preventDefault();
    stageTravel?.();
  });

  function select(marker, centre = false) {
    sel = marker;
    onSelect(marker);
    const i = choices.findIndex((m) => m === marker || m.f === marker?.f && m.x === marker.x && m.y === marker.y
      && m.crossing?.name === marker.crossing?.name);
    choose.value = i < 0 ? '' : String(i);
    showSelection();
    if (centre) view.centre({ x: marker.x + 0.5, y: marker.y + 0.5 }, Math.max(2.25, view.target.zoom));
    else view.refresh();
  }

  function updateFilters() {
    const fair = (m) => m.f !== 'boss' || !filters.has('bossfit') || m.fit !== 'hard';
    visible = FILTERS.flatMap((f) => filters.has(f.id) ? markers[f.id].filter(fair) : []);
    choices = [];
    choose.replaceChildren(new Option('Choose a landmark', ''));
    for (const f of FILTERS) {
      if (!filters.has(f.id) || !markers[f.id].length) continue;
      const group = document.createElement('optgroup');
      group.label = f.badge ? f.name : `Nearby · ${f.name}`;
      const distance = (m) => Math.max(Math.abs(player.x - m.x), Math.abs(player.y - m.y));
      const listed = f.badge ? markers[f.id].filter(fair) : [...markers[f.id]].sort((a, b) => distance(a) - distance(b)).slice(0, 16);
      for (const m of [...listed].sort((a, b) => a.label.localeCompare(b.label))) {
        const label = m.crossing ? `${m.label} → ${m.crossing.name}` : m.label;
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
        image.src = icon.toDataURL(); image.alt = ''; image.width = image.height = 20;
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
      select(sel?.f && !filters.has(sel.f) ? null : sel);
    });
    (f.badge ? primary : secondary).appendChild(b);
  }
  choose.addEventListener('change', () => { if (choose.value !== '') select(choices[Number(choose.value)], true); });
  updateFilters();

  view = new MapViewport(stage, width, height, {
    draw, still: () => motionOff(game, true),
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
      select(best || { x, y, label: world.zoneAt(x, y)?.name || 'Open ground' });
    },
  });
  view.refreshRoute = () => {
    const event = eventDestination(game);
    if (sel?.eventId != null) {
      if (sel.eventId !== event?.eventId) select(null);
      else if (sel.x !== event.x || sel.y !== event.y) select(event);
    }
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
  select(sel);
  if (sel) view.centre({ x: sel.x + 0.5, y: sel.y + 0.5 }, 2.25, false);
  else if (local) view.centre({ x: player.x + 0.5, y: player.y + 0.5 }, 2.25, false);
  view.showDestination = (point) => view.centre({ x: point.x + 0.5, y: point.y + 0.5 }, Math.max(2.25, view.target.zoom));
  view.showEvent = (point) => select(point, true);
  return view;

  function draw(f) {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    const pw = Math.round(f.width * dpr), ph = Math.round(f.height * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#76b4c4'; c.fillRect(0, 0, f.width, f.height);
    c.drawImage(terrain, f.left, f.top, width * f.scale, height * f.scale);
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
    function label(marker, colour, paper, baseSize, gap) {
      const x = X(marker.x), y = Y(marker.y);
      if (!inside(x, y)) return;
      const size = baseSize + labelExtra;
      const font = `850 ${size}px Nunito, "Trebuchet MS", sans-serif`;
      c.font = font;
      const w = Math.ceil(c.measureText(marker.label).width) + 10;
      const h = size + 6, p = placeMapLabel(used, f, x, y, w, h, gap);
      if (p) labels.push({ ...p, marker, font, colour, paper });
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
    if (sel?.label && sel.eventId == null && (sel.x !== destination?.x || sel.y !== destination?.y)) label(sel, '#fff6df', '#244943', 12, 14);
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
    for (const z of zones) {
      if (labels.length >= labelBudget) break;
      label({ x: Math.floor((z.x0 + z.x1) / 2), y: Math.floor((z.y0 + z.y1) / 2), label: z.name },
        z.wilderness ? '#702d33' : '#173e3a', '#fff5d9f5', 12, 9);
    }
    if (f.zoom >= 1.6) {
      for (const a of localAreas) label({ x: a.cx, y: a.cy, label: a.name }, '#204b3d', '#eef3dbe8', 11, 7);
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
      c.fillText(l.marker.label, l.left + w / 2, l.top + h / 2 + 0.5);
    }
  }
}
