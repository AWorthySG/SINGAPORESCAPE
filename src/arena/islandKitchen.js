// The stall lends ingredients for a shift. Nothing in a player's backpack
// can be consumed or produced by a ticket.
export const SHIFT_MS = 180000;
export const ROTATION_MS = 45000;
export const TIPS_PER_TOKEN = 36;
export const STATIONS = ['Prep', 'Cook', 'Serve', 'Deliver'];
export const DISHES = [
  ['chicken_rice', 'Chicken', 'Poach'],
  ['kaya_toast', 'Bread', 'Toast'],
  ['laksa', 'Rice noodles', 'Simmer'],
  ['roti_prata', 'Dough', 'Fry'],
  ['satay', 'Skewers', 'Grill'],
  ['teh_tarik', 'Black tea', 'Pull'],
];
const toppings = ['Less sweet', 'Extra milk', 'No milk'];
const sides = ['More sambal', 'No chilli', 'Cucumber'];
const counters = ['Table 4', 'Table 9', 'Table 12', 'Bay pickup', 'MRT exit', 'Pier pickup'];

export function assignment(order, step = order.step) {
  if (step < 2) return DISHES[order.dish][step + 1];
  if (step === 2) return (order.dish === 5 ? toppings : order.dish === 1 ?
    ['No butter', 'Extra kaya', 'Less butter'] : sides)[order.extra];
  return counters[order.drop];
}

export function optionsFor(order) {
  const { step, dish, extra, drop } = order;
  const index = step < 2 ? dish : step === 2 ? extra : drop;
  const n = step === 2 ? 3 : step === 3 ? counters.length : DISHES.length;
  const choices = [];
  for (let i = 0; i < 3; i++) {
    const alt = (index + i) % n;
    choices.push(assignment({ ...order, [step < 2 ? 'dish' : step === 2 ? 'extra' : 'drop']: alt }));
  }
  const first = (order.position + step * 2) % 3;
  return choices.slice(first).concat(choices.slice(0, first));
}

export const roleAt = (step, round, crew) => crew[(step + round) % crew.length];
export const stationsOf = (id, round, crew) => STATIONS.filter((_, i) => roleAt(i, round, crew)?.id === id).join(' + ');
