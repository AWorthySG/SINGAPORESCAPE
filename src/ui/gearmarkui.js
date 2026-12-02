// The markers gearmark.js works out, as the bag, bank and shop cells draw them:
// a corner badge on the cell, and a short tag beside the item's name at the top
// of its tooltip or hold card (the full verdict and stat changes sit lower
// down, after the stats, which on a phone is often below the fold).
const BADGE = {
  up: '<span class="gear-up" title="Stronger base stats than what you are wearing">▲</span>',
  down: '<span class="gear-down" title="Weaker base stats than what you are wearing">▼</span>',
};
const TAG = {
  up: ' <span class="gm-tag up">▲ Stronger base stats</span>',
  down: ' <span class="gm-tag down">▼ Weaker base stats</span>',
};

/** The cell's corner badge for a mark ('' for none). */
export const gearMarkHTML = (mark) => BADGE[mark] || '';
/** The tag beside the name in a tooltip or hold card ('' for none). */
export const gearMarkTag = (mark) => TAG[mark] || '';
