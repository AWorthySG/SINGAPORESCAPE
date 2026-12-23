import { NEIGHBOURHOOD_PROFESSIONS } from './neighbourhoodProfessions.js';
import { RACES } from './races.js';
import { EXPANDED_SIGS, LATE_SIGS, SIG_BOSSES } from './bossWeapons.js';
import { PROFESSION_BY_ID } from './professions.js';

// Each signature has its own passive. Keep these keyed by item ID so changing a
// boss's drops or adding another weapon never changes a passive a player owns.
// Rules use whole percentages for authoring. Only the active rules on the
// striking weapon are returned, and a second rule can add a follow-up bonus.
const DEFINITIONS = {
  sig_jago_rooster_king: ['Before Sunrise', ['unengaged', null, 5, 2]],
  sig_datin_berang: ['Guard the Raft', ['close', 3, 4, 3]],
  sig_sergeant_ketam: ['Marching Orders', ['engaged', null, 5, 0, 3]],
  sig_kenyalang_ubin: ['Clear the Canopy', ['foeHigh', 75, 6, 2]],
  sig_biawak_besar: ['Watch the Waterline', ['unengaged', null, 4, 3, 2]],
  sig_gagak_hawker_boss: ['Last Plate', ['foeLow', 35, 7]],
  sig_bellroot_warden: ['Keep the Bell Ringing', ['engaged', null, 5, 4, 1]],
  sig_porcelain_tide_queen: ['Porcelain Fault', ['sundered', null, 9, 0, 3]],
  sig_monsoon_weaver: ['Through the Monsoon', ['weakness', null, 10, 3]],
  sig_breakwater_terrapin: ['Read the Breakers', ['armoured', 14, 6, 0, 4]],
  sig_needlewing_matriarch: ['Dusk in the Pines', ['far', 6, 6, 4]],
  sig_canopy_lantern: ['Glow Beneath the Leaves', ['playerHigh', 85, 10, 3]],
  sig_eclipse_archivist: ['Recorded in Shadow', ['elite', null, 8, 0, 6], ['sundered', null, 6]],
  sig_sultan_of_figs: ['First Fruit', ['foeHigh', 70, 6, 3]],
  sig_monsoon_kite: ['Ride the Crosswind', ['far', 5, 7, 3, 2]],
  sig_jasper_dharma: ['Temple Vigil', ['close', 2, 7, 0, 5], ['sundered', null, 5, 2]],
  sig_moonvine_empress: ['Orchids at Midnight', ['playerHigh', 80, 8, 3], ['elite', null, 6, 0, 5]],
  sig_sergeant_ketam_ns_regular: ['Crabline Watch', ['far', 3, 6, 0, 2]],
  sig_datin_berang_firefighter: ['Reservoir Spray', ['foeHigh', 80, 6, 2]],
  sig_gagak_hawker_boss_estate_technician: ['Stall Repair', ['armoured', 20, 5, 0, 3]],
  sig_jago_rooster_king_florist: ['Morning Cockscomb', ['unengaged', null, 7, 1]],
  sig_kenyalang_ubin_wildlife_rescuer: ['Canopy Rescue', ['far', 4, 5, 3]],
  // Rogue daggers favour openers, weak points and finishing wounds.
  sig_spirit_of_badang_rogue: ['Mountain Splinter', ['unengaged', null, 12, 6], ['foeLow', 25, 8]],
  sig_harimau_jadian: ['Were-Tiger Ambush', ['unengaged', null, 10, 5]],
  sig_tualang_treant: ['Graft Knife', ['sundered', null, 9]],
  sig_spider_queen_rogue: ['Venom at the Heart', ['foeLow', 25, 9]],
  sig_boar_king: ['Tusk at the Heel', ['close', 1, 6, 3]],
  sig_bakau_mud_lobster: ['Under the Carapace', ['armoured', 12, 3, 0, 6]],

  // Swordsman blades favour direct pressure and finding gaps in a defence.
  sig_singa_of_temasek_swordsman: ['Lion at the Gate', ['foeHigh', 75, 11], ['weakness', null, 0, 5]],
  sig_abyssal_oarfish: ['Pressure Cut', ['armoured', 21, 8, 0, 7]],
  sig_molten_golem: ['Casting Seam', ['armoured', 19, 4, 0, 7]],
  sig_kranji_buffalo_king_swordsman: ['Paddy-Line Charge', ['engaged', null, 7]],
  sig_nian_beast: ['Red Paper Edge', ['foeHigh', 85, 7, 3]],
  sig_kopitiam_roach_queen: ['Cut the Shell', ['armoured', 10, 0, 2, 5]],

  // Corsair scimitars reward boarding range or turning a fight around.
  sig_celestial_garuda_corsair: ['Wingbeat Riposte', ['playerLow', 50, 10, 6], ['engaged', null, 0, 0, 4]],
  sig_langsuir_matriarch: ['Night Boarding', ['unengaged', null, 6, 7]],
  sig_spider_queen: ['Cut the Rigging', ['engaged', null, 4, 0, 6]],
  sig_great_argus_monarch: ['Eyespot Feint', ['close', 1, 5, 8]],
  sig_bakau_mud_lobster_corsair: ['Mudflat Riposte', ['playerLow', 45, 6, 3]],

  // Paladin maces pick out dangerous foes and rally at low health.
  sig_sentosa_megalodon: ['Stand Against the Tide', ['playerLow', 40, 12]],
  sig_hungry_ghost_king: ['Hungry-Moon Vigil', ['race', 'undead', 10], ['race', 'spirit', 10]],
  sig_lion_of_light_paladin: ['Brave the Dark', ['elite', null, 6, 0, 3]],
  sig_todak_king: ['Breaker of the Shoal', ['elite', null, 9], ['playerLow', 35, 7]],

  // Knight longswords hold a line and punish attacks on the front rank.
  sig_dragon_kiln_wyrm: ['Tempered Bulwark', ['engaged', null, 5, 0, 8]],
  sig_merlion: ['Harbour’s Watch', ['playerHigh', 80, 8]],
  sig_bedok_bandit_lord_knight: ['Hold the Causeway', ['close', 1, 4, 0, 5]],
  sig_jade_moon_hare: ['Moonlit Guard', ['playerHigh', 70, 8, 6], ['engaged', null, 0, 0, 5]],

  // Berserker axes lean into danger and finish weakened foes.
  sig_eternal_wyrm_berserker: ['Final Ember', ['playerLow', 35, 14], ['foeLow', 30, 0, 8]],
  sig_orang_minyak: ['Slippery When Cornered', ['playerLow', 50, 11]],
  sig_mangrove_hydra: ['Last Head Standing', ['playerLow', 30, 9, 5]],
  sig_hantu_tinggi_berserker: ['Fell the Giant', ['elite', null, 9]],
  sig_macaque_alpha: ['Challenge the Alpha', ['foeLow', 40, 7]],
  sig_toman_tyrant: ['Blood in the River', ['foeLow', 35, 4, 4]],

  // Juggernaut hammers make the most of heavy armour and sunder.
  sig_jenglot_sovereign: ['Reliquary Breaker', ['armoured', 24, 7, 0, 12], ['close', 1, 6]],
  sig_coral_leviathan: ['Crush the Reef', ['armoured', 18, 5, 0, 8]],
  sig_chilli_crab: ['Crack the Claw', ['armoured', 20, 5, 0, 6]],
  sig_arowana_emperor: ['Gilded Scale Breaker', ['armoured', 14, 3, 0, 8]],
  sig_strangler_fig_mother_juggernaut: ['Uproot the Fig', ['engaged', null, 3, 0, 7]],

  // Gladiator greatswords favour conspicuous challenges and decisive blows.
  sig_rune_golem: ['Shatter the Inscription', ['sundered', null, 8, 0, 6]],
  sig_bandit_kingpin: ['Claim the Ring', ['close', 1, 7, 4]],
  sig_fenghuang_gladiator: ['Ashes in the Arena', ['elite', null, 10], ['foeLow', 35, 0, 9]],
  sig_typhoon_mother: ['Typhoon’s Eye', ['engaged', null, 8, 5]],
  sig_kranji_bullfrog_emperor_gladiator: ['Marsh Challenge', ['foeHigh', 80, 8]],

  // Lancer spears use their longer reach to meet or finish a charge.
  sig_spirit_of_badang: ['Sky-Lifting Thrust', ['far', 3, 11, 0, 8]],
  sig_pulau_hantu_djinn: ['Wind Through the Point', ['far', 2, 8, 4]],
  sig_kelong_king_crab: ['Find the Claw Joint', ['armoured', 13, 0, 0, 8]],
  sig_nian_beast_lancer: ['Festival Spear Line', ['far', 3, 5, 4]],
  sig_jembalang_lord: ['Reach into the Hollow', ['far', 2, 5, 0, 8]],

  // Brawler claws catch the quarry up close.
  sig_kusu_tortoise: ['Shell Grip', ['close', 1, 5, 0, 10]],
  sig_timah_drake: ['Scramble up the Ridge', ['close', 1, 4, 6]],
  sig_kelong_king_crab_brawler: ['Kelong Clinch', ['close', 1, 0, 0, 7]],
  sig_ubin_stone_frog: ['Quarry Pounce', ['unengaged', null, 0, 6]],
  sig_todak_king_brawler: ['Leaping Spearfish', ['close', 1, 12], ['foeHigh', 85, 0, 7]],
  sig_ubin_quarry_python: ['Coil the Quarry', ['close', 1, 5, 0, 3]],

  // Samurai blades specialise in measured openings and executions.
  sig_bunian_queen: ['Silent Royal Draw', ['unengaged', null, 0, 11]],
  sig_punggol_lantern_spirit: ['Lantern’s Last Light', ['foeLow', 30, 0, 8]],
  sig_bone_colossus_samurai: ['White Bone Draw', ['sundered', null, 3, 7]],
  sig_buaya_putih: ['Still-Water Strike', ['foeHigh', 90, 5, 4]],
  sig_jade_moon_hare_samurai: ['Crescent at Moonset', ['foeLow', 40, 10, 8]],
  sig_strangler_fig_mother: ['Sever the Root', ['foeLow', 30, 6, 3]],

  // Halberds keep space and carve through heavy targets.
  sig_jenglot_sovereign_halberdier: ['Procession at Spearpoint', ['far', 3, 14], ['armoured', 22, 0, 0, 8]],
  sig_coney_behemoth: ['Guard the Sandbar', ['far', 2, 6, 0, 6]],
  sig_bone_colossus: ['Hook the Rib', ['armoured', 16, 4, 0, 7]],
  sig_goblin_warchief: ['Keep the Gate', ['far', 3, 6]],
  sig_slag_titan_halberdier: ['Furnace Hook', ['far', 2, 0, 0, 7]],

  // Monk knuckles reward posture and exchanges inside guard.
  sig_spirit_of_badang_monk: ['Badang’s Steady Palm', ['playerHigh', 75, 10, 4], ['close', 1, 0, 0, 6]],
  sig_tuas_crane_colossus_monk: ['Crane Stance', ['playerHigh', 85, 6, 7]],
  sig_harimau_jadian_monk: ['Tiger in the Courtyard', ['close', 1, 8, 5]],
  sig_shadow_panther_monk: ['Still Palm, Swift Claw', ['unengaged', null, 9, 0, 5]],
  sig_timah_drake_monk: ['Drake’s Breath', ['weakness', null, 8]],
  sig_reservoir_serpent_monk: ['Water-Following Palm', ['engaged', null, 5, 4]],
  sig_macaque_alpha_monk: ['Macaque’s Balance', ['playerHigh', 90, 0, 5]],

  // Merchant canes make good use of space and profitable matchups.
  sig_celestial_garuda_merchant: ['Heavenly Windfall', ['elite', null, 0, 9], ['far', 5, 8]],
  sig_rift_tyrant: ['Collect on the Rift', ['weakness', null, 5, 7]],
  sig_sentosa_kraken: ['Raise the Anchor', ['far', 5, 6, 5]],
  sig_durian_behemoth: ['Thorny Negotiation', ['armoured', 11, 4, 0, 6]],
  sig_kranji_bullfrog_emperor: ['Jump the Queue', ['unengaged', null, 5, 3]],
  sig_kopitiam_roach_queen_merchant: ['Closing Time', ['foeLow', 25, 6, 0, 3]],

  // Shortbows pick early openings and keep just outside melee reach.
  sig_singa_of_temasek: ['First Arrow of Temasek', ['unengaged', null, 13], ['far', 4, 0, 5]],
  sig_demon_lord: ['Pulau Banishment', ['race', 'demon', 11], ['weakness', null, 0, 4]],
  sig_lion_of_light: ['Daybreak Volley', ['foeHigh', 80, 6, 4]],
  sig_ubin_stone_frog_archer: ['Stone Frog’s Perch', ['far', 4, 7]],
  sig_atlas_moth_empress: ['Silk-Fletched Flight', ['far', 5, 5, 6]],

  // Longbows reward more deliberate shooting at range and tracking quarry.
  sig_jade_dragon_ranger: ['Cloudline Volley', ['far', 9, 10, 5], ['elite', null, 0, 0, 6]],
  sig_supertree_guardian: ['Canopy Overwatch', ['far', 6, 8, 0, 5]],
  sig_ancient_tembusu: ['Heartwood Sight', ['playerHigh', 90, 5, 5]],
  sig_boar_king_ranger: ['Keep Clear of the Tusk', ['far', 5, 7]],
  sig_void_eel_leviathan: ['Shot Across the Deep', ['far', 8, 0, 8, 7]],

  // Pistols prefer quick shots, with some stronger at boarding distance.
  sig_tuas_crane_colossus: ['Shipyard Ricochet', ['armoured', 20, 5, 0, 9]],
  sig_shadow_sovereign: ['Quick Draw in the Dark', ['unengaged', null, 5, 8]],
  sig_sand_scorpion_king: ['Point-Blank Sting', ['close', 2, 6, 4]],
  sig_fenghuang_pistoler: ['Burning Chamber', ['close', 2, 11, 8]],
  sig_sea_eagle_sovereign: ['Harbour Flyby', ['far', 5, 0, 6]],
  sig_ubin_quarry_python_pistoler: ['Strike from the Stones', ['unengaged', null, 6, 0, 3]],

  // Rifles make use of reach and high-velocity armour penetration.
  sig_jade_dragon_sniper: ['Dragon Through the Clouds', ['far', 14, 10, 9]],
  sig_drowned_admiral: ['Across the Strait', ['far', 12, 11, 0, 8]],
  sig_wilderness_warlord: ['Watch the Treeline', ['far', 9, 9, 0, 5]],
  sig_bedok_bandit_lord: ['One Shot from Bedok', ['unengaged', null, 7, 4]],
  sig_slag_titan: ['Punch the Slag', ['armoured', 15, 0, 0, 8]],
  sig_toman_tyrant_sniper: ['Across the Reservoir', ['far', 8, 6, 3]],

  // Throwing blades favour ambushes, or making a quick finish before slipping away.
  sig_shadow_panther: ['Panther’s First Shadow', ['unengaged', null, 8, 6]],
  sig_night_safari_tiger: ['Night Trail Pursuit', ['foeLow', 40, 5, 5]],
  sig_buaya_putih_ninja: ['Ghost of the Riverbank', ['far', 4, 5, 4]],
  sig_fenghuang: ['Feathers in the Dark', ['unengaged', null, 9, 9], ['foeLow', 25, 6]],

  // Wizard staves break armour and exploit magic weaknesses.
  sig_jade_dragon: ['Jade Dragon’s Decree', ['weakness', null, 12], ['armoured', 20, 0, 0, 9]],
  sig_bukit_brown_revenant: ['Grave Lantern', ['race', 'undead', 9, 5]],
  sig_kranji_buffalo_king: ['Mudbank Spellbreak', ['armoured', 12, 4, 0, 7]],
  sig_duyung_queen: ['Song Across the Water', ['far', 4, 8, 5]],
  sig_sea_eagle_sovereign_wizard: ['Incantation on the Wing', ['far', 4, 6, 0, 4]],

  // Sorcerer wands favour weak spots, finishing hexes and short-range gambits.
  sig_eternal_wyrm: ['Unending Hex', ['engaged', null, 9], ['foeLow', 35, 0, 8]],
  sig_changi_phantom: ['Borrowed Breath', ['foeLow', 45, 8, 0, 5]],
  sig_hantu_tinggi: ['Long Shadow', ['far', 4, 8]],
  sig_macaque_alpha_sorcerer: ['Stolen Spell', ['weakness', null, 6, 3]],
  sig_toyol_kingpin: ['Pocket Hex', ['close', 2, 7, 5]],

  // Priest orbs reward a steady guard, a last stand or laying spirits to rest.
  sig_drowned_admiral_priest: ['Lantern for the Lost', ['elite', null, 8], ['race', 'spirit', 0, 7]],
  sig_kusu_tortoise_priest: ['Sanctuary Shell', ['playerHigh', 80, 5, 0, 8]],
  sig_punggol_lantern_spirit_priest: ['Guide the Wandering Flame', ['race', 'spirit', 9, 4]],
  sig_merlion_priest: ['Harbour Sanctuary', ['playerLow', 50, 7, 0, 6]],
  sig_lion_of_light_priest: ['Light for the Living', ['playerHigh', 75, 0, 6]],
  sig_buaya_putih_priest: ['White River Vigil', ['playerLow', 40, 8]],
  sig_jade_moon_hare_priest: ['Moon’s Still Light', ['playerHigh', 80, 0, 9], ['weakness', null, 8]],

  // Zealot censers make a show of close-quarter attacks and banishments.
  sig_eternal_wyrm_zealot: ['Embers at the Altar', ['close', 2, 12], ['weakness', null, 0, 0, 9]],
  sig_rift_tyrant_zealot: ['Seal the Rift', ['race', 'demon', 13, 0, 8]],
  sig_dragon_kiln_wyrm_zealot: ['Kiln-Fired Zeal', ['armoured', 17, 5, 0, 8]],
  sig_molten_golem_zealot: ['Molten Rite', ['close', 2, 5, 0, 7]],
  sig_hungry_ghost_king_zealot: ['Feast of the Wandering Dead', ['race', 'undead', 8, 0, 6]],
  sig_chilli_crab_zealot: ['Smoke in the Claws', ['close', 2, 7]],
  sig_nian_beast_zealot: ['Incense at the New Year', ['weakness', null, 7, 0, 4]],

  // Dancer whips reward spacing and maintaining a rhythm in a fight.
  sig_celestial_garuda: ['Coronation of Wings', ['far', 3, 10, 6], ['engaged', null, 4]],
  sig_the_garuda: ['Wide Wingbeat', ['far', 3, 9, 4]],
  sig_tualang_treant_dancer: ['Dance of the Root Tips', ['far', 2, 8]],
  sig_reservoir_serpent: ['Reservoir Coil', ['engaged', null, 4, 5]],
  sig_krait_matriarch: ['Banded Crescendo', ['foeLow', 35, 7, 5]],
};

