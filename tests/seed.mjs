// Deterministic randomness for the test suite. The game rolls Math.random for
// hits, crits, loot and spawn spots, and a handful of tests used to fail now and
// then on an unlucky roll (blocking a deploy). Every test file imports this
// first: Math.random becomes a small seeded generator (mulberry32), reset to the
// same seed before every test, so each test sees the same rolls on every run
// whatever order or company it runs in. Set TEST_SEED to try other seeds.
import { beforeEach } from 'node:test';
import { GOLDEN } from '../src/data/skillhours.js';
import { UNLOCKS } from '../src/data/unlocks.js';
import { GATHER_FUN } from '../src/game/gathering.js';
import { FISH_SCHOOL } from '../src/game/fishschool.js';
import { NODE_JACKPOT } from '../src/game/jackpot.js';
import { BOSS_TOOLS } from '../src/game/bosstools.js';
import { LEVEL_HAUL } from '../src/game/levelhaul.js';
import { PET_SEED } from '../src/game/pets.js';
import { ISLAND_PACE } from '../src/game/islandxp.js';
import { mulberry32 } from '../src/game/pets.js';
import { setJackpotRand } from '../src/game/jackpot.js';
import { setHaulRand } from '../src/game/levelhaul.js';
import { setBossToolRand } from '../src/game/bosstools.js';
import { setDigRand } from '../src/game/archaeology.js';
import { setDiveRand } from '../src/game/diving.js';
import { setEnchantRand } from '../src/game/enchanting.js';

export const SEED = Number(process.env.TEST_SEED) || 20261112;

export function seedRandom(seed = SEED) {
  let a = seed >>> 0;
  Math.random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

seedRandom();
// Pets roll on their own generator, seeded from the clock in play: pinned here, so
// a rare pet turns up the same way on every run of a test (or not at all).
PET_SEED.value = SEED;
// Golden hours off too: XP amounts in tests mustn't depend on the in-game clock
// (tests/skillhours.test.mjs switches them back on for itself).
// Skill unlocks off as well, so balance checks see the base rates (skillshome.test.mjs turns them on).
// Gathering streaks, lucky finds and contracts too (lifeskillfun.test.mjs turns them on),
// schools of fish (fish-school.test.mjs) whole trees and seams at once (jackpot.test.mjs) world bosses' tool drops (bosstools.test.mjs) and the level haul (level-haul.test.mjs).
// Island activities' pacing too, so a test can finish several in one instant (islandxp.test.mjs turns it on).
// The systems that roll their own dice (seeded from the clock in play) get a
// stream of their own from the test seed, reset before every test: their rolls
// stay apart from Math.random's, and a parity check measured with jackpots,
// level hauls and digs switched on comes out the same on every run.
function seedOwnDice(seed = SEED) {
  setJackpotRand(mulberry32((seed ^ 0x11) >>> 0)); setHaulRand(mulberry32((seed ^ 0x22) >>> 0));
  setBossToolRand(mulberry32((seed ^ 0x33) >>> 0)); setDigRand(mulberry32((seed ^ 0x44) >>> 0));
  setDiveRand(mulberry32((seed ^ 0x55) >>> 0)); setEnchantRand(mulberry32((seed ^ 0x66) >>> 0));
}
seedOwnDice();
beforeEach(() => { seedRandom(); seedOwnDice(); GOLDEN.on = false; UNLOCKS.on = false; GATHER_FUN.on = false; FISH_SCHOOL.on = false; NODE_JACKPOT.on = false; BOSS_TOOLS.on = false; LEVEL_HAUL.on = false; ISLAND_PACE.on = false; });
