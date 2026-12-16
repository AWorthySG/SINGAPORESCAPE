import { TILE } from '../config.js';
import { TERRAIN } from '../data/world.js';

export const TRANSIT_DISTRICT = 'Transit Road, Nee Soon Camp';

export function districtFade(zone, x, y, span) {
  if (zone.x0 === undefined) return 1;
  const edge = Math.min(x - zone.x0, zone.x1 - x, y - zone.y0, zone.y1 - y);
  const f = Math.max(0, Math.min(1, edge / span));
  return f * f * (3 - 2 * f);
}

// The two-lane strip at the north of the district is asphalt.
export function isTransitRoad(zone, terrain, y) {
  return terrain === TERRAIN.PATH && zone?.name === TRANSIT_DISTRICT && y <= (zone.y0 ?? y) + 5;
}

// The two-tile links between stations and the urban promenades are laid
// stone. Woodland tracks, coastal sand, ruins and rural trails keep their
// regional materials in both terrain renderers.
export function isLaidPath(zone, profile) {
  return !zone || !!zone.mrt || profile?.path === 'clay' || profile?.path === 'garden';
}

export const TRANSIT_DIVIDER = { dx: 5, dy: TILE - 2, width: 22, height: 1.5, ink: 0xe0d5ac, opacity: 0.61 };

/** A dash belongs to the north lane where the road continues straight. */
export function hasTransitDivider(world, x, y) {
  const path = TERRAIN.PATH;
  return x % 3 === 1 && world.terrainAt(x + 1, y) === path && world.terrainAt(x - 1, y) === path
    && world.terrainAt(x, y + 1) === path && world.terrainAt(x, y - 1) !== path;
}
