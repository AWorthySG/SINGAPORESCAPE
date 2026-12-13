// Songbird Keeping: keep songbirds in their cages, train their songs at the
// bird-singing corner in Kampong Glam (as the old kopitiam bird corners did,
// cages hung on poles in a row), and enter them in the Sunday singing contest.
// Birds are bought as hand-reared fledglings from the bird corner's keeper,
// never caught: nobody here harms a wild bird.
//
//   Training   hang a bird's cage on a hook at the corner and it sings for
//              SESSION_TICKS (however you tap). Three times in a session it
//              pauses for an answer: whistle back in the pause's window (the
//              window's big button) and it learns more. Auto train (the auto
//              gather switch) starts the next session as one ends, with your
//              best bird, and answers two pauses of three. A session feeds the
//              bird a handful of its favourite food (a Farming crop).
//   Song       each session raises the bird's song (to its kind's best), more
//              for each answer; a bird's song is what wins contests.
//   Contest    every seventh day of the island's calendar (the day after the
//              kite festival) is Sunday: enter each bird once, a short round
//              against the corner's regulars, for prize money, a ribbon and XP.
//   Music      a bird whose song is full can teach you the Merbok's Call, a
//              tune for the Music stages.
//   Hunter     a full-song bird on your roster calls the wild ones close: a
//              little more chance of a second catch at a trap.
//
// The rules live in src/game/songbirds.js; the bird corner's hooks and board
// are placed at run time there.

import { alignResourceXp, resourceLevel, resourceTier } from './resourcelevels.js';

// ---------------- The birds ----------------
// [id, name, local name, tier, price (a fledgling), feed (a crop), xp (a session,
//  before the multiple), maxSong, colours [body, breast, wing], examine]
const BIRDS = [
  ['zebra_dove', 'Zebra dove', 'merbok', 1, 200, 'chilli', 14, 40, ['#c8b8a8', '#e8c8b8', '#7a6a5a'], 'A gentle dove with a soft, cooing song. The bird corners\' first love.'],
  ['white_eye', 'Oriental white-eye', 'mata puteh', 10, 600, 'kangkong', 20, 50, ['#b8d86a', '#f0e870', '#6a9a3a'], 'A tiny green bird with a white ring round each eye and a busy, twittering song.'],
  ['red_whiskered_bulbul', 'Red-whiskered bulbul', 'jambul', 22, 1500, 'sweet_potato', 29, 60, ['#8a7a6a', '#f8f0e8', '#3a2a2a'], 'A crested bulbul with red cheeks and a bright, bubbling song.'],
  ['common_iora', 'Common iora', 'kunyit kecil', 35, 3500, 'rambutan', 41, 70, ['#f0d84a', '#f8e870', '#3a5a3a'], 'A bright yellow little bird with a long, whistling song.'],
  ['magpie_robin', 'Oriental magpie-robin', 'murai kampung', 50, 8000, 'mangosteen', 58, 80, ['#2a2a3a', '#f8f8f8', '#2a2a3a'], 'Black and white, cheeky and bold, with a song for every hour of the day.'],
  ['white_rumped_shama', 'White-rumped shama', 'murai batu', 70, 18000, 'ginseng', 82, 90, ['#1a1a2a', '#d8783a', '#1a1a2a'], 'The bird corners\' champion: a long tail and a song like a flute.'],
  ['hill_myna', 'Hill myna', 'tiong emas', 90, 40000, 'durian', 110, 100, ['#1a1a2a', '#2a2a3a', '#f0c84a'], 'A glossy black myna with golden wattles that can copy almost any tune.'],
  ['leafbird', 'Greater green leafbird', 'daun', 120, 90000, 'lingzhi', 150, 110, ['#4ab04a', '#6ac05a', '#2a7a3a'], 'A leaf-green bird that sings in the voices of other birds.'],
  ['moonlit_shama', 'Moonlit shama', 'murai bulan', 160, 220000, 'snow_lotus', 210, 120, ['#3a3a6a', '#d8d8f8', '#2a2a4a'], 'A pale shama said to sing only by the light of the moon.'],
  ['starsong_lark', 'Starsong lark', 'lark bintang', 200, 480000, 'starbloom', 280, 130, ['#d8c88a', '#f8f0c8', '#8a7a4a'], 'A lark whose song rises and rises, like a star climbing the sky.'],
  ['jade_warbler', 'Jade warbler', 'warbler jed', 260, 900000, 'peach_of_immortality', 380, 140, ['#6ac0a0', '#a8e8c8', '#3a8a6a'], 'A small green warbler with a clear, ringing song like jade bells.'],
  ['rift_nightingale', 'Rift nightingale', 'bulbul rekah', 330, 1700000, 'moon_orchid', 510, 150, ['#7a5ab0', '#c8a8e8', '#4a3a7a'], 'A violet nightingale that sings where the Rift\'s light falls.'],
  ['eternal_songbird', 'Eternal songbird', 'burung abadi', 450, 3500000, 'eternal_lotus', 720, 160, ['#f0d870', '#fff8e0', '#c8983a'], 'A golden bird whose song, they say, has never once been the same twice.'],
];

