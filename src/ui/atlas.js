import { GEOGRAPHIC_PLACES, GEOGRAPHIC_PLACE_BY_ID } from '../data/geography.js';
import { districtArtwork } from '../data/districtVisuals.js';
import { trainingBand } from '../data/trainingBands.js';
import { MRT_FARE, MRT_LINES, MRT_STATION_SIGNS, STATION_BY_ID } from '../data/transport.js';
import { MRT_ROUTES, MRT_CIRCLE_LINK } from '../data/mrtNetwork.js';
import { MRT_BRANCHES, mrtBadgesHTML } from './mrtDirectory.js';
import { MapViewport, placeMapLabel } from './mapviewport.js';
import { clearMapTravelPreview, showMapTravelPreview, showRouteRequest } from './destinationui.js';

export const ATLAS_PLACES = GEOGRAPHIC_PLACES.filter((place) => place.kind !== 'fictional');
const fantasyPlaces = GEOGRAPHIC_PLACES.filter((place) => place.kind === 'fictional');
const accessOf = (place) => place.access || (place.stationId ? 'mrt' : 'walk');
const ATLAS_WIDTH = 1200, ATLAS_HEIGHT = 800;
const labelledFirst = new Set(['kampong_glam', 'marina_bay', 'chinatown', 'macritchie', 'sungei_buloh', 'pulau_ubin', 'sentosa', 'changi']);

// Approximate atlas pins at Tiong Bahru Market, Joo Chiat Road and Toa Payoh
// Central. The actual arrival tiles are picked separately for each layout.
const townPins = {
  tiong_bahru: { lon: 103.8321, lat: 1.2847, side: 'left', workshops: 'Cooking range and kopi counter' },
  joo_chiat: { lon: 103.9027, lat: 1.3111, side: 'right', workshops: 'Pottery wheel and kueh steamer' },
  toa_payoh: { lon: 103.8480, lat: 1.3331, side: 'top', workshops: 'Paper press and tea counter' },
};

// Each small island gets its own view, since they share one district in the game.
const INSET_OVERRIDES = {
  gardens: { art: 'assets/world/obj-flower_dome.webp', caption: 'Flower Dome' },
  macritchie: { art: 'assets/places/macritchie.webp', caption: 'Reservoir canopy', scene: true },
  sungei_buloh: { art: 'assets/postcards/island-wetlands.webp', caption: 'Wetland boardwalk', scene: true },
  transit_road: { art: 'assets/places/transit-road.webp', caption: 'Transit Road at dusk', scene: true },
  pulau_ubin: { art: 'assets/postcards/island-ubin.webp', caption: 'Pulau Ubin landing', scene: true },
  southern_islands: { art: 'assets/places/st-johns-island.webp', caption: 'St John’s Island jetty', scene: true },
  lazarus_island: { art: 'assets/places/lazarus-island.webp', caption: 'Lazarus Island beach', scene: true },
  kusu_island: { art: 'assets/world/obj-kusu_turtle_temple.webp', caption: 'Kusu Island turtle temple' },
  sisters_islands: { art: 'assets/places/sisters-islands.webp', caption: 'Reef shallows at Sisters’ Islands', scene: true },
  pulau_semakau: { art: 'assets/places/pulau-semakau.webp', caption: 'Pulau Semakau seawall', scene: true },
};

export const ATLAS_INSETS = {
  tiong_bahru: { art: 'assets/world/obj-tb_flats.webp', caption: 'Tiong Bahru’s curved flats' },
  joo_chiat: { art: 'assets/world/obj-jc_terrace.webp', caption: 'Joo Chiat’s colourful terraces' },
  toa_payoh: { art: 'assets/world/obj-tp_dragon.webp', caption: 'Toa Payoh’s dragon playground' },
  ...Object.fromEntries(GEOGRAPHIC_PLACES.flatMap(({ id, zone }) => {
    const own = INSET_OVERRIDES[id];
    if (own) return [[id, own]];
    const district = districtArtwork(zone);
    return district ? [[id, { art: district.scenery || district.src, caption: district.landmark, scene: !!district.scenery }]] : [];
  })),
};

