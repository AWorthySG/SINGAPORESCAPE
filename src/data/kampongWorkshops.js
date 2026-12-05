// Authored coordinates within the Kampong Glam parcel on both maps. Its
// southern street stays open between the lumber yard and the eastern courts.
export const KAMPONG_WORKSHOPS = {
  lanes: [
    [52, 69, 56, 71, 'STONE'],
    [54, 72, 56, 74, 'STONE'],
    [52, 74, 56, 76, 'STONE'],
    [59, 73, 68, 73, 'STONE'],
    [68, 66, 72, 75, 'STONE'],
  ],
  props: [
    ['sign', 60, 63, 'Workshops ↓'],
    ['heritage_lamp', 52, 73],
    ['sign', 56, 74, 'Lumber yard'],
    ['sign', 63, 73, 'Forge and enchanting court →'],
    ['lantern_post', 72, 70],
    ['planter_box', 72, 74],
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
