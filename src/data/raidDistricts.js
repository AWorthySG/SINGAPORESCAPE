// A role is also the saved identity of a ruin. Keep the original three
// at the front for saves that only recorded how many streets had fallen.
const original = ['street', 'hall', 'feature'];
const trades = ['warehouse', 'watchtower', 'inn', 'smithy', 'market', 'boathouse'];
const villageRoles = Object.freeze([...original, ...trades]);
const townRoles = Object.freeze([...villageRoles, 'centre', 'rest', 'hawker_counter', 'bank_booth',
  'furnace', 'range', 'anvil', 'crafting_table', 'fletching_bench', 'surplus_tray', 'kopitiam_table',
  'pottery_wheel', 'tea_counter', 'paper_press']);

export const siegeRoles = place => place.port ? villageRoles : townRoles;

// Local businesses in the new neighbourhoods are fictional. Each sits on
// a standard three- or four-tile lot so its actual doors line up with the
// neighbouring street, its targeting footprint and where its loot appears.
const names = {
  johor_bahru: ['Segget bonded warehouse', 'Straits lookout', 'Gambier House', 'Tebrau Ironworks', 'Larkin fruit bazaar', 'Danga boat shed'],
  melaka: ['Spice quay godown', 'River watch', 'Bunga Raya Inn', 'Bastion brassworks', 'Baba night market', 'Melaka river launch'],
  george_town: ['Pepper merchants’ store', 'Harbour bell tower', 'Areca Rooms', 'Clan jetty forge', 'Pitt Street market', 'Ferry steps'],
  batam: ['Sekupang freight depot', 'Barelang signal tower', 'Nongsa Guesthouse', 'Panbil welding shop', 'Nagoya pasar', 'Shipwrights’ dock'],
  tanjung_pinang: ['Bintan trading house', 'Penyengat watch', 'Gonggong Lodge', 'Anchor forge', 'Pasar Laut', 'Pompong landing'],
  pekanbaru: ['Siak coffee godown', 'River beacon', 'Senapelan Inn', 'Riau smithy', 'Songket bazaar', 'Siak ferry shed'],
  village_johor_bahru: ['Resin depot', 'Orchard lookout', 'Pineapple Rest', 'Planters’ forge', 'Damar produce market', 'Resin barge landing'],
  village_melaka: ['Ceramics store', 'Kiln bell tower', 'Blue Glaze Inn', 'Potters’ toolsmith', 'Glaze market', 'Clay scow dock'],
  village_george_town: ['Nutmeg drying house', 'Spice watch', 'Cinnamon Lodge', 'Copper pan works', 'Mace market', 'Merchant skiff shed'],
  village_batam: ['Sail loft', 'Pilot tower', 'The Spinnaker', 'Rivet works', 'Chandlers’ bazaar', 'Jukung landing'],
  village_tanjung_pinang: ['Salt warehouse', 'Reef watch', 'The Painted Shell', 'Harpoon forge', 'Coral quay market', 'Net menders’ dock'],
  village_pekanbaru: ['Sago store', 'Mill lookout', 'Liberica Inn', 'Millwrights’ forge', 'Palm sugar market', 'River punt landing'],
};
const notes = [
  'The loft keeps the cargo high above the wet season’s flood line.',
  'A brass bell calls the street patrol back to the square.',
  'Merchants rest in the shuttered rooms above the innkeeper’s counter.',
  'A pair of leather bellows feeds the forge at the back of the workshop.',
  'Bright awnings shade baskets of goods unpacked before sunrise.',
  'Crews caulk the seams of their boats under this timber roof.',
];

export const districtSights = id => Object.fromEntries(trades.map((role, i) => [role, [names[id][i], notes[i]]]));
