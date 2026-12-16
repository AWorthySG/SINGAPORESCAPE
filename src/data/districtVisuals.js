// Region colours and painted features already found in the world.
// The arrival card uses the full treatment, the minimap only the palette.
import { RAIL_STATIONS, MRT_STATION_ART, MRT_LINES, stationArtSrc } from './transport.js';

export const DISTRICT_VISUALS = {
  'Kampong Glam': ['#805725', '#FFF0D3', 'Golden-domed hall', 'obj-golden_dome_hall.webp'],
  Chinatown: ['#9B362C', '#FCE6DF', 'Temple courtyard', 'obj-chinese_temple.webp'],
  'MacRitchie Reservoir': ['#286750', '#E1F2DE', 'Reservoir bandstand', 'obj-region-macritchie.webp'],
  'Sentosa Beach': ['#A04F29', '#FFF0D8', 'Palawan lookouts', 'obj-region-palawan.webp'],
  'Bukit Timah': ['#575F27', '#F0F1D5', 'Rail Corridor cottage', 'obj-region-rail-cottage.webp'],
  'Sungei Buloh Wetlands': ['#37694E', '#E2EFDE', 'Mangrove birdwatching pod', 'obj-region-buloh-pod.webp'],
  'Jurong Forest': ['#536340', '#EAF0DD', 'Rasau boardwalk', 'obj-region-jurong-rasau.webp'],
  'Pulau Ubin': ['#6B5933', '#F1E8D3', 'Chek Jawa lookout', 'obj-region-chek-jawa.webp'],
  'Changi Coast': ['#276975', '#DFF3F2', 'Casuarina picnic coast', 'obj-region-changi-shade.webp'],
  'Marina Bay': ['#31578C', '#E1EDFA', 'Observation wheel', 'obj-observation_wheel.webp'],
  'Tekong Badlands': ['#8A4935', '#F3E6D7', 'Rusty tanks', 'obj-rusty_tank.webp'],
  'Gardens by the Bay': ['#6D4988', '#F0E6F7', 'Supertrees', 'obj-supertree_tall.webp'],
  'Coney Island': ['#35675E', '#E3F0E5', 'Casuarina shore', 'obj-region-coney.webp'],
  'Southern Islands': ['#2D6B82', '#E3F2F8', 'St John’s Island jetty', 'obj-region-st-johns.webp'],
  'The Shadow Rift': ['#69407D', '#F0E4F3', 'Rift obelisk', 'obj-rift_obelisk.webp'],
  'Punggol Waterway': ['#365B8F', '#E6EDF9', 'Punggol Point lookout', 'obj-region-punggol-lookout.webp'],
  'Kranji Farmlands': ['#756420', '#F6EFCE', 'Kranji farmhouse', 'obj-kranji_farmhouse.webp'],
  'Transit Road, Nee Soon Camp': ['#38615D', '#EBEFDD', 'Transit Road Flats', 'obj-transit_road_flats.webp'],
  'Mandai Rainforest': ['#2C6946', '#DBEEDC', 'Canopy course', 'obj-canopy_course_treetop_walk.webp'],
  'Tuas Docklands': ['#4D5C71', '#E4EDF0', 'Gantry crane', 'obj-gantry_crane.webp'],
  'Temasek Ruins': ['#825033', '#F2E7D6', 'Conservation shelter', 'obj-temasek_conservation_house.webp'],
  'The Celestial Peaks': ['#565791', '#EBE8FA', 'Celestial pavilion', 'obj-celestial_pavilion.webp'],
  'Pulau Hantu': ['#685173', '#EEE6F1', 'Intertidal lagoon', 'obj-region-hantu.webp'],
  'Wraith Run, Pulau Hantu': ['#754C70', '#F2E6EE', 'Wraith Run ghost bridge', 'obj-wraith_run_ghost_bridge.webp'],
  'The Wilderness': ['#843F38', '#F5E4DC', 'Stone barricades', 'obj-wall.webp'],
  'The Endless Gate': ['#765233', '#F5E6D3', 'Gate shrine', 'obj-gate_shrine.webp'],
};

const stationVisuals = new Map(RAIL_STATIONS.map(st => {
  const line = MRT_LINES[st.line];
  const landmark = st.codes.join(' · ') + (st.preview ? ' · Future station' : ' · ' + line.name);
  return [st.name, [line.text || line.colour, '#FFF4DF', landmark, MRT_STATION_ART[st.id] + '.webp']];
}));

export function districtVisual(name) {
  return Object.hasOwn(DISTRICT_VISUALS, name) ? DISTRICT_VISUALS[name] : stationVisuals.get(name) || null;
}

// The field guide can use a landscape painting or the landmark already in play.
const DISTRICT_SCENERY = {
  'Kampong Glam': 'assets/places/kampong-glam.webp',
  Chinatown: 'assets/places/chinatown.webp',
  'MacRitchie Reservoir': 'assets/places/macritchie.webp',
  'Marina Bay': 'assets/places/marina-bay.webp',
  'Transit Road, Nee Soon Camp': 'assets/places/transit-road.webp',
  'Sungei Buloh Wetlands': 'assets/postcards/island-wetlands.webp',
  'Pulau Ubin': 'assets/postcards/island-ubin.webp',
};

export function districtArtwork(name) {
  const district = districtVisual(name);
  if (!district) return null;
  const [ink, paper, landmark, file] = district;
  const src = file.startsWith('obj-mrt-entry-') ? stationArtSrc(file.slice(0, -5)) : `assets/world/${file}`;
  return { ink, paper, landmark, src, scenery: DISTRICT_SCENERY[name] };
}
