// The markers gearmark.js works out, as the bag, bank and shop cells draw them:
// a badge in the cell's corner, and a short tag beside the item's name at the
// top of its tooltip or hold card (the full verdict sits lower down, after the
// stats, which on a phone is often below the fold).
//
// Each badge is a small round sticker in the A-Worthy style, drawn rather than
// typed: a mint disc for up, coral for down, cream for "no change" and sky for
// another fighting style, with a navy ink edge, a white rim, a little shadow and
// a chunky rounded chevron (styles/gearcompare.css .gm-badge). The ▲ / ▼ text
// glyphs came out thin and plain in each phone's own font, and the owner found
// them ugly beside the sticker art. A word always goes with the shape or colour.
const MARKS = {
  up: { d: 'M4.4 10.2 8 6.6l3.6 3.6', w: 2.9 },
  down: { d: 'M4.4 6.4 8 10l3.6-3.6', w: 2.9 },
  same: { d: 'M4.8 6.4h6.4M4.8 9.8h6.4', w: 2.3 },
  style: { d: 'M4.2 5.8h7M9.4 3.9l1.9 1.9-1.9 1.9M11.8 10.2h-7M6.6 8.3l-1.9 1.9 1.9 1.9', w: 1.7 },
};

const svg = (kind) => {
  const { d, w } = MARKS[kind];
  return `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="#14202b" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};

/** A badge to sit beside words: 'up', 'down', 'same' or 'style' ('' for anything else). */
export const gearMarkIcon = (kind) => (MARKS[kind] ? `<span class="gm-badge gm-${kind}" aria-hidden="true">${svg(kind)}</span>` : '');

const CORNER = {
  up: 'Equip best would wear this in place of what you have on',
  down: 'Equip best rates this below what you have on',
};
const TAG = { up: 'Equip best would wear this', down: 'Equip best keeps yours' };

/** The cell's corner badge for a mark ('' for none). */
export const gearMarkHTML = (mark) => (CORNER[mark]
  ? `<span class="gear-${mark} gm-badge gm-${mark}" role="img" title="${CORNER[mark]}" aria-label="${CORNER[mark]}">${svg(mark)}</span>` : '');
/** The tag beside the name in a tooltip or hold card ('' for none). */
export const gearMarkTag = (mark) => (TAG[mark] ? ` <span class="gm-tag ${mark}">${gearMarkIcon(mark)}${TAG[mark]}</span>` : '');
