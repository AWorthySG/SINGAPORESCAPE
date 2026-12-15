import { NEIGHBOURHOOD_PROFESSIONS, neighbourhoodSpellId } from './neighbourhoodProfessions.js';
// Combat spells. Each needs a magic level, runes (item ids -> qty), gives a
// base max hit + magic xp per cast. Elemental tint drives the projectile colour
// (`critTint`, brighter, for a crit or a special: bolts used to turn purple on a
// crit, which late in the game was nearly every cast, so they hid their element).
// One spell per element. Its damage grows with Magic level instead of
// unlocking stronger tiers: base max hit = 2 + Magic/4, up to 20 (the old Wave
// spells' hit at Magic 72), then the Magic multiplier in combat.js on top.
const neighbourhoodElements = NEIGHBOURHOOD_PROFESSIONS.filter(({ spells }) => spells).flatMap(({ id, spells, spellTints }) =>
  spells.map((name, index) => {
    const spellId = neighbourhoodSpellId(id, index), element = spellId.split('_')[0];
    const colour = spellTints[index];
    const levels = [1, 10, 25, 40];
    const runes = [{}, { water_rune: 1 }, { earth_rune: 2 }, { nature_rune: 1 }];
    const effects = [
      { castSpeed: 0.86, effect: 'Cast time is 14% shorter.' },
      { pierce: 16, effect: 'Adds 16 points of armour pierce.' },
      { siphon: 0.10, effect: 'Heals you for 10% of the damage dealt.' },
      { dazzle: { ticks: 4, miss: 0.20 }, effect: 'For 2.4 seconds, enemies you hit have a 25% chance to miss. Heavy attacks have half that chance.' },
    ];
    const weak = [['construct', 'undead'], ['bug', 'spirit'], ['demon', 'avian'], ['reptile', 'flora']];
    const strong = [['beast', 'avian', 'humanoid'], ['construct', 'reptile', 'aquatic'], ['undead', 'spirit', 'flora'], ['demon', 'dragon', 'bug']];
    return {
      spell: { id: spellId, name, element, cls: id, level: levels[index], maxHit: 2, xp: [5.5, 9.5, 14.5, 17.5][index],
        tint: colour, critTint: '#fff1d7', runes: { air_rune: index < 2 ? 1 : 2, mind_rune: 1, ...runes[index] } },
      element: { name, icon: '✧', splat: colour, strong: strong[index], weak: weak[index], ...effects[index] },
    };
  }));