// A single source for each rule's activation and its player-facing wording.
// Each profession's signature rewards its usual approach. Variation comes
// from the curated progression order, so each weapon keeps its rule and title.
// Professions that share an approach differ by a point of crit or pierce, so
// no two signatures carry the same rules (several were copies of one another),
// and an early boss's (level 70 or under) gives at most +9% damage, as the
// authored ones do (`level` is the boss's level).
const professionRules = {
  hawker: ['Stall Service', (i) => ['close', 1, 8, 3 + i % 4, 2 + Math.floor(i / 4)]],
  fisher: ['Line Control', (i) => ['far', 7 - i % 3, 13 - i, 2 + Math.floor(i / 3)]],
  tailor: ['Exact Measurements', (i) => ['armoured', 36 - i * 2, 8 - Math.floor(i / 3), 0, 11 - i]],
  delivery_rider: ['First Delivery', (i) => ['unengaged', null, 13 - i, 2, 4]],
  tuition_teacher: ['First Question', (i) => ['foeHigh', 66 + i * 2, 12 - i, 3]],
  civil_servant: ['On Duty', (i) => ['engaged', null, 11 - i, 3 + i % 2, 4]],
  policeman: ['Close Watch', (i) => ['close', 2, 12 - i, 2, 4 + i % 3]],
  ns_regular: ['Hold Position', (i) => ['far', 6 - i % 3, 12 - i, 3, 3]],
  unemployed: ['Make Do', (i, level) => ['playerLow', 45 + i * 3, level <= 70 ? Math.min(9, 15 - i) : 15 - i, 3]],
  firefighter: ['Containment', (i) => ['far', 6 - i % 3, 12 - i, 3, 1]],
  staff_nurse: ['On Call', (i) => ['playerLow', 52 + i * 3, 13 - i, 3]],
  estate_technician: ['Calibrated Grip', (i) => ['armoured', 34 - i * 2, 9 - Math.floor(i / 3), 1, 9 - i]],
  bus_captain: ['Keep to the Route', (i) => ['engaged', null, 12 - i, 3, 5]],
  grab_driver: ['Peak Fare', (i) => ['close', 1, 12 - i, 2, 2 + i]],
  barber: ['Fine Cut', (i) => ['foeLow', 45 + i * 3, 13 - i, 3]],
  florist: ['Fresh Stems', (i) => ['foeHigh', 67 + i * 2, 12 - i, 3]],
  wildlife_rescuer: ['Watchful Eye', (i) => ['far', 6 - i % 3, 12 - i, 3, 2]],
  social_influencer: ['Trending Now', (i) => ['foeHigh', 66 + i * 2, 12 - i, 4]],
  financial_advisor: ['Long-Term Hold', (i) => ['engaged', null, 12 - i, 3, 3]],
  property_agent: ['Hot Listing', (i) => ['foeHigh', 66 + i * 2, 12 - i, 2]],
  middle_manager: ['Managing Remotely', (i) => ['far', 6 - i % 3, 12 - i, 3, 4]],
  startup_founder: ['Product-Market Fit', (i) => ['far', 7 - i % 3, 11 - i, 4]],
  personal_trainer: ['Progressive Overload', (i) => ['armoured', 30 - i * 2, 10 - Math.floor(i / 2), 2, 8 - i]],
  ...Object.fromEntries(NEIGHBOURHOOD_PROFESSIONS.map(({ id, resource }, job) =>
    [id, [`${resource} Specialist`, (i, level) => ['foeHigh', 55 + job, level <= 70 ? 8 : 11, 1 + i, 2 + job % 3]]])),
};
const bossNames = Object.fromEntries(SIG_BOSSES.map(([id, , name]) => [id, name]));
const bossLevels = Object.fromEntries(SIG_BOSSES.map(([id, level]) => [id, level]));
const ranks = {};
for (const { id, boss, classId } of [...LATE_SIGS, ...EXPANDED_SIGS]) {
  // Authored starter passives leave the existing profession rank order intact.
  if (!PROFESSION_BY_ID[classId] || DEFINITIONS[id]) continue;
  const [name, rule] = professionRules[classId];
  const rank = ranks[classId] || 0;
  DEFINITIONS[id] = [`${bossNames[boss]} ${name}`, rule(rank, bossLevels[boss])];
  ranks[classId] = rank + 1;
}

