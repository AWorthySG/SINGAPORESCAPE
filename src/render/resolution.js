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
export function canvasDpr({ deviceDpr = 1, w = 1, h = 1, lowFx = false, scale = 1, ultra = false, desktopQuality } = {}) {
  const sharp = desktopQuality === 'crisp';
  const light = desktopQuality === 'light';
  const cap = lowFx || light ? 1 : ultra || sharp ? 2 : MAX_DPR;
  const pixels = light ? 1.6e6 : sharp ? 8.3e6 : desktopQuality && ultra ? 6.2e6
    : ultra ? 3.6e6 : desktopQuality && !lowFx ? 3.7e6 : PIXEL_BUDGET;
  const budget = Math.sqrt(pixels / Math.max(1, w * h));
  const max = Math.min(cap, deviceDpr || 1, budget);
  return Math.max(Math.min(MIN_DPR, max), max * Math.min(1, scale));
}