export const SPELLS = [
  { id: 'wind_strike', name: 'Wind', level: 1, maxHit: 2, xp: 5.5, tint: '#bfe8d0', critTint: '#effff6', runes: { air_rune: 1, mind_rune: 1 } },
  { id: 'water_strike', name: 'Water', level: 5, maxHit: 2, xp: 7.5, tint: '#6fb6e0', critTint: '#b8e4ff', runes: { water_rune: 1, air_rune: 1, mind_rune: 1 } },
  { id: 'earth_strike', name: 'Earth', level: 9, maxHit: 2, xp: 9.5, tint: '#8a6a3a', critTint: '#e0b46a', runes: { earth_rune: 2, air_rune: 1, mind_rune: 1 } },
  { id: 'fire_strike', name: 'Fire', level: 13, maxHit: 2, xp: 11.5, tint: '#ef7a23', critTint: '#ffc04a', runes: { fire_rune: 3, air_rune: 2, mind_rune: 1 } },
  // The owner asked for more elements: Chaos, Dark and Blood, each on the
  // rarer runes (the general store and the elemental staves supply them).
  { id: 'chaos_strike', name: 'Chaos', level: 20, maxHit: 2, xp: 13.5, tint: '#d070ff', critTint: '#f4ccff', runes: { chaos_rune: 1, air_rune: 2, mind_rune: 1 } },
  { id: 'dark_strike', name: 'Dark', level: 30, maxHit: 2, xp: 15.5, tint: '#7a52c8', critTint: '#c2a6ff', runes: { death_rune: 1, air_rune: 2, mind_rune: 1 } },
  { id: 'blood_strike', name: 'Blood', level: 40, maxHit: 2, xp: 17.5, tint: '#d0243e', critTint: '#ff8a9a', runes: { blood_rune: 1, air_rune: 2, mind_rune: 1 } },
  // The Priest's and the Zealot's own elements (`cls`): each of those classes
  // casts only its own four (spellsFor), the Wizard and the Sorcerer the seven
  // above. Their runes follow the same ladder as the seven at about the same
  // levels (the level-1 spells take only the air and mind runes of every
  // caster's starter kit, so a new or old character can always cast), and only
  // existing runes: orbs and censers supply none for free, as before.
  { id: 'radiance_strike', name: 'Radiance', level: 1, maxHit: 2, xp: 5.5, tint: '#fff3b0', critTint: '#ffffff', runes: { air_rune: 1, mind_rune: 1 }, cls: 'priest' },
  { id: 'grace_strike', name: 'Grace', level: 10, maxHit: 2, xp: 9.5, tint: '#ffd98a', critTint: '#fff0c8', runes: { water_rune: 1, air_rune: 1, mind_rune: 1 }, cls: 'priest' },
  { id: 'judgement_strike', name: 'Judgement', level: 25, maxHit: 2, xp: 14.5, tint: '#cfe0ff', critTint: '#f4f8ff', runes: { chaos_rune: 1, air_rune: 2, mind_rune: 1 }, cls: 'priest' },
  { id: 'sanctuary_strike', name: 'Sanctuary', level: 40, maxHit: 2, xp: 17.5, tint: '#f6e7a8', critTint: '#fffbe6', runes: { nature_rune: 1, air_rune: 2, mind_rune: 1 }, cls: 'priest' },
  { id: 'holyfire_strike', name: 'Holy Fire', level: 1, maxHit: 2, xp: 5.5, tint: '#ffe9a0', critTint: '#fffbe0', runes: { air_rune: 1, mind_rune: 1 }, cls: 'zealot' },
  { id: 'wrath_strike', name: 'Wrath', level: 15, maxHit: 2, xp: 11.5, tint: '#ff6a4a', critTint: '#ffc08a', runes: { fire_rune: 2, air_rune: 1, mind_rune: 1 }, cls: 'zealot' },
  { id: 'ash_strike', name: 'Ash', level: 30, maxHit: 2, xp: 15.5, tint: '#b8a8a0', critTint: '#ffb070', runes: { death_rune: 1, fire_rune: 2, mind_rune: 1 }, cls: 'zealot' },
  // The Zealot's Blood (the owner asked for it in place of Martyrdom): its own id,
  // so the Wizard's Blood (blood_strike, Siphon) stays as it was.
  { id: 'bloodprice_strike', name: 'Blood', level: 45, maxHit: 2, xp: 18.5, tint: '#a8102a', critTint: '#ff4a5e', runes: { blood_rune: 1, air_rune: 2, mind_rune: 1 }, cls: 'zealot' },
  // The Tuition Teacher's subjects use the same starter runes and Magic
  // progression, with separate matchups and effects.
  { id: 'english_strike', name: 'English', level: 1, maxHit: 2, xp: 5.5, tint: '#b73744', critTint: '#ff9b93', runes: { air_rune: 1, mind_rune: 1 }, cls: 'tuition_teacher' },
  { id: 'maths_strike', name: 'Maths', level: 10, maxHit: 2, xp: 9.5, tint: '#507eb8', critTint: '#a4d3ff', runes: { earth_rune: 1, air_rune: 1, mind_rune: 1 }, cls: 'tuition_teacher' },
  { id: 'science_strike', name: 'Science', level: 25, maxHit: 2, xp: 14.5, tint: '#438d61', critTint: '#a2e3a7', runes: { chaos_rune: 1, air_rune: 2, mind_rune: 1 }, cls: 'tuition_teacher' },
  { id: 'socialstudies_strike', name: 'Social Studies', level: 40, maxHit: 2, xp: 17.5, tint: '#986229', critTint: '#edc484', runes: { nature_rune: 1, air_rune: 2, mind_rune: 1 }, cls: 'tuition_teacher' },
  { id: 'dressing_strike', name: 'Dressing', level: 1, maxHit: 2, xp: 5.5, tint: '#91d6c3', critTint: '#e0fff0', runes: { air_rune: 1, mind_rune: 1 }, cls: 'staff_nurse' },
  { id: 'coldpack_strike', name: 'Cold Pack', level: 10, maxHit: 2, xp: 9.5, tint: '#81c7f8', critTint: '#d8f1ff', runes: { water_rune: 1, air_rune: 1, mind_rune: 1 }, cls: 'staff_nurse' },
  { id: 'compress_strike', name: 'Compression', level: 25, maxHit: 2, xp: 14.5, tint: '#d8b76a', critTint: '#fff1be', runes: { earth_rune: 2, air_rune: 2, mind_rune: 1 }, cls: 'staff_nurse' },
  { id: 'aftercare_strike', name: 'Aftercare', level: 40, maxHit: 2, xp: 17.5, tint: '#c492d2', critTint: '#f5ddf6', runes: { nature_rune: 1, air_rune: 2, mind_rune: 1 }, cls: 'staff_nurse' },
  { id: 'petals_strike', name: 'Orchid Petals', level: 1, maxHit: 2, xp: 5.5, tint: '#e898bb', critTint: '#ffe6f4', runes: { air_rune: 1, mind_rune: 1 }, cls: 'florist' },
  { id: 'jasmine_strike', name: 'Jasmine', level: 10, maxHit: 2, xp: 9.5, tint: '#e1dfb8', critTint: '#fffce3', runes: { water_rune: 1, air_rune: 1, mind_rune: 1 }, cls: 'florist' },
  { id: 'pollen_strike', name: 'Hibiscus Pollen', level: 25, maxHit: 2, xp: 14.5, tint: '#e5aa45', critTint: '#ffecaa', runes: { earth_rune: 2, air_rune: 2, mind_rune: 1 }, cls: 'florist' },
  { id: 'peony_strike', name: 'Peony Bloom', level: 40, maxHit: 2, xp: 17.5, tint: '#e58279', critTint: '#ffddd3', runes: { nature_rune: 1, air_rune: 2, mind_rune: 1 }, cls: 'florist' },
  // The Financial Advisor's pitches.
  { id: 'coldcall_strike', name: 'Cold Call', level: 1, maxHit: 2, xp: 5.5, tint: '#6fa3d8', critTint: '#d6ebff', runes: { air_rune: 1, mind_rune: 1 }, cls: 'financial_advisor' },
  { id: 'chart_strike', name: 'Quick Chart', level: 10, maxHit: 2, xp: 9.5, tint: '#efbf4a', critTint: '#fff0b8', runes: { water_rune: 1, air_rune: 1, mind_rune: 1 }, cls: 'financial_advisor' },
  { id: 'fineprint_strike', name: 'Fine Print', level: 25, maxHit: 2, xp: 14.5, tint: '#95a0ac', critTint: '#e9eef3', runes: { earth_rune: 2, air_rune: 2, mind_rune: 1 }, cls: 'financial_advisor' },
  { id: 'dividend_strike', name: 'Dividend', level: 40, maxHit: 2, xp: 17.5, tint: '#3faa68', critTint: '#c3f2d2', runes: { nature_rune: 1, air_rune: 2, mind_rune: 1 }, cls: 'financial_advisor' },
  // The Middle Manager's action items.
  { id: 'quicksync_strike', name: 'Quick Sync', level: 1, maxHit: 2, xp: 5.5, tint: '#ff5a5a', critTint: '#ffd0d0', runes: { air_rune: 1, mind_rune: 1 }, cls: 'middle_manager' },
  { id: 'lastemail_strike', name: 'Per My Last Email', level: 10, maxHit: 2, xp: 9.5, tint: '#5b8fd6', critTint: '#d4e4ff', runes: { water_rune: 1, air_rune: 1, mind_rune: 1 }, cls: 'middle_manager' },
  { id: 'circleback_strike', name: 'Let’s Circle Back', level: 25, maxHit: 2, xp: 14.5, tint: '#e6a03c', critTint: '#ffe2b0', runes: { earth_rune: 2, air_rune: 2, mind_rune: 1 }, cls: 'middle_manager' },
  { id: 'offline_strike', name: 'Let’s Take This Offline', level: 40, maxHit: 2, xp: 17.5, tint: '#8a7bd0', critTint: '#e2dcff', runes: { nature_rune: 1, air_rune: 2, mind_rune: 1 }, cls: 'middle_manager' },
  ...neighbourhoodElements.map(({ spell }) => spell),
];
export const SPELL_HIT_CAP = 20;
/** A spell's base max hit at a Magic level (before the Magic multiplier and the element's damage). */
export function spellBaseHit(spell, magic) {
  return Math.min(SPELL_HIT_CAP, spell.maxHit + Math.floor(magic / 4));
}

