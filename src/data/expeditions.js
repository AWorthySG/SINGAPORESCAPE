// Stable dungeon and tier keys are shared by the record book and first-clear prizes.
export const EXPEDITION_TIERS = [
  { name: 'Normal', hp: 1, hit: 15, warning: 1850, coins: 180 },
  { name: 'Hard', hp: 1.28, hit: 20, warning: 1550, coins: 325 },
  { name: 'Nightmare', hp: 1.56, hit: 27, warning: 1300, coins: 510 },
  { name: 'Mythic', hp: 1.88, hit: 35, warning: 1100, coins: 800 },
];

// Pillage modifiers are separate from the shared tier rules. A higher
// tier still scales buildings, ordinary town raids and dungeons as before.
export const PILLAGE_DEFENDER_HP = 1.20;
export const PILLAGE_REWARD_PERCENT = 10;
export const PILLAGE_KILL_XP_PERCENT = 10;

// A room's pattern repeats, switching to its second sequence at half health.
// The first answer is correct. The room shuffles the tiles on each visit.
export const EXPEDITIONS = [
  {
    id: 'changi', name: 'Old Changi Hospital', landmark: 'wraith_run_ghost_bridge', floor: 'stone-3', tint: '#535087',
    hook: 'A deserted ward rings for help. Follow the bell through the blackout.',
    puzzle: 'The night register counts backwards by two from Bed 13. The fourth entry rang the bell. Which bed?',
    answers: ['Bed 7', 'Bed 5', 'Bed 9'], lore: 'The calls came from 13, 11, 9 and finally 7.',
    shelter: 'Nurses’ station', risk: 'Sealed theatre',
    mini: ['midnight_mirror', 'Midnight Mirror'], boss: ['changi_phantom', 'Changi Phantom'],
    move: 'Ward blackout', pattern: ['mark', 'echo', 'left'], fury: ['echo', 'echo', 'guard', 'right'],
    hint: 'The mirror repeats its previous strike. Stay safe until the second bell.',
  },
  {
    id: 'haw_par', name: 'Haw Par Villa', landmark: 'mrt-entry-haw_par_villa', floor: 'stone-chinatown', tint: '#a74332',
    hook: 'Cross the courts of judgement and light the final incense burner.',
    puzzle: 'Only one guardian tells the truth. Both tigers claim the jade gate is safe. The crane says the bronze one is. Choose a gate.',
    answers: ['Bronze', 'Jade', 'Neither'], lore: 'The tigers agree, so both must be lying.',
    shelter: 'Jade pavilion', risk: 'Court of mirrors',
    mini: ['jasper_dharma', 'Jasper Dharma'], boss: ['censer_wyrm', 'Censer Wyrm'],
    move: 'Twin censers', pattern: ['centre', 'edges', 'mark'], fury: ['edges', 'centre', 'edges', 'guard'],
    hint: 'Twin censers burn the edges. Move back out when the middle lights up.',
  },
  {
    id: 'fort', name: 'Fort Canning Underground Bunker', landmark: 'fort_canning_dig', floor: 'stone-temasek', tint: '#50683e',
    hook: 'A buried transmitter is calling the old garrison back to duty.',
    puzzle: 'Three dots mean S. Three dashes mean O. The final transmission reads ···  –––  ···. What do you send back?',
    answers: ['SOS', 'OSO', 'SSO'], lore: 'The operator was sending a distress signal.',
    shelter: 'Map room', risk: 'Ammunition tunnel',
    mini: ['bone_colossus', 'Bone Colossus'], boss: ['bukit_brown_revenant', 'Bunker Revenant'],
    move: 'Rolling barrage', pattern: ['roll', 'roll', 'roll', 'mark'], fury: ['roll', 'roll', 'roll', 'guard'],
    hint: 'The shelling marches across all three lanes. Follow behind the blast.',
  },
  {
    id: 'macritchie', name: 'MacRitchie Ancient Sanctuary', landmark: 'treetop_bridge', floor: 'wood', tint: '#236d64',
    hook: 'Climb the TreeTop Walk as a serpent rises from the reservoir.',
    puzzle: 'A bridge holds 90 kg. Your guide weighs 62 kg. Which supply pack fills the remaining allowance exactly?',
    answers: ['28 kg', '38 kg', '18 kg'], lore: 'The bridge holds the guide and 28 kg of supplies.',
    shelter: 'Ranger’s hut', risk: 'Flooded spillway',
    mini: ['macaque_alpha', 'Macaque Alpha'], boss: ['reservoir_serpent', 'Reservoir Serpent'],
    move: 'Reservoir surge', pattern: ['mark', 'right', 'left'], fury: ['left', 'right', 'centre', 'guard'],
    hint: 'A surge leaves just one dry lane. Cross the whole bridge in a single tap.',
  },
  {
    id: 'tekong', name: 'Pulau Tekong', landmark: 'region-punggol-lookout', floor: 'sand', tint: '#657043',
    hook: 'A field exercise goes awry when the wild boars claim the training ground.',
    puzzle: 'Your patrol faces east, turns right twice and then left. Which compass bearing leads to the flag?',
    answers: ['South', 'North', 'West'], lore: 'The two right turns point west. Turn left towards the south.',
    shelter: 'Field kitchen', risk: 'Obstacle course',
    mini: ['boar_king', 'Boar King'], boss: ['sergeant_ketam', 'Sergeant Ketam'],
    move: 'Parade drill', pattern: ['mark', 'guard', 'centre'], fury: ['edges', 'guard', 'mark', 'guard'],
    hint: 'Save Guard for a full-width drill. Move away from narrower attacks.',
  },
  {
    id: 'jurong', name: 'Jurong Industrial Complex', landmark: 'gantry_crane', floor: 'stone-tuas', tint: '#9a5739',
    hook: 'An unmanned gantry swings molten steel over the factory floor.',
    puzzle: 'Gear A turns clockwise and drives B. B drives C. Each meshing pair turns opposite ways. What does C do?',
    answers: ['Clockwise', 'Anticlockwise', 'Stops'], lore: 'The two changes cancel out. Both outside gears turn clockwise.',
    shelter: 'Control booth', risk: 'Foundry line',
    mini: ['slag_titan', 'Slag Titan'], boss: ['tuas_crane_colossus', 'Crane Colossus'],
    move: 'Magnetic clamp', pattern: ['pin', 'centre', 'pin'], fury: ['pin', 'right', 'pin', 'left'],
    hint: 'When the clamp closes, stay in the lane you occupied at the warning.',
  },
  {
    id: 'buloh', name: 'Sungei Buloh After Dark', landmark: 'bird_hide', floor: 'darkgrass', tint: '#225356',
    hook: 'A ripple runs against the tide beneath the mangrove boardwalk.',
    puzzle: 'A heron leaves three prints each second. Eighteen fresh prints run to the hide. How long did the trail take?',
    answers: ['6 seconds', '9 seconds', '15 seconds'], lore: 'Six seconds of prints lead the way to the hide.',
    shelter: 'Observation hide', risk: 'Mudflat crossing',
    mini: ['bakau_mud_lobster', 'Bakau Mud Lobster'], boss: ['mangrove_hydra', 'Mangrove Hydra'],
    move: 'Three-headed snap', pattern: ['next', 'mark', 'next'], fury: ['next', 'next', 'next', 'guard'],
    hint: 'The hydra leaves the next lane to your right safe. It wraps back to the left.',
  },
  {
    id: 'sentosa', name: 'Sentosa Coastal Fortress', landmark: 'old_shipyard', floor: 'stone-marina', tint: '#286295',
    hook: 'The old coast guns point inland. Turn them back towards the harbour.',
    puzzle: 'A lantern flashes every 4 seconds and a buoy every 6. If both flash now, when will they next light up together?',
    answers: ['12 seconds', '10 seconds', '24 seconds'], lore: 'The third lantern flash meets the second buoy flash.',
    shelter: 'Lighthouse landing', risk: 'Powder magazine',
    mini: ['drowned_admiral', 'Drowned Admiral'], boss: ['sentosa_kraken', 'Sentosa Kraken'],
    move: 'Tentacle rake', pattern: ['left', 'roll', 'right'], fury: ['right', 'edges', 'left', 'echo'],
    hint: 'The kraken can sweep the entire deck from one side to the other.',
  },
  {
    id: 'tunnels', name: 'Abandoned MRT Tunnels', landmark: 'region-rail-cottage', floor: 'stone-2', tint: '#584477',
    hook: 'A driverless train runs the dead line. Restore the points before it reaches the depot.',
    puzzle: 'The signal changes red, amber, green, then repeats. The first flash was red. Which colour is the eighth?',
    answers: ['Amber', 'Red', 'Green'], lore: 'The seventh flash begins a new cycle. The eighth is amber.',
    shelter: 'Station office', risk: 'Live tracks',
    mini: ['cable_devourer', 'Cable Devourer'], boss: ['parade_clockwork', 'Clockwork Conductor'],
    move: 'Runaway express', pattern: ['mark', 'echo', 'edges'], fury: ['edges', 'mark', 'echo', 'pin'],
    hint: 'A second train follows the first. Watch the signal before switching tracks.',
  },
  {
    id: 'timah', name: 'Bukit Timah Lost Temple', landmark: 'temple_vault', floor: 'stone-peaks', tint: '#755425',
    hook: 'The stairway above the reserve unfolds only in moonlight.',
    puzzle: 'The stair stones read 1, 3, 6, 10. Each gap grows by one. Choose the next step.',
    answers: ['15', '14', '16'], lore: 'The gaps are 2, 3, 4 and finally 5.',
    shelter: 'Moon gate', risk: 'Dragon’s hoard',
    mini: ['ancient_tembusu', 'Ancient Tembusu'], boss: ['timah_drake', 'Timah Drake'],
    move: 'Summit fire', pattern: ['edges', 'next', 'guard', 'pin'], fury: ['next', 'pin', 'next', 'edges', 'guard'],
    hint: 'Watch for the change from moving right to holding still. Guard the firestorm.',
  },
];
