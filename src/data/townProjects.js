// Finite public goals. Their costs are shared by the display and the API.
export const PROJECTS = [
  { id: 'kopitiam', name: 'Ang Mo Kio hawker centre', station: 'ang_mo_kio', object: 'hawker_centre',
    description: 'Build a shaded food centre. The breakfast counter will trade produce for hot meals.',
    costs: { logs: 10000, iron_bar: 5000, bamboo: 2500, coins: 1000000, kaya_toast: 500 },
    barter: ['kaya_toast', 4, 'nasi_lemak', 1] },
  { id: 'market', name: 'Mayflower wet market', station: 'mayflower', object: 'wet_market',
    description: 'Raise a market roof and open a tackle counter beside the seafood stalls.',
    costs: { bamboo: 500, bronze_bar: 100, logs: 850, coins: 12500 },
    barter: ['coins', 20, 'prawn_bait', 5] },
  { id: 'workshop', name: 'Chinatown community forge', station: 'chinatown', object: 'anvil',
    description: 'Fund a neighbourhood smith. Trade ore for finished bars after opening day.',
    costs: { iron_ore: 1800, logs: 900, bronze_bar: 600, coins: 60000 },
    barter: ['iron_ore', 6, 'iron_bar', 1] },
];
export const projectReady = (project, totals) =>
  Object.entries(project.costs).every(([id, goal]) => (totals?.[id] || 0) >= goal);
export function readNeighbourhoods(raw) {
  return {
    open: PROJECTS.filter(p => Array.isArray(raw?.open) && raw.open.includes(p.id)).map(p => p.id),
    rides: Number.isSafeInteger(raw?.rides) && raw.rides >= 0 ? raw.rides : 0,
    silent: raw?.silent === true,
    lastFind: typeof raw?.lastFind === 'string' ? raw.lastFind.slice(0, 64) : '',
  };
}