// Matches the north-up, 1200 × 800 atlas image in assets/maps.
export function atlasPoint({ lon, lat }) {
  return { left: 100 * (lon - 103.57) / 0.56, top: 150 * (1.492 - lat) / 0.56 };
}

// An MRT entrance and the local heritage walk can share a name and still have
// different arrivals. In particular, keep Tiong Bahru Market and Toa Payoh's
// dragon playground available alongside their stations.
export function atlasRailPlaces(world) {
  return (world?.stations || []).filter(s => s.codes?.length && Number.isFinite(s.lon) && Number.isFinite(s.lat))
    .map(s => ({ id: 'mrt-' + s.id, stationId: s.id, label: s.name, lon: s.lon, lat: s.lat, rail: s }));
}

// The lines join real coordinates on the atlas. Travel still resolves the
// selected station's playable tile, including when it is an interchange.
function drawRailLines(svg, lines, pins) {
  svg.replaceChildren();
  for (const line of lines) {
    const routes = MRT_BRANCHES[line].map(key => MRT_ROUTES[key]);
    if (line === 'CC') routes.push(MRT_CIRCLE_LINK);
    const d = routes.map(ids => {
      const points = ids.map(id => pins.get('mrt-' + id)).filter(Boolean);
      return points.length > 1 ? 'M' + points.map(p => p.x + ',' + p.y).join(' L') : '';
    }).join(' ');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', d);
    path.setAttribute('stroke', MRT_LINES[MRT_BRANCHES[line][0]].colour);
    svg.appendChild(path);
  }
}

export function atlasDestination(place, world) {
  if (townPins[place.id]) {
    const town = world?.heritageTowns?.find((t) => t.id === place.id);
    return town ? { x: town.x, y: town.y, label: town.name, f: 'town' } : null;
  }
  const access = accessOf(place);
  const station = world ? world.station(place.stationId) : STATION_BY_ID[place.stationId];
  const landing = place.landing && (world ? world.authoredTile(place.landing) : place.landing);
  const zone = world?.zones.find((z) => z.name === place.zone);
  // An inbound ferry link identifies both the destination pier and where to board.
  const ferry = access === 'ferry' && world?.ferryLinks?.find((link) => link.to.placeId === place.id);
  const tile = ferry?.to || landing || station || (zone && {
    x: Math.floor((zone.x0 + zone.x1) / 2), y: Math.floor((zone.y0 + zone.y1) / 2),
  });
  if (!tile) return null;
  const destination = { x: tile.x, y: tile.y, label: place.label };
  if (ferry) destination.ferry = ferry;
  if (access === 'mrt' && station) {
    destination.label = station.name + (station.localLink ? ' link' : ' MRT');
    destination.station = station;
  }
  return destination;
}

// Work in screen pixels so a cluster naturally breaks up on zoom. Anchors
// arrive in priority order, with the selection first. Avoid transitive
// grouping that could turn a whole rail line into one oversized menu.
export function groupAtlasPins(order, frame, spacing) {
  const points = [];
  for (const point of order) {
    const sx = frame.left + point.x * frame.scale, sy = frame.top + point.y * frame.scale;
    if (sx < 8 || sy < 8 || sx > frame.width - 8 || sy > frame.height - 8) continue;
    let closest, distance = spacing * spacing;
    for (const anchor of points) {
      const d = (anchor.sx - sx) ** 2 + (anchor.sy - sy) ** 2;
      if (d < distance) { closest = anchor; distance = d; }
    }
    if (closest) closest.members.push(point.p);
    else points.push({ ...point, sx, sy, members: [point.p] });
  }
  return points;
}

