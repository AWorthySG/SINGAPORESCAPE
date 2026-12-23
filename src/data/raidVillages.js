import { districtSights } from './raidDistricts.js';

// Fictional trading villages along the six port routes. Each village has its
// own map position and buildings. It shares the port's supply specialities.
const village = (port, country, name, x, y, landing, street, hall, feature) => ({
  id: 'village_' + port, port, country, name, x, y, landing, buildings: { street, hall, feature, ...districtSights('village_' + port) },
});

export const RAID_VILLAGES = [
  village('johor_bahru', 'Malaysia', 'Kampung Damar', 175, 172, [202, 172],
    ['Pineapple market', 'Growers sort ripe Josapine pineapples into crates for the crossing to Johor.'],
    ['Resin traders’ hall', 'The timber merchants keep their contracts beneath a high, carved gable.'],
    ['Damar timber yard', 'A low cart carries sawn planks down to the landing.']),
  village('melaka', 'Malaysia', 'Kampung Serai', 87, 129, [118, 129],
    ['Blueware shops', 'The potters paint each bowl with cobalt flowers before firing it.'],
    ['Tiled counting house', 'Bright patterned steps lead to a storeroom of glazed jars.'],
    ['Brick kiln', 'A red brick kiln turns the local river clay into earthenware.']),
  village('george_town', 'Malaysia', 'Kampung Pala', 44, 116, [44, 90],
    ['Nutmeg row', 'Nutmeg fruit dries under striped canopies along the spice merchants’ street.'],
    ['Spice guild mansion', 'Green shutters let the breeze cool the merchants’ upstairs offices.'],
    ['Cinnamon stall', 'Tightly bound quills and baskets of mace perfume the lane.']),
  village('batam', 'Indonesia', 'Kampung Layar', 129, 130, [129, 101],
    ['Sampan yard', 'The shipwrights fit new ribs to the ferry crews’ wooden boats.'],
    ['Sailmakers’ hall', 'Bundles of canvas wait for the next fleet in the loft above the quay.'],
    ['Cargo winch', 'A timber derrick swings the heaviest crates onto the pier.']),
  village('tanjung_pinang', 'Indonesia', 'Kampung Karang', 235, 153, [235, 126],
    ['Reef market', 'Fishing crews sell the morning catch from baskets on the landing.'],
    ['Stilt council house', 'The island pilots meet here to mark the safest channels through the reef.'],
    ['Fish drying racks', 'Rows of salted fish hang out of the reach of the tide.']),
  village('pekanbaru', 'Indonesia', 'Kampung Sagu', 52, 49, [52, 80],
    ['Coffee warehouse', 'The traders stitch the mark of their village into each sack of Liberica beans.'],
    ['River guild hall', 'Carved finials and gold trim mark the meeting place of the river traders.'],
    ['Sago mill', 'A wooden wheel drives the mill that grinds the sago pith.']),
];
