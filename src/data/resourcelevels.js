// Life-skill tables use small, shared tiers so a metal can have the same
// place in Mining, Smithing and the tool ladder. Only the level needed to
// work it changes. Combat requirements, XP, prices and loot use their own
// scales. Keep this module independent of skills.js and its data imports.
export const RESOURCE_LEVEL_CAP = 30000;
const starter = [
  [1, 1], [5, 10], [10, 25], [15, 60], [20, 100], [30, 225],
];
const resourceAnchors = [
  ...starter, [40, 400], [50, 650], [60, 1000], [70, 1400], [85, 2100], [100, 3000],
  [130, 4500], [160, 6400], [200, 9000], [250, 12500], [300, 16000],
  [400, 23500], [450, 26000], [500, 27500], [600, 28000], [1000, RESOURCE_LEVEL_CAP],
];

// Fill every intermediate tier, including the small offsets between smithing
// a bar and making tools from it. Invert the rounded thresholds exactly.
function buildScale(anchors) {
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
  return {
    level: (tier) => levels[Math.min(levels.length - 1, Math.max(0, Math.round(tier)))],
    tier: (level) => tiers[Math.min(RESOURCE_LEVEL_CAP, Math.max(0, Math.floor(level)))],
  };
}

export const { level: resourceLevel, tier: resourceTier } = buildScale(resourceAnchors);

// The furnace, anvil and crafting table share a separate progression.
// Keep the early lessons intact, ease into the longer gaps, then give each
// major tier from Adamant to A-Worthy 2,000 levels. Gathering, wearing and
// using the results still depend on the original skills and requirements.
export const { level: workshopLevel, tier: workshopTier } = buildScale([
  ...starter, [50, 900], [70, 2000], [85, 4000], [100, 6000],
  [130, 8000], [160, 10000], [200, 12000], [250, 14000],
  [300, 16000], [1000, RESOURCE_LEVEL_CAP],
]);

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
export function spaceResources(rows, key = 'level', convert = resourceLevel) {
  for (const row of rows) {
    if (!Number.isFinite(row?.[key])) continue;
    let keys = spaced.get(row);
    if (!keys) spaced.set(row, keys = new Set());
    if (keys.has(key)) continue;
    row[key] = convert(row[key]);
    keys.add(key);
  }
  return rows;
}

export const spaceWorkshop = (rows, key = 'level') => spaceResources(rows, key, workshopLevel);

// Apply after level spacing and individual XP adjustments, once per skill
// and comparable action. Preserve the best existing reward at each unlock,
// raising ties or dips between tiers. The original row order matters for
// recipes, auto gathering and drop tables, so sort only the distinct levels.
export function alignResourceXp(rows, xpKey = 'xp', levelKey = 'level', { minStepPct, tierOf = resourceTier } = {}) {
  const byLevel = new Map();
  for (const row of rows) {
    const level = row[levelKey], xp = row[xpKey];
    if (!Number.isFinite(level) || !Number.isFinite(xp) || xp <= 0) continue;
    byLevel.set(level, Math.max(byLevel.get(level) || 0, xp));
  }
  let last = 0, previousTier = 0;
  for (const level of [...byLevel.keys()].sort((a, b) => a - b)) {
    // Closely spaced unlocks (e.g. a metal's individual recipes) need a
    // smaller step than distant unlocks. Apply 1% per underlying tier up to
    // 5%, once per distinct level. Mining has its own fixed 5% minimum.
    const tier = tierOf(level);
    const pct = minStepPct ?? Math.min(5, Math.max(1, tier - previousTier));
    const floor = Math.ceil(last * 10 * (100 + pct) / 100) / 10;
    last = Math.max(byLevel.get(level), last + 1, floor);
    previousTier = tier;
    byLevel.set(level, last);
  }
  for (const row of rows) {
    if (row[xpKey] > 0 && byLevel.has(row[levelKey])) row[xpKey] = byLevel.get(row[levelKey]);
  }
  return rows;
}
