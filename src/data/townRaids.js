import { RAID_VILLAGES } from './raidVillages.js';
import { OVERSEAS_CREATURES } from './overseasCreatures.js';

const foe = id => [id, OVERSEAS_CREATURES[id].name];

// The ports and districts are real. The occupied strongholds belong to the
// story. The three opponents appear on the streets in district order.
export const TOWN_RAIDS = [
  {
    id: 'johor_bahru', name: 'Johor Bahru', country: 'Malaysia', landmark: 'johor_bahru',
    travel: 'Cross the Causeway from Woodlands to JB Sentral.',
    districts: ['JB Sentral', 'Segget', 'Danga Bay'],
    hook: 'The Danga Jailer has hauled a glass tollhouse out of Danga Bay. Raid the gatehouse and free the boats caught in its chains.',
    mini: foe('my_slipway_lobster'), defender: foe('my_gambier_sultan'), boss: foe('my_danga_jailer'),
  },
  {
    id: 'melaka', name: 'Melaka', country: 'Malaysia', landmark: 'melaka',
    travel: 'Take a coach north from Singapore to Melaka Sentral.',
    districts: ['Jonker St', 'Dutch Sq', 'A Famosa'],
    hook: 'At high tide the ruined walls of A Famosa rise again. The Tidal Admiral has seized the gate and locked the river boats inside.',
    mini: foe('my_bastion_bull'), defender: foe('my_jonker_pangolin'), boss: foe('my_tidal_admiral'),
  },
  {
    id: 'george_town', name: 'George Town', country: 'Malaysia', landmark: 'george_town',
    travel: 'Fly from Changi to Penang and ride into George Town.',
    districts: ['KOMTAR', 'Chew Jetty', 'Esplanade'],
    hook: 'The Mural Kraken has painted a second Fort Cornwallis onto a shophouse wall. Step through the mural and rescue the missing artists.',
    mini: foe('my_penumbral_moth'), defender: foe('my_jetty_serpent'), boss: foe('my_mural_kraken'),
  },
  {
    id: 'batam', name: 'Batam', country: 'Indonesia', landmark: 'batam',
    travel: 'Sail from HarbourFront to Batam Centre.',
    districts: ['Batam Ctr', 'Panbil', 'Barelang'],
    hook: 'Iron Maw has turned a shipyard under the Barelang bridge into a floating citadel. Shut down its magnet before the next ferry arrives.',
    mini: foe('id_furnace_rhino'), defender: foe('id_barelang_kite'), boss: foe('id_iron_magnet'),
  },
  {
    id: 'tanjung_pinang', name: 'Tanjung Pinang', country: 'Indonesia', landmark: 'tanjung_pinang',
    travel: 'Sail from Tanah Merah to Sri Bintan Pura, then take a boat to Penyengat.',
    districts: ['SBP Port', 'Penyengat', 'Hill Fort'],
    hook: 'The Tide Oracle has trapped the island’s boat lights in a shell at the hill fort on Penyengat. Bring them back to guide the sampans home.',
    mini: foe('id_ropecutter'), defender: foe('id_reef_dugong'), boss: foe('id_tide_oracle'),
  },
  {
    id: 'pekanbaru', name: 'Pekanbaru', country: 'Indonesia', landmark: 'pekanbaru',
    travel: 'Fly from Changi to Pekanbaru and follow the Siak River.',
    districts: ['Senapelan', 'Old Market', 'Siak Quay'],
    hook: 'The Songket Weaver has woven a fortress of gold thread across the Siak River. Raid its loom and return the songket to the market weavers.',
    mini: foe('id_ferry_drummer'), defender: foe('id_rattan_bear'), boss: foe('id_songket_weaver'),
  },
];

// Villages share the nearby port's guard roster and trade goods. Wins,
// difficulty unlocks and reconstruction are recorded per settlement.
export const VILLAGE_RAIDS = RAID_VILLAGES.map(village => {
  const port = TOWN_RAIDS.find(p => p.id === village.port);
  return {
    ...village, districts: ['Market lane', 'Village green', 'Landing'],
    mini: port.defender, defender: port.mini, boss: port.boss,
    hook: 'Break through the market, take the village green and raid the landing for cargo.',
  };
});
export const SETTLEMENT_RAIDS = [...TOWN_RAIDS, ...VILLAGE_RAIDS];
export function raidSettlement(world, place) {
  return (place.port ? world.villages : world.towns)?.find(t => t.id === place.id);
}
