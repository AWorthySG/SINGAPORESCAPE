// Both world renderers cap the number of canvas pixels per CSS pixel. The
// pixel budget reduces resolution further on large screens, and the game's
// frame-rate governor can step it down if frames stay slow.

/** Canvas pixels allowed per frame at full quality (about 1600×1500). */
export const PIXEL_BUDGET = 2.4e6;
/** Upper bound for scene rendering on all displays. */
export const MAX_DPR = 1.5;
/** Never below this, however slow (it would look blurred). */
export const MIN_DPR = 0.6;

/**
 * The canvas's pixel ratio for a `w`×`h` CSS-pixel view on a screen of
 * `deviceDpr`. Graphics: Low caps at 1×. `scale` is the governor's resolution
 * step (1, 0.85, 0.7, 0.6).
 */
export function canvasDpr({ deviceDpr = 1, w = 1, h = 1, lowFx = false, scale = 1, ultra = false } = {}) {
  const cap = lowFx ? 1 : ultra ? 2 : MAX_DPR;
  const budget = Math.sqrt((ultra ? 3.6e6 : PIXEL_BUDGET) / Math.max(1, w * h));
  return Math.max(MIN_DPR, Math.min(cap, deviceDpr || 1, budget) * Math.min(1, scale));
}
