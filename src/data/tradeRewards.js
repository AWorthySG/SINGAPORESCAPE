// Keep rewards close to the adjoining island trades up to Empyrean,
// then taper their growth on the way to the life skill cap.
// Columns are tier, XP per pick, base sale value, flat heal and HP fraction.
const rates = [
  [1, 55, 10, 12, 0], [22, 155, 34, 20, 0], [55, 420, 90, 32, .16],
  [95, 1120, 240, 60, .25], [150, 2450, 720, 100, .31], [240, 4750, 1600, 135, .40],
  [310, 6820, 2950, 155, .46], [400, 9700, 4300, 180, .52], [1000, 14800, 6100, 235, .58],
];
export function tradeRewards(tier) {
  const i = rates.findIndex(([t]) => t >= tier);
  const a = rates[Math.max(0, i - 1)], b = rates[i];
  const mix = i === 0 ? 0 : (tier - a[0]) / (b[0] - a[0]);
  const [, xp, value, heal, fraction] = b.map((v, k) => a[k] + (v - a[k]) * mix);
  const clay = tier >= 95 ? 'celadon_clay' : tier >= 55 ? 'kaolin' : tier >= 22 ? 'river_clay' : 'clay';
  const batch = tier < 22 ? 2 : tier < 95 ? 3 : 4;
  const glaze = tier >= 310 ? 'fluorite_prism' : tier >= 180 ? 'rhodonite_chunk'
    : tier >= 78 ? 'azurite_cluster' : tier >= 32 ? 'jasper_nodule' : null;
  return { clay, batch, glaze, xp: Math.round(xp), value: Math.round(value), heal: Math.round(heal), healPct: Math.round(fraction * 100) / 100 };
}