// Each spell's element is a damage type: it bites into some races (x1.5) and is
// resisted by others (x0.7), and every spell blasts the area around its target
// (see AOE_RADIUS) for the same damage. Each element also has its own effect, so
// the choice matters beyond damage (auto battle's Auto element weighs them all):
//   wind  (Gale)    the quickest casts and a keen edge: +15% crit chance;
//   water (Chill)   slows the foes it hits, and a chilled foe's blows land softer;
//   earth (Shatter) blasts a wide area and cracks armour, so every hit on it lands harder;
//   fire  (Ignite)  sets foes alight: stacking burns that go off every half
//                   second, and again whenever the burning foe takes damage;
//   chaos (Wild Surge) hits for half to double (1.25x on average), and one cast
//                   in four also burns, chills or cracks the foe at random;
//   dark  (Hex)     curses the foes it hits: each hex makes them take 5% more
//                   damage from you, up to 5;
//   blood (Siphon)  heals you a share of the damage it deals.
// The matchups used to only ever help (x1.3, never resisted), so a mage could
// cast one element at everything; the owner asked for strong and weak matchups to
// hit noticeably harder and softer, and for the effects to read clearly in a fight.
// `splat` is the colour of the element's hit numbers (`tint`, the projectile's, is
// too pale behind white digits).
export const ELEMENT_MATCHUP = { strong: 1.5, weak: 0.7 };
// The Light and Flame paths' damage beside the seven. The Priest and the Zealot
// used to cast Fire, whose Ignite is much the strongest effect on one foe in a
// long fight (it puts the Wizard at 2-4 times the median class there); without
// it they fell to a fifth and a third of the Wizard's single-target damage on
// tools/balance/classes.mjs. So every Light and Flame spell also burns like
// Ignite (PATH_BURN, the same numbers: the light sears, the flames burn) and
// each path's damage is scaled to fit. The four elements each cover more races
// than the Wizard's Fire-on-everything does, so the paths sit below 1: at these
// numbers the Priest deals 98-102% of the Wizard's single-target damage at
// levels 50-200 and 80% at 300 (kill speed 88-101%), the Zealot 103-119% at
// 50-200 and 86% at 300 (kill 87-116%). Martyrdom's +60% made the Zealot
// 1.3-1.8 times the Wizard where its strong races came up, before its strong
// list was narrowed to spirits and constructs. Blood, which took its place, hits
// +120% when its price is paid, which at the Flame path's power made it the
// Zealot's best cast on nearly everything and put it at 1.3-1.6 times the
// Wizard at level 200; so Blood alone has a lower power (BLOOD_POWER: x1.1 paid,
// a weak cast unpaid) and the Zealot sits at 103-117% of the Wizard's
// single-target damage at 50-200, 86% at 300 (kill 89-116%), as before.
export const LIGHT_POWER = 0.85, FLAME_POWER = 0.7, BLOOD_POWER = 0.5;
const PATH_BURN = { share: 0.15, secs: 5, max: 20 };
export const ELEMENTS = {
  wind:  { name: 'Wind',  icon: '🌪️', splat: '#2f9a6a', strong: ['avian', 'spirit', 'bug'], weak: ['construct', 'dragon'],
    effect: 'Gale. Cast time is 40% shorter. Adds 15 percentage points to your critical hit chance.', castSpeed: 0.6, crit: 0.15 },
  water: { name: 'Water', icon: '💧', splat: '#2a7fc0', strong: ['dragon', 'demon', 'construct'], weak: ['aquatic', 'flora'],
    effect: 'Chill. Cast 40% more often. For 3 seconds, enemies you hit move and attack less often and deal 25% less damage.', castSpeed: 1 / 1.4, slowTicks: 5, chill: 0.25 },
  earth: { name: 'Earth', icon: '🪨', splat: '#8a6a3a', strong: ['beast', 'reptile', 'humanoid', 'aquatic'], weak: ['avian', 'spirit'],
    effect: 'Quake and Shatter. Hit foes within 5 tiles of the target. Each hit adds 6 points of armour pierce against that foe for 6 seconds, up to 30 points.', aoeRadius: 5, shatter: { per: 6, max: 5, ticks: 10 } },
  fire:  { name: 'Fire',  icon: '🔥', splat: '#e0602a', strong: ['flora', 'undead', 'bug'], weak: ['aquatic', 'dragon', 'demon'],
    effect: 'Ignite. Each hit leaves a burn for 5 seconds, up to 20 burns per target. Follow-up hits trigger every active burn for 15% of the damage that applied it. Burns can crit.', ignite: { share: 0.15, secs: 5, max: 20 } },
  chaos: { name: 'Chaos', icon: '✴️', splat: '#a43ad0', strong: ['construct', 'dragon', 'spirit'], weak: ['demon', 'flora'],
    effect: 'Wild Surge. Each cast deals between half and double damage. There is a 25% chance to also burn, chill or crack the target’s armour.', chaos: { min: 0.5, max: 2, surge: 0.25 } },
  dark:  { name: 'Dark',  icon: '🌑', splat: '#5a3a9a', strong: ['humanoid', 'avian', 'flora'], weak: ['undead', 'spirit'],
    effect: 'Hex. Each hit makes the target take 5% more damage from you for 6 seconds. This works with any attack style and stacks up to 25%.', hex: { per: 5, max: 5, ticks: 10 } },
  blood: { name: 'Blood', icon: '🩸', splat: '#b0162e', strong: ['beast', 'reptile', 'aquatic'], weak: ['undead', 'construct'],
    effect: 'Siphon. Heal for 12% of all damage dealt, including splash damage.', siphon: 0.12 },
  // The Priest's Light path (protect, heal, punish the unholy) and the Zealot's
  // Flame path (holy fire, wrath, cinders, blood). What each effect does in a fight
  // lives in game/classelements.js; `power` is the path's damage beside the
  // seven (see LIGHT_POWER and FLAME_POWER below).
  radiance:  { name: 'Radiance', icon: '☀️', splat: '#c79600', strong: ['undead', 'spirit', 'bug'], weak: ['construct', 'flora'], power: LIGHT_POWER, ignite: PATH_BURN,
    effect: 'Dazzle. For 3 seconds, enemies you hit have a 25% chance to miss. Heavy attacks have half that chance.', dazzle: { ticks: 5, miss: 0.25 } },
  grace:     { name: 'Grace', icon: '🪶', splat: '#c8801e', strong: ['demon', 'beast', 'avian'], weak: ['spirit'], power: LIGHT_POWER, ignite: PATH_BURN,
    effect: 'Ward. Turn 20% of the spell’s damage into a shield, up to 20% of your maximum life. The shield fades 7.8 seconds after it was last replenished.', ward: { share: 0.2, cap: 0.2, ticks: 13 } },
  judgement: { name: 'Judgement', icon: '⚖️', splat: '#3f6aa8', strong: ['humanoid', 'dragon', 'demon'], weak: ['bug', 'aquatic'], power: LIGHT_POWER, ignite: PATH_BURN,
    effect: 'Verdict. Deal more damage as the target loses life, up to 60% more. A target at half life takes 30% more damage.', verdict: 0.6 },
  sanctuary: { name: 'Sanctuary', icon: '⭕', splat: '#7f8f1e', strong: ['undead', 'aquatic', 'reptile', 'flora'], weak: ['dragon', 'demon'], power: LIGHT_POWER, ignite: PATH_BURN,
    effect: 'Consecrate. Hit foes within 4 tiles of the target. Restore 2% of your maximum life per foe hit, up to 10% per cast.', aoeRadius: 4, consecrate: { per: 0.02, cap: 0.1 } },
  holyfire:  { name: 'Holy Fire', icon: '🔆', splat: '#d9780a', strong: ['undead', 'flora', 'bug'], weak: ['aquatic', 'dragon'], power: FLAME_POWER, ignite: PATH_BURN,
    effect: 'Brand. Mark the target for 6 seconds. The fifth mark clears all marks, repeats the hit and splashes nearby enemies.', brand: { max: 5, ticks: 10, burst: 1 } },
  wrath:     { name: 'Wrath', icon: '💢', splat: '#c3301e', strong: ['humanoid', 'demon', 'beast'], weak: ['construct', 'spirit'], power: FLAME_POWER, ignite: PATH_BURN,
    effect: 'Retribution. Every 1% of maximum life you lose to damage adds 2% damage to your next Wrath cast, up to 50%. Casting Wrath spends the bonus.', retribution: { per: 2, cap: 0.5 } },
  ash:       { name: 'Ash', icon: '🌫️', splat: '#76665f', strong: ['avian', 'construct', 'reptile'], weak: ['aquatic', 'undead'], power: FLAME_POWER, ignite: PATH_BURN,
    effect: 'Cinders. If a foe dies within 6 seconds of an Ash hit while branded or burning, it explodes. Foes within 2 tiles take 30% of the killing blow as splash damage.', cinders: { share: 0.3, ticks: 10 } },
  // The Zealot's Blood (Martyrdom until the owner asked for a blood element
  // with a much bigger bonus): the hit is only harder when the life is paid, so
  // the price always means something.
  bloodprice: { name: 'Blood', icon: '🩸', splat: '#8a0f22', strong: ['spirit', 'construct'], weak: ['humanoid', 'dragon'], power: BLOOD_POWER, ignite: PATH_BURN,
    effect: 'Blood Price. Spend 5% of your current life to deal 120% more damage. At the 1% life floor, the spell casts without the bonus or life cost.', sacrifice: { life: 0.05, dmg: 1.2 } },
  english: { name: 'English', icon: '📖', splat: '#a62a3c', strong: ['humanoid', 'spirit', 'avian'], weak: ['construct', 'dragon'],
    effect: 'Quick Reading. Cast time is a third shorter.', castSpeed: 1 / 1.5 },
  maths: { name: 'Maths', icon: '🧮', splat: '#3669a2', strong: ['construct', 'dragon', 'reptile'], weak: ['spirit', 'flora'],
    effect: 'Show Your Working. Adds 35 points of armour pierce.', pierce: 35 },
  science: { name: 'Science', icon: '⚗️', splat: '#357951', strong: ['flora', 'bug', 'aquatic'], weak: ['undead', 'demon'],
    effect: 'Class Experiment. Hit foes within 4 tiles of the target.', aoeRadius: 4 },
  socialstudies: { name: 'Social Studies', icon: '🗺️', splat: '#8c5826', strong: ['humanoid', 'undead', 'demon'], weak: ['avian', 'bug'],
    effect: 'Case Study. Deal 50% more damage to bosses and champions.', bossStudy: 0.5 },
  dressing: { name: 'Dressing', icon: '🩹', splat: '#317864', strong: ['bug', 'beast', 'undead'], weak: ['construct', 'demon'],
    effect: 'Quick Dressing. Cast time is 15% shorter.', castSpeed: 0.85 },
  coldpack: { name: 'Cold Pack', icon: '❄️', splat: '#316b9a', strong: ['dragon', 'reptile', 'demon'], weak: ['aquatic', 'construct'],
    effect: 'Chill. For 1.8 seconds, enemies you hit move and attack less often and deal 25% less damage.', slowTicks: 3 },
  compress: { name: 'Compression', icon: '🧻', splat: '#816027', strong: ['construct', 'humanoid', 'aquatic'], weak: ['spirit', 'flora'],
    effect: 'Firm Wrap. Adds 18 points of armour pierce.', pierce: 18 },
  aftercare: { name: 'Aftercare', icon: '💜', splat: '#81438e', strong: ['spirit', 'demon', 'flora'], weak: ['avian', 'dragon'],
    effect: 'Recovery. Heal for 12% of all damage dealt, including splash damage.', siphon: 0.12 },
  petals: { name: 'Orchid Petals', icon: '🌸', splat: '#b0457b', strong: ['spirit', 'undead', 'avian'], weak: ['construct', 'reptile'],
    effect: 'Light Petals. Cast time is 20% shorter.', castSpeed: 0.8 },
  jasmine: { name: 'Jasmine', icon: '💮', splat: '#7e7538', strong: ['demon', 'beast', 'humanoid'], weak: ['undead', 'dragon'],
    effect: 'Jasmine Haze. For 3 seconds, enemies you hit have a 25% chance to miss. Heavy attacks have half that chance.', dazzle: { ticks: 5, miss: 0.25 } },
  pollen: { name: 'Hibiscus Pollen', icon: '🌺', splat: '#9b661e', strong: ['flora', 'bug', 'reptile'], weak: ['spirit', 'aquatic'],
    effect: 'Pollen Drift. Hit foes within 4 tiles of the target.', aoeRadius: 4 },
  peony: { name: 'Peony Bloom', icon: '🌺', splat: '#ad4f4d', strong: ['construct', 'dragon', 'aquatic'], weak: ['bug', 'avian'],
    effect: 'Open Bloom. Deal more damage as the target loses life, up to 40% more.', verdict: 0.4 },
  coldcall: { name: 'Cold Call', icon: '☎️', splat: '#33618f', strong: ['humanoid', 'beast', 'bug'], weak: ['spirit', 'construct'],
    effect: 'Speed Dial. Cast time is 15% shorter.', castSpeed: 0.85 },
  chart: { name: 'Quick Chart', icon: '📊', splat: '#9a7414', strong: ['demon', 'dragon', 'avian'], weak: ['undead', 'flora'],
    effect: 'For 3 seconds, enemies you hit have a 25% chance to miss. Heavy attacks have half that chance.', dazzle: { ticks: 5, miss: 0.25 } },
  fineprint: { name: 'Fine Print', icon: '📜', splat: '#58626d', strong: ['construct', 'reptile', 'aquatic'], weak: ['spirit', 'bug'],
    effect: 'Terms and Conditions. Adds 18 points of armour pierce.', pierce: 18 },
  dividend: { name: 'Dividend', icon: '💹', splat: '#2a7247', strong: ['spirit', 'undead', 'flora'], weak: ['avian', 'demon'],
    effect: 'Payout. Heal for 12% of all damage dealt, including splash damage.', siphon: 0.12 },
  // The Middle Manager's action items. What Circle Back and Offline do in a
  // fight lives in game/classelements.js, beside the other casters' own effects.
  quicksync: { name: 'Quick Sync', icon: '⏱️', splat: '#c93a3a', strong: ['humanoid', 'bug', 'avian'], weak: ['construct', 'undead'],
    effect: 'Cast time is 20% shorter.', castSpeed: 0.8 },
  lastemail: { name: 'Per My Last Email', icon: '📧', splat: '#335f9e', strong: ['construct', 'demon', 'humanoid'], weak: ['spirit', 'flora'],
    effect: 'Adds 24 points of armour pierce.', pierce: 24 },
  circleback: { name: 'Let’s Circle Back', icon: '🔁', splat: '#a8681a', strong: ['spirit', 'undead', 'aquatic'], weak: ['beast', 'dragon'],
    effect: 'Follow-Up. Hit again for 40% of the first hit’s damage before crits. The second hit lands immediately for active skills and after 1.8 seconds for ordinary casts.', circleBack: { ticks: 3, share: 0.4 } },
  offline: { name: 'Let’s Take This Offline', icon: '📵', splat: '#5a4b9e', strong: ['beast', 'reptile', 'dragon'], weak: ['bug', 'avian'],
    effect: 'In a Meeting. Interrupt the target’s wind-up and stagger it for 1.2 seconds. This can happen once every 4.8 seconds per target.', offline: { ticks: 2, every: 8 } },
};
Object.assign(ELEMENTS, Object.fromEntries(neighbourhoodElements.map(({ spell, element }) => [spell.element, element])));
for (const s of SPELLS) s.element = s.id.split('_')[0];
// (Say so on each of the paths' elements, after its own effect.)
for (const s of SPELLS) if (s.cls === 'priest' || s.cls === 'zealot') {
  ELEMENTS[s.element].effect += s.cls === 'priest' ? '. Its light sears too, burning like Fire\'s Ignite' : '. It burns too, like Fire\'s Ignite';
}
export const AOE_RADIUS = 2;   // tiles around the target that every spell also hits
/** 'strong' | 'weak' | null: how a spell's element fares against a race. */
export function elementMatchup(element, race) {
  const e = ELEMENTS[element];
  if (!e) return null;
  return e.strong.includes(race) ? 'strong' : e.weak.includes(race) ? 'weak' : null;
}
/** The damage multiplier for an element matchup ('strong' / 'weak' / null). */
export const elementMult = (m) => (m === 'strong' ? ELEMENT_MATCHUP.strong : m === 'weak' ? ELEMENT_MATCHUP.weak : 1);

