import { TERRAIN as T } from '../data/world.js';
import { isTransitRoad, TRANSIT_DISTRICT } from './district-ground.js';

export const TRANSIT_ASPHALT = 0x889292;
export const GATE_STONE = 0x45414f;
const coast = (foam, opacity, shallows) => ({ foam, opacity, shallows });

function profile(ground, detail = {}) {
  return {
    colour: {
      [T.GRASS]: ground.grass, [T.DARKGRASS]: ground.dark, [T.PATH]: ground.path,
      [T.SAND]: ground.sand, [T.STONE]: ground.stone, [T.WATER]: ground.water, [T.WOOD]: ground.wood,
    },
    ...detail,
  };
}

const PALAWAN = profile({ grass: 0xa5b37a, dark: 0x879564, path: 0xd0b18b, sand: 0xf2deb2,
  stone: 0xdbccba, water: 0x49c8c1, wood: 0xc39e7b }, {
  sand: 'ripple', path: 'sand', shore: coast('#f2fbdf', .38, 0xb6d4af),
});
const SILOSO = profile({ grass: 0xa1ac72, dark: 0x838f64, path: 0xcaa783, sand: 0xffde9c,
  stone: 0xe2c9af, water: 0x46b9c7, wood: 0xc49b70 }, {
  sand: 'ripple', path: 'sand', paving: 'clay', shore: coast('#f7efcf', .37, 0xc3d1ad),
});
const HANTU = profile({ grass: 0x9c939f, dark: 0x847a93, path: 0xb5a09e, sand: 0xc7b5a1,
  stone: 0xaba09c, water: 0x71999b, wood: 0xa8927d }, {
  grass: 'bleak', sand: 'shingle', path: 'ruin', paving: 'ruin', shore: coast('#dbe9dc', .29, 0xa6bfad),
});
const SOUTHERN_COAST = profile({ grass: 0x9db283, dark: 0x869d76, path: 0xcbb089, sand: 0xe7d3a7,
  stone: 0xcac5b2, water: 0x76aab0, wood: 0xbf9b77 }, {
  sand: 'ripple', path: 'sand', shore: coast('#e9f5da', .35, 0xaed0bb),
});

