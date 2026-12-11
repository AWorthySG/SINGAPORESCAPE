import { MRT_STATION_SIGNS } from '../data/transport.js';

// One set of place names for the short street labels and the directions sheet.
const DIRECTIONS = {
  N: 'North', NE: 'North-east', E: 'East', SE: 'South-east', S: 'South', SW: 'South-west', W: 'West', NW: 'North-west',
  '↑': 'North', '↗': 'North-east', '→': 'East', '↘': 'South-east', '↓': 'South', '↙': 'South-west', '←': 'West', '↖': 'North-west',
};
const FERRY = /^Ferry to (.+)$/i;
const compactPlace = (name) => name.replace(/(?: Point)? Ferry Terminal$| Jetty$| Pier$| Island$|,.*$/g, '');
const clipLabel = (name) => name.length <= 23 ? name : `${name.slice(0, 22).trimEnd()}…`;
const signs = new WeakMap();

function signRow(text) {
  const match = text.match(/^(.+?)\s*(?:\(([NESW]{1,2})\)|([↑↗→↘↓↙←↖]))$/);
  const name = match?.[1] || text;
  const bearing = DIRECTIONS[match?.[2] || match?.[3]] || '';
  const boat = name.match(FERRY);
  return { name: boat?.[1] || name, bearing, kind: boat || / ferry$/i.test(name) ? 'ferry' : /\bMRT\b/.test(name) ? 'mrt' : '' };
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
    const station = MRT_STATION_SIGNS[stop?.id];
    const name = station?.name || stop?.name || world.zoneAt?.(obj.x, obj.y)?.name || 'MRT station';
    const label = station?.name || (stop ? `${compactPlace(name)} MRT` : 'MRT');
    info = { kind: 'mrt', station, label, title: 'MRT station', rows: [{ name, bearing: '', kind: 'mrt' }] };
  } else if (obj.sign) {
    const rows = obj.sign.split(' · ').map(signRow);
    const warning = rows.find(row => /Wilderness/.test(row.name));
    const main = warning || rows.find(row => row.kind) || rows[0];
    const name = main.kind === 'ferry' && !/ ferry$/i.test(main.name) ? `${compactPlace(main.name)} ferry` : main.name;
    info = { kind: main.kind, label: name, title: rows.length === 1 && !main.bearing ? 'Signpost' : 'Directions', rows, warning: !!warning };
  }
  if (info) {
    // Trail signs carry their bearings directly on the map. Compact the
    // transit labels, where the sign sheet can spell out the destination.
    info.label = info.kind && !info.warning ? clipLabel(info.label) : obj.sign;
    signs.set(obj, info);
  }
  return info || null;
}
