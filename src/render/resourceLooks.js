// Each plant keeps its shape as the camera moves and when the patch grows
// back. These are drawing choices only, independent of the world's RNG.
export function tileHash(x, y, salt) {
  let h = Math.imul((x * 374761393 + y * 668265263 + salt * 1442695041) | 0, 1274126177);
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

const spreading = new Set(['rain_tree', 'willow', 'tembusu', 'mangrove', 'starfall_banyan', 'empyrean_fig']);
const upright = new Set(['bamboo', 'rhu_tree', 'teak', 'seraya_tree', 'meranti_tree', 'keruing_tree']);
const patches = new Set(['forage', 'garden', 'farm', 'fishing', 'hunt', 'dig']);
const plants = new WeakMap();

function growth(obj, tree) {
  const { x, y, objId, art } = obj;
  const flip = tileHash(x, y, 73) < .5;
  const age = tileHash(x, y, 74);
  const spread = tileHash(x, y, 75);
  if (!tree) {
    // Keep the soil, fishing float and trench boundaries where they are.
    if (obj.def.type === 'farm') return { sx: 1, sy: .94 + age * .12, flip, bare: { sx: 1, sy: 1, flip } };
    if (obj.def.type === 'fishing') return { sx: 1, sy: 1, flip, swell: .65 + spread * .85 };
    if (obj.def.type === 'dig' || obj.def.type === 'hunt') return { sx: 1, sy: 1, flip };
    // Compact patches, with room for the garden's fixed plant marker.
    return { sx: .88 + spread * .20, sy: .84 + age * .26, flip };
  }

  const species = objId === 'forest_tree' ? art?.slice(5) : objId;
  // Most trees have a normal crown, some retain low branches and some
  // have grown up towards a gap in the canopy. Weight this by species.
  const shape = tileHash(x, y, 76) + (spreading.has(species) ? -.16 : upright.has(species) ? .16 : 0);
  const crown = shape < .30 ? 1 : shape > .70 ? 2 : 0;
  const sx = .82 + age * .19 + spread * .12 + (crown === 1 ? .06 : crown === 2 ? -.05 : 0);
  const sy = .79 + age * .38 + (crown === 1 ? -.04 : crown === 2 ? .05 : 0);
  // The same trunk is left behind after felling, even on mirrored trees.
  const stump = { sx: 1 + (sx - 1) * .75, sy: .91 + age * .16, flip };
  return { sx, sy, flip, crown, stump };
}

export function resourceLook(obj, mature = false) {
  const type = obj.def?.type;
  const tree = type === 'tree' || (type === 'scenery' && (obj.objId === 'forest_tree' || obj.objId === 'palm'));
  if (!tree && !patches.has(type)) return null;
  const { x, y, objId, art } = obj;
  if (obj.worldEvent || (type === 'dig' && art) || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  let entry = plants.get(obj);
  if (!entry || entry.x !== x || entry.y !== y || entry.objId !== objId || entry.art !== art || entry.type !== type) {
    entry = { x, y, objId, art, type, look: growth(obj, tree) };
    plants.set(obj, entry);
  }
  if (type === 'farm' && !obj.crop) return entry.look.bare;
  return tree && obj.depleted && !mature ? entry.look.stump : entry.look;
}

// Used by picking and shadow culling before the full image has loaded.
const sizes = new WeakMap();
export function resourceBounds(obj, box) {
  const look = box && resourceLook(obj);
  if (!look || (look.sx === 1 && look.sy === 1)) return box;
  let fit = sizes.get(look);
  if (fit?.box !== box) {
    fit = { box, bounds: [box[0] * look.sx, box[1] * look.sy, box[2]] };
    sizes.set(look, fit);
  }
  return fit.bounds;
}
