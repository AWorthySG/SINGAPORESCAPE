// Things worth saving coins for (src/game/economy.js runs them, the Coin purse
// window shows them: src/ui/economyui.js).
//
// Coins used to run out of uses early: the dearest thing a shop sold was a
// cape at 130,000 coins and the dearest home build 600,000, while an hour of
// gathering, sold, fetched tens of millions by level 99 and hundreds of
// millions by 500 (tools/balance/coins.mjs measures it). These are priced
// against those measured hours, so each stage of the game has something you
// want and can't buy on the spot. None of them is XP (no skill's raw
// materials: those would be XP bought with coins), and none makes a fight
// easier than the drops it stands in for already do (a few a day at most).
//
//  - The Pasar malam: a night-market stall whose stock turns over every day.
//    Ordinary goods for anyone; the back lane (Thieving) sells the scarcer
//    things, and a collector's piece you would otherwise wait on a rare drop
//    for. Each good has a day's limit.
//  - Restore the kampong: ten landmarks, each restored by donating coins (as
//    much at a time as you like). Each restored one gives a title and a lasting
//    kampong perk (better prices, a bigger market): none of them XP.
//  - The fortune teller: rerolls an enchant offer for coins instead of a
//    ward, dearer each time on the same piece the same day.
//  - The tinker's service: mends a worn Tinkering gadget for coins.
//  The new life skills' own supplies (kampong feed, hive frames, kite paper,
//  orchid seedlings) are left at their shops: each is spent for XP, so selling
//  more of them here would be XP bought with coins.
//  - Thieving's own perks: Light fingers (thieving.js), Silver tongue (better
//    prices when you sell) and Back-lane contacts (the market's back lane,
//    more of its stalls, a discount).

// ---------------- The Pasar malam ----------------
// `price` coins each, at most `qty` a day; `lane`: the back lane, open from
// BACK_LANE_LEVEL Thieving; `collector`: the collector's piece, open from
// COLLECTOR_LEVEL Thieving, one of them on sale a day.
export const BACK_LANE_LEVEL = 40;
export const COLLECTOR_LEVEL = 150;
export const MARKET_GOODS = [
  { id: 'upgrade_stone', price: 25000, qty: 300, note: 'Enchanting and dismantling stones' },
  { id: 'refine_scroll', price: 1500000, qty: 6, note: 'Refines gear from ★1 to ★15' },
  { id: 'clue_scroll_easy', price: 60000, qty: 1, note: 'An easy treasure trail' },
  { id: 'clue_scroll_medium', price: 600000, qty: 1, note: 'A medium treasure trail' },
  { id: 'rift_eel_claypot', price: 40000, qty: 100, note: 'Hearty food for a long fight' },
  { id: 'arowana_feast', price: 250000, qty: 40, note: 'The island\'s best food, for a boss' },
  { id: 'upgrade_ward', price: 30000000, qty: 2, lane: true, note: 'Rerolls enchant offers, saves ★10+ refines' },
  { id: 'clue_scroll_hard', price: 8000000, qty: 1, lane: true, note: 'A hard treasure trail' },
];
// The collector's pieces: otherwise a rare drop (the rare drop table, the Rift treasury).
export const COLLECTOR_PIECES = [
  { id: 'amulet_of_glory', price: 150000000 },
  { id: 'death_staff', price: 400000000 },
  { id: 'blood_staff', price: 600000000 },
  { id: 'merlion_blade', price: 1500000000 },
  { id: 'merlion_amulet', price: 6000000000 },   // (4B until Thieving's level-500 hour grew with gathering's, #838)
];
// How many of the day's ordinary goods are on show: from Thieving levels
// (Back-lane contacts), plus restored landmarks' extra stalls. (The back lane's
// goods are all on show once it is open, and the collector's piece is one a day.)
export const MARKET_SLOTS = [[1, 2], [60, 3], [150, 4]];

// ---------------- Thieving's coin perks ----------------
// Silver tongue: shops pay this much more for what you sell, by Thieving level
// (a percentage point every SILVER_STEP levels, up to SILVER_MAX).
export const SILVER_STEP = 25, SILVER_MAX = 20;
// Back-lane contacts: the market's prices come down a point every MARKET_OFF_STEP
// Thieving levels, up to MARKET_OFF_MAX percent.
export const MARKET_OFF_STEP = 20, MARKET_OFF_MAX = 25;