export const SPELL_BY_ID = Object.fromEntries(SPELLS.map((s) => [s.id, s]));
// Elements renamed since saves held them: a Zealot's Martyrdom is now Blood.
const RENAMED = { martyrdom: 'bloodprice' };
// Old saves may hold a retired tier (e.g. 'fire_wave'): it becomes that element's spell.
export const getSpell = (id) => {
  const el = String(id).split('_')[0];
  return SPELL_BY_ID[id] || SPELL_BY_ID[`${RENAMED[el] || el}_strike`] || SPELLS[0];
};
/** The seven elements every caster had: the Wizard's and the Sorcerer's. */
export const WIZARD_ELEMENTS = SPELLS.filter((s) => !s.cls).map((s) => s.element);
const BY_CLASS = new Map();
/** The spells a class casts, lowest level first: the Priest and the Zealot their
 *  own four, the Tuition Teacher its subjects, the Staff Nurse its treatments, and other classes the seven. */
export function spellsFor(cls) {
  let list = BY_CLASS.get(cls);
  if (!list) {
    list = SPELLS.filter((s) => s.cls === cls);
    if (!list.length) list = SPELLS.filter((s) => !s.cls);
    BY_CLASS.set(cls, list);
  }
  return list;
}
/** A chosen (or saved) spell as this class casts it: the spell itself if it is
 *  the class's, else the class's first. This covers saves that predate a
 *  class's own spellbook. */
export function classSpell(cls, id) {
  const list = spellsFor(cls), sp = getSpell(id);
  return list.includes(sp) ? sp : list[0];
}
