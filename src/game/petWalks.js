// Each companion keeps its own album, including siblings of the same species.
// A stop is paid once. Repeating a tile or changing pets cannot advance it.
import { DAY_CYCLE_MS } from '../config.js';
import { PET_BY_ID } from './pets.js';

export const OUTINGS = [
  {
    id: 'kopi', title: 'Breakfast patrol', sticker: 'kaya_toast', souvenir: 'Golden toast',
    memory: 'We followed the smell of toasted kaya past the shophouses. Someone left two little paw prints on the five-foot way.',
    stops: [['Kampong Glam', 12]],
  },
  {
    id: 'glow', title: 'Lantern lights', sticker: 'lantern', souvenir: 'Lantern glow',
    memory: 'First came the little red lanterns. Then the bay lit up, and we watched the wheel turn together.',
    stops: [['Chinatown', 18], ['Marina Bay', 24]],
  },
  {
    id: 'forest', title: 'A rustle in the trees', sticker: 'otter_whisker', souvenir: 'Otter whisker',
    memory: 'A splash by the bandstand, a rustle near the hill. All the way up, my little scout insisted on leading.',
    stops: [['MacRitchie Reservoir', 24], ['Bukit Timah', 30]],
  },
  {
    id: 'garden', title: 'Orchid trail', sticker: 'orchid_amulet', souvenir: 'Pressed orchid',
    memory: 'We crossed the island from farmhouse to Supertree and kept a fallen orchid between these pages.',
    stops: [['Kranji Farmlands', 24], ['Punggol Waterway', 28], ['Gardens by the Bay', 30]],
  },
  {
    id: 'coast', title: 'Sand between paws', sticker: 'seashell', souvenir: 'Sea glass shell',
    memory: 'Planes hummed, mangroves whispered, waves rolled in. This shell still sounds a little like the sea.',
    stops: [['Changi Coast', 24], ['Sungei Buloh Wetlands', 28], ['Sentosa Beach', 36]],
  },
];

const routeFor = id => OUTINGS.find(o => o.id === id);
const validDay = day => Number.isSafeInteger(day) && day > 0 && day < 1e8;

export function readPetWalks(raw) {
  if (!raw?.trips) return undefined;
  const trips = {};
  for (const { id, stops } of OUTINGS) {
    const entry = raw.trips[id], step = entry?.step;
    if (!Number.isInteger(step) || step < 0 || step > stops.length) continue;
    if (step === stops.length) {
      if (validDay(entry.day)) trips[id] = { step, day: entry.day };
      continue;
    }
    const tiles = Array.isArray(entry.tiles) ? entry.tiles.slice(0, stops[step][1] - 1) : [];
    trips[id] = { step, tiles: [...new Set(tiles.filter(t => Number.isInteger(t) && t >= 0 && t < 2 ** 32))] };
  }
  const id = routeFor(raw.active)?.id;
  return { trips, active: id && trips[id]?.tiles ? id : null };
}

function walkingPal(g) {
  const id = g.pets?.active;
  if (!id || !g.pets.owned?.[id] || !g.personal) return null;
  const child = g.personal.young[g.personal.child - 1];
  return child?.id === id ? child : g.personal.family[id];
}

export function currentOuting(g) {
  const book = walkingPal(g)?.walks;
  if (!book?.active) return null;
  const trip = book.trips[book.active], route = routeFor(book.active);
  const [district, need] = route.stops[trip.step];
  return { id: route.id, title: route.title, district, have: trip.tiles.length, need,
    leg: trip.step + 1, legs: route.stops.length };
}

export function chooseOuting(g, pal, id) {
  if (!pal || walkingPal(g) !== pal || !g.player?.alive || g.pvpScene || g.arenaDuel) return false;
  if (id !== null && (!routeFor(id) || pal.walks?.trips[id]?.day)) return false;
  const book = pal.walks ||= { active: null, trips: {} };
  if (id) book.trips[id] ||= { step: 0, tiles: [] };
  book.active = id;
  g.saveSoon = true;
  return true;
}

// Triggered by Player.update at an actual tile crossing. Steer or tap the
// ground. Auto fight, gather, quest and transport routes must not earn steps.
// We only credit the destination tile, never fill gaps across water or walls.
export function walkTile(g, gainBond) {
  const pal = walkingPal(g), book = pal?.walks;
  if (!book?.active) return;
  const p = g.player;
  if (!p.alive || g.pvpScene || g.arenaDuel || g.waves?.active || g.backgroundProgress ||
      g.skipPresentation || g._autoTrip || g.story?.scene || g._dodging || p.action ||
      (g._classStepPath && g._classStepPath === p.path) || (!p.stick && (!p.path || p.path !== g._manualWalk ||
        g.activeRoute?.manualTravel === false || g.autoBattle || g.autoQuest || g._autoLife))) return;
  const zone = g.world.zoneAt(p.x,p.y);
  const route = routeFor(book.active), trip = book.trips[book.active];
  const [district, need] = route.stops[trip.step];
  if (zone?.instance || zone?.name !== district) return;
  const key = p.y * 65536 + p.x;
  if (trip.tiles.includes(key)) return;
  trip.tiles.push(key);
  if (trip.tiles.length === 1 || trip.tiles.length % 6 === 0) g.saveSoon = true;
  if (trip.tiles.length < need) {
    if (trip.tiles.length === Math.floor(need / 2)) {
      g.msg('Halfway through ' + district + ' with ' + PET_BY_ID[pal.id].name + '. Explore ' + (need - trip.tiles.length) + ' more tiles.', 'system');
    }
    return;
  }
  trip.step++;
  const complete = trip.step === route.stops.length;
  if (complete) {
    book.trips[route.id] = { step: trip.step, day: Math.floor(g.playMs / DAY_CYCLE_MS) + 1 };
    book.active = null;
  } else trip.tiles = [];
  const gain = Math.min(100 - pal.bond, complete ? 6 : 3);
  if (gain > 0) gainBond(g, pal, gain);
  g.saveSoon = true;
  const earned = gain ? ' · +' + gain + ' bond' : '';
  if (!complete) {
    g.msg(district + ' explored' + earned + '. Next stop is ' + route.stops[trip.step][0] + '.', 'level');
    return;
  }
  g.msg(route.title + ' complete' + earned + '. See the ' + route.souvenir + ' page in Companion walks.', 'level');
  g.bus.emit('celebration', { title: 'Walk complete', name: route.title, pet: PET_BY_ID[pal.id].npcId, detail: route.souvenir + ' keepsake' + earned });
  g.bus.emit('pet-outing', { id: route.id, title: route.title, petId: pal.id });
}

// Focus the map on an actual tile in the named district. Water and station
// surroundings can occupy the centre of a district on a different layout.
export function outingPin(world, district) {
  const z = world.zones.find(zone => zone.name === district && !zone.instance);
  if (!z) return null;
  const cx = (z.x1 + z.x0) / 2, cy = (z.y1 + z.y0) / 2;
  let best, distance = Infinity;
  for (let y = z.y0; y <= z.y1; y++) for (let x = z.x0; x <= z.x1; x++) {
    const d = (x-cx)**2 + (y-cy)**2;
    if (d >= distance || world.isBlocked(x,y) || world.zoneAt(x,y)?.name !== district) continue;
    best = { x, y, label: district };
    distance = d;
  }
  return best;
}
