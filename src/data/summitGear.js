import { combatDropChance } from './combatDrops.js';
import { OVERSEAS_CREATURES } from './overseasCreatures.js';
import { SUMMIT_BY_ID } from './summitHunts.js';

// The flat stats stay below the equivalent A-Worthy pieces. Each trophy
// gives up some all-round power to specialise, without locking out a class.
const powerBands = { ring: [34, 46], amulet: [52, 72], cape: [54, 70] };

function trophy(bossId, slot, name, traits, detail) {
  const overseas = OVERSEAS_CREATURES[bossId];
  const boss = overseas || SUMMIT_BY_ID[bossId];
  // Anchor the range to these hunts so adding another boss doesn't
  // change the requirements of equipment people already wear.
  const progress = Math.min(1, (boss.level - 10000) / 110000);
  const defence = 1000 + Math.round(5500 * progress);
  const [low, high] = powerBands[slot];
  const power = Math.round(low + (high - low) * progress);
  const bonuses = {
    attack: power, strength: power, ranged: Math.round(1.5 * power),
    magic: power, magicStr: Math.round(power / 4), dance: slot === 'cape' ? Math.round(1.7 * power) : power,
    ...traits,
  };
  // One independent trophy roll, outside the ten ordinary loot picks.
  return [bossId, [{
    id: `${overseas ? 'outpost' : 'summit'}_${bossId}_${slot}`, name, chance: combatDropChance(.03),
    value: 2500000 + 125 * boss.level, examine: `${detail} Dropped by ${boss.name}.`,
    equip: { slot, req: { defence }, bonuses },
  }]];
}

