import { spaceResources } from './resourcelevels.js';

// No travel or terrain data is needed to show these drops in the skill
// catalogue while the player is at home.
const tree = {
  type: 'tree', skill: 'woodcutting', verb: 'Chop down', emoji: '🌳', tool: 'axe', blocking: true,
  lowChance: 0.42, highChance: 0.92, depleteChance: 0.2, respawn: 8, xp: 34,
};
const seam = {
  type: 'rock', skill: 'mining', verb: 'Mine', emoji: '🪨', tool: 'pickaxe', blocking: true,
  lowChance: 0.4, highChance: 0.95, depleteChance: 1, respawn: 5, xp: 17.5,
};
const patch = {
  type: 'forage', skill: 'foraging', verb: 'Forage', emoji: '🌿', blocking: false, picks: 8, respawn: 10, xp: 55,
};
const trail = {
  type: 'hunt', skill: 'hunter', tracking: true, lowChance: 0.45, highChance: 0.95,
  depleteChance: 0.15, respawn: 8, xp: 35,
};
const garden = { ...patch, type: 'garden', skill: 'farming', verb: 'Harvest', emoji: '🪴' };
const reclaim = { ...patch, type: 'reclaim', skill: 'freeganism', verb: 'Reclaim', emoji: '♻️' };

