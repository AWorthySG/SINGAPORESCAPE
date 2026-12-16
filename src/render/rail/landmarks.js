// Each interchange has one local view, whatever line was used to reach it.
import { places as north } from './north.js';
import { places as eastWest } from './eastWest.js';
import { places as central } from './central.js';
import { places as thomson } from './thomson.js';
import { places as future } from './future.js';

export const RAIL_LANDMARKS = { ...north, ...eastWest, ...central, ...thomson, ...future };
for (const [id, design] of Object.entries(RAIL_LANDMARKS)) design.illustration = 'landmark-' + id;
