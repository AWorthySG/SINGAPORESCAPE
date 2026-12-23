// Each port teaches one local speciality. The forest trails also supply a
// fourth material in each country. No travel or terrain data is needed to
// show these drops in the skill catalogue while the player is at home.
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
];

export const PORT_BY_NODE = Object.fromEntries(PORT_RESOURCES.map(r => [r.id, r]));
export const PORT_BY_TOWN = Object.fromEntries(PORT_RESOURCES.filter(r => r.town).map(r => [r.town, r]));

export function portNode({ node, drop }) {
  const gives = node.type === 'hunt' ? [{ id: drop }, { id: 'feather', min: 2, max: 4, chance: 0.4 }] : drop;
  return { ...node, level: 1, gives };
}
