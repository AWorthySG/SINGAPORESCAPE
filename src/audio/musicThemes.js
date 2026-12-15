import { COAST_THEMES } from './musicCoast.js';
import { GREEN_THEMES } from './musicGreen.js';
import { WILD_THEMES } from './musicWild.js';
import { RAIL_THEMES } from './musicRail.js';

// Heard on the title screen and on roads between named regions.
const ISLAND_THEME = {
  title: 'Between the Islands',
  bpm: 49,
  lead: 'keys',
  pattern: 'gentle',
  chords: [
    [41, 53, 60, 64, 67], [41, 55, 60, 64, 69], [50, 57, 60, 64, 65], [46, 53, 57, 60, 65],
    [45, 55, 60, 64, 67], [50, 53, 57, 60, 64], [43, 53, 58, 62, 65], [48, 55, 60, 64, 67],
  ],
  melody: [
    [[0.55, 69, 1.38, 0.53], [2.4, 72, 1.44, 0.44]],
    [[1.15, 76, 2.31, 0.48]],
    [[0.78, 74, 1.77, 0.46], [2.95, 69, 0.88, 0.38]],
    [],
    [[0.48, 69, 1.37, 0.52], [2.35, 72, 1.5, 0.46]],
    [[0.85, 76, 2.26, 0.49]],
    [[1.1, 70, 1.62, 0.44], [3.0, 69, 0.83, 0.37]],
    [[0.72, 67, 1.7, 0.42]],
  ],
};

export const MUSIC_THEMES = Object.freeze({
  Singapore: ISLAND_THEME,
  ...RAIL_THEMES,
  ...COAST_THEMES,
  ...GREEN_THEMES,
  ...WILD_THEMES,
});

export function musicTheme(zone) {
  return Object.hasOwn(MUSIC_THEMES, zone) ? MUSIC_THEMES[zone] : ISLAND_THEME;
}
