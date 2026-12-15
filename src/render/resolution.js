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
 * step (1, 0.85, 0.7, 0.6). `eased`: Automatic graphics has stepped down from
 * full detail on a computer that draws at High density (easedDensity).
 */
export function canvasDpr({ deviceDpr = 1, w = 1, h = 1, lowFx = false, scale = 1, ultra = false, desktopQuality, eased = false } = {}) {
  const sharp = desktopQuality === 'crisp' && !eased;
  const light = desktopQuality === 'light';
  const cap = lowFx || light ? 1 : ultra || sharp ? 2 : MAX_DPR;
  // Eased, High density keeps the usual desktop budget, though never less
  // than one canvas pixel per CSS pixel (nor more than High density's own):
  // the step only matters on a sharp screen, where 2x drew four canvas pixels
  // for each one at 1x.
  const pixels = light ? 1.6e6 : sharp ? 8.3e6 : eased && desktopQuality === 'crisp' ? Math.min(8.3e6, Math.max(3.7e6, w * h))
    : desktopQuality && ultra ? 6.2e6 : ultra ? 3.6e6 : desktopQuality && !lowFx ? 3.7e6 : PIXEL_BUDGET;
  const budget = Math.sqrt(pixels / Math.max(1, w * h));
  const max = Math.min(cap, deviceDpr || 1, budget);
  return Math.max(Math.min(MIN_DPR, max), max * Math.min(1, scale));
}

/**
 * Whether Automatic graphics should draw a computer's High density canvas at
 * the usual desktop density instead (canvasDpr `eased`). High density is the
 * desktop profile's default (deviceProfile.js) and draws a 2x screen at up to
 * 8.3 million canvas pixels a frame, twice and more what the light pass, the
 * ground copy and every full-screen layer cost at the usual 1.5x budget. Its
 * first step (lighter scenery, phonePerformance.js) used to keep all of them,
 * and the next one dropped straight to 1x. Now that first step also brings
 * the canvas back to the usual budget, so a slow desktop gets the biggest
 * saving before the blurrier one. Full detail, every other profile and a
 * High density the player picked themselves (Settings) are left as they are.
 */
export function easedDensity(game, chosen = false) {
  return !chosen && game?.desktopDisplay?.quality === 'crisp' &&
    game.graphicsProfile === 'automatic' && game.autoRenderStep >= 1;
}
