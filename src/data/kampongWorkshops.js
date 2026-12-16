// Authored coordinates within the Kampong Glam parcel on both maps. Its
// southern street stays open between the lumber yard and the eastern courts.
export const KAMPONG_WORKSHOPS = {
  lanes: [
    [52, 69, 56, 71, 'STONE'],
    [54, 72, 56, 74, 'STONE'],
    [52, 74, 56, 77, 'STONE'],
    [59, 72, 68, 74, 'STONE'],
    [68, 66, 72, 75, 'STONE'],
  ],
  props: [
    ['sign', 59, 65, 'Workshops ↓'],
    ['sign', 54, 77, 'Lumber yard ↑'],
    ['sign', 63, 73, 'Forge & Enchanting →'],
  ],
  // Building feet are drawn south of the services, so a clear walking tile
  // alone cannot keep the benches or boards visible from the tilted camera.
  landmarkKeepOut: [[44, 72, 50, 78], [50, 69, 57, 81], [60, 72, 72, 79], [67, 67, 72, 71]],
  propKeepOut: [
    [44, 74, 48, 76], // Existing apiary glade
    [51, 69, 57, 79], // Apothecary, fletching benches and lumber forecourt
    [59, 65, 67, 77], // South gate, the cross street and both banks of the fishing pond
    [68, 67, 72, 77], // Forge and enchanting court
    [56, 59, 60, 61], // The hen run's south court (kampongkeeping.js)
  ],
  stations: {
    furnace: [68, 72],
    anvil: [71, 72],
    crafting_table: [68, 75],
    apothecary_table: [52, 71],
    fletching_bench: [55, 71],
  },
  lumberYard: [52, 74],
  enchantCircle: [68, 67],
  tinkerBench: [71, 75],
};
