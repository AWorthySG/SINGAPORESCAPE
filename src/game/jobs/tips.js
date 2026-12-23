// Keep the same skill names and timing advice in the class preview and
// Combat panel. Arena players use the separate duel moves and descriptions.
import { cityTips } from './cityTips.js';
import { streetTips } from './streetTips.js';
import { neighbourhoodTips } from './neighbourhoodTips.js';

export const JOB_TIPS = { ...cityTips, ...streetTips, ...neighbourhoodTips };