export const SONGBIRDS = BIRDS.map(([id, name, local, tier, price, feed, xp, maxSong, colours, examine]) => ({
  id, name, local, level: resourceLevel(tier), price, feed, xp, maxSong, colours, examine }));
alignResourceXp(SONGBIRDS);
export const BIRD_BY_ID = Object.fromEntries(SONGBIRDS.map((b) => [b.id, b]));

// ---------------- Training ----------------
// A session: SESSION_TICKS ticks (0.6s each). The bird pauses at PAUSE_AT ticks
// into it, and an answer (a whistle back) counts from the pause's tick until
// PAUSE_WINDOW ticks after. A session pays its bird's xp times the multiple,
// times SESSION_BASE plus SESSION_ANSWER for each answer, and raises its song
// by SONG_STEP plus one for each answer, up to the kind's maxSong. Auto train
// answers AUTO_ANSWERS of them.
export const SESSION_TICKS = 16;
export const PAUSE_AT = [4, 8, 12];
export const PAUSE_WINDOW = 2;
export const SESSION_BASE = 0.6, SESSION_ANSWER = 0.4 / 3;
export const AUTO_ANSWERS = 2;
export const SONG_STEP = 1;
/** Cages you can keep at your level: one, and another every 20 levels, up to eight. */
export const cagesAt = (lvl) => Math.min(8, 1 + Math.floor(lvl / 20));

// ---------------- The Sunday contest ----------------
// Every CONTEST_EVERY-th island day, on CONTEST_DAY of the week (the day after
// the kite festival). Each bird may sing once that day: a round of
// CONTEST_TICKS, its score its song, its kind's standing (a tenth of its
// tier) and a little luck, against the corner's three regulars. Prizes by
// place: coins (a share of the bird's price) and XP (sessions' worth).
export const CONTEST_EVERY = 7, CONTEST_DAY = 0;
export const CONTEST_TICKS = 10;
export const CONTEST_LUCK = 20;
export const PRIZES = [
  { place: '1st', coins: 0.5, xp: 4 },
  { place: '2nd', coins: 0.25, xp: 2.5 },
  { place: '3rd', coins: 0.1, xp: 1.5 },
  { place: '4th', coins: 0, xp: 1 },
];
/** The three regulars' scores for a bird of `kind` (the corner's best birds at that standing). */
export const rivalsFor = (kind) => [0.85, 0.7, 0.55].map((f) => Math.round(kind.maxSong * f + resourceTier(kind.level) / 10));

// ---------------- Links ----------------
export const HUNTER_CALL = 0.05;   // a full-song bird on your roster: this much more chance of a second catch at a trap
export const CORNER_ANCHOR = { x: 45, y: 58 };   // the west court, beside the birdcage pole
export const CORNER_HOOKS = 4;
