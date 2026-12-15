import { GEOGRAPHIC_PLACES } from '../data/geography.js';
import { MRT_STATION_SIGNS, STATIONS } from '../data/transport.js';

// One set of place names for the short street labels and the directions sheet.
const DIRECTIONS = {
  N: 'North', NE: 'North-east', E: 'East', SE: 'South-east', S: 'South', SW: 'South-west', W: 'West', NW: 'North-west',
  '↑': 'North', '↗': 'North-east', '→': 'East', '↘': 'South-east', '↓': 'South', '↙': 'South-west', '←': 'West', '↖': 'North-west',
};
const FERRY = /^Ferry to (.+)$/i;
const TRAILING_BEARING = /^(.+?)\s*(?:\(([NESW]{1,2})\)|([↑↗→↘↓↙←↖]))$/u;
const LEADING_BEARING = /^([↑↗→↘↓↙←↖])\s*(.+)$/u;
const compactPlace = (name) => name.replace(/(?: Point)? Ferry Terminal$| Jetty$| Pier$| Island$|,.*$/g, '');
const clipLabel = (name) => name.length <= 23 ? name : `${name.slice(0, 22).trimEnd()}…`;
const signs = new WeakMap();
const SOUTHERN_ISLANDS = [
  { label: 'Southern Islands', landing: STATIONS.find(({ id }) => id === 'southern_islands') },
  ...GEOGRAPHIC_PLACES.filter(({ zone, subarea, landing }) => zone === 'Southern Islands' && subarea && landing),
];

function signRow(text) {
  const end = text.match(TRAILING_BEARING);
  const start = !end && text.match(LEADING_BEARING);
  const name = end?.[1] || start?.[2] || text;
  const bearing = DIRECTIONS[end?.[2] || end?.[3] || start?.[1]] || '';
  const boat = name.match(FERRY);
  return { name: boat?.[1] || name, bearing, kind: boat || / ferry$/i.test(name) ? 'ferry' : /\bMRT\b/.test(name) ? 'mrt' : '' };
}

function signRegion(world, obj) {
  const zone = world.zoneAt?.(obj.x, obj.y)?.name;
  if (zone !== 'Southern Islands') return zone;
  // The four smaller islands share St John's world zone. Their original
  // coordinates distinguish them in both authored layouts.
  const point = world.legacyTile?.(obj) || obj;
  let nearest = zone, distance = Infinity;
  for (const { label, landing } of SOUTHERN_ISLANDS) {
    const gap = Math.hypot(point.x - landing.x, point.y - landing.y);
    if (gap < distance) { nearest = label; distance = gap; }
  }
  return nearest;
}

/** Presentation data only. Neither the neighbourhood nor the stop moves. */
export function wayfindingInfo(world, obj) {
  const type = obj.def?.type;
  if (!obj.sign && type !== 'transport' && type !== 'ferry') return null;
  const seen = signs.get(obj);
  if (seen) return seen;
  let info;
  if (type === 'ferry' && obj.destination) {
    const name = obj.destination.name;
    info = { kind: 'ferry', label: `${compactPlace(name)} ferry`, title: 'Ferry departure', rows: [{ name, bearing: '', kind: 'ferry' }] };
  } else if (type === 'transport') {
    const stop = world.stations?.find(s => s.x === obj.x && s.y === obj.y);
    const station = stop?.localLink && stop.id !== 'sentosa' ? null : MRT_STATION_SIGNS[stop?.id];
    const name = station?.name || stop?.name || world.zoneAt?.(obj.x, obj.y)?.name || 'MRT station';
    const label = station?.name || (stop ? compactPlace(name) + (stop.localLink ? ' link' : ' MRT') : 'MRT');
    info = { kind: 'mrt', station, label, title: stop?.localLink ? 'Local connection' : 'MRT station',
      rows: [{ name, bearing: stop?.blurb || '', kind: 'mrt' }] };
  } else if (obj.sign) {
    const rows = obj.sign.trim().split(/\s*·\s*|(?<=[↑↗→↘↓↙←↖])\s{2,}/u).filter(Boolean).map(signRow);
    if (!rows.length) return null;
    const warning = rows.find(row => /^⚠|\bWilderness\b/u.test(row.name));
    const main = warning || rows.find(row => row.kind) || rows[0];
    const name = main.kind === 'ferry' && !/ ferry$/i.test(main.name) ? `${compactPlace(main.name)} ferry` : main.name;
    info = { kind: main.kind, label: name, title: rows.length === 1 && !main.bearing ? 'Signpost' : 'Directions', rows, warning: !!warning };
  }
  if (info) {
    info.region = signRegion(world, obj);
    // Trail signs carry their bearings directly on the map. Compact the
    // transit labels, where the sign sheet can spell out the destination.
    info.label = info.kind && !info.warning ? clipLabel(info.label) : obj.sign;
    signs.set(obj, info);
  }
  return info || null;
}