const REGIONS = {
  'Kampong Glam': profile({ grass: 0xa8b883, dark: 0x8c9b72, path: 0xd4b698, sand: 0xdcc596, stone: 0xeac595,
    water: 0x82aeaa, wood: 0xc59c77 }, { path: 'clay', paving: 'clay' }),
  Chinatown: profile({ grass: 0xa3ae76, dark: 0x84916b, path: 0xc29a83, sand: 0xd0b594, stone: 0xd5ae98,
    water: 0x82a7a7, wood: 0xba9371 }, { path: 'clay', paving: 'clay' }),
  'Marina Bay': profile({ grass: 0xa7b98f, dark: 0x8fa380, path: 0xd9c7b1, sand: 0xe0cdb0, stone: 0xe2d6bf,
    water: 0x79a6ba, wood: 0xbea18d }, { grass: 'park', path: 'garden', paving: 'quay', shore: coast('#d4ecec', .29, 0xadc8c3) }),
  'Gardens by the Bay': profile({ grass: 0xa7bc86, dark: 0x859e78, path: 0xd6c19e, sand: 0xd8c5a4, stone: 0xcbceb3,
    water: 0x7ba39e, wood: 0xb5a38a }, { grass: 'park', path: 'garden', paving: 'granite', shore: coast('#d9edda', .27, 0xa9c5aa) }),
  'Bukit Timah': profile({ grass: 0x96a779, dark: 0x778e71, path: 0xbea17e, sand: 0xc9b399, stone: 0xb9b29c,
    water: 0x7ba2a4, wood: 0xb79670 }, { grass: 'woodland', sand: 'shingle', path: 'forest', paving: 'granite' }),
  'MacRitchie Reservoir': profile({ grass: 0x91a781, dark: 0x748e76, path: 0xbaad89, sand: 0xc9b995, stone: 0xc5c2ac,
    water: 0x719d98, wood: 0xb39572 }, { grass: 'woodland', sand: 'silt', path: 'forest', shore: coast('#dbe9cd', .23, 0xacbea7) }),
  'Jurong Forest': profile({ grass: 0x95a581, dark: 0x7b9075, path: 0xbba684, sand: 0xc8bca8, stone: 0xb9bcb1,
    water: 0x7ea39d, wood: 0xba9b75 }, { grass: 'woodland', sand: 'shingle', path: 'forest', paving: 'granite' }),
  'Mandai Rainforest': profile({ grass: 0x859972, dark: 0x687d5f, path: 0xb29878, sand: 0xccb294, stone: 0xb6b29b,
    water: 0x6c9894, wood: 0xae9475 }, { grass: 'woodland', path: 'forest', shore: coast('#d6e6c9', .23, 0xa7bda0) }),
  'Sungei Buloh Wetlands': profile({ grass: 0x94a47d, dark: 0x748e76, path: 0xb4a687, sand: 0xbaaa8e, stone: 0xb7bdab,
    water: 0x809990, wood: 0xb19278 }, { grass: 'wetland', sand: 'silt', path: 'earth', shore: coast('#d5e2c7', .22, 0xa5b49b) }),
  'Punggol Waterway': profile({ grass: 0xa1b386, dark: 0x879e7d, path: 0xcab79e, sand: 0xd2c4a4, stone: 0xbecbc2,
    water: 0x78a6aa, wood: 0xba9f80 }, { grass: 'wetland', sand: 'silt', path: 'garden', paving: 'quay', shore: coast('#e0f0db', .28, 0xb0cbaf) }),
  'Kranji Farmlands': profile({ grass: 0xaab476, dark: 0x959767, path: 0xc7a777, sand: 0xcebb91, stone: 0xc9b391,
    water: 0x82a399, wood: 0xbf9c72 }, { grass: 'field', path: 'earth', paving: 'clay', shore: coast('#e3edcf', .27, 0xb7c4a2) }),
  [TRANSIT_DISTRICT]: profile({ grass: 0x869d7a, dark: 0x708574, path: 0xbbac95, sand: 0xcfbd9c, stone: 0xaeb4af,
    water: 0x80a4a8, wood: 0xb59d83 }, { path: 'earth', paving: 'granite' }),
  'Sentosa Beach': PALAWAN,
  'Changi Coast': profile({ grass: 0x9eb082, dark: 0x849e7a, path: 0xc2ad90, sand: 0xe8dcc2, stone: 0xc6c4b8,
    water: 0x769db1, wood: 0xb39c87 }, { sand: 'shingle', path: 'sand', shore: coast('#e5f1e6', .35, 0xaec4c3) }),
  'Coney Island': profile({ grass: 0x989e75, dark: 0x808365, path: 0xb6a183, sand: 0xceb99a, stone: 0xbab9a5,
    water: 0x7ca8a5, wood: 0xb49a77 }, { grass: 'duff', sand: 'duff', path: 'forest', shore: coast('#e1eed7', .30, 0xb4c7ae) }),
  'Pulau Ubin': profile({ grass: 0x9cac78, dark: 0x829771, path: 0xbea486, sand: 0xcec19f, stone: 0xc3c0ae,
    water: 0x779e99, wood: 0xb59876 }, { grass: 'wetland', sand: 'shingle', path: 'earth', paving: 'granite', shore: coast('#dce9ca', .27, 0xa6bea4) }),
  'Southern Islands': SOUTHERN_COAST,
  'Pulau Hantu': HANTU,
  'Wraith Run, Pulau Hantu': { ...HANTU, colour: { ...HANTU.colour, [T.STONE]: 0xaaa0a5, [T.PATH]: 0xae9aa2 } },
  'Tuas Docklands': profile({ grass: 0x98a281, dark: 0x828d7b, path: 0xb5a99a, sand: 0xc2b8a6, stone: 0xb6bfba,
    water: 0x7497a8, wood: 0xa99787 }, { sand: 'shingle', path: 'scree', paving: 'quay', shore: coast('#d8e8e4', .27, 0xa5b6b5) }),
  'Temasek Ruins': profile({ grass: 0xa6aa80, dark: 0x92927a, path: 0xc2ab83, sand: 0xd1bb96, stone: 0xcdba9e,
    water: 0x7da1a0, wood: 0xb69b77 }, { sand: 'shingle', path: 'ruin', paving: 'ruin' }),
  'Tekong Badlands': profile({ grass: 0xa5a07d, dark: 0x8c8970, path: 0xb7a18a, sand: 0xc8b293, stone: 0xb8a38f,
    water: 0x789b9c, wood: 0xb49b7a }, { grass: 'bleak', sand: 'shingle', path: 'scree', paving: 'ruin', shore: coast('#dce8d5', .26, 0xadbba7) }),
  'The Wilderness': profile({ grass: 0xa19e79, dark: 0x858670, path: 0xbfa88c, sand: 0xc8bd98, stone: 0xb9aa96,
    water: 0x7e9d9e, wood: 0xab957c }, { grass: 'bleak', sand: 'shingle', path: 'ruin', paving: 'ruin' }),
  'The Shadow Rift': profile({ grass: 0x9b91a0, dark: 0x81758f, path: 0xaa96a0, sand: 0xbba4a5, stone: 0xb5a0af,
    water: 0x757d9e, wood: 0xa38f9a }, { grass: 'bleak', path: 'ruin', paving: 'ruin', shore: coast('#d8d5eb', .26, 0xa8aac4) }),
  'The Celestial Peaks': profile({ grass: 0xaebdaf, dark: 0x8fa79e, path: 0xbcc3bf, sand: 0xcbd0cb, stone: 0xc1cbd1,
    water: 0x8faec2, wood: 0xb0a99a }, { grass: 'alpine', sand: 'shingle', path: 'scree', paving: 'natural', shore: coast('#e5eff5', .29, 0xb6ced1) }),
  'The Endless Gate': profile({ stone: GATE_STONE, water: 0x6c7896 }, { paving: 'gate', shore: coast('#d1cce2', .23, 0xa1adc2) }),
};