export function renderSingaporeAtlas(parent, currentZone, { game, onTerrain, onTravel, onSelect, travelWarning, resolveDestination, still, makeFavourite }) {
  const atlas = document.createElement('div');
  atlas.className = 'atlas';
  atlas.innerHTML = `
    <div class="atlas-stage">
      <div class="atlas-chart">
      <div class="atlas-map map-viewport" tabindex="0" role="region" aria-label="Geographic map of Singapore. Use arrow keys to pan, plus or minus to zoom.">
        <div class="atlas-paint">
          <img src="assets/maps/singapore-atlas.webp" alt="" width="1200" height="800" draggable="false" />
          <img class="atlas-relief" src="assets/maps/singapore-atlas-relief.webp" alt="" width="1200" height="800" draggable="false" />
          <svg class="atlas-rail" width="1200" height="800" aria-hidden="true"></svg>
          <span class="atlas-strait" aria-hidden="true">Singapore Strait</span>
        </div>
        <span class="map-north" aria-hidden="true">N</span>
      </div>
      <section class="atlas-nearby" aria-label="Nearby destinations" hidden>
        <header><b>Choose a destination</b><button type="button" aria-label="Close nearby destinations">×</button></header>
        <div class="atlas-choices"></div>
      </section>
      </div>
      <label class="atlas-layer" hidden>MRT lines <select aria-label="Show MRT lines on the atlas"></select></label>
      <p class="atlas-rail-hint" hidden>Zoom in for more stops or pick one under Destination.</p>
    </div>
    <div class="atlas-destination">
      <label>Destination
        <span class="atlas-choice">
          <span aria-hidden="true"><strong></strong><small></small></span>
          <select aria-label="Destination"></select>
        </span>
      </label>
      <div class="atlas-codes" hidden></div>
      <div class="wm-route-actions">
        <button class="wm-go atlas-go" type="button">Travel here</button>
        <button class="wm-go ride atlas-ride" type="button" hidden></button>
        <button class="wm-go atlas-terrain" type="button">Show on terrain</button>
        <span class="atlas-favourite"></span>
      </div>
      <p class="wm-warn atlas-warning" hidden></p>
      <p class="wm-warn atlas-status" role="status" hidden></p>
      <p class="atlas-access" aria-live="polite"></p>
      <figure class="atlas-inset" hidden>
        <img alt="" width="144" height="72" decoding="async" />
        <figcaption></figcaption>
      </figure>
    </div>
    <p class="atlas-credit">Coastline adapted from URA’s
      <a href="https://data.gov.sg/datasets/d_4765db0e87b9c86336792efe8a1f7a66/view" target="_blank" rel="noopener">Master Plan 2019 Planning Area Boundary (No Sea)</a>,
      accessed 28 November 2026. MRT coordinates adapted from URA and LTA via
      <a href="https://github.com/elliotwutingfeng/singapore_train_station_coordinates" target="_blank" rel="noopener">Wu Tingfeng</a> under the
      <a href="https://data.gov.sg/open-data-licence" target="_blank" rel="noopener">Singapore Open Data Licence</a>.
    </p>`;
  const map = atlas.querySelector('.atlas-map');
  const paint = atlas.querySelector('.atlas-paint');
  const select = atlas.querySelector('.atlas-destination select');
  const name = atlas.querySelector('.atlas-choice strong'), level = atlas.querySelector('.atlas-choice small');
  const nearby = atlas.querySelector('.atlas-nearby'), choices = nearby.querySelector('.atlas-choices');
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)');
  const codes = atlas.querySelector('.atlas-codes');
  const layer = atlas.querySelector('.atlas-layer select');
  const hint = atlas.querySelector('.atlas-rail-hint');
  const railMap = atlas.querySelector('.atlas-rail');
  const access = atlas.querySelector('.atlas-access');
  const go = atlas.querySelector('.atlas-go'), ride = atlas.querySelector('.atlas-ride');
  const showTerrain = atlas.querySelector('.atlas-terrain');
  const favourite = atlas.querySelector('.atlas-favourite');
  const warning = atlas.querySelector('.atlas-warning'), status = atlas.querySelector('.atlas-status');
  const inset = atlas.querySelector('.atlas-inset');
  const insetArt = inset.querySelector('img');
  const insetCaption = inset.querySelector('figcaption');
  const pins = new Map();
  const towns = (game?.world?.heritageTowns || []).filter((t) => townPins[t.id])
    .map(({ id, name, x, y }) => ({ id, label: name, zone: game.world.zoneAt(x, y)?.name, ...townPins[id] }));
  const bands = new Map(game?.world?.zones?.map(z => [z.name, trainingBand(z)]));
  const rail = atlasRailPlaces(game?.world);
  const byStation = new Map(rail.map(p => [p.stationId, p]));
  const placeLabel = p => p.rail ? p.label
    : bands.get(p.zone) ? `${p.label} · Lv ${bands.get(p.zone).label}` : p.label;
  let landmark = towns.find((p) => p.label === currentZone)
    || GEOGRAPHIC_PLACES.find((p) => p.zone === currentZone || p.label === currentZone || STATION_BY_ID[p.stationId]?.name === currentZone) || ATLAS_PLACES[0];
  let place = rail.find(p => p.rail.x === game.player?.x && p.rail.y === game.player?.y)
    || (landmark.label !== currentZone && rail.find(p => p.label === currentZone)) || landmark;
  let destination, view, byImportance;
  const refreshFavourite = () => favourite.replaceChildren(...(destination && makeFavourite ? [makeFavourite(destination)] : []));
  let opener = null;
  function closeNearby(returnFocus = false) {
    if (!opener) return;
    nearby.hidden = true;
    opener.setAttribute('aria-expanded', 'false');
    if (returnFocus) opener.focus({ preventScroll: true });
    choices.replaceChildren();
    opener = null;
  }
  nearby.querySelector('button').addEventListener('click', () => closeNearby(true));
  nearby.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    closeNearby(true);
  });
  function pickPin(pin, p) {
    const members = pins.get(p.id)?.members;
    if (!members || members.length === 1) return choose(p);
    if (opener === pin) return closeNearby(true);
    closeNearby();
    opener = pin;
    opener.setAttribute('aria-expanded', 'true');
    for (const next of members) {
      const row = document.createElement('button');
      row.type = 'button';
      row.textContent = placeLabel(next);
      row.setAttribute('aria-pressed', String(next === place));
      row.addEventListener('click', () => {
        choose(next);
        pins.get(next.id)?.pin.focus({ preventScroll: true });
      });
      choices.append(row);
    }
    nearby.hidden = false;
    choices.scrollTop = 0;
    choices.firstElementChild.focus({ preventScroll: true });
  }
  function addPin(p) {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'atlas-pin';
    if (p.rail) {
      const lines = p.rail.codes.map(c => MRT_LINES[c.slice(0, 2)].colour);
      const colours = lines.map((c, i) => `${c} ${i / lines.length}turn ${(i + 1) / lines.length}turn`);
      pin.classList.add('atlas-stop');
      pin.style.setProperty('--route', lines.length === 1 ? lines[0] : `conic-gradient(${colours.join(',')})`);
      pin.classList.toggle('atlas-interchange', lines.length > 1);
    }
    pin.dataset.place = p.id;
    pin.setAttribute('aria-label', placeLabel(p));
    const { left, top } = atlasPoint(p);
    const label = document.createElement('span');
    label.textContent = p.label;
    const band = bands.get(p.zone);
    if (band) {
      const levels = document.createElement('small');
      levels.textContent = `Lv ${band.label}`;
      label.appendChild(levels);
    }
    pin.appendChild(label);
    pin.addEventListener('click', () => pickPin(pin, p));
    map.appendChild(pin);
    pins.set(p.id, { p, pin, label, x: left * ATLAS_WIDTH / 100, y: top * ATLAS_HEIGHT / 100 });
  }
  function choose(next, fitLine = false) {
    closeNearby();
    pins.get(place.id)?.pin.setAttribute('aria-pressed', 'false');
    place = next;
    if (!place.rail) landmark = place;
    pins.get(place.id)?.pin.setAttribute('aria-pressed', 'true');
    select.value = place.id;
    name.textContent = place.label;
    level.textContent = !place.rail && bands.get(place.zone) ? 'Lv ' + bands.get(place.zone).label : '';
    destination = resolveDestination(place);
    onSelect?.(destination);
    refreshFavourite();
    go.disabled = showTerrain.disabled = !destination;
    ride.hidden = !destination?.station || !!destination.station.access;
    codes.innerHTML = destination?.station?.codes ? mrtBadgesHTML(MRT_STATION_SIGNS[destination.station.id]?.badges) : '';
    codes.hidden = !codes.childElementCount;
    const caution = destination ? travelWarning(destination) : '';
    ride.textContent = `Ride MRT${caution ? ' anyway' : ''} (${MRT_FARE} coins)`;
    ride.classList.toggle('danger', !!caution);
    warning.textContent = caution;
    warning.hidden = !caution;
    clearMapTravelPreview(status);
    const origin = destination?.ferry?.from.name || GEOGRAPHIC_PLACE_BY_ID[place.ferryFrom]?.label;
    const route = accessOf(place) === 'ferry' ? (origin ? `In-game ferry from ${origin}` : 'In-game ferry crossing')
      : accessOf(place) === 'mrt' ? 'In-game MRT and walking' : 'Walking route';
    const setting = place.kind === 'fictional' ? 'Fantasy district' : place.realLabel ? `Inspired by ${place.realLabel}` : '';
    const accessNote = place.rail ? [place.rail.preview && (place.rail.workingName ? 'Future stop · Working name' : 'Future stop · Open in game'), place.rail.blurb]
      : place.workshops ? ['Bank and shops', place.workshops] : [setting, route];
    access.textContent = accessNote.filter(Boolean).join(' · ');
    const detail = ATLAS_INSETS[place.id];
    inset.hidden = !detail;
    if (detail) {
      insetArt.src = detail.art;
      insetCaption.textContent = detail.caption;
      inset.classList.toggle('atlas-inset--scene', Boolean(detail.scene));
    }
    const point = pins.get(place.id), frame = view?.frame();
    if (frame && fitLine) {
      const x = [...pins.values()].map(p => p.x), y = [...pins.values()].map(p => p.y);
      const left = Math.min(...x), top = Math.min(...y), right = Math.max(...x), bottom = Math.max(...y);
      const scale = Math.min((frame.width - 56) / (right - left), (frame.height - 56) / (bottom - top));
      view.centre({ x: (left + right) / 2, y: (top + bottom) / 2 }, Math.max(1, Math.min(4, scale / frame.fit)));
    } else if (point && frame && !pinInView(frame, point)) view.centre(point, frame.zoom);
    else view?.refresh();
  }
  function changeLayer() {
    const key = layer.value, line = MRT_BRANCHES[key];
    const lines = line ? [key] : key ? Object.keys(MRT_BRANCHES) : [];
    const stops = line ? [...new Set(line.flatMap(k => MRT_ROUTES[k]))].map(id => byStation.get(id)).filter(Boolean) : rail;
    for (const { pin } of pins.values()) pin.remove();
    pins.clear();
    select.replaceChildren();
    hint.hidden = !key;
    layer.parentElement.style.setProperty('--rail-colour', line ? MRT_LINES[line[0]].colour : 'var(--mg-petrol)');
    const groups = key ? [['MRT stations', stops]]
      : [['Singapore locations', ATLAS_PLACES], ['Neighbourhoods', towns], ['Fantasy locations', fantasyPlaces]];
    for (const [label, places] of groups) {
      if (!places.length) continue;
      const group = document.createElement('optgroup');
      group.label = label;
      const order = line ? places : [...places].sort((a, b) => a.label.localeCompare(b.label, 'en-SG'));
      for (const p of order) {
        group.appendChild(new Option(placeLabel(p), p.id));
        if (p.kind !== 'fictional') addPin(p);
      }
      select.appendChild(group);
    }
    drawRailLines(railMap, lines, pins);
    const rank = p => p.rail ? p.rail.codes.length : Number(labelledFirst.has(p.id));
    byImportance = [...pins.values()].sort((a, b) => rank(b.p) - rank(a.p));
    for (const { pin } of pins.values()) pin.setAttribute('aria-pressed', 'false');
    const sameStop = byStation.get(place.stationId);
    choose(key ? (stops.includes(sameStop) ? sameStop : stops[0]) : landmark, !!key);
  }
  const pinInView = (f, p) => {
    const x = f.left + p.x * f.scale, y = f.top + p.y * f.scale;
    return x >= 8 && x <= f.width - 8 && y >= 8 && y <= f.height - 8;
  };
  if (rail.length) {
    layer.parentElement.hidden = false;
    layer.append(new Option('Landmarks only', ''), new Option('All MRT stations', 'all'));
    for (const [key, routes] of Object.entries(MRT_BRANCHES)) {
      if (routes.some(k => MRT_ROUTES[k].some(id => byStation.has(id)))) {
        layer.appendChild(new Option(MRT_LINES[routes[0]].name, key));
      }
    }
    layer.value = place.rail ? 'all' : '';
    layer.addEventListener('change', changeLayer);
  }
  changeLayer();
  select.addEventListener('change', () => choose(pins.get(select.value)?.p || GEOGRAPHIC_PLACE_BY_ID[select.value]));
  showTerrain.addEventListener('click', () => onTerrain(destination));
  go.addEventListener('click', () => {
    const target = destination;
    if (game) showMapTravelPreview(status, game, target, (fare) => onTravel(target, false, fare), go);
    else showRouteRequest(status, () => onTravel(target, false));
  });
  ride.addEventListener('click', () => {
    const target = destination;
    clearMapTravelPreview(status);
    showRouteRequest(status, () => onTravel(target, true));
  });
  parent.appendChild(atlas);
  view = new MapViewport(map, ATLAS_WIDTH, ATLAS_HEIGHT, {
    still, focusLabel: 'Centre destination', focus: () => pins.get(place.id),
    draw: (f) => {
      const chosen = pins.get(place.id);
      const order = chosen ? [chosen, ...byImportance.filter((p) => p !== chosen)] : byImportance;
      const used = [{ left: 0, top: 0, right: 36, bottom: 40 }];
      const points = groupAtlasPins(order, f, coarse.matches ? 44 : 32);
      const visible = new Set(points.map(p => p.pin));
      for (const { pin } of order) if (pin.hidden === visible.has(pin)) pin.hidden = !pin.hidden;
      if (opener && opener.hidden) closeNearby();
      for (const { pin, p, members } of points) {
        const record = pins.get(p.id);
        const count = members.length;
        if (opener === pin && record.members?.some((m, i) => m !== members[i])) closeNearby();
        if (record.members?.length !== count) {
          if (opener === pin) closeNearby();
          if (count > 1) {
            pin.dataset.count = String(count);
            pin.setAttribute('aria-label', `${count} places near ${p.label}. Choose a destination`);
            pin.setAttribute('aria-expanded', 'false');
          } else {
            delete pin.dataset.count;
            pin.setAttribute('aria-label', placeLabel(p));
            pin.removeAttribute('aria-expanded');
          }
        }
        record.members = members;
      }
      // Read label sizes before positioning the pins in this frame.
      for (const p of points) {
        p.w = p.label.offsetWidth;
        p.h = p.label.offsetHeight;
      }
      // A neighbouring pin is just as distracting as a neighbouring label.
      for (const { sx, sy, members } of points) {
        const r = members.length > 1 ? 14 : 9;
        used.push({ left: sx - r, top: sy - r, right: sx + r, bottom: sy + r });
      }
      paint.style.transform = `translate3d(${f.left}px, ${f.top}px, 0) scale(${f.scale})`;
      if (layer.value) railMap.style.strokeWidth = String(2.5 / f.scale);
      const limit = Math.max(3, Math.floor((f.width * f.height) / 15000));
      let named = 0;
      for (const p of points) {
        const { sx, sy, w, h } = p;
        const gap = p.members.length > 1 ? 18 : 13;
        const box = named < limit && placeMapLabel(used, f, sx, sy, w, h, gap, p.p.side);
        if (box) named++;
        const position = box || placeMapLabel([], f, sx, sy, w, h, gap, p.p.side);
        if (!box && position && p.p.id === place.id) used.push(position);
        p.pin.style.left = `${sx}px`;
        p.pin.style.top = `${sy}px`;
        if (position) {
          p.label.style.left = `calc(50% + ${position.left - sx}px)`;
          p.label.style.top = `calc(50% + ${position.top - sy}px)`;
        }
        p.pin.classList.toggle('atlas-pin-named', !!box);
      }
    },
  });
  view.refreshFavourite = refreshFavourite;
  return view;
}
