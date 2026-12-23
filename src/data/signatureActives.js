import { NEIGHBOURHOOD_PROFESSIONS } from './neighbourhoodProfessions.js';
import { SIG_BOSSES, authoredSigDropsFor } from './bossWeapons.js';
import { ACTIVE_STRIKE_NOTE, EXECUTE_BELOW, SUNDER_TICKS } from './abilities.js';
import { TICK_MS } from '../config.js';
import { SHORTBOW_ARROWS } from '../game/volleys.js';

// Class shapes set the attack cadence. The boss's motif sets the particular
// effect and its tradeoff, so two weapons for the same class fill different roles.
// [name ending, energy cost, damage per hit in hundredths, hits, class rider]
const SHAPES = {
  rogue: ['Stab', 35, 87, 2, { execute: 0.15 }],
  swordsman: ['Cut', 40, 164, 1, { guaranteed: true }],
  corsair: ['Flurry', 44, 60, 3],
  paladin: ['Smite', 44, 151, 1, { heal: 0.14 }],
  knight: ['Lunge', 41, 170, 1, { pierce: 14 }],
  berserker: ['Chop', 46, 91, 2, { aoe: 1 }],
  juggernaut: ['Slam', 47, 178, 1, { stun: 1 }],
  gladiator: ['Arc', 48, 90, 2, { aoe: 2 }],
  lancer: ['Thrust', 43, 175, 1, { pierce: 20 }],
  brawler: ['Rake', 43, 58, 3, { bleed: 0.02 }],
  samurai: ['Draw Cut', 45, 86, 2, { execute: 0.18 }],
  halberdier: ['Sweep', 49, 176, 1, { aoe: 2 }],
  monk: ['Palm', 39, 80, 2, { guaranteed: true }],
  merchant: ['Scatter', 50, 148, 1, { aoe: 2 }],
  archer: ['Volley', 38, 87, 2],
  ranger: ['Longshot', 45, 183, 1, { pierce: 13 }],
  pistoler: ['Burst', 47, 79, 2, { crit: true }],
  sniper: ['Round', 48, 191, 1, { pierce: 16 }],
  ninja: ['Stars', 39, 84, 2],
  wizard: ['Surge', 45, 179, 1],
  sorcerer: ['Hex', 40, 152, 1],
  priest: ['Ray', 42, 145, 1, { heal: 0.20 }],
  zealot: ['Swing', 43, 156, 1, { holyfire: 0.04 }],
  dancer: ['Lash', 46, 56, 3],
  hawker: ['Wok Toss', 44, 168, 1, { aoe: 1 }],
  fisher: ['Reel', 43, 175, 1, { guaranteed: true }],
  tailor: ['Unpick', 43, 151, 1, { sunder: 0.06 }],
  delivery_rider: ['Express Swing', 42, 86, 2],
  tuition_teacher: ['Pop Quiz', 44, 152, 1, { aoe: 1 }],
  civil_servant: ['Case Review', 45, 168, 1, { pierce: 10 }],
  policeman: ['Baton Sweep', 43, 150, 1, { stun: 1 }],
  ns_regular: ['Controlled Burst', 45, 88, 2, { guaranteed: true }],
  unemployed: ['Downpour', 41, 149, 1, { aoe: 1 }],
  firefighter: ['Water Cannon', 44, 153, 1, { aoe: 1 }],
  staff_nurse: ['Recovery', 43, 148, 1, { heal: 0.18 }],
  estate_technician: ['Seized Bolt', 45, 155, 1, { sunder: 0.06 }],
  bus_captain: ['Full Turn', 45, 158, 1, { aoe: 1 }],
  grab_driver: ['Green Wave', 43, 83, 2, { pierce: 9 }],
  barber: ['Scissor Work', 42, 87, 2, { bleed: 0.04 }],
  florist: ['Petal Shower', 44, 150, 1, { aoe: 1 }],
  wildlife_rescuer: ['Net Sweep', 43, 154, 1, { stun: 1 }],
  social_influencer: ['Story Time', 45, 151, 1, { aoe: 1 }],
  financial_advisor: ['Quarterly Review', 44, 149, 1, { stun: 1 }],
  property_agent: ['Best and Final Offer', 45, 164, 1, { pierce: 10 }],
  middle_manager: ['All-Hands Meeting', 44, 147, 1, { aoe: 1, execute: 0.12 }],
  startup_founder: ['Demo Day', 44, 152, 1, { pierce: 10 }],
  personal_trainer: ['Drop Set', 43, 86, 2, { stun: 1 }],
  ...Object.fromEntries(NEIGHBOURHOOD_PROFESSIONS.map(({ id, techniques }, index) =>
    [id, [techniques[1], 42 + index % 4, 140 + index * 2, 1, { pierce: 6 + index }]])),
};