// ---------------- Restore the kampong ----------------
// In order: each opens once the one before it is restored. `perk`:
//   sell  - shops pay this many percent more for what you sell
//   buy   - shops charge this many percent less
//   slots - more of the Pasar malam's goods on show each day
//   stock - this many percent more of each good a day
export const LANDMARKS = [
  { id: 'kampong_well', name: 'The kampong well', region: 'Kampong Glam', cost: 500000, title: 'Well-wisher', perk: { sell: 2 },
    story: 'The old well where the whole kampong once drew water: a new winch, a fresh coat of whitewash and a tiled lip.' },
  { id: 'surau_lamps', name: 'The surau\'s oil lamps', region: 'Kampong Glam', cost: 3000000, title: 'Lamplighter', perk: { slots: 1 },
    story: 'Brass lamps along the lane to the little surau, polished and lit again every evening.' },
  { id: 'shophouse_shutters', name: 'Chinatown\'s shophouse shutters', region: 'Chinatown', cost: 15000000, title: 'Shutter Patron', perk: { buy: 5 },
    story: 'Painted timber shutters on a row of old shophouses, in the colours the towkays chose a century ago.' },
  { id: 'bukit_brown_gate', name: 'The Bukit Brown gateway', region: 'Bukit Timah', cost: 60000000, title: 'Keeper of the Gate', perk: { sell: 3 },
    story: 'The old cemetery gate, its ironwork straightened and its pillars mended, so families can visit in comfort.' },
  { id: 'kallang_clock', name: 'The old Kallang airport clock', region: 'Marina Bay', cost: 250000000, title: 'Timekeeper', perk: { stock: 50 },
    story: 'The clock tower of the first airport, wound and ticking again over the field where the seaplanes landed.' },
  { id: 'change_alley', name: 'Change Alley\'s arches', region: 'Marina Bay', cost: 1000000000, title: 'Friend of Change Alley', perk: { buy: 5 },
    story: 'The narrow alley of money-changers and tailors, its arches rebuilt and its stalls open for business.' },
  { id: 'temple_lanterns', name: 'The temple lanterns of Telok Ayer', region: 'Chinatown', cost: 4000000000, title: 'Lantern Bearer', perk: { slots: 1 },
    story: 'Red silk lanterns for the old seafarers\' temple, enough to light the whole street at the new year.' },
  { id: 'satay_club', name: 'The Satay Club\'s braziers', region: 'Marina Bay', cost: 15000000000, title: 'Satay Club Regular', perk: { sell: 5 },
    story: 'The charcoal braziers of the old Satay Club, fanned back to life by the bay: the smoke smells of home.' },
  { id: 'merlion_coat', name: 'The Merlion\'s new coat', region: 'Marina Bay', cost: 50000000000, title: 'Merlion Patron', perk: { stock: 50 },
    story: 'Scaffolding, a fresh coat of white and a good scrub of the mane: the Merlion shines over the bay again.' },
  // (200B until Thieving's level-500 hour grew with gathering's, #838: still over 100 hours of it.)
  { id: 'singapore_stone', name: 'A home for the Singapore Stone', region: 'Marina Bay', cost: 300000000000, title: 'Pillar of the Kampong', perk: {},
    story: 'A shelter by the river mouth for the old inscribed stone, so everyone can come and wonder at its writing. The island\'s thanks are yours.' },
];
export const LANDMARK_BY_ID = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));

// ---------------- The tinker's service ----------------
// A gadget (Tinkering) worn part-way or out, mended to as good as new for coins
// instead of a repair kit: REPAIR_VALUE times its value for a fully worn one
// (less for one only part worn), never under REPAIR_MIN. A time-saver, not XP:
// the kit's Tinkering XP is only paid to whoever makes a kit.
export const REPAIR_VALUE = 250, REPAIR_MIN = 25000;

// ---------------- The fortune teller ----------------
// Reroll an item's enchant offer for coins: REROLL_BASE or REROLL_VALUE times
// the item's value (the dearer), times REROLL_STEP for each coin reroll of that
// piece already today.
export const REROLL_BASE = 1000000, REROLL_VALUE = 5, REROLL_STEP = 1.5;