export const SUMMIT_REWARDS = Object.fromEntries([
  trophy('granite_tusker', 'ring', 'Quarry tusk ring', { pierce: 7, defence: 110 },
    'Chisel marks on the tusk trace the seams in enemy armour.'),
  trophy('kelp_cavalier', 'amulet', 'Kelp knight’s pearl', { hp: 125, defence: 140, lifesteal: 4 },
    'A pearl from a crab’s shell. Every hit draws a little life back to you.'),
  trophy('orchid_mirage', 'cape', 'Orchid moth mantle', { haste: 9, lifesteal: 5, mobDmg: 9 },
    'The petals flutter like wings. Fast strikes drain life from the swarm.'),
  trophy('monsoon_herald', 'ring', 'First rain ring', { haste: 11, prayer: 6 },
    'The beat of rain on the jetty quickens your attacks and fills Faith faster.'),
  trophy('banyan_matriarch', 'amulet', 'Amber root pendant', { hp: 190, prayer: 10, lifesteal: 3 },
    'The old river runs through the amber. It restores life on hit and speeds up Faith gain.'),
  trophy('pepper_viper', 'cape', 'Pepper fang cape', { pierce: 8, critDmg: 18, defence: 60 },
    'Twin fangs part armour and leave deeper wounds on critical hits.'),
  trophy('harvest_moon', 'ring', 'Moon hare signet', { crit: 5, mobDmg: 12 },
    'A tiny paw print marks the spot for a critical hit. Especially strong against ordinary monsters.'),
  trophy('glass_tide', 'amulet', 'Glass tide medallion', { defence: 190, crit: 6, hp: 65 },
    'The terrapin’s shell shields you while the shifting waves reveal weak points.'),
  trophy('ashen_huntsman', 'cape', 'Ashen paw cloak', { mobDmg: 21, crit: 5, lifesteal: 2 },
    'Paw prints turn towards the next pack. Critical strikes come more often on the hunt.'),
  trophy('railstorm', 'ring', 'Tuas rail ring', { haste: 8, pierce: 5 },
    'The rhythm of steel wheels speeds your blows and helps them pierce armour.'),
  trophy('rain_tree_stag', 'amulet', 'Antler dew pendant', { prayer: 14, haste: 7, hp: 110 },
    'A drop of rain hangs between the antlers. It quickens attacks and replenishes Faith faster.'),
  trophy('moonlit_siren', 'cape', 'Lullaby of the Strait', { lifesteal: 6, prayer: 12, hp: 155, defence: 80 },
    'A moonlit shell sings the last verse of a boatman’s song. Each hit returns life.'),
  trophy('obsidian_smith', 'ring', 'Obsidian forge ring', { critDmg: 22, pierce: 4 },
    'Glass tempered in the strait cuts through armour and sharpens critical hits.'),
  trophy('brass_widow', 'amulet', 'Brass web pendant', { crit: 5, haste: 11 },
    'A spider plucks eight brass wires in quick succession. Strike faster and land more critical hits.'),
  trophy('hungry_typhoon', 'cape', 'Eye of the typhoon', { haste: 17, mobDmg: 16, hp: 85 },
    'Wind gathers in a blue spiral. Hit faster and deal more damage to ordinary monsters.'),
  trophy('beacon_keeper', 'ring', 'Last beacon ring', { bossDmg: 12, prayer: 11 },
    'The lost lighthouse shines again. Faith fills faster and bosses take extra damage.'),
  trophy('quarry_king', 'amulet', 'Geode of the Quarry King', { defence: 215, pierce: 10, hp: 90 },
    'A seam of fire splits the stone crown. Your guard hardens and your blows pierce armour.'),
  trophy('ink_emperor', 'cape', 'Imperial chart mantle', { pierce: 10, haste: 10, crit: 3 },
    'A tentacle draws a path through your foe’s armour in one quick stroke.'),
  trophy('twelve_oaks', 'ring', 'Ring of twelve boughs', { defence: 180, hp: 185, prayer: 12 },
    'Twelve branches close over an iron frame. They guard your life and hasten Faith gain.'),
  trophy('titan_of_the_strait', 'amulet', 'Drydock anchor', { bossDmg: 15, defence: 170, hp: 95 },
    'The anchor of a living hull. Stand firm and strike harder against bosses.'),
  trophy('eclipse_hydra', 'cape', 'Three moons mantle', { bossDmg: 16, critDmg: 16, lifesteal: 3 },
    'Three silver crests drink the moonlight. Critical hits bite deeper and attacks draw life.'),
  trophy('sunken_crown', 'ring', 'Drowned admiral’s signet', { bossDmg: 10, lifesteal: 5, hp: 65 },
    'Seawater beads on the crown. Take life from your foes and hit bosses harder.'),
  trophy('ruby_garuda', 'amulet', 'Ruby pinion pendant', { crit: 7, critDmg: 17 },
    'A red feather splits a sunbeam in two. Critical hits land more often and hit harder.'),
  trophy('last_astrologer', 'cape', 'Vanishing stars cloak', { crit: 9, prayer: 9, critDmg: 13 },
    'The last star on the chart guides critical hits and speeds Faith gain.'),
  trophy('void_jaws', 'ring', 'Void fang ring', { pierce: 8, lifesteal: 5 },
    'An abyssal tooth drinks the foam from the waves. Your attacks pierce armour and drain life.'),
  trophy('thousand_lamps', 'amulet', 'Lantern of promises', { prayer: 18, bossDmg: 10, lifesteal: 4 },
    'A golden flame burns for an unbroken promise. Gain Faith faster and deal extra damage to bosses.'),
  trophy('seven_suns', 'cape', 'Seven suns plumage', { critDmg: 27, mobDmg: 19, haste: 7 },
    'Seven embers flare among the feathers. Critical hits scorch deeper and ordinary monsters take more damage.'),
  trophy('starfall_lion', 'ring', 'Starfall signet', { crit: 7, bossDmg: 9 },
    'A star caught in the lion’s mane lends you critical chance and extra damage against bosses.'),
  trophy('keeper_of_midnight', 'amulet', 'Midnight hourglass', { haste: 18, critDmg: 12 },
    'A stolen minute of moonlight speeds your attacks and strengthens critical hits.'),
  trophy('dragon_of_first_light', 'cape', 'First light mantle', { bossDmg: 20, pierce: 9, prayer: 8 },
    'Sunlight runs between the golden horns. Your blows pierce armour and deal extra damage to bosses.'),
  trophy('jade_bellkeeper', 'ring', 'Pekan bell ring', { prayer: 16, haste: 6, lifesteal: 4 },
    'The quarry bell rings with each breath. Your blows come faster and refill both life and Faith.'),
  trophy('lantern_maw', 'amulet', 'Twin lantern fang', { mobDmg: 23, lifesteal: 6, hp: 105 },
    'Two lights lure the shoals towards a shark’s tooth. Hit ordinary monsters harder and drain life.'),
  trophy('cinnabar_kiln', 'cape', 'Cinnabar dragon mantle', { defence: 240, hp: 220, critDmg: 24 },
    'Kiln fire hardens the glaze into armour and lends heat to critical strikes.'),
  trophy('orchid_duchess', 'ring', 'Royal orchid ring', { crit: 6, haste: 10, hp: 60 },
    'As the petals open, your strikes come quicker and find more weak points.'),
  trophy('black_squall', 'amulet', 'Panther lightning pendant', { haste: 12, bossDmg: 15 },
    'Blue lightning traces the panther’s leap. Strike faster and hit bosses harder.'),
  trophy('crown_of_currents', 'cape', 'Jade current cape', { mobDmg: 25, pierce: 8, lifesteal: 4 },
    'Scales from the old waterway cut through armour and take life from your foes.'),
  trophy('pearl_diviner', 'ring', 'Pearl of tomorrow', { crit: 8, lifesteal: 4, prayer: 8 },
    'A pearl shows you the next opening. Critical hits come more often and attacks restore life.'),
  trophy('iron_rain', 'amulet', 'Tuas lodestone', { pierce: 13, mobDmg: 18, defence: 130 },
    'The magnet pulls bolts from enemy armour. Particularly effective against ordinary monsters.'),
  trophy('banyan_wraith', 'cape', 'Wraithroot shroud', { defence: 175, hp: 240, lifesteal: 7, haste: 9 },
    'Trailing roots reach for a pulse. Each strike draws life while the bark protects you.'),
  trophy('chainbreaker', 'ring', 'Broken shackle ring', { pierce: 11, bossDmg: 13 },
    'A link from the old harbour chain breaks through armour and bites deep into bosses.'),
  trophy('silk_of_night', 'amulet', 'Silver oarfish pendant', { critDmg: 22, bossDmg: 12, lifesteal: 3 },
    'A silver thread closes the Rift. It restores life on hit and sharpens critical strikes.'),
  trophy('equinox_merlion', 'cape', 'Equinox lion mantle', { crit: 8, bossDmg: 18, mobDmg: 18, hp: 110 },
    'The rising sun shines between the lion’s jaws. Gain critical chance and damage against every monster.'),
]);

