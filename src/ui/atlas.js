import { GEOGRAPHIC_PLACES, GEOGRAPHIC_PLACE_BY_ID } from '../data/geography.js';
import { districtArtwork } from '../data/districtVisuals.js';
import { trainingBand } from '../data/trainingBands.js';
import { MRT_FARE, STATION_BY_ID } from '../data/transport.js';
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
    destination.label = `${station.name} MRT`;
    destination.station = station;
  }
  return destination;
}

export function renderSingaporeAtlas(parent, currentZone, { game, onTerrain, onTravel, onSelect, travelWarning, resolveDestination, still, makeFavourite }) {
  const atlas = document.createElement('div');
  atlas.className = 'atlas';
  atlas.innerHTML = `
    <div class="atlas-stage">
      <div class="atlas-map map-viewport" tabindex="0" role="region" aria-label="Geographic map of Singapore. Use arrow keys to pan, plus or minus to zoom.">
        <div class="atlas-paint">
          <img src="assets/maps/singapore-atlas.webp" alt="" width="1200" height="800" draggable="false" />
          <img class="atlas-relief" src="assets/maps/singapore-atlas-relief.webp" alt="" width="1200" height="800" draggable="false" />
          <span class="atlas-strait" aria-hidden="true">Singapore Strait</span>
        </div>
        <span class="map-north" aria-hidden="true">N</span>
      </div>
    </div>
    <div class="atlas-destination">
      <label>Destination <select></select></label>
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
      accessed 28 November 2026 under the
      <a href="https://data.gov.sg/open-data-licence" target="_blank" rel="noopener">Singapore Open Data Licence</a>.
    </p>`;
  const map = atlas.querySelector('.atlas-map');
  const paint = atlas.querySelector('.atlas-paint');
  const select = atlas.querySelector('select');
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
  const placeLabel = p => bands.get(p.zone) ? `${p.label} · Lv ${bands.get(p.zone).label}` : p.label;
  let place = towns.find((p) => p.label === currentZone)
    || GEOGRAPHIC_PLACES.find((p) => p.zone === currentZone || p.label === currentZone || STATION_BY_ID[p.stationId]?.name === currentZone) || ATLAS_PLACES[0];
  let destination, view;
  const refreshFavourite = () => favourite.replaceChildren(...(destination && makeFavourite ? [makeFavourite(destination)] : []));
  for (const p of [...ATLAS_PLACES, ...towns]) {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'atlas-pin';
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
    pin.addEventListener('click', () => choose(p));
    map.appendChild(pin);
    pins.set(p.id, { p, pin, label, x: left * ATLAS_WIDTH / 100, y: top * ATLAS_HEIGHT / 100 });
  }
  for (const [label, places] of [['Singapore locations', ATLAS_PLACES], ['Neighbourhoods', towns], ['Fantasy locations', fantasyPlaces]]) {
    if (!places.length) continue;
    const group = document.createElement('optgroup');
    group.label = label;
    for (const p of [...places].sort((a, b) => a.label.localeCompare(b.label, 'en-SG'))) {
      group.appendChild(new Option(placeLabel(p), p.id));
    }
    select.appendChild(group);
  }
  function choose(next) {
    pins.get(place.id)?.pin.setAttribute('aria-pressed', 'false');
    place = next;
    pins.get(place.id)?.pin.setAttribute('aria-pressed', 'true');
    select.value = place.id;
    destination = resolveDestination(place);
    onSelect?.(destination);
    refreshFavourite();
    go.disabled = showTerrain.disabled = !destination;
    ride.hidden = !destination?.station || !!destination.station.access;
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
    const band = bands.get(place.zone);
    const levels = band && (!caution || game.world.zoneAt(destination.x, destination.y)?.wilderness) && `Monsters Lv ${band.label}`;
    const accessNote = place.workshops ? ['Bank and shops', place.workshops] : [setting, route];
    access.textContent = [levels, ...accessNote].filter(Boolean).join(' · ');
    const detail = ATLAS_INSETS[place.id];
    inset.hidden = !detail;
    if (detail) {
      insetArt.src = detail.art;
      insetCaption.textContent = detail.caption;
      inset.classList.toggle('atlas-inset--scene', Boolean(detail.scene));
    }
    const point = pins.get(place.id), frame = view?.frame();
    if (point && frame && !pinInView(frame, point)) view.centre(point, frame.zoom);
    else view?.refresh();
  }
  const byImportance = [...pins.values()].sort((a, b) => Number(labelledFirst.has(b.p.id)) - Number(labelledFirst.has(a.p.id)));
  const pinInView = (f, p) => {
    const x = f.left + p.x * f.scale, y = f.top + p.y * f.scale;
    return x >= 8 && x <= f.width - 8 && y >= 8 && y <= f.height - 8;
  };
  for (const { pin } of pins.values()) pin.setAttribute('aria-pressed', 'false');
  choose(place);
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
      const onMap = order.filter((p) => pinInView(f, p));
      const used = [{ left: 0, top: 0, right: 36, bottom: 40 }];
      // Read label sizes before positioning the pins in this frame.
      for (const p of order) p.pin.hidden = !onMap.includes(p);
      const points = onMap.map((p) => ({ ...p, sx: f.left + p.x * f.scale, sy: f.top + p.y * f.scale,
        w: p.label.offsetWidth, h: p.label.offsetHeight }));
      // A neighbouring pin is just as distracting as a neighbouring label.
      for (const { sx, sy } of points) used.push({ left: sx - 6, top: sy - 6, right: sx + 6, bottom: sy + 6 });
      paint.style.transform = `translate3d(${f.left}px, ${f.top}px, 0) scale(${f.scale})`;
      for (const p of points) {
        const { sx, sy, w, h } = p;
        const box = placeMapLabel(used, f, sx, sy, w, h, 9, p.p.side);
        const position = box || placeMapLabel([], f, sx, sy, w, h, 9, p.p.side);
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