// Additional harvests belong to one named place. Only the original town
// specialities below have a town key, so a second harvest never replaces a
// raid's supply requirement. Level numbers here use the shared resource tiers.
export const PORT_EXTRAS = [
  {
    country: 'Malaysia', location: 'Johor Bahru', id: 'josapine_bed',
    node: { ...garden, name: 'Johor Josapine bed', label: 'Josapine', fibre: 'sugarcane',
      examine: 'Farmers strip the long leaves after the pineapple harvest. Cut a stalk of cane from the border too.' },
    drop: 'josapine_fibre', name: 'Josapine leaf fibre', icon: '🍍', value: 12,
    result: 'reed_paper', qty: 3, count: 2, use: 'Press two bundles into three sheets of reed paper.',
  },
  {
    country: 'Malaysia', location: 'Melaka', id: 'melaka_pottery_dig',
    node: { name: 'Melaka riverside pottery dig', label: 'Pottery', type: 'dig', skill: 'archaeology',
      verb: 'Excavate', emoji: '🏺', blocking: false, tool: 'trowel', site: 'coastal_midden',
      level: 15, xp: 136, color: '#63a7d8', depleteChance: 0, respawn: 0,
      examine: 'Blue and white pottery peeks out of a riverbank where fishing families once repaired their nets.' },
    drop: 'melaka_sherd', name: 'Melaka blueware sherd', icon: '🏺', value: 25,
    result: 'porcelain_tea_cup', qty: 1, count: 6, use: 'Match six sherds and mend them into a porcelain tea cup.',
  },
  {
    country: 'Malaysia', location: 'George Town', id: 'penang_spice_crate',
    node: { ...reclaim, name: 'Penang spice sharing crate', label: 'Spices', variant: 'tray',
      level: 7, xp: 80, fibre: 'roasted_barley', offers: [{ id: 'rescue_grapes', chance: 0.08, rare: true, offer: true }],
      examine: 'Market traders share small nutmegs in their husks and sealed sachets of roasted barley.' },
    drop: 'penang_nutmeg', name: 'Penang nutmeg fruit', icon: '🌰', value: 30,
    result: 'nutmeg', qty: 1, count: 8, use: 'Shell and dry eight small fruits for one portion of nutmeg.',
  },
  {
    country: 'Malaysia', location: 'Perak Highlands', id: 'perak_china_clay',
    node: { ...seam, name: 'Perak china clay deposit', label: 'China clay', ore: '#e7f0fa',
      level: 50, xp: 53, lowChance: 0.2, highChance: 0.65, respawn: 8,
      examine: 'A white seam runs between slabs of weathered granite. The fine clay fires to a translucent white.' },
    drop: 'perak_kaolin', name: 'Perak china clay', icon: '⚪', value: 36,
    result: 'kaolin', qty: 1, count: 2, use: 'Wash two lumps to recover one portion of fine kaolin.',
  },
  {
    country: 'Malaysia', location: 'Titiwangsa Ridge', id: 'titiwangsa_ginger',
    node: { ...patch, name: 'Titiwangsa ginger bank', label: 'Ridge ginger', fibre: 'rush_fibre',
      level: 70, xp: 665, respawn: 15,
      examine: 'Look beneath the crimson flowers for a fragrant piece of ginger. The stream bank also supplies rushes.' },
    drop: 'ridge_ginger', name: 'Titiwangsa ginger knob', icon: '🫚', value: 65,
    result: 'glade_ginger', qty: 1, count: 6, use: 'Clean six small knobs for one portion of glade ginger.',
  },
  {
    country: 'Malaysia', location: 'Endau Forest', id: 'endau_merbau',
    node: { ...tree, name: 'Endau merbau tree', label: 'Merbau', level: 50, xp: 125,
      lowChance: 0.15, highChance: 0.58, depleteChance: 0.09, respawn: 26,
      examine: 'Beneath the spreading canopy, the dark heartwood is flecked with tiny gold streaks.' },
    drop: 'merbau_logs', name: 'Endau merbau logs', icon: '🪵', value: 32,
    result: 'arrow_shaft', qty: 42, use: 'Split a straight log into 42 arrow shafts.',
  },
  {
    country: 'Indonesia', location: 'Batam', id: 'batam_cable_bin',
    node: { ...reclaim, name: 'Batam shipyard offcuts', label: 'Offcuts', variant: 'salvage', fibre: 'bronze_nails',
      examine: 'The boatbuilders leave short coils of spare copper wire and unused bronze nails in this sharing bin.' },
    drop: 'batam_copper_wire', name: 'Batam copper coil', icon: '🧲', value: 12,
    result: 'scrap_parts', qty: 1, count: 3, use: 'Shape three coils into a set of scrap parts for tinkering.',
  },
  {
    country: 'Indonesia', location: 'Tanjung Pinang', id: 'penyengat_glass_bed',
    node: { name: 'Penyengat glass bed', label: 'Cobalt glass', type: 'dive', skill: 'diving',
      verb: 'Dive', emoji: '🤿', blocking: false, tool: 'divegear',
      level: 12, xp: 136, color: '#56cbea', depleteChance: 0, respawn: 0,
      examine: 'Cobalt glass glitters among the pebbles. Years of tides have worn its edges smooth.' },
    drop: 'penyengat_sea_glass', name: 'Penyengat cobalt glass', icon: '🔷', value: 10,
    result: 'molten_glass', qty: 1, count: 2, use: 'Melt two pieces into one batch of glass for glassblowing.',
  },
  {
    country: 'Indonesia', location: 'Pekanbaru', id: 'siak_liberica',
    node: { ...garden, name: 'Siak Liberica garden', label: 'Liberica', fibre: 'sugarcane',
      level: 22, xp: 155, respawn: 12,
      examine: 'Ripe Liberica cherries cluster on the lower branches. Sugarcane shades the edge of the plot.' },
    drop: 'liberica_berries', name: 'Siak Liberica bunch', icon: '🍒', value: 22,
    result: 'coffee_cherries', qty: 2, use: 'Sort one bunch into two portions of coffee cherries for kopi.',
  },
  {
    country: 'Indonesia', location: 'Siak Wetlands', id: 'siak_stork_perch',
    node: { ...trail, name: 'Siak stork perch', color: '#f99d50', level: 40, xp: 120,
      lowChance: 0.25, highChance: 0.8, respawn: 14,
      examine: 'Follow the long toe prints into the reeds and collect the black-tipped feathers left by moulting storks.' },
    drop: 'stork_plume', name: 'Siak stork plume', icon: '🪶', value: 28,
    result: 'feather', qty: 14, use: 'Trim a long plume into fourteen fletching feathers.',
  },
  {
    country: 'Indonesia', location: 'Bintan Highlands', id: 'bintan_laterite',
    node: { ...seam, name: 'Bintan red earth bank', label: 'Red earth', ore: '#e77744',
      level: 24, xp: 38, lowChance: 0.32, highChance: 0.82, respawn: 8,
      examine: 'Rain has cut deep channels through the rusty laterite, exposing pockets of red clay.' },
    drop: 'bintan_clay', name: 'Bintan red earth', icon: '🟠', value: 16,
    result: 'ochre_clay', qty: 2, use: 'Sift one clod into two portions of ochre clay for bricks.',
  },
  {
    country: 'Indonesia', location: 'Riau Lowlands', id: 'riau_manau',
    node: { ...patch, name: 'Riau manau thicket', label: 'Manau', fibre: 'paper_reed', level: 18, xp: 128, respawn: 12,
      examine: 'Long canes arch over a bed of reeds. Gather the flexible ends for weaving.' },
    drop: 'manau_cane', name: 'Riau manau cane', icon: '🎋', value: 21,
    result: 'rattan_fibre', qty: 1, use: 'Strip one cane into a bundle of rattan fibre.',
  },
];

