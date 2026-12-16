import { TRADE_WORKSHOPS } from './islandTrades.js';
import { alignResourceXp, spaceResources } from './resourcelevels.js';
import { TEXTILE_PROJECTS } from './textiles.js';
import { SAILING_PRACTICE } from './sailing.js';

export const ISLAND_LIFE = [
  { id: 'sailing', name: 'Sailing', icon: '⛵', color: '#276c80', group: 'other', desc: 'Read wind and tide, chart new landings and bring home supplies for kite makers and hawkers.' },
  { id: 'photography', name: 'Photography', icon: '📷', color: '#785366', group: 'other', desc: 'Follow photo walks and collect your own island pictures for the home album.' },
  { id: 'textile_arts', name: 'Textile Arts', icon: '🧵', color: '#94475b', group: 'making', desc: 'Learn wax resist, print dyed scarves and make hangings for your home.' },
  { id: 'music', name: 'Music', icon: '🎵', color: '#846129', group: 'other', desc: 'Follow a tune one note at a time and play for the hawker crowd.' },
];

export const ISLAND_BY_ID = Object.fromEntries(ISLAND_LIFE.map((s) => [s.id, s]));
export const LOOM = { x: 69, y: 49, name: 'Kampong Glam market', level: 1 };
export const LOOMS = spaceResources([LOOM, { x: 75, y: 53, name: 'Chinatown textile workshop', level: 8 }]);
export const STAGES = spaceResources([
  { id: 'kampong', x: 64, y: 56, name: 'Kampong Glam hawker lane', level: 1 },
  { id: 'marina', x: 194, y: 144, name: 'Marina Bay hawker centre', level: 3 },
  { id: 'sentosa', x: 58, y: 93, name: 'Sentosa beach stage', level: 10 },
  { id: 'evening_gardens', x: 169, y: 135, name: 'Marina Bay Evening Gardens', level: 1 },
]);
export const LANDINGS = {
  changi: { x: 294, y: 47, name: 'Changi landing' },
  ubin: { x: 193, y: 53, name: 'Pulau Ubin landing' },
  cove: { x: 291, y: 55, name: 'Changi shell cove' },
  marina: { x: 193, y: 150, name: 'Marina Bay landing' },
  sentosa: { x: 56, y: 94, name: 'Sentosa landing' },
};
export const SAILING_ITEMS = {
  drift_bamboo: { name: 'Drift bamboo', icon: '🎋', value: 8, stackable: true, tags: ['sailing'],
    examine: 'A hollow cane picked up in the channel between Changi and Pulau Ubin. Split it into springy ribs for a wau kite.' },
  sea_salt_flakes: { name: 'Sea salt flakes', icon: '🧂', value: 12, stackable: true, tags: ['sailing', 'ingredient'],
    examine: 'Thin crystals from the sunlit shallows of Changi shell cove. A pinch brings out the flavour of a hawker dish.' },
  sailcloth_offcut: { name: 'Sailcloth offcut', icon: '🧵', value: 18, stackable: true, tags: ['sailing'],
    examine: 'A strip of canvas from the sail loft on the Changi–Marina Bay route. Light and tough enough for a wau kite.' },
  straits_spice: { name: 'Straits spice', icon: '🌶️', value: 26, stackable: true, tags: ['sailing', 'ingredient'],
    examine: 'A fragrant spice blend from the trading boats between Marina Bay and Sentosa. Steep it in tea or season a pot of biryani.' },
};
export const VOYAGES = spaceResources([
  { id: 'ubin', from: 'changi', to: 'ubin', level: 1, course: [0, 1, 0], xp: 18, freight: 70, find: 'drift_bamboo' },
  { id: 'changi', from: 'ubin', to: 'changi', level: 1, course: [1, 0, 1], xp: 18, freight: 70, find: 'drift_bamboo' },
  { id: 'cove', from: 'changi', to: 'cove', requires: 'ubin', level: 3, course: [1, 1, 0, 1], xp: 32, find: 'sea_salt_flakes' },
  { id: 'cove_return', from: 'cove', to: 'changi', level: 3, course: [0, 1, 0, 0], xp: 32, find: 'sea_salt_flakes' },
  { id: 'marina', from: 'changi', to: 'marina', requires: 'ubin', level: 8, course: [0, 1, 1, 0, 1], xp: 65, freight: 145, find: 'sailcloth_offcut' },
  { id: 'marina_return', from: 'marina', to: 'changi', level: 8, course: [1, 0, 0, 1, 0], xp: 65, freight: 145, find: 'sailcloth_offcut' },
  { id: 'sentosa', from: 'marina', to: 'sentosa', requires: 'marina', level: 15, course: [1, 1, 0, 1, 0, 0], xp: 105, freight: 250, find: 'straits_spice' },
  { id: 'sentosa_return', from: 'sentosa', to: 'marina', level: 15, course: [0, 1, 0, 0, 1, 1], xp: 105, freight: 250, find: 'straits_spice' },
]);
alignResourceXp([...VOYAGES, ...SAILING_PRACTICE]);
export const repeatVoyageXp = voyage => Math.max(3, Math.round(voyage.xp / 4));
export const SAILING_FINDS = Object.keys(SAILING_ITEMS).map(id => {
  const voyages = VOYAGES.filter(v => v.find === id);
  return { id, level: voyages[0].level, xp: repeatVoyageXp(voyages[0]), voyages };
});
export const PHOTO_ASSIGNMENTS = spaceResources([
  { id: 'dome', name: 'Golden dome at dusk', detail: 'Stand at the hall’s south entrance at dusk (17:00–20:00 on the island clock).', x: 62, y: 82, range: 4, dusk: true, level: 1, xp: 32, art: 'island-dome', subject: 'golden_dome_hall' },
  { id: 'market', name: 'Market colours', detail: 'Frame a postcard near the Kampong Glam food stall.', x: 64, y: 62, range: 5, level: 1, xp: 24, art: 'island-market' },
  { id: 'ubin', name: 'Pulau Ubin landing', detail: 'Take a postcard from the landing at Pulau Ubin.', x: 193, y: 53, range: 5, level: 2, xp: 38, art: 'island-ubin' },
  { id: 'wetlands', name: 'Light over the wetlands', detail: 'Take a postcard near the Sungei Buloh boardwalk entrance.', x: 40, y: 149, range: 6, level: 3, xp: 54, art: 'island-wetlands' },
  { id: 'playground', name: 'The mosaic dragon', detail: 'Take a postcard at the dragon playground south of Kampong Glam.', x: 49, y: 74, range: 4, level: 7, xp: 72, art: 'obj-dragon_playground', worldArt: true, subject: 'dragon_playground' },
  { id: 'temple', name: 'Chinatown temple', detail: 'Take a postcard outside the clan temple in Chinatown.', x: 83, y: 57, range: 4, level: 10, xp: 96, art: 'obj-chinese_temple', worldArt: true, subject: 'chinese_temple' },
  { id: 'wheel', name: 'Marina Bay blue hour', detail: 'Photograph the observation wheel at dusk (17:00–20:00).', x: 199, y: 162, range: 4, dusk: true, level: 14, xp: 125, art: 'obj-observation_wheel', worldArt: true, subject: 'observation_wheel' },
  { id: 'gardens', name: 'Gardens under glass', detail: 'Take a postcard in front of the Flower Dome.', x: 350, y: 32, range: 4, level: 20, xp: 165, art: 'obj-flower_dome', worldArt: true, subject: 'flower_dome' },
  // Orchid Breeding's Botanic orchid house (src/game/orchids.js): only while an orchid there is in bloom.
  { id: 'orchids', name: 'Orchids in bloom', detail: 'Photograph the Botanic orchid house, west of Bukit Timah MRT, while an orchid there is in bloom.', x: 49, y: 22, range: 5, bloom: true, level: 5, xp: 60, art: 'obj-orchid_planter', worldArt: true },
  // Songbird Keeping's bird corner (src/game/songbirds.js): only on contest Sunday.
  { id: 'birdcorner', name: 'Sunday at the bird corner', detail: 'Photograph the Kampong Glam bird corner on a Sunday, when the singing contest is on.', x: 48, y: 58, range: 5, sunday: true, level: 4, xp: 48, art: 'obj-birdcage_pole', worldArt: true },
  { id: 'tea_counter', name: 'Tea in Kampong Glam', detail: 'Frame a postcard near the public tea counter in Kampong Glam.', x: TRADE_WORKSHOPS.tea_blending.x, y: TRADE_WORKSHOPS.tea_blending.y, range: 3, level: 3, xp: 42, art: 'obj-tea_counter', worldArt: true },
  { id: 'coastal_herbs', name: 'Leaves by the boardwalk', detail: 'Frame the coastal herbs from just east of the Sungei Buloh boardwalk entrance.', x: 48, y: 150, range: 1, level: 11, xp: 103, art: 'obj-coastal_herb_bank', worldArt: true },
  { id: 'evening_gardens', name: 'The Evening Gardens fountain', detail: 'Take a postcard beside the fountain in Marina Bay’s Evening Gardens, west of the promenade.', x: 169, y: 137, range: 3, level: 2, xp: 38, art: 'obj-fountain_small', worldArt: true },
]);
// Commission prices retain their original values when an album print gains XP.
for (const photo of PHOTO_ASSIGNMENTS) photo.orderCoins = Math.round(photo.xp * 1.5);
alignResourceXp(PHOTO_ASSIGNMENTS);
export const islandPhotoArt = (assignment) => `assets/${assignment.worldArt ? 'world' : 'postcards'}/${assignment.art}.webp`;
export const PATTERNS = spaceResources([
  { id: 'chilli', name: 'Chilli flower', level: 1, xp: 22, dye: 'chilli', colours: ['#a24849', '#f3d49a'] },
  { id: 'pandan', name: 'Pandan leaf', level: 3, xp: 36, dye: 'pandan_leaves', colours: ['#396b58', '#f7dca1'] },
  { id: 'sireh', name: 'Sireh star', level: 5, xp: 52, dye: 'sireh_leaf', colours: ['#365c78', '#add9be'] },
  { id: 'butterfly', name: 'Butterfly pea indigo', level: 8, xp: 78, dye: 'butterfly_pea', reward: 'batik_bloom_ring', art: 'pandan', hue: 108, colours: ['#484b91', '#b9a4df'] },
  { id: 'ginger', name: 'Torch ginger bloom', level: 15, xp: 118, dye: 'torch_ginger', art: 'chilli', hue: -28, colours: ['#9d496f', '#f7c8a8'] },
  { id: 'mangosteen', name: 'Mangosteen night', level: 22, xp: 158, dye: 'mangosteen', reward: 'batik_night_amulet', art: 'sireh', hue: 58, colours: ['#604961', '#dcc3a5'] },
  // Dyed with Orchid Breeding's dancing lady sprays (orchids.js).
  { id: 'orchid', name: 'Dancing lady orchid', level: 12, xp: 100, dye: 'dancing_lady_spray', art: 'chilli', hue: 40, colours: ['#c8941a', '#f8e8a0'] },
  { id: 'roselle', name: 'Roselle crimson', level: 9, xp: 82, dye: 'roselle_calyx', art: 'chilli', hue: -14, colours: ['#8b2e53', '#fbcaaf'] },
  { id: 'cloudleaf', name: 'Cloudleaf silver', level: 18, xp: 139, dye: 'cloudleaf', art: 'pandan', hue: 52, colours: ['#518b93', '#dcebe7'] },
]);
// A print and a project share one Textile Arts progression. Keep the original
// order payments and first-completion bonuses independent of the base XP.
for (const p of PATTERNS) p.orderCoins = Math.round(p.xp * 1.5);
for (const project of TEXTILE_PROJECTS) project.firstXp = project.xp;
alignResourceXp([...PATTERNS, ...TEXTILE_PROJECTS]);