// [short boss motif, energy adjustment, damage adjustment in hundredths, boss rider]
// A lower direct roll buys longer-lived pressure, control or a larger range.
const MOTIFS = {
  jade_dragon: ['Jade Tempest', 9, 8, { pierce: 18, aoe: 1 }],
  celestial_garuda: ['Sky Talon', 10, -4, { guaranteed: true, bleed: 0.06 }],
  spirit_of_badang: ['Badang Stone', 8, 7, { stun: 2 }],
  singa_of_temasek: ['Temasek Roar', 8, -5, { sunder: 0.09, aoe: 2 }],
  eternal_wyrm: ['Eternal Ember', 10, 4, { holyfire: 0.08, pierce: 8 }],
  jenglot_sovereign: ['Jenglot Seal', 7, -6, { heal: 0.16, execute: 0.25 }],
  drowned_admiral: ['Admiral’s Wake', 7, 3, { stun: 1, aoe: 2 }],
  tuas_crane_colossus: ['Tuas Rivet', 6, 8, { pierce: 23 }],
  rift_tyrant: ['Rift Rupture', 9, -10, { sunder: 0.12, pierce: 12 }],
  bunian_queen: ['Bunian Mirage', 5, -6, { crit: true }],
  harimau_jadian: ['Harimau Hunt', 7, 2, { bleed: 0.05, execute: 0.18 }],
  abyssal_oarfish: ['Abyssal Crest', 8, 2, { pierce: 12, aoe: 2 }],
  kusu_tortoise: ['Kusu Carapace', 6, 1, { heal: 0.18, sunder: 0.06 }],
  orang_minyak: ['Oil Shimmer', 3, -4, { pierce: 19 }],
  coney_behemoth: ['Coney Tremor', 6, 3, { stun: 1, aoe: 2 }],
  shadow_panther: ['Midnight Pounce', 5, 2, { execute: 0.28 }],
  dragon_kiln_wyrm: ['Kiln Flare', 6, 5, { holyfire: 0.07 }],
  sentosa_megalodon: ['Sentosa Jaws', 8, 5, { heal: 0.14, bleed: 0.04 }],
  supertree_guardian: ['Supertree Canopy', 6, -3, { aoe: 2, heal: 0.10 }],
  rune_golem: ['Runestone', 4, 5, { sunder: 0.10 }],
  langsuir_matriarch: ['Langsuir Wail', 5, 4, { stun: 2 }],
  bukit_brown_revenant: ['Revenant Watch', 4, 2, { guaranteed: true, heal: 0.08 }],
  the_garuda: ['Garuda Wing', 5, 5, { pierce: 10, aoe: 1 }],
  pulau_hantu_djinn: ['Pulau Mirage', 4, 1, { crit: true }],
  demon_lord: ['Cinder Gate', 6, 4, { holyfire: 0.06, execute: 0.18 }],
  changi_phantom: ['Changi Mist', 3, 0, { guaranteed: true, pierce: 10 }],
  coral_leviathan: ['Coral Breaker', 5, 7, { sunder: 0.07 }],
  wilderness_warlord: ['Wild Command', 4, 6, { pierce: 21 }],
  shadow_sovereign: ['Umbral Crown', 5, -4, { execute: 0.30, crit: true }],
  sentosa_kraken: ['Kraken Coil', 6, -4, { stun: 2, aoe: 1 }],
  punggol_lantern_spirit: ['Punggol Light', 4, 0, { holyfire: 0.04, heal: 0.13 }],
  tualang_treant: ['Tualang Root', 4, 3, { stun: 1, sunder: 0.06 }],
  molten_golem: ['Molten Core', 6, 5, { holyfire: 0.06, pierce: 12 }],
  timah_drake: ['Timah Scale', 4, 4, { pierce: 17 }],
  mangrove_hydra: ['Mangrove Crown', 5, -5, { bleed: 0.05, aoe: 2 }],
  bone_colossus: ['Ivory Quake', 5, 5, { sunder: 0.08, stun: 1 }],
  night_safari_tiger: ['Night Tiger', 3, 4, { crit: true }],
  merlion: ['Merlion Tide', 5, 2, { heal: 0.15, aoe: 1 }],
  hungry_ghost_king: ['Ghost Feast', 4, -2, { holyfire: 0.03, heal: 0.15 }],
  ancient_tembusu: ['Tembusu Root', 4, 4, { heal: 0.12, sunder: 0.05 }],
  bandit_kingpin: ['Kingpin Bluff', 3, -3, { guaranteed: true, execute: 0.16 }],
  spider_queen: ['Silk Fang', 4, -2, { bleed: 0.07, stun: 1 }],
  kranji_buffalo_king: ['Kranji Horn', 4, 5, { stun: 1, pierce: 8 }],
  reservoir_serpent: ['Reservoir Coil', 3, 1, { bleed: 0.06 }],
  kelong_king_crab: ['Kelong Pincer', 3, 3, { sunder: 0.07 }],
  lion_of_light: ['Lion’s Dawn', 4, 2, { holyfire: 0.05, heal: 0.09 }],
  hantu_tinggi: ['Hantu Gust', 3, -3, { guaranteed: true, aoe: 1 }],
  chilli_crab: ['Chilli Spark', 3, -3, { holyfire: 0.06, aoe: 1 }],
  bedok_bandit_lord: ['Bedok Feint', 2, 4, { pierce: 11 }],
  sand_scorpion_king: ['Scorpion Sting', 3, 1, { bleed: 0.04, pierce: 9 }],
  durian_behemoth: ['Durian Thorn', 3, 6, { bleed: 0.03 }],
  buaya_putih: ['Ivory Current', 3, 3, { heal: 0.11, pierce: 6 }],
  boar_king: ['Boar Charge', 2, 8, { guaranteed: true }],
  nian_beast: ['Nian Spark', 4, 0, { holyfire: 0.04, stun: 1 }],
  ubin_stone_frog: ['Ubin Pebble', 2, 1, { stun: 1 }],
  macaque_alpha: ['Macaque Trick', 2, -3, { crit: true }],
  goblin_warchief: ['Goblin Blitz', 2, 6, { execute: 0.16 }],
  fenghuang: ['Phoenix Plume', 9, 7, { holyfire: 0.09 }],
  jade_moon_hare: ['Jade Moon', 9, 0, { heal: 0.18, guaranteed: true }],
  todak_king: ['Todak Crest', 8, 10, { pierce: 22 }],
  void_eel_leviathan: ['Void Spark', 7, 4, { stun: 2, pierce: 9 }],
  typhoon_mother: ['Typhoon Eye', 8, -8, { aoe: 3 }],
  great_argus_monarch: ['Argus Eye', 6, -5, { crit: true, pierce: 7 }],
  duyung_queen: ['Duyung Tide', 6, 3, { heal: 0.17, aoe: 1 }],
  krait_matriarch: ['Krait Band', 5, 3, { bleed: 0.08 }],
  jembalang_lord: ['Jembalang Root', 5, -2, { sunder: 0.10, stun: 1 }],
  atlas_moth_empress: ['Atlas Dust', 5, -3, { aoe: 2, sunder: 0.07 }],
  toyol_kingpin: ['Toyol Gambit', 3, 2, { execute: 0.24 }],
  arowana_emperor: ['Arowana Flash', 4, 1, { pierce: 12, guaranteed: true }],
  slag_titan: ['Slag Fracture', 4, 1, { sunder: 0.10, holyfire: 0.03 }],
  sea_eagle_sovereign: ['Sea Eagle Dive', 3, 7, { pierce: 14 }],
  kranji_bullfrog_emperor: ['Bullfrog Ripple', 3, 1, { aoe: 2, stun: 1 }],
  strangler_fig_mother: ['Fig Crown', 3, -1, { heal: 0.13, aoe: 1 }],
  bakau_mud_lobster: ['Bakau Carapace', 2, 2, { sunder: 0.08 }],
  kopitiam_roach_queen: ['Kopitiam Rush', 3, 6, { aoe: 1 }],
  ubin_quarry_python: ['Quarry Coil', 3, 1, { bleed: 0.05, sunder: 0.05 }],
  toman_tyrant: ['Toman Current', 3, 5, { execute: 0.22 }],
  jago_rooster_king: ['First Light', -6, 3, { pierce: 5 }],
  datin_berang: ['River Roll', -5, 2, { heal: 0.08 }],
  sergeant_ketam: ['Marshal’s Pinch', -3, 1, { sunder: 0.07 }],
  kenyalang_ubin: ['Hornbill’s Flight', -2, 4, { pierce: 8 }],
  biawak_besar: ['Boardwalk Ambush', -4, 5, { guaranteed: true }],
  gagak_hawker_boss: ['Crow’s Table', -4, 0, { aoe: 2 }],
  bellroot_warden: ['Bellroot Peal', 3, 2, { stun: 1 }],
  porcelain_tide_queen: ['Porcelain Break', 7, -4, { sunder: 0.11 }],
  monsoon_weaver: ['Monsoon Fold', 8, 7, { aoe: 2, pierce: 9 }],
  breakwater_terrapin: ['Breakwater Roll', 3, 3, { heal: 0.11 }],
  needlewing_matriarch: ['Needlewing Flight', 5, 5, { bleed: 0.06 }],
  canopy_lantern: ['Canopy Glow', 6, 6, { heal: 0.12, holyfire: 0.04 }],
  eclipse_archivist: ['Eclipse Seal', 9, 8, { stun: 2, sunder: 0.12 }],
  sultan_of_figs: ['Fig Crown', 3, 3, { aoe: 1 }],
  monsoon_kite: ['Crosswind', 5, 6, { crit: true }],
  jasper_dharma: ['Temple Bell', 7, 7, { sunder: 0.1, stun: 1 }],
  moonvine_empress: ['Silver Orchid', 9, 8, { aoe: 2, heal: 0.08 }],
};