const CONDITIONS = {
  foeLow: [(c, n) => c.foeHp <= n / 100, n => `Against foes with ${n}% life or less`],
  foeHigh: [(c, n) => c.foeHp >= n / 100, n => `Against foes with at least ${n}% life`],
  playerLow: [(c, n) => c.playerHp <= n / 100, n => `When you have ${n}% life or less`],
  playerHigh: [(c, n) => c.playerHp >= n / 100, n => `When you have at least ${n}% life`],
  close: [(c, n) => c.distance <= n, n => n === 1 ? 'Against adjacent foes' : `Against foes within ${n} tiles`],
  far: [(c, n) => c.distance >= n, n => `When attacking from at least ${n} tiles away`],
  armoured: [(c, n) => c.armour >= n / 100, n => `Against foes with at least ${n}% armour`],
  weakness: [c => c.weakness === true, () => 'When your attack matches the foe’s combat style weakness'],
  engaged: [c => c.engaged === true, () => 'Against foes targeting you'],
  unengaged: [c => c.engaged === false, () => 'Against foes that aren’t targeting you'],
  sundered: [c => c.sundered === true, () => 'Against foes with broken or shattered armour'],
  elite: [c => c.boss === true || c.champion === true, () => 'Against bosses and champions'],
  race: [(c, race) => c.race === race, race => `Against ${RACES[race].name.toLowerCase()} foes`],
};