export const TUNES = spaceResources([
  { id: 'kopi', name: 'Kopi Waltz', notes: [0, 1, 2, 1], level: 1, xp: 17, tip: 12 },
  { id: 'market', name: 'Market Steps', notes: [1, 0, 2, 1, 0], level: 3, xp: 29, tip: 21 },
  { id: 'harbour', name: 'Harbour Lights', notes: [2, 1, 2, 0, 1, 2], level: 5, xp: 44, tip: 34 },
  { id: 'rain', name: 'Rain on the Roof', notes: [0, 2, 1, 0, 0, 2, 1], level: 8, xp: 69, tip: 56, stage: 'marina' },
  { id: 'tide', name: 'Sentosa Tide', notes: [1, 2, 0, 2, 1, 0, 1, 2], level: 12, xp: 92, tip: 74, stage: 'sentosa' },
  { id: 'lanterns', name: 'Lantern Procession', notes: [2, 0, 1, 2, 2, 0, 1, 0, 2], level: 18, xp: 133, tip: 106, stage: 'marina' },
  // Taught by a songbird with its full song (Songbird Keeping, src/game/songbirds.js).
  { id: 'merbok', name: 'Merbok\'s Call', notes: [0, 2, 0, 2, 1, 0], level: 6, xp: 56, tip: 45, songbird: true },
  { id: 'tea_lane', name: 'Tea Lane Jig', notes: [0, 1, 1, 2, 1, 0], level: 7, xp: 63, tip: 48, stage: 'kampong' },
  { id: 'moon_moths', name: 'Moon Moths', notes: [1, 2, 1, 0, 2, 2, 1, 0], level: 16, xp: 119, tip: 94, stage: 'sentosa' },
]);
