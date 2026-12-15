import { MRT_NETWORK } from './mrtNetwork.js';
import { MRT_NEIGHBOURHOODS } from './mrtNeighbourhoods.js';
import { MRT_STREETS } from './mrtStreets.js';
import { platformType } from './mrtPlatforms.js';

// MRT (Mass Rapid Transit) fast-travel network. Each station has a walkable
// arrival tile; travelling between them costs a small EZ-link fare. Deep-end
// zones (Wilderness, Pulau Hantu) are deliberately not on the network — they
// must be reached on foot.
export const MRT_LINES = {
  DT: { name: 'Downtown Line', colour: '#005eb8' },
  EW: { name: 'East–West Line', colour: '#007c43' },
  NS: { name: 'North–South Line', colour: '#c8232a' },
  CC: { name: 'Circle Line', colour: '#f9a51b', text: '#26201b' },
  NE: { name: 'North East Line', colour: '#8b159b' },
  TE: { name: 'Thomson–East Coast Line', colour: '#925a2c' },
  IL: { name: 'Island link', colour: '#336a72' },
  CG: { name: 'Changi Airport Branch', colour: '#007c43' },
  DE: { name: 'Downtown Line Extension', colour: '#005eb8' },
  JS: { name: 'Jurong Region Line', colour: '#008b91' },
  CR: { name: 'Cross Island Line', colour: '#97c749', text: '#132e22' },
};
MRT_LINES.JE = MRT_LINES.JW = MRT_LINES.JS;
MRT_LINES.CP = MRT_LINES.CR;

// These coordinates belong to the original, densely packed island. They
// still anchor roads, quests and old saves before the districts are moved.
export const BASE_STATIONS = [
  { id: 'kampong_glam', line: 'DT', name: 'Kampong Glam', x: 68, y: 52 },
  { id: 'chinatown', line: 'DT', name: 'Chinatown', x: 76, y: 52 },
  { id: 'bukit_timah', line: 'DT', name: 'Bukit Timah', x: 64, y: 18 },
  { id: 'macritchie', line: 'DT', name: 'MacRitchie', x: 42, y: 52 },
  { id: 'sentosa', line: 'IL', name: 'Sentosa Beach', x: 58, y: 92 },
  // The open world
  { id: 'sungei_buloh', line: 'NS', name: 'Sungei Buloh', x: 40, y: 148 },
  { id: 'jurong', line: 'EW', name: 'Jurong Forest', x: 110, y: 148 },
  { id: 'marina_bay', line: 'CC', name: 'Marina Bay', x: 192, y: 149 },
  { id: 'pulau_ubin', line: 'IL', name: 'Pulau Ubin', x: 192, y: 52 },
  { id: 'changi', line: 'EW', name: 'Changi Coast', x: 258, y: 52 },
  { id: 'gardens', line: 'CC', name: 'Gardens by the Bay', x: 344, y: 50 },
  { id: 'coney', line: 'NE', name: 'Coney Island', x: 344, y: 148 },
  { id: 'southern_islands', line: 'IL', name: "St John's Island", x: 98, y: 238 },
  { id: 'rift_outpost', line: 'IL', name: 'Rift Outpost', x: 264, y: 222 },
  // The far regions
  { id: 'punggol', line: 'NE', name: 'Punggol Point', x: 441, y: 48 },
  { id: 'kranji', line: 'NS', name: 'Kranji Village', x: 451, y: 140 },
  { id: 'mandai', line: 'NS', name: 'Mandai Rainforest', x: 474, y: 226 },
  { id: 'tuas', line: 'EW', name: 'Tuas Docklands', x: 99, y: 320 },
  { id: 'temasek', line: 'IL', name: 'Temasek Camp', x: 265, y: 318 },
  { id: 'celestial_peaks', line: 'IL', name: 'Celestial Peaks', x: 474, y: 320 },
];

// Added after the seeded mainland is built, so the original spawns and roads
// keep their coordinates. The public MRT network includes it like any stop.
export const TRANSIT_ROAD_STATION = { id: 'transit_road', line: 'NS', name: 'Transit Road, Nee Soon Camp', x: 448, y: 152 };
export const STATIONS = [...BASE_STATIONS, TRANSIT_ROAD_STATION];
export const STATION_BY_ID = Object.fromEntries(STATIONS.map((s) => [s.id, s]));

