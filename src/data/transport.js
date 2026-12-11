// MRT (Mass Rapid Transit) fast-travel network. Each station has a walkable
// arrival tile; travelling between them costs a small EZ-link fare. Deep-end
// zones (Wilderness, Pulau Hantu) are deliberately not on the network — they
// must be reached on foot.
export const MRT_LINES = {
  DT: { name: 'Downtown', colour: '#255984' },
  EW: { name: 'East–West', colour: '#247351' },
  NS: { name: 'North–South', colour: '#a54146' },
  CC: { name: 'Circle', colour: '#8c5f11' },
  NE: { name: 'North East', colour: '#754483' },
  IL: { name: 'Island link', colour: '#336a72' },
};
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

// Architectural families for the game entrances, named for their visual references.
export const MRT_STATION_ART = {
  kampong_glam: 'obj-mrt-bugis', chinatown: 'obj-mrt-chinatown', bukit_timah: 'obj-mrt-garden',
  macritchie: 'obj-mrt-tropical', sentosa: 'obj-mrt-sentosa', sungei_buloh: 'obj-mrt-tropical',
  jurong: 'obj-mrt-elevated', marina_bay: 'obj-mrt-marina', pulau_ubin: 'obj-mrt-sentosa',
  changi: 'obj-mrt-changi', gardens: 'obj-mrt-garden', coney: 'obj-mrt-tropical',
  southern_islands: 'obj-mrt-sentosa', rift_outpost: 'obj-mrt-stadium', punggol: 'obj-mrt-punggol',
  kranji: 'obj-mrt-tropical', mandai: 'obj-mrt-garden', tuas: 'obj-mrt-elevated',
  temasek: 'obj-mrt-stadium', celestial_peaks: 'obj-mrt-changi', transit_road: 'obj-mrt-punggol',
};
export const MRT_FARE = 30;
