// Ordinary fights use displayed levels, independent of the old terrain tiers.
// The top of each district is still in auto battle's 75% window when the
// next district opens. The two lawless routes are optional throughout.
const bands = new Map([
  ['Kampong Glam', 1, 1],
  ['Bukit Timah', 3, 6],
  ['MacRitchie Reservoir', 7, 9],
  ['Transit Road, Nee Soon Camp', 10, 12],
  ['Pulau Ubin', 13, 16],
  ['Sungei Buloh Wetlands', 17, 21],
  ['Sentosa Beach', 23, 29],
  ['Changi Coast', 32, 40],
  ['Kranji Farmlands', 45, 57],
  ['Jurong Forest', 65, 82],
  ['Marina Bay', 94, 120],
  ['The Wilderness', 125, 155],
  ['Punggol Waterway', 140, 178],
  ['Gardens by the Bay', 210, 265],
  ['Tekong Badlands', 310, 390],
  ['Pulau Hantu', 405, 455],
  ['Wraith Run, Pulau Hantu', 405, 455],
  ['Coney Island', 465, 590],
  ['Mandai Rainforest', 710, 900],
  ['Southern Islands', 1080, 1360],
  ['The Shadow Rift', 1600, 2000],
  ['Tuas Docklands', 2300, 2800],
  ['Temasek Ruins', 3100, 3700],
  ['The Celestial Peaks', 4100, 4950],
].map(([name, lo, hi]) => [name, { lo, hi, label: lo === hi ? String(lo) : lo + '–' + hi }]));

export const trainingBand = zone => zone && !zone.instance ? bands.get(zone.name) || null : null;