// Siloso includes Lifeguard Darren's beach in regionQuests.js. The island
// boxes follow their parcels in worldlayout.js. These bounds affect art only.
const AREAS = {
  'Sentosa Beach': [[30, 91, 70, 103, SILOSO]],
  'Pulau Hantu': [[127, 18, 149, 41, { ...HANTU, colour: { ...HANTU.colour, [T.WATER]: 0x7b8c9f },
    shore: coast('#dce4df', .25, 0xaebbb5) }]],
  'Southern Islands': [
    // Kusu's sand and temple paths, then Semakau's tidal stone and silt.
    [18, 216, 66, 249, profile({ grass: 0xa2b181, dark: 0x82996f, path: 0xcab292, sand: 0xe0cfa8,
      stone: 0xcfb99f, water: 0x79a9a7, wood: 0xb79a77 }, { sand: 'shingle', path: 'clay', paving: 'clay', shore: coast('#e9f1d5', .33, 0xb1cdb0) })],
    [37, 250, 78, 279, profile({ grass: 0x97a781, dark: 0x7f9577, path: 0xb5a995, sand: 0xc6bda5,
      stone: 0xb8bbb0, water: 0x779b9f, wood: 0xaf9a82 }, { grass: 'wetland', sand: 'silt', path: 'earth', paving: 'quay', shore: coast('#dde8ce', .28, 0xa9bfaa) })],
    // Lazarus's brighter beach and the Sisters' reef shallows.
    [127, 204, 180, 245, profile({ grass: 0xacb786, dark: 0x92a078, path: 0xd2b993, sand: 0xf1e1bb,
      stone: 0xd8c9b2, water: 0x78b5b8, wood: 0xc1a184 }, { sand: 'ripple', path: 'sand', shore: coast('#f3fade', .38, 0xb8d7bd) })],
    [127, 246, 188, 279, profile({ grass: 0x9cad80, dark: 0x7e9a73, path: 0xbfa987, sand: 0xe0d5b3,
      stone: 0xc3c0ad, water: 0x70a4ac, wood: 0xb49d82 }, { sand: 'shingle', path: 'sand', shore: coast('#e6f0d3', .32, 0xa9cbb0) })],
  ],
};

function blendColour(start, end, fraction) {
  if (start === undefined || end === undefined) return end;
  let packed = 0;
  for (const shift of [16, 8, 0]) {
    const a = (start >> shift) & 255, b = (end >> shift) & 255;
    packed |= Math.round(a + (b - a) * fraction) << shift;
  }
  return packed;
}

// Step into a local palette over three tiles so a parcel's rectangular
// bounds cannot draw a hard line across open water.
const authoredAreas = Object.fromEntries(Object.entries(AREAS).map(([name, entries]) => [name, entries.map(([x0, y0, x1, y1, style]) => {
  const base = REGIONS[name].colour;
  const palettes = [.25, .5, .75].map((fraction) => ({ ...style, colour: Object.fromEntries(
    Object.entries(style.colour).map(([terrain, colour]) => [terrain, blendColour(base[terrain], colour, fraction)]),
  ) }));
  return [x0, y0, x1, y1, [...palettes, style]];
})]));

const remappedAreas = new WeakMap();
function areasFor(world) {
  if (!world?.authoredTile) return authoredAreas;
  let areas = remappedAreas.get(world);
  if (areas) return areas;
  areas = Object.fromEntries(Object.entries(authoredAreas).map(([name, entries]) => [name, entries.map(([x0, y0, x1, y1, styles]) => {
    const origin = { x: x0, y: y0 }, at = world.authoredTile(origin) || origin;
    const dx = at.x - x0, dy = at.y - y0;
    return [at.x, at.y, x1 + dx, y1 + dy, styles];
  })]));
  remappedAreas.set(world, areas);
  return areas;
}

/** Ground art only. Coordinates are tiles in the world's active layout. */
export function regionalGroundProfile(world, zone, x, y) {
  const name = typeof zone === 'string' ? zone : zone?.name;
  if (!Object.hasOwn(REGIONS, name)) return undefined;
  if (Object.hasOwn(authoredAreas, name)) {
    for (const [x0, y0, x1, y1, styles] of areasFor(world)[name]) {
      const edge = Math.min(x - x0, y - y0, x1 - x, y1 - y);
      if (edge >= 0) return styles[Math.min(3, Math.floor(edge))];
    }
  }
  return REGIONS[name];
}

export function regionalGroundColour(world, zone, x, y, terrain) {
  const district = zone === TRANSIT_DISTRICT ? world?.zoneAt?.(x, y) : zone;
  return isTransitRoad(district, terrain, y) ? TRANSIT_ASPHALT : regionalGroundProfile(world, zone, x, y)?.colour[terrain];
}

export function regionalShoreStyle(world, zone, x, y) {
  return regionalGroundProfile(world, zone, x, y)?.shore;
}
