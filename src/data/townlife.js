// A living town's words and hours: the parts of the day a town runs on, and
// what townsfolk say about the hour, the weather, your latest level and your
// gear. Plain data; src/game/townlife.js does the work, and memory.js mixes
// these lines in with the deeds townsfolk already remember.
//
// Lines may use {name}, {class}, {level}, {region} (memory.js fills them) and
// {skill}, {weapon} (townlife.js fills those). Warm and local, the same light
// Singlish as npcchatter.js.

// ---------------- The town's day ----------------
// Each part of the day is { id, from, to } in game hours (night wraps past
// midnight). Stalls roll their shutters up at dawn and half down at night;
// lunchtime brings the villagers to the food stalls.
export const TOWN_PHASES = [
  { id: 'night', from: 21, to: 5 },
  { id: 'dawn', from: 5, to: 7 },
  { id: 'morning', from: 7, to: 11 },
  { id: 'lunch', from: 11, to: 14 },
  { id: 'afternoon', from: 14, to: 18 },
  { id: 'evening', from: 18, to: 21 },
];

// When a stall's shutter moves: up between OPEN_FROM and OPEN_TO (the stall
// keeper arriving), half down between CLOSE_FROM and CLOSE_TO. Only ever half:
// every stall still works at night, so the goods stay in view under it.
export const SHUTTER = { OPEN_FROM: 6, OPEN_TO: 7, CLOSE_FROM: 20, CLOSE_TO: 21 };

// ---------------- What they say about the hour ----------------
// memory.js already has morning, evening, night and rain lines; these fill the
// rest of the day and the heavier weather.
export const PHASE_LINES = {
  dawn: ['Stalls opening soon. Kopi first!', 'Uncle, shutter up already?', 'So early you out ah? Same as me.'],
  lunch: ['Lunch time! The queue so long already.', 'Chicken rice or laksa today, ah?', 'Makan time, cannot wait.'],
  afternoon: ['So hot this afternoon. Need ice kachang.', 'Afternoon kopi, then back to work.'],
  evening: ['Lanterns all lit up already. So pretty.', 'Stalls closing soon, buy quick-quick.'],
};
export const HEAVY_RAIN_LINES = ['Wah, so heavy the rain!', 'This rain ah, cats and dogs!'];
export const STORM_LINES = ['Thunder again! Stay under the five-foot way.', 'Wah, the lightning! Careful ah.'];

// ---------------- What they say about you ----------------
// A level gained lately (any skill), and a big one (a round ten, or 50 and up).
export const FEAT_LINES = ['Level {level} {skill}! Steady lah.', 'Heard you got better at {skill}. Good, good.'];
export const BIG_FEAT_LINES = ['{skill} {level}?! Wah, the whole kampung heard!', '{skill} level {level}! You ah, really power.'];
// The weapon in your hand.
export const GEAR_LINES = ['Nice {weapon}. Where you buy one?', 'Wah, that {weapon} look very garang.', 'Careful with that {weapon} ah, got kids here.'];
