// One representative architectural view per physical station, including
// interchanges. Colour is illustrative. Preview stops are artist's concepts.
import { TRUNK_ENTRIES } from './entriesNorthEastWest.js';
import { CIRCLE_ENTRIES } from './entriesCircle.js';
import { THOMSON_ENTRIES } from './entriesThomson.js';
import { FUTURE_ENTRIES } from './entriesFuture.js';

export const ENTRANCES = { ...TRUNK_ENTRIES, ...CIRCLE_ENTRIES, ...THOMSON_ENTRIES, ...FUTURE_ENTRIES };