const pct = (part) => `${Math.round(part * 100)}%`;
const plural = (n, unit) => `${n} ${unit}${n === 1 ? '' : 's'}`;

function describe(spec, classId) {
  const { hits, dmg, guaranteed, crit, pierce, heal, bleed, sunder, holyfire, stun, aoe, execute } = spec;
  const lines = [];
  if (classId === 'archer') lines.push(`Instantly fire ${plural(hits, 'spread')} of ${SHORTBOW_ARROWS} arrows. Each arrow gets a ${dmg}× damage multiplier.`);
  else lines.push(`Instantly deal ${hits === 1 ? 'one main-hand hit' : `${hits} main-hand hits`} at ${dmg}× base damage per hit.`);
  if (guaranteed) lines.push('Each of these hits rolls in the upper half of its damage range.');
  if (crit) lines.push('These direct hits always crit.');
  if (pierce) lines.push(`Gain +${pierce}% armour pierce on these hits.`);
  if (execute) lines.push(`Deal ${pct(execute)} more damage if the target starts below ${pct(EXECUTE_BELOW)} life.`);
  if (heal) lines.push(`Recover life equal to ${pct(heal)} of the direct damage dealt.`);
  if (bleed) lines.push(`For 4 seconds, each later hit on the target adds ${pct(bleed)} of the first hit’s damage as bleeding.`);
  if (holyfire) lines.push(`For 5 seconds, each later hit on the target adds ${pct(holyfire)} of the first hit’s damage as holy fire.`);
  if (sunder) lines.push(`Break the target’s armour for ${plural(SUNDER_TICKS * TICK_MS / 1000, 'second')}. Your hits deal ${pct(sunder)} more damage to it, adjusted for boss armour.`);
  if (stun) lines.push(`Interrupt the target’s wind-up and delay its next attack for at least ${plural(stun * 2 * TICK_MS / 1000, 'second')}.`);
  if (aoe) lines.push(`Splash eligible foes within ${plural(aoe, 'tile')} of the target for 45% of your main-hand damage before critical hits.`);
  lines.push(ACTIVE_STRIKE_NOTE);
  return lines.join(' ');
}

function buildActive(classId, level, motif) {
  const [action, baseCost, basePower, hits, native = {}] = SHAPES[classId];
  const [theme, cost, power, rider] = motif;
  const spec = { name: `${theme} ${action}`, signature: true, cost: baseCost + cost, hits,
    dmg: (basePower + power + Math.floor(level / 35)) / 100, ...native, ...rider };
  // A shared rider grows stronger. Radius and stun duration use the larger
  // value so two sources do not compound crowd control.
  for (const effect of ['aoe', 'stun']) {
    if (native[effect] && rider[effect]) spec[effect] = Math.max(native[effect], rider[effect]);
  }
  for (const effect of ['pierce', 'heal', 'bleed', 'holyfire', 'execute']) {
    if (native[effect] && rider[effect]) spec[effect] = Math.round((native[effect] + rider[effect]) * 100) / 100;
  }
  return Object.freeze({ ...spec, desc: describe(spec, classId) });
}

const actives = new Map(SIG_BOSSES.flatMap(([boss, level]) => authoredSigDropsFor(boss).map(({ id, classId }) =>
  [id, buildActive(classId, level, MOTIFS[boss])])));

export const signatureActiveFor = (weaponId) => actives.get(weaponId) ?? null;