function describe({ condition, value, damage, crit, pierce }) {
  const effects = [];
  if (damage) effects.push(`deal ${damage}% more damage`);
  const bonuses = [];
  if (crit) bonuses.push(`+${crit}% critical hit chance`);
  if (pierce) bonuses.push(`+${pierce}% armour pierce`);
  if (bonuses.length) effects.push(`gain ${bonuses.join(' and ')}`);
  return `${CONDITIONS[condition][1](value)}, ${effects.join(' and ')}.`;
}

const PASSIVES = new Map(Object.entries(DEFINITIONS).map(([id, [name, ...specs]]) => {
  const rules = Object.freeze(specs.map(([condition, value, damage = 0, crit = 0, pierce = 0]) =>
    Object.freeze({ condition, value, damage, crit, pierce })));
  return [id, Object.freeze({ name, desc: rules.map(describe).join(' '), rules })];
}));

/** The unique passive attached to a signature weapon, if it has one. */
export function signaturePassiveFor(weaponId) {
  return PASSIVES.get(weaponId) ?? null;
}

/** Damage and crit are fractions. Pierce is in armour-pierce points. */
export function signaturePassiveBonus(passive, context) {
  if (!passive || !context) return null;
  let damage = 0, crit = 0, pierce = 0;
  for (const rule of passive.rules) {
    if (!CONDITIONS[rule.condition][0](context, rule.value)) continue;
    damage += rule.damage;
    crit += rule.crit;
    pierce += rule.pierce;
  }
  if (!damage && !crit && !pierce) return null;
  const bonus = {};
  if (damage) bonus.damage = damage / 100;
  if (crit) bonus.crit = crit / 100;
  if (pierce) bonus.pierce = pierce;
  return bonus;
}
