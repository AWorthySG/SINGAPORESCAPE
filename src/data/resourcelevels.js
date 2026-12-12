// Life-skill tables use small, shared tiers so a metal can have the same
// place in Mining, Smithing and the tool ladder. Only the level needed to
// work it changes. Combat requirements, XP, prices and loot use their own
// scales. Keep this module independent of skills.js and its data imports.
export const RESOURCE_LEVEL_CAP = 30000;
const anchors = [
  [1, 1], [5, 10], [10, 25], [15, 60], [20, 100], [30, 225],
  [40, 400], [50, 650], [60, 1000], [70, 1400], [85, 2100], [100, 3000],
  [130, 4500], [160, 6400], [200, 9000], [250, 12500], [300, 16000],
  [400, 23500], [450, 26000], [500, 27500], [600, 28000], [1000, RESOURCE_LEVEL_CAP],
];

// Fill every intermediate tier, including the small offsets between smithing
// a bar and making tools from it. Invert the rounded thresholds exactly.
const levels = new Uint16Array(1001);
const tiers = new Uint16Array(RESOURCE_LEVEL_CAP + 1);
for (let i = 1; i < anchors.length; i++) {
  const [from, lo] = anchors[i - 1], [to, hi] = anchors[i];
  for (let t = from; t <= to; t++) {
    const level = lo + Math.round((t - from) * (hi - lo) / (to - from));
    levels[t] = level;
    tiers[level] = t;
  }
}
for (let level = 1; level < tiers.length; level++) {
  if (!tiers[level]) tiers[level] = tiers[level - 1];
}

/** The life level required by an authored resource tier. */
export const resourceLevel = (tier) => levels[Math.min(levels.length - 1, Math.max(0, Math.round(tier)))];
/** The highest tier available at a given level, for formulas authored in tiers. */
export const resourceTier = (level) => tiers[Math.min(RESOURCE_LEVEL_CAP, Math.max(0, Math.floor(level)))];

// The furnace, anvil and crafting table share a separate progression.
// Keep the early lessons intact, ease into the longer gaps, then give each
// major tier from Adamant to A-Worthy 2,000 levels. Gathering, wearing and
// using the results still depend on the original skills and requirements.
const workshopAnchors = [
  [30, 225], [50, 900], [70, 2000], [85, 4000], [100, 6000],
  [130, 8000], [160, 10000], [200, 12000], [250, 14000],
  [300, 16000], [1000, RESOURCE_LEVEL_CAP],
];

export function workshopLevel(tier) {
  if (tier <= 30) return resourceLevel(tier);
  for (let i = 1; i < workshopAnchors.length; i++) {
    const [to, hi] = workshopAnchors[i];
    if (tier > to) continue;
    const [from, lo] = workshopAnchors[i - 1];
    return lo + Math.round((tier - from) * (hi - lo) / (to - from));
  }
  return RESOURCE_LEVEL_CAP;
}

// Crops, livestock and hives first reach their ordinary yield bonus, then
// keep growing to about three times the old post-99 bonus at the life cap.
// A late resource can start above 9,999, where the old slope would reverse.
export function resourceGrowth(level, required, span) {
  const end = resourceLevel(resourceTier(required) + span);
  const current = Math.min(RESOURCE_LEVEL_CAP, level);
  return {
    progress: Math.min(1, Math.max(0, current - required) / Math.max(1, end - required)),
    beyond: 3 * Math.max(0, current - end) / Math.max(1, RESOURCE_LEVEL_CAP - end),
  };
}

// A few arrays share rows (e.g. recipes also collected in a workshop list).
// Translate each field once while constructing the static data tables.
const spaced = new WeakMap();
export function spaceResources(rows, key = 'level') {
  for (const row of rows) {
    if (!Number.isFinite(row?.[key])) continue;
    let keys = spaced.get(row);
    if (!keys) spaced.set(row, keys = new Set());
    if (keys.has(key)) continue;
    row[key] = resourceLevel(row[key]);
    keys.add(key);
  }
  return rows;
}