// Overseas outposts follow the same equipment curve. Each is a separate
// hunt with its own art, item id, and reward roll.
export const OUTPOST_REWARDS = Object.fromEntries([
  trophy('my_perak_hornbill', 'cape', 'Casque tempest mantle', { haste: 7, crit: 6, critDmg: 16 },
    'Gold-tipped flight feathers fan out from a curved red clasp.'),
  trophy('my_cloud_leopard', 'ring', 'Cloud rosette ring', { pierce: 5, crit: 6 },
    'The spots on the band disappear into a wisp of silver mist.'),
  trophy('my_endau_tapir', 'amulet', 'Endau orchid pendant', { hp: 160, lifesteal: 5, prayer: 5 },
    'A violet orchid from the tapir’s mane blooms in the shade.'),
  trophy('id_swamp_gavial', 'ring', 'Lotus jaw ring', { bossDmg: 8, lifesteal: 4 },
    'The jaws of a river guardian cradle a tiny lotus.'),
  trophy('id_bauxite_guard', 'cape', 'Bintan crystal carapace', { defence: 260, hp: 230, pierce: 9 },
    'Overlapping plates deflect blows while the crystal tips cut into armour.'),
  trophy('id_rafflesia_matron', 'amulet', 'Rafflesia heart', { mobDmg: 10, critDmg: 16, lifesteal: 3 },
    'A spotted flower catches a drop of life from each hit.'),
]);
