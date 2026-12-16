// A selected round uses the game's tile distance, measured from one fixed
// centre. Zero explicitly opts into the unrestricted travel behaviour.
export const GATHER_RANGES = [10, 20, 30, 0];
export const DEFAULT_GATHER_RANGE = 20;

export function validGatherArea(world, area) {
  return Number.isInteger(area?.x) && Number.isInteger(area.y) && world.inBounds(area.x, area.y)
    && area.radius > 0 && GATHER_RANGES.includes(area.radius);
}

export function inGatherArea(area, x, y) {
  return !area || (Math.abs(x - area.x) <= area.radius && Math.abs(y - area.y) <= area.radius);
}