export const PORT_RESOURCES = [
  {
    town: 'johor_bahru', country: 'Malaysia', location: 'Johor Bahru', id: 'danga_resak',
    node: { ...tree, name: 'Danga resak tree', label: 'Resak', examine: 'A broad crown shades golden, resin-rich timber.' },
    drop: 'resak_logs', name: 'Danga resak logs', icon: '🪵', value: 16,
    result: 'arrow_shaft', qty: 20, use: 'Cut one log into 20 arrow shafts.',
  },
  {
    town: 'melaka', country: 'Malaysia', location: 'Melaka', id: 'jonker_seam',
    node: { ...seam, name: 'Jonker cassiterite seam', label: 'Cassiterite', ore: '#d99a5a',
      examine: 'Dark, glassy crystals of tin ore run through this pale outcrop.' },
    drop: 'jonker_cassiterite', name: 'Jonker cassiterite', icon: '💎', value: 9,
    result: 'tin_ore', qty: 3, use: 'Crush one crystal into three pieces of tin ore.',
  },
  {
    town: 'george_town', country: 'Malaysia', location: 'George Town', id: 'penang_telang',
    node: { ...patch, name: 'Penang telang vine', label: 'Telang', fibre: 'paper_reed',
      examine: 'Butterfly pea flowers wind around the reeds. Pick the deep blue petals.' },
    drop: 'telang_petals', name: 'Penang telang petals', icon: '🪻', value: 10,
    result: 'butterfly_pea', qty: 1, count: 8, use: 'Dry eight handfuls into one portion of butterfly pea.',
  },
  {
    country: 'Malaysia', location: 'Perak Highlands', id: 'perak_argus',
    node: { ...trail, name: 'Perak argus trail', color: '#db9943',
      examine: 'A fan of spotted feathers marks the display ground of a great argus.' },
    drop: 'argus_plume', name: 'Perak argus plume', icon: '🪶', value: 18,
    result: 'feather', qty: 10, use: 'Trim a plume into ten fletching feathers.',
  },
  {
    town: 'batam', country: 'Indonesia', location: 'Batam', id: 'barelang_seam',
    node: { ...seam, name: 'Barelang malachite seam', label: 'Malachite', ore: '#2bddac',
      examine: 'Bright rings of malachite reveal a rich copper deposit.' },
    drop: 'barelang_malachite', name: 'Barelang malachite', icon: '💎', value: 9,
    result: 'copper_ore', qty: 3, use: 'Break one nodule into three pieces of copper ore.',
  },
  {
    town: 'tanjung_pinang', country: 'Indonesia', location: 'Tanjung Pinang', id: 'bintan_pandan',
    node: { ...patch, name: 'Bintan sea pandan', label: 'Sea pandan', fibre: 'paper_reed',
      examine: 'Long salt-tolerant leaves grow among the beach reeds. The islanders weave them into mats.' },
    drop: 'pandan_strips', name: 'Bintan pandan strips', icon: '🌿', value: 12,
    result: 'reed_paper', qty: 2, count: 2, use: 'Press two bundles of strips into two sheets of reed paper.',
  },
  {
    town: 'pekanbaru', country: 'Indonesia', location: 'Pekanbaru', id: 'siak_roost',
    node: { ...trail, name: 'Siak kingfisher roost', color: '#198dd4',
      examine: 'Look for bright blue plumes where the kingfishers perch above the river.' },
    drop: 'siak_plume', name: 'Siak kingfisher plume', icon: '🪶', value: 14,
    result: 'feather', qty: 8, use: 'Trim a plume into eight fletching feathers.',
  },
  {
    country: 'Indonesia', location: 'Riau Lowlands', id: 'riau_kempas',
    node: { ...tree, name: 'Riau kempas tree', label: 'Kempas', examine: 'Buttress roots support a tall trunk of red hardwood.' },
    drop: 'kempas_logs', name: 'Riau kempas logs', icon: '🪵', value: 15,
    result: 'arrow_shaft', qty: 18, use: 'Cut one log into 18 arrow shafts.',
  },
  ...PORT_EXTRAS,
];

export const PORT_BY_NODE = Object.fromEntries(PORT_RESOURCES.map(r => [r.id, r]));
export const PORT_BY_TOWN = Object.fromEntries(PORT_RESOURCES.filter(r => r.town).map(r => [r.town, r]));

export function portNode({ node, drop }) {
  if (node.type === 'dig' || node.type === 'dive') {
    const { level, xp, ...site } = node;
    return { ...site, catches: spaceResources([{ id: drop, level, xp, weight: 1 }]) };
  }
  const gives = node.type === 'hunt' ? [{ id: drop }, { id: 'feather', min: 2, max: 4, chance: 0.4 }] : drop;
  return spaceResources([{ level: 1, ...node, gives }])[0];
}