// On the old layout these destinations shared the nearest station's sign.
// Singapore has independent entrances for the stations and the local links.
// https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network.html
const STATION_SIGN_CODES = {
  kampong_glam: ['Bugis', 'EW12', 'DT14'],
  chinatown: ['Chinatown', 'NE4', 'DT19'],
  bukit_timah: ['Beauty World', 'DT5'],
  macritchie: ['Caldecott', 'CC17', 'TE9'],
  sungei_buloh: ['Kranji', 'NS7'],
  jurong: ['Lakeside', 'EW26'],
  marina_bay: ['Marina Bay', 'NS27', 'CC33', 'TE20'],
  changi: ['Tampines East', 'DT33'],
  gardens: ['Gardens by the Bay', 'TE22'],
  punggol: ['Punggol Coast', 'NE18'],
  kranji: ['Kranji', 'NS7'],
  mandai: ['Khatib', 'NS14'],
  tuas: ['Tuas Link', 'EW33'],
  temasek: ['Fort Canning', 'DT20'],
  transit_road: ['Springleaf', 'TE4'],
};

// One physical station per interchange, even when its lines open years apart.
export const RAIL_STATIONS = MRT_NETWORK.map(stop => {
  const [theme, blurb] = MRT_NEIGHBOURHOODS[stop.codes.find(code => MRT_NEIGHBOURHOODS[code])];
  return { ...stop, theme, blurb, line: stop.codes[0].slice(0, 2),
    approach: MRT_STREETS[stop.codes[0]], platform: platformType(stop) };
});
export const RAIL_BY_ID = new Map(RAIL_STATIONS.map(st => [st.id, st]));
export const RAIL_BY_NAME = new Map(RAIL_STATIONS.map(st => [st.name, st]));
for (const { id, name, codes } of RAIL_STATIONS) STATION_SIGN_CODES[id] = [name, ...codes];

export const MRT_STATION_SIGNS = {
  ...Object.fromEntries(Object.entries(STATION_SIGN_CODES).map(([id, [name, ...codes]]) => {
    const badges = codes.map(code => {
      const { name: lineName, colour, text = '#fff' } = MRT_LINES[code.slice(0, 2)];
      return { code, colour, text, lineName, preview: RAIL_BY_ID.get(id)?.previewCodes.includes(code) };
    });
    return [id, { name, badges }];
  })),
  sentosa: { name: 'Beach Station', badges: [], service: 'Sentosa Express' },
};
const entrances = {
  estate: 'punggol', garden: 'garden', waterfront: 'punggol', heritage: 'chinatown', city: 'marina',
  market: 'bugis', campus: 'tropical', industrial: 'stadium', airport: 'changi', sport: 'stadium',
};

function entrance(st) {
  if (st.id === 'expo') return 'stadium'; // Splayed silver canopy on the airport branch.
  if (st.platform === 'elevated') return 'elevated';
  if (st.platform === 'surface') return 'punggol';
  if (st.id === 'mayflower') return 'tropical';
  return entrances[st.theme];
}

// Architectural families for the game entrances, named for their visual references.
export const MRT_STATION_ART = {
  ...Object.fromEntries(RAIL_STATIONS.map(st => [st.id, 'obj-mrt-' + entrance(st)])),
  kampong_glam: 'obj-mrt-bugis', chinatown: 'obj-mrt-chinatown', bukit_timah: 'obj-mrt-garden',
  macritchie: 'obj-mrt-tropical', sentosa: 'obj-mrt-sentosa', sungei_buloh: 'obj-mrt-tropical',
  jurong: 'obj-mrt-elevated', marina_bay: 'obj-mrt-marina', pulau_ubin: 'obj-mrt-sentosa',
  changi: 'obj-mrt-changi', gardens: 'obj-mrt-garden', coney: 'obj-mrt-tropical',
  southern_islands: 'obj-mrt-sentosa', rift_outpost: 'obj-mrt-stadium', punggol: 'obj-mrt-punggol',
  kranji: 'obj-mrt-tropical', mandai: 'obj-mrt-garden', tuas: 'obj-mrt-elevated',
  temasek: 'obj-mrt-stadium', celestial_peaks: 'obj-mrt-changi', transit_road: 'obj-mrt-punggol',
};
export const MRT_FARE = 30;
