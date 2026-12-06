// How many canvas pixels the world is drawn with, per CSS pixel (main.js resize).
// Drawing cost grows with the canvas's pixel count, so it is kept within a
// budget: big or very sharp screens draw at a slightly lower resolution (the
// browser scales it up). Phones and tablets (a touch screen) are where it
// matters most: once the frame-rate governor has had to trim the decoration
// (governor.js), they also come down from 2x to 1.5x, which halves the pixels
// per frame and keeps the lettering sharp; the governor's own steps (`scale`)
// still lower it further if frames stay slow. Graphics: Low draws at 1x.

/** Canvas pixels allowed per frame at full quality (about 1600×1500). */
export const PIXEL_BUDGET = 2.4e6;
/** Sharpest the world is drawn: 3x screens look the same at 2x, for less than half the fill. */
export const MAX_DPR = 2;
/** A touch screen's ceiling while the governor has trimmed the decoration. */
export const TRIMMED_TOUCH_DPR = 1.5;
/** Never below this, however slow (it would look blurred). */
export const MIN_DPR = 0.6;

/**
 * The canvas's pixel ratio for a `w`×`h` CSS-pixel view on a screen of
 * `deviceDpr`. `lowFx`: Graphics set to Low. `touch`: a phone or tablet.
 * `trimmed`: the governor has trimmed the decoration. `scale`: the governor's
 * resolution step (1, 0.85, 0.7, 0.6).
 */
export function canvasDpr({ deviceDpr = 1, w = 1, h = 1, lowFx = false, touch = false, trimmed = false, scale = 1 } = {}) {
  const cap = lowFx ? 1 : touch && trimmed ? TRIMMED_TOUCH_DPR : MAX_DPR;
  const budget = Math.sqrt(PIXEL_BUDGET / Math.max(1, w * h));
  return Math.max(MIN_DPR, Math.min(cap, deviceDpr || 1, budget) * scale);
}
